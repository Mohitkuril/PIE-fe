import { ClientOnly } from "@/components/client-only";
import { InterviewWelcome } from "@/components/interview-welcome";
import { useMutation, useQuery } from "@tanstack/react-query";
import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Camera, Check, Loader2, Mic, MicOff, MonitorUp, ShieldCheck, Timer, Volume2 } from "lucide-react";
import { AiProcessing, Logo } from "@pie/hire/components/ui-kit";
import { ThemeToggle } from "@/components/theme-toggle";
import { JD_ACCEPT, extractTextWithReport } from "@pie/hire/utils/jd-file";
import { parseResume, resumeParseIssues, type ResumeFields } from "@pie/hire/utils/resume-parse";
import { DOMAIN_LABEL, normaliseDomain } from "@/utils/domains";
import { TypingForensics } from "@/utils/typing-forensics";
import type { ForensicsEvent } from "@pie/hire/utils/forensics";
import { fnSpeakQuestion } from "@pie/api-client";
import {
  fnFinalizeAttempt,
  fnGetCandidateBrief,
  fnLogVoiceEvent,
  fnStartAttempt,
  fnSubmitTurn,
  fnTerminateAttempt,
} from "@pie/api-client";

import { fnResumeAttempt } from "@pie/api-client";
import { createWavRecorder } from "@pie/hire/utils/wav-recorder";
import { readTranscript } from "@pie/hire/utils/transcript-stream";
import { postHireAssessmentTranscribe, rememberHireAttemptKey } from "@pie/api-client/hire";
import { engineSettings } from "@pie/hire/utils/assessment-engine";
import { starterForLanguage } from "@pie/hire/utils/language-library";
import { fnIngestObservations } from "@pie/api-client";
import type { Observation } from "@/utils/proctor-risk";
import { useParams } from "react-router-dom";
import { Button } from "@pie/ui";
const CodingEditor = lazy(() => import("@/components/coding-editor"));



type Turn = { id: string; idx: number; kind: string; question: string; meta: unknown };

/** Hard violations that consume a strike. The strike limit is set by the recruiter's policy. */
const DEFAULT_POLICY = {
  preset: "balanced",
  away_grace_ms: 5000,
  free_glances: 3,
  blur_strike_after: 2,
  strike_limit: 3,
};
const STRIKE_KEYS = [
  "tabSwitches",
  "fullscreenExits",
  "pasteCount",
  "screenShareStops",
  "windowResizes",
  "presenceViolations",
  "secondDeviceEvents",
  "lookupThenAnswerEvents",
  "postLookupLlmAnswers",
];
const STRIKE_LABEL: Record<string, string> = {
  tabSwitches: "left the assessment tab",
  fullscreenExits: "exited locked fullscreen",
  pasteCount: "pasted external content",
  screenShareStops: "stopped screen sharing",
  windowResizes: "split/resized the assessment window",
  presenceViolations: "looked away or left the camera frame",
  secondDeviceEvents: "answered from a phone or second screen",
  lookupThenAnswerEvents: "read the answer off a phone or second screen and typed it back",
  phoneLookupEvents: "looked down at a phone or second screen with no keyboard activity",
  offScreenTypingEvents: "typed a long answer while looking away from the screen",
  transcriptionBursts: "transcribed an answer instead of composing it",
  idleThenDumpEvents: "went idle, then produced a full answer in one burst",
  injectedTextEvents: "text appeared without typing or pasting",
  rhythmShiftEvents: "typing rhythm changed abruptly mid-answer",
  llmPhrasingEvents: "answered in model-generated prose",
  postLookupLlmAnswers: "produced an AI-written answer straight after looking at a phone or second screen",
};
/** Keys that trigger a photo capture from the candidate camera as report evidence. */
const EVIDENCE_KEYS = new Set([
  ...STRIKE_KEYS,
  "faceAwayEvents",
  "windowBlur",
  "phoneLookupEvents",
  "lookupThenAnswerEvents",
  "offScreenTypingEvents",
  "transcriptionBursts",
  "idleThenDumpEvents",
  "injectedTextEvents",
  "rhythmShiftEvents",
  "llmPhrasingEvents",
  "postLookupLlmAnswers",
]);
const MAX_EVIDENCE = 10;
type Evidence = { t: string; reason: string; image: string };

/** Stops whatever recorder the ref holds when this is called (used on unmount, after the ref was reassigned). */
function stopRecorder(ref: { current: MediaRecorder | null }) {
  ref.current?.stop();
}

function fmt(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** Races a request against a hard timeout so a stalled AI call can never hang the UI. */
function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e as Error);
      },
    );
  });
}

function CandidateAssessment() {
  const { linkToken } = useParams();
  const [phase, setPhase] = useState<"intake" | "live" | "processing" | "done" | "terminated">("intake");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [form, setForm] = useState({ name: "", email: "", phone: "", experience: "2" });
  const [screening, setScreening] = useState({
    total_experience: "",
    current_ctc: "",
    expected_ctc: "",
    notice_period: "",
    current_company: "",
    current_location: "",
  });
  const [skillYears, setSkillYears] = useState<Record<string, string>>({});
  const [intakeStep, setIntakeStep] = useState(0);
  const stepValid = (s: number) =>
    s === 0
      ? form.name.trim().length >= 2 && /^\S+@\S+\.\S+$/.test(form.email) && form.phone.trim().length >= 6
      : s === 1
        ? !!screening.current_ctc.trim() && !!screening.expected_ctc.trim() && !!screening.notice_period.trim()
        : s === 2
          ? cv.text.trim().length >= 80
          : true;
  const [cv, setCv] = useState({ name: "", text: "", busy: false, error: "" });
  const [cvStatus, setCvStatus] = useState<{
    stage: string;
    method: string;
    notes: string[];
    fields: ResumeFields | null;
    issues: Record<string, string>;
  }>({ stage: "", method: "", notes: [], fields: null, issues: {} });
  const [showJd, setShowJd] = useState(false);
  const mode = "video" as const;
  const [attemptId, setAttemptId] = useState("");
  const [total, setTotal] = useState(5);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [answer, setAnswer] = useState("");
  const [code, setCode] = useState("");
  const [codeLanguage,setCodeLanguage]=useState("javascript");
  const [monitoringConsent,setMonitoringConsent]=useState(false);
  const [evidenceConsent,setEvidenceConsent]=useState(false);
  const evidenceConsentRef=useRef(false);evidenceConsentRef.current=evidenceConsent;
  const observationQueue=useRef<Observation[]>([]);
  const [visionStatus,setVisionStatus]=useState("Vision checks not started; permission and consent required.");
  const [testOut, setTestOut] = useState({ passed: 0, total: 0, details: "" });
  const startedAt = useRef(Date.now());
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const camPreviewRef = useRef<HTMLVideoElement>(null);
  const [camOk, setCamOk] = useState(false);
  const [screenOk, setScreenOk] = useState(false);
  const [locked, setLocked] = useState(false);
  // Voice interview: the AI speaks each question and the candidate answers out loud.
  const [voiceMode, setVoiceMode] = useState(false);
  const voiceInit = useRef(false);
  const [speaking, setSpeaking] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [paused, setPaused] = useState(false);
  const wavRecorder = useRef<Awaited<ReturnType<typeof createWavRecorder>> | null>(null);
  const [deadlineAt, setDeadlineAt] = useState("");
  const [roundRemaining, setRoundRemaining] = useState(0);
  const [resumeId, setResumeId] = useState("");
  const [environment, setEnvironment] = useState("Display configuration has not been verified.");
  const retainedAudio = useRef<File[]>([]);
  useEffect(() => { setResumeId(localStorage.getItem(`pie-assessment-${linkToken}`) ?? ""); }, [linkToken]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const spokenRef = useRef("");
  const [transcript, setTranscript] = useState<Array<{ idx: number; question: string; answer: string }>>([]);

  const proctor = useRef<Record<string, number>>({
    tabSwitches: 0,
    pasteCount: 0,
    typingAnomalies: 0,
    windowBlur: 0,
    keystrokes: 0,
    backspaces: 0,
    audioSamples: 0,
    silenceEvents: 0,
    voiceEnergyAvg: 0,
    motionEvents: 0,
    faceAwayEvents: 0,
    fullscreenExits: 0,
    screenShareStops: 0,
    windowResizes: 0,
    presenceViolations: 0,
    headMovementEvents: 0,
    cameraBlockedEvents: 0,
    transcriptionBursts: 0,
    idleThenDumpEvents: 0,
    injectedTextEvents: 0,
    offScreenTypingEvents: 0,
    secondDeviceEvents: 0,
    phoneLookupEvents: 0,
    lookupThenAnswerEvents: 0,
    rhythmShiftEvents: 0,
    llmPhrasingEvents: 0,
    postLookupLlmAnswers: 0,
  });
  const evidenceRef = useRef<Evidence[]>([]);
  /** Ordered, timestamped log of every cheating-detection signal for the report timeline. */
  const timelineRef = useRef<ForensicsEvent[]>([]);
  const sessionStartRef = useRef(Date.now());
  const [evidenceCount, setEvidenceCount] = useState(0);
  const [flags, setFlags] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const strikesRef = useRef(0);
  const [countdown, setCountdown] = useState<{ turnId: string; secs: number }>({ turnId: "", secs: 0 });
  const [termReason, setTermReason] = useState("");
  const [signals, setSignals] = useState({
    tabSwitches: 0,
    fullscreenExits: 0,
    pasteCount: 0,
    windowBlur: 0,
    screenShareStops: 0,
    windowResizes: 0,
    presenceViolations: 0,
    secondDeviceEvents: 0,
  });
  const [phoneSignals, setPhoneSignals] = useState({
    phoneLookupEvents: 0,
    lookupThenAnswerEvents: 0,
    rhythmShiftEvents: 0,
    llmPhrasingEvents: 0,
    postLookupLlmAnswers: 0,
  });
  /** Last keystroke timestamp — used to tell "thinking / writing notes" from "reading a phone". */
  const lastKeyAtRef = useRef(0);
  const [slow, setSlow] = useState(false);

  /** Grabs a still frame from the candidate camera as visual proof of a violation. */
  const captureEvidence = useCallback((reason: string) => {
    const el = videoRef.current ?? camPreviewRef.current;
    if (!evidenceConsentRef.current || !el || el.readyState < 2 || evidenceRef.current.length >= MAX_EVIDENCE) return;
    try {
      const c = document.createElement("canvas");
      c.width = 320;
      c.height = 240;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(el, 0, 0, c.width, c.height);
      evidenceRef.current.push({
        t: new Date().toISOString(),
        reason,
        image: c.toDataURL("image/jpeg", 0.55),
      });
      setEvidenceCount(evidenceRef.current.length);
    } catch {
      /* frame not capturable */
    }
  }, []);

  const bump = useCallback((k: string, by = 1, detail?: string) => {
    proctor.current[k] = (proctor.current[k] ?? 0) + by;
    if (timelineRef.current.length < 200) {
      timelineRef.current.push({
        t: new Date().toISOString(),
        at_s: Math.max(0, Math.round((Date.now() - sessionStartRef.current) / 1000)),
        kind: k,
        severity: ["multiFaceEvents", "screenShareStops"].includes(k) ? "high" : STRIKE_KEYS.includes(k) ? "medium" : "low",
        detail: detail ?? STRIKE_LABEL[k] ?? k.replace(/([A-Z])/g, " $1").toLowerCase(),
      });
    }
    setSignals((s) => (k in s ? { ...s, [k]: (s[k as keyof typeof s] ?? 0) + by } : s));
    setPhoneSignals((s) => (k in s ? { ...s, [k]: (s[k as keyof typeof s] ?? 0) + by } : s));
    if (["tabSwitches", "pasteCount", "windowBlur", "faceAwayEvents"].includes(k)) {
      setFlags((f) => f + by);
    }
    if (phaseRef.current === "live" && EVIDENCE_KEYS.has(k)) {
      captureEvidence(STRIKE_LABEL[k] ?? k);
    }
    if(phaseRef.current === "live") {
      const last=evidenceRef.current[evidenceRef.current.length-1];
      observationQueue.current.push({event_key:crypto.randomUUID(),observed_at:new Date().toISOString(),kind:k,source:"browser",confidence:null,duration_ms:0,severity:["multiFaceEvents","screenShareStops"].includes(k)?"high":"medium",detail:detail??STRIKE_LABEL[k]??k,evidence_image:evidenceConsentRef.current&&last?.reason===(STRIKE_LABEL[k]??k)?last.image:null});
    }
    if (STRIKE_KEYS.includes(k) && phaseRef.current === "live") {
      strikesRef.current += by;
      setStrikes(strikesRef.current);
    }
  }, [captureEvidence]);

  /**
   * Authoring forensics — catches answers copied off a phone / second screen even
   * though no paste, tab switch or window blur ever happens.
   */
  const forensicsRef = useRef<TypingForensics | null>(null);
  if (!forensicsRef.current) {
    forensicsRef.current = new TypingForensics((kind, detail) => {
      bump(kind, 1, detail);
      if (kind === "secondDeviceEvents") {
        toast.warning("Unusual authoring pattern recorded for review; it does not prove external assistance.");
      } else {
        toast.warning(`Authoring anomaly recorded — ${detail}`);
      }
    });
  }
  const forensics = forensicsRef.current;

  async function enableCamera() {
    if(!monitoringConsent){toast.error("Please review and consent to monitoring first");return;}
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      camStreamRef.current = s;
      setCamOk(true);
      if (camPreviewRef.current) {
        camPreviewRef.current.srcObject = s;
        await camPreviewRef.current.play().catch(() => {});
      }
    } catch {
      setCamOk(false);
      toast.error("Camera and microphone access is mandatory for this proctored assessment");
    }
  }

  async function checkEnvironment() {
    type DisplayDetails = {screens: unknown[]; addEventListener:(event:string, cb:()=>void)=>void};
    const w = window as unknown as {getScreenDetails?:()=>Promise<DisplayDetails>};
    try {
      if (!w.getScreenDetails) {setEnvironment("This browser cannot verify all connected monitors. Only the shared screen can be checked.");return;}
      const details=await w.getScreenDetails();
      setEnvironment(details.screens.length>1 ? `${details.screens.length} displays detected. Disconnect additional displays before starting.` : "One display reported by this browser.");
      details.addEventListener("screenschange",()=>{bump("displayChanges",1,"Display configuration changed during the assessment.");setEnvironment("Display configuration changed. Please check your connected displays.");});
      if(details.screens.length>1)bump("multipleDisplays",1,"Multiple displays reported by the browser.");
    } catch {setEnvironment("Display permission was not granted; connected monitors cannot be fully verified.");}
  }

  async function enableScreenShare() {
    if(!monitoringConsent){toast.error("Please review and consent to monitoring first");return;}
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: "monitor" } as MediaTrackConstraints,
        audio: false,
      });
      screenStreamRef.current = s;
      setScreenOk(true);
      s.getVideoTracks()[0]?.addEventListener("ended", () => {
        setScreenOk(false);
        bump("screenShareStops");
        setFlags((f) => f + 1);
        toast.error("Screen sharing stopped — this has been flagged");
      });
    } catch {
      setScreenOk(false);
      toast.error("Screen sharing is mandatory — please share your entire screen");
    }
  }

  // fullscreen lockdown + tab-switch blocking overlay
  useEffect(() => {
    if (phase !== "live") return;
    const onFs = () => {
      if (!document.fullscreenElement) {
        bump("fullscreenExits");
        setLocked(true);
      }
    };
    const onHidden = () => {
      if (document.hidden) setLocked(true);
    };
    const block = (e: Event) => e.preventDefault();
    document.addEventListener("fullscreenchange", onFs);
    document.addEventListener("visibilitychange", onHidden);
    document.addEventListener("contextmenu", block);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      document.removeEventListener("visibilitychange", onHidden);
      document.removeEventListener("contextmenu", block);
    };
  }, [phase, bump]);

  // split-screen / window-resize detection: the window must stay full size
  useEffect(() => {
    if (phase !== "live") return;
    let flagged = false;
    const check = () => {
      const wide = window.innerWidth >= window.screen.availWidth * 0.8;
      const tall = window.innerHeight >= window.screen.availHeight * 0.7;
      if (!wide || !tall) {
        if (!flagged) {
          flagged = true;
          bump("windowResizes");
          toast.error("Split-screen or resized window detected — this is an integrity violation");
        }
      } else {
        flagged = false;
      }
    };
    const id = setInterval(check, 2000);
    window.addEventListener("resize", check);
    return () => {
      clearInterval(id);
      window.removeEventListener("resize", check);
    };
  }, [phase, bump]);

  // periodic identity snapshots attached to the report
  useEffect(() => {
    if (phase !== "live") return;
    const id = setInterval(() => captureEvidence("periodic proctoring snapshot"), 90000);
    const first = setTimeout(() => captureEvidence("session start snapshot"), 4000);
    return () => {
      clearInterval(id);
      clearTimeout(first);
    };
  }, [phase, captureEvidence]);

  async function resumeLockdown() {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      /* ignore */
    }
    setLocked(false);
  }

  const interview = useQuery({
    queryKey: ["link", linkToken],
    queryFn: () => fnGetCandidateBrief({ data: { linkToken } }),
    retry: 2,
    retryDelay: 1500,
  });

  // Recruiter-configured breach sensitivity for this role (lenient / balanced / strict).
  const policy = { ...DEFAULT_POLICY, ...(interview.data?.policy ?? {}) };
  const forensicsCfg = interview.data?.forensics;
  useEffect(() => {
    if (forensicsCfg) forensics.setSensitivity(forensicsCfg);
  }, [forensicsCfg, forensics]);
  const STRIKE_LIMIT = policy.strike_limit;
  const AWAY_GRACE_MS = policy.away_grace_ms;
  const FREE_GLANCES = policy.free_glances;
  const BLUR_STRIKE_AFTER = policy.blur_strike_after;

  // Voice interview is the default for non-IT roles (HR, sales, ops, finance…)
  useEffect(() => {
    const iv = interview.data?.interview;
    if (!iv || voiceInit.current) return;
    voiceInit.current = true;
    const dom = (iv as { domain?: string | null }).domain ?? "general";
    const modes = Array.isArray(iv.modes) ? iv.modes : [];
    setVoiceMode(dom !== "technology" || modes.includes("audio"));
  }, [interview.data]);

  // proctoring listeners
  useEffect(() => {
    if (phase !== "live") return;
    // Leniency: a glance away or a brief focus loss is NOT a violation. Only leaving
    // the assessment for longer than the grace window, or doing it repeatedly, costs a strike.
    let awayAt = 0;
    let forgiven = 0;
    let softBlurs = 0;
    const settle = (kind: "tab" | "focus") => {
      if (!awayAt) return;
      const ms = Date.now() - awayAt;
      awayAt = 0;
      if (ms < AWAY_GRACE_MS && forgiven < FREE_GLANCES) {
        forgiven += 1;
        proctor.current["shortAwayGlances"] = (proctor.current["shortAwayGlances"] ?? 0) + 1;
        proctor.current["windowBlur"] = (proctor.current["windowBlur"] ?? 0) + 1;
        setSignals((sg) => ({ ...sg, windowBlur: (sg.windowBlur ?? 0) + 1 }));
        toast.info(
          `Brief ${kind === "tab" ? "tab" : "focus"} loss noted (${Math.round(ms / 1000)}s) — ${FREE_GLANCES - forgiven} grace left, no strike`,
        );
        return;
      }
      // Grace is used up: short losses accumulate and only escalate every N occurrences.
      if (ms < AWAY_GRACE_MS) {
        softBlurs += 1;
        bump("windowBlur");
        if (softBlurs % BLUR_STRIKE_AFTER !== 0) {
          toast.warning(
            `Focus lost again (${Math.round(ms / 1000)}s) — ${BLUR_STRIKE_AFTER - (softBlurs % BLUR_STRIKE_AFTER)} more and it becomes a strike`,
          );
          return;
        }
      }
      bump("tabSwitches");
      toast.warning(
        `You left the assessment for ${Math.round(ms / 1000)}s — recorded as an integrity violation`,
      );
    };
    const onVis = () => {
      if (document.hidden) awayAt = awayAt || Date.now();
      else settle("tab");
    };
    const onBlur = () => {
      awayAt = awayAt || Date.now();
    };
    const onFocus = () => settle("focus");
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [phase, bump, AWAY_GRACE_MS, FREE_GLANCES, BLUR_STRIKE_AFTER]);

  useEffect(()=>{
    if(phase!=="live"||!attemptId)return;
    let flushing=false;
    const flush=async()=>{if(flushing||!observationQueue.current.length)return;flushing=true;const batch=observationQueue.current.slice(0,25);try{await fnIngestObservations({data:{attemptId,events:batch}});observationQueue.current.splice(0,batch.length);}catch{/* Keep unsaved observations for retry while session is active. */}finally{flushing=false;}};
    const interval=setInterval(()=>void flush(),5000);
    const onOffline=()=>bump("networkOffline",1,"Network disconnected; observations will retry when connectivity returns.");
    const onOnline=()=>{bump("networkOnline",1,"Network connection restored.");void flush();};
    const tracks=camStreamRef.current?.getTracks()??[];
    const handlers=tracks.map(track=>{const fn=()=>bump(track.kind==="audio"?"microphoneDisconnected":"cameraDisconnected",1,`${track.kind} track ended or interrupted.`);track.addEventListener("ended",fn);track.addEventListener("mute",fn);return {track,fn};});
    window.addEventListener("offline",onOffline);window.addEventListener("online",onOnline);
    return()=>{clearInterval(interval);window.removeEventListener("offline",onOffline);window.removeEventListener("online",onOnline);handlers.forEach(({track,fn})=>{track.removeEventListener("ended",fn);track.removeEventListener("mute",fn);});};
  },[phase,attemptId,bump]);

  useEffect(()=>{
    if(phase!=="live")return;
    let cancelled=false;let stop:(()=>void)|undefined;
    const start=async()=>{const video=videoRef.current;if(!video)return;try{const {startVisionMonitor}=await import("@/utils/vision-monitor");if(cancelled)return;stop=await startVisionMonitor(video,engineSettings(interview.data?.interview.engine_settings),e=>{if(cancelled)return;if(evidenceConsentRef.current&&["phoneDetected","multiFaceEvents"].includes(e.kind)){captureEvidence(e.kind);e.evidence_image=evidenceRef.current.at(-1)?.image??null;}observationQueue.current.push(e);proctor.current[e.kind]=(proctor.current[e.kind]??0)+1;},s=>{if(!cancelled)setVisionStatus(s);});if(cancelled)stop();}catch{if(!cancelled){setVisionStatus("Vision models unavailable; phone, face and eye checks are unverified.");bump("visionUnavailable",1,"Vision models failed to initialize; phone, face and orientation checks unavailable.");}}};
    const timer=setTimeout(()=>void start(),1500);
    return()=>{cancelled=true;clearTimeout(timer);stop?.();};
  },[phase,bump,captureEvidence,interview.data?.interview.engine_settings]);

  // media capture + behavioural sampling
  useEffect(() => {
    if (phase !== "live") return;
    let raf = 0;
    let audioCtx: AudioContext | null = null;
    let stop = false;
    (async () => {
      try {
        const stream =
          camStreamRef.current ??
          (await navigator.mediaDevices.getUserMedia({ audio: true, video: true }));
        camStreamRef.current = stream;
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        audioCtx = new AudioContext();
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 1024;
        audioCtx.createMediaStreamSource(stream).connect(analyser);
        const buf = new Uint8Array(analyser.frequencyBinCount);
        let energySum = 0;
        let samples = 0;
        let lastFrame: ImageData | null = null;
        let baseline: [number, number] | null = null;
        const calib: Array<[number, number]> = [];
        let awayRun = 0;
        let awayStreak = 0;
        const canvas = document.createElement("canvas");
        canvas.width = 48;
        canvas.height = 36;
        const ctx2d = canvas.getContext("2d", { willReadFrequently: true });

        const tick = () => {
          if (stop) return;
          analyser.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) sum += Math.abs((buf[i] ?? 128) - 128);
          const energy = sum / buf.length;
          energySum += energy;
          samples += 1;
          if (samples % 30 === 0) {
            proctor.current["audioSamples"] = samples;
            proctor.current["voiceEnergyAvg"] = Math.round((energySum / samples) * 10) / 10;
            if (energy < 1) proctor.current["silenceEvents"] = (proctor.current["silenceEvents"] ?? 0) + 1;
          }
          if (ctx2d && videoRef.current && videoRef.current.readyState >= 2 && samples % 12 === 0) {
            ctx2d.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
            const frame = ctx2d.getImageData(0, 0, canvas.width, canvas.height);
            const d = frame.data;
            // luminance stats + brightness centroid ~ approximate head position
            let sumL = 0;
            let sumSq = 0;
            let cx = 0;
            let cy = 0;
            let w = 0;
            let n = 0;
            for (let y = 0; y < canvas.height; y++) {
              for (let x = 0; x < canvas.width; x++) {
                const i = (y * canvas.width + x) * 4;
                const l = 0.299 * (d[i] ?? 0) + 0.587 * (d[i + 1] ?? 0) + 0.114 * (d[i + 2] ?? 0);
                sumL += l;
                sumSq += l * l;
                cx += x * l;
                cy += y * l;
                w += l;
                n += 1;
              }
            }
            const mean = sumL / n;
            const variance = sumSq / n - mean * mean;
            const px = w ? cx / w / canvas.width : 0.5;
            const py = w ? cy / w / canvas.height : 0.5;

            if (mean < 22 || variance < 90) {
              // camera covered, candidate left the frame or the room went dark
              awayRun += 1;
              proctor.current["cameraBlockedEvents"] = (proctor.current["cameraBlockedEvents"] ?? 0) + 1;
            } else if (!baseline) {
              calib.push([px, py]);
              if (calib.length >= 4) {
                baseline = [
                  calib.reduce((a, b) => a + (b[0] ?? 0), 0) / calib.length,
                  calib.reduce((a, b) => a + (b[1] ?? 0), 0) / calib.length,
                ];
              }
            } else {
              // Brightness changes do not establish head pose, gaze or phone use.
              awayRun = 0;
              if (lastFrame) {
                let diff = 0;
                for (let i = 0; i < d.length; i += 16) diff += Math.abs((d[i] ?? 0) - (lastFrame.data[i] ?? 0));
                const nd = diff / (d.length / 16);
                if (nd > 18) proctor.current["motionEvents"] = (proctor.current["motionEvents"] ?? 0) + 1;
              }
            }

            // Looking down to think or write is normal — only a sustained absence counts.
            forensics.setAway(awayRun >= 3);
            if (awayRun >= 8) {
              awayRun = 0;
              bump("cameraBlockedEvents", 1, "Camera is dark or obscured; face presence cannot be confirmed from this signal.");
              awayStreak += 1;
              toast.warning("Please stay in the camera frame (recorded, not a strike)");

            }
            lastFrame = frame;
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        toast.error("Camera/microphone access denied — continuing in text signal mode");
      }
    })();
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      audioCtx?.close().catch(() => {});
    };
  }, [phase, mode, bump, forensics]);

  const start = useMutation({
    retry: false,
    mutationFn: (introduction: string = '') =>
      withTimeout(
        fnStartAttempt({
          data: {
            linkToken,
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            experience: Number(form.experience) || 0,
            mode,
            monitoringConsent,
            evidenceConsent,
            cvText: cv.text.slice(0, 20000),
            screening: {
              ...screening,
              introduction,
              total_experience: screening.total_experience || form.experience,
              skill_experience: Object.entries(skillYears)
                .filter(([, y]) => y)
                .slice(0, 8)
                .map(([skill, years]) => ({ skill, years })),
            },
          },
        }),
        45000,
        "Question generation",
      ),
    onSuccess: (res) => {
      setAttemptId(res.attemptId);
      setDeadlineAt(res.deadlineAt);
      localStorage.setItem(`pie-assessment-${linkToken}`, res.attemptId);
      if (res.attemptKey) rememberHireAttemptKey(res.attemptId, res.attemptKey);
      setTotal(res.total);
      sessionStartRef.current = Date.now();
      forensics.setSessionStart(sessionStartRef.current);
      timelineRef.current = [];
      applyTurn(res.turn as Turn);
      setPhase("live");
      setSlow(false);
      document.documentElement.requestFullscreen?.().catch(() => {});
    },
    onError: (e: Error) => {
      setSlow(false);
      toast.error(`${e.message || "Could not start the assessment"} — tap to retry`);
    },
  });

  const submit = useMutation({
    retry: false,
    mutationFn: () =>
      withTimeout(
        fnSubmitTurn({
          data: {
            attemptId,
            turnId: turn?.id ?? "",
            answer,
            code:turn?.kind === "coding"?code:undefined,
            codeLanguage:turn?.kind === "coding"?codeLanguage:undefined,
            responseMs: Date.now() - startedAt.current,
            signals: { ...proctor.current, ...(forensics.flush() as unknown as Record<string, number>) },
            testResults: testOut,
          },
        }),
        90000,
        "Next question",
      ),
    onSuccess: (res) => {
      setSlow(false);
      if (res.done) {
        if (turn)
          setTranscript((prev) => [
            ...prev.filter((x) => x.idx !== turn.idx),
            { idx: turn.idx, question: turn.question, answer },
          ]);
        void finalize.mutate();
      }
      else applyTurn(res.turn as Turn);
    },
    onError: (e: Error) => {
      setSlow(false);
      toast.error(`${e.message || "Could not submit that answer"} — tap submit to retry`);
    },
  });

  const finalize = useMutation({
    mutationFn: async () => {
      while(observationQueue.current.length){const batch=observationQueue.current.slice(0,25);await fnIngestObservations({data:{attemptId,events:batch}});observationQueue.current.splice(0,batch.length);}
      setPhase("processing");
      return fnFinalizeAttempt({
        data: {
          attemptId,
          proctor: { ...proctor.current },
          mode,
          evidence: evidenceRef.current,
          timeline: timelineRef.current,
          correlations: forensics.getCorrelations(),
        },
      });
    },
    onSuccess: () => {
      camStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      document.exitFullscreen?.().catch(() => {});
      localStorage.removeItem(`pie-assessment-${linkToken}`);
      setPhase("done");
    },
    onError: () => {
      toast.error("Report generation failed");
      setPhase("live");
    },
  });

  const waiting = start.isPending || submit.isPending;

  const terminate = useMutation({
    retry: 2,
    mutationFn: (reason: string) => {
      setTermReason(reason);
      setPhase("processing");
      return fnTerminateAttempt({
        data: {
          attemptId,
          proctor: { ...proctor.current },
          mode,
          reason,
          evidence: evidenceRef.current,
          timeline: timelineRef.current,
          correlations: forensics.getCorrelations(),
        },
      });
    },
    onSuccess: () => {
      camStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      document.exitFullscreen?.().catch(() => {});
      setPhase("terminated");
    },
    onError: () => {
      camStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      document.exitFullscreen?.().catch(() => {});
      setPhase("terminated");
      toast.error("Your assessment has stopped, but the report could not be saved. Please retry saving it.");
    },
  });

  // Observations are retained for recruiter review, never automatic disqualification.
  useEffect(() => {
    if (!deadlineAt || phase !== "live") return;
    const tick = () => setRoundRemaining(Math.max(0, Math.ceil((Date.parse(deadlineAt) - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadlineAt, phase]);
  const expiredSubmit = useRef(false);
  useEffect(() => {
    if (phase === "live" && deadlineAt && Date.now() >= Date.parse(deadlineAt) && !expiredSubmit.current && !submit.isPending) {
      expiredSubmit.current = true;
      if (turn) submit.mutate(); else finalize.mutate();
    }
  }, [roundRemaining, phase, deadlineAt, turn, submit, finalize]);

  async function resumeSaved() {
    try {
      const result = await fnResumeAttempt({ data: {attemptId: resumeId} });
      if (result.linkToken !== linkToken) throw new Error("This session belongs to a different invitation.");
      if (result.status !== "in_progress") {setPhase("done");return;}
      setMonitoringConsent(true);setEvidenceConsent(result.evidenceConsent??false);
      setAttemptId(result.attemptId);setDeadlineAt(result.deadlineAt ?? "");setTotal(result.total);
      observationQueue.current.push({event_key:crypto.randomUUID(),observed_at:new Date().toISOString(),kind:"assessmentRefresh",source:"browser",confidence:null,duration_ms:0,severity:"low",detail:"Assessment resumed in the original browser; original deadline retained."});
      if (result.turn) applyTurn(result.turn as Turn);
      setPhase("live");
    } catch (e) {toast.error(e instanceof Error ? e.message : "Could not resume assessment");}
  }

  // per-question countdown; running out auto-submits whatever is written
  const timeLimit = Number((turn?.meta as { time_limit_sec?: number } | undefined)?.time_limit_sec ?? 0);
  const turnId = turn?.id ?? "";
  // remaining is scoped to the turn it was measured for, so a stale 0 from the previous
  // question can never auto-submit the freshly loaded one
  const remaining = countdown.turnId === turnId ? countdown.secs : timeLimit;
  useEffect(() => {
    if (phase !== "live" || !turn || !timeLimit) return;
    const tid = turn.id;
    setCountdown({ turnId: tid, secs: timeLimit });
    const id = setInterval(() => {
      setCountdown((c) =>
        c.turnId !== tid ? c : c.secs <= 1 ? (clearInterval(id), { turnId: tid, secs: 0 }) : { turnId: tid, secs: c.secs - 1 },
      );
    }, 1000);
    return () => clearInterval(id);
  }, [phase, turn, timeLimit]);

  const autoSubmitted = useRef("");
  useEffect(() => {
    if (phase !== "live" || !turn || !timeLimit) return;
    if (countdown.turnId !== turn.id) return; // countdown not started for this turn yet
    if (remaining === 0 && autoSubmitted.current !== turn.id && !submit.isPending) {
      autoSubmitted.current = turn.id;
      toast.warning("Time is up for this question — submitting your current answer");
      submit.mutate();
    }
  }, [remaining, countdown.turnId, phase, turn, timeLimit, submit]);

  useEffect(() => {
    return () => {
      audioElRef.current?.pause();
      stopRecorder(recorderRef);
    };
  }, []);

  // watchdog: surface a "still working / auto-retrying" state instead of a silent hang
  useEffect(() => {
    if (!waiting) {
      setSlow(false);
      return;
    }
    const t = setTimeout(() => setSlow(true), 9000);
    return () => clearTimeout(t);
  }, [waiting]);


  const speakReqRef = useRef(0);
  const speakUrlRef = useRef<string | null>(null);
  const recordingRef = useRef(false);
  const speakWatchdogRef = useRef<number | null>(null);
  const [voiceFallback, setVoiceFallback] = useState("");

  /** Fire-and-forget telemetry so recruiters can see exactly how voice behaved. */
  const voiceLog = useCallback(
    (stage: string, state: string, message = "", detail: Record<string, unknown> = {}) => {
      if (!attemptId) return;
      void fnLogVoiceEvent({
        data: {
          attemptId,
          stage,
          state,
          message: message.slice(0, 500),
          detail: { ...detail, ua: navigator.userAgent.slice(0, 160) },
        },
      }).catch(() => null);
    },
    [attemptId],
  );

  const stopSpeaking = useCallback(() => {
    speakReqRef.current += 1;
    if (speakWatchdogRef.current) {
      window.clearTimeout(speakWatchdogRef.current);
      speakWatchdogRef.current = null;
    }
    const el = audioElRef.current;
    if (el) {
      el.onended = null;
      el.onerror = null;
      el.ontimeupdate = null;
      el.pause();
      el.src = "";
    }
    audioElRef.current = null;
    if (speakUrlRef.current) {
      URL.revokeObjectURL(speakUrlRef.current);
      speakUrlRef.current = null;
    }
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    async (text: string, attempt = 1): Promise<void> => {
      if (!text.trim()) return;
      // never talk over the candidate
      if (recordingRef.current) return;
      // cancel anything already playing / in flight
      stopSpeaking();
      const req = speakReqRef.current;
      setSpeaking(true);
      setVoiceFallback("");
      voiceLog("playback", attempt > 1 ? "retrying" : "requested", "", { attempt });

      const retryOr = async (reason: string) => {
        if (req !== speakReqRef.current) return;
        voiceLog("playback", "failed", reason, { attempt });
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 700 * attempt));
          if (req !== speakReqRef.current) return;
          await speak(text, attempt + 1);
          return;
        }
        setSpeaking(false);
        setVoiceFallback(
          "Voice is unavailable right now — read the question above and type your answer instead.",
        );
        voiceLog("playback", "fallback_text", reason, { attempt });
        toast.warning("Voice is unavailable — the question is on screen, please type your answer.");
      };

      try {
        const res = await fnSpeakQuestion({ data: { text: text.slice(0, 1200) } });
        if (req !== speakReqRef.current) return; // superseded
        if (!res.audio) {
          await retryOr(res.error || "No audio returned");
          return;
        }
        // decode base64 -> blob (data: URLs of this size stall in some browsers)
        const bin = atob(res.audio);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
        speakUrlRef.current = url;

        const el = new Audio(url);
        el.preload = "auto";
        audioElRef.current = el;

        const finish = () => {
          if (req !== speakReqRef.current) return;
          if (speakWatchdogRef.current) {
            window.clearTimeout(speakWatchdogRef.current);
            speakWatchdogRef.current = null;
          }
          setSpeaking(false);
          if (speakUrlRef.current === url) {
            URL.revokeObjectURL(url);
            speakUrlRef.current = null;
          }
          voiceLog("playback", "ended");
        };
        el.onended = finish;
        el.onerror = () => {
          if (req !== speakReqRef.current) return;
          stopSpeaking();
          void retryOr("Audio element error while decoding the question");
        };

        // session watchdog: reset and retry if audio makes no progress for 6s
        const armWatchdog = () => {
          if (speakWatchdogRef.current) window.clearTimeout(speakWatchdogRef.current);
          speakWatchdogRef.current = window.setTimeout(() => {
            if (req !== speakReqRef.current || audioElRef.current !== el) return;
            const stuck = el.currentTime === 0 || (el.paused && !el.ended);
            if (!stuck) {
              armWatchdog();
              return;
            }
            voiceLog("playback", "watchdog_reset", "Audio stalled with no progress", {
              currentTime: el.currentTime,
              paused: el.paused,
            });
            stopSpeaking();
            void retryOr("Audio stalled");
          }, 6000);
        };
        el.ontimeupdate = armWatchdog;
        armWatchdog();

        try {
          await el.play();
          voiceLog("playback", "playing");
        } catch (err) {
          // autoplay blocked — don't trap the candidate
          const msg = err instanceof Error ? `${err.name}: ${err.message}` : "Playback blocked";
          stopSpeaking();
          voiceLog("playback", "autoplay_blocked", msg, { attempt });
          setVoiceFallback(
            "Your browser blocked autoplay. Tap \u201cPlay question\u201d to hear it, or read it above and type your answer.",
          );
        }
      } catch (err) {
        await retryOr(err instanceof Error ? err.message : "Voice request failed");
      }
    },
    [stopSpeaking, voiceLog],
  );

  useEffect(() => stopSpeaking, [stopSpeaking]);

  // never let the AI voice and the candidate's mic run at the same time
  useEffect(() => {
    recordingRef.current = recording;
    if (recording) stopSpeaking();
  }, [recording, stopSpeaking]);

  const startRecording = useCallback(async () => {
    if (recordingRef.current || transcribing) return;
    stopSpeaking();
    try {
      const stream = camStreamRef.current ?? await navigator.mediaDevices.getUserMedia({ audio: true });
      wavRecorder.current = await createWavRecorder(stream, async (file) => {
        retainedAudio.current.push(file);
        setTranscribing(true);
        try {
          const response = await postHireAssessmentTranscribe(attemptId, file);
          const text = await readTranscript(response, () => {});
          if (text.trim()) setAnswer((a) => a.trim() ? `${a.trim()} ${text}` : text);
          retainedAudio.current = retainedAudio.current.filter((f) => f !== file);
          voiceLog("transcription", "ok", "", {chars:text.length});
        } catch (e) {
          const message = e instanceof Error ? e.message : "Transcription failed";
          setVoiceFallback(message);toast.error(message);
          throw e;
        } finally { setTranscribing(false); }
      });
      stream.getAudioTracks().forEach((track) => track.addEventListener("ended", () => {
        void wavRecorder.current?.stop().catch(() => {});setRecording(false);recordingRef.current=false;
        setVoiceFallback("Microphone recording was interrupted. Your captured audio is retained.");
      }, {once:true}));
      recordingRef.current=true;setRecording(true);setPaused(false);setVoiceFallback("");
      voiceLog("recording", "started");
    } catch (e) {setVoiceFallback(e instanceof Error ? e.message : "Microphone unavailable");toast.error("Microphone access is needed to record an answer");}
  }, [stopSpeaking, voiceLog, attemptId, transcribing]);

  const stopRecording = useCallback(() => {
    recordingRef.current=false;setRecording(false);setPaused(false);
    void wavRecorder.current?.stop().catch(() => {});
    wavRecorder.current=null;
    voiceLog("recording", "stopped");
  }, [voiceLog]);

  // speak each new question aloud in voice mode
  useEffect(() => {
    if (phase !== "live" || !voiceMode || !turn || turn.kind === "coding") return;
    if (spokenRef.current === turn.id) return;
    spokenRef.current = turn.id;
    void speak(turn.question);
  }, [phase, voiceMode, turn, speak]);

  function applyTurn(t: Turn) {
    setTranscript((prev) =>
      turn ? [...prev.filter((x) => x.idx !== turn.idx), { idx: turn.idx, question: turn.question, answer }] : prev,
    );
    setTurn(t);
    setCodeLanguage((t.meta as {code_language?:string})?.code_language ?? "javascript");
    setAnswer("");
    setTestOut({ passed: 0, total: 0, details: "" });
    const meta = (t.meta ?? {}) as { starter_code?: string };
    setCode(meta.starter_code ?? "");
    startedAt.current = Date.now();
  }

  function trackTyping(e: React.KeyboardEvent) {
    bump("keystrokes");
    lastKeyAtRef.current = Date.now();
    forensics.onKey(e.key);
    if (e.key === "Backspace") bump("backspaces");
    if ((e.ctrlKey || e.metaKey) && ["v", "c"].includes(e.key.toLowerCase())) bump("typingAnomalies");
  }

  if (interview.isLoading) {
    return (
      <Center>
        <div className="space-y-4">
          <AiProcessing label="Verifying assessment link" />
          <p className="text-center text-xs text-muted-foreground">
            Taking too long?{" "}
            <button type="button" onClick={() => interview.refetch()} className="font-semibold text-primary underline">
              Tap to retry
            </button>
          </p>
        </div>
      </Center>
    );
  }
  if (interview.isError) {
    return (
      <Center>
        <div role="alert" className="panel max-w-md p-8 text-center">
          <AlertTriangle className="mx-auto size-8 text-primary" aria-hidden="true" />
          <h1 className="mt-4 text-lg font-semibold text-foreground">We couldn't open this assessment</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {(interview.error as Error).message || "This assessment link is not valid."} Check that you copied the full link, or ask your recruiter for a new one.
          </p>
          <Button className="mt-5" variant="outline" onClick={() => interview.refetch()}>Try again</Button>
        </div>
      </Center>
    );
  }

  const brief = interview.data;
  if (!brief?.interview) {
    return (
      <Center>
        <div role="alert" className="panel max-w-md p-8 text-center">
          <AlertTriangle className="mx-auto size-8 text-primary" aria-hidden="true" />
          <h1 className="mt-4 text-lg font-semibold text-foreground">This assessment link isn't valid</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Check the complete invitation link with your recruiter.
          </p>
        </div>
      </Center>
    );
  }
  const iv = brief.interview;
  const job = brief.job;
  const skillList = brief.skill_list;
  const meta = (turn?.meta ?? {}) as { tests?: Array<{args:unknown[];expected:unknown}> };

  return (
    <div className="relative min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 grid-bg opacity-50" aria-hidden />
      <header className="relative z-10 border-b border-border/70 px-6 py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-4">
          {phase === "live" && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="font-mono tabular-nums">
                Question {turn?.idx ?? 1} of {total}
              </span>
              {!!timeLimit && (
                <span
                  role="timer"
                  aria-label="Time left for this question"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono tabular-nums ${
                    remaining <= 30 ? "border-primary bg-primary/10 text-primary" : "border-border"
                  }`}
                >
                  <Timer className="size-3.5" aria-hidden="true" /> {fmt(remaining)}
                  <span className="sr-only" role="status" aria-live="polite">
                    {remaining <= 10 ? "10 seconds left" : remaining <= 30 ? "30 seconds left" : remaining <= 60 ? "1 minute left" : ""}
                  </span>
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${
                  flags ? "border-primary/60 text-primary" : "border-border"
                }`}
              >
                <ShieldCheck className="size-3.5" />{" "}
                {strikes ? `${strikes} observations recorded` : "Proctoring active"}
              </span>
            </div>
          )}
          {phase !== "live" && <ThemeToggle />}
          </div>
        </div>
      </header>

      <main className={`relative z-10 mx-auto px-4 py-6 sm:px-6 sm:py-10 ${phase === "live" ? "max-w-7xl" : "max-w-3xl"}`}>
        {phase === "intake" && <div className="mx-auto mb-4 flex max-w-3xl flex-wrap items-center gap-3">
        {resumeId && <Button compact onClick={() => void resumeSaved()}>Resume saved assessment</Button>}
        <Button compact variant="outline" onClick={() => void checkEnvironment()}>Check display environment</Button>
        <p className="text-xs text-muted-foreground" role="status">{environment}</p>
      </div>}
      {phase === "intake" && intakeStep !== 4 && (
          <div className="panel p-8">
            <p className="text-xs font-medium uppercase tracking-wide text-primary">AI first-round assessment</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{iv.title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {iv.question_count} adaptive AI questions ·{" "}
              {DOMAIN_LABEL[normaliseDomain((iv as { domain?: string | null }).domain)]} track ·{" "}
              {normaliseDomain((iv as { domain?: string | null }).domain) === "technology"
                ? "technical + behavioural"
                : "spoken interview with live cross-questions"}{" "}
              · continuous authenticity analysis.
            </p>

            <p className="mt-6 text-sm font-medium text-foreground" aria-live="polite">
              Step {intakeStep + 1} of 4: {["Your details", "Screening", "CV upload", "Camera and screen"][intakeStep]}
            </p>
            <ol className="mt-3 grid grid-cols-4 gap-2" aria-label="Steps">
              {["Your details", "Screening", "CV upload", "Camera & screen"].map((label, i) => (
                <li key={label}>
                  <button
                    type="button"
                    disabled={i > intakeStep && !Array.from({ length: i }, (_, k) => stepValid(k)).every(Boolean)}
                    onClick={() => setIntakeStep(i)}
                    aria-current={i === intakeStep ? "step" : undefined}
                    aria-label={`Step ${i + 1}: ${label}${i < intakeStep ? " (done)" : ""}`}
                    className="w-full text-left disabled:cursor-not-allowed"
                  >
                    <span className={`block h-1.5 rounded-full transition ${i <= intakeStep ? "bg-primary" : "bg-secondary"}`} />
                    <span className={`mt-2 flex items-center gap-1.5 text-xs font-semibold ${i === intakeStep ? "text-foreground" : "text-muted-foreground"}`}>
                      <span className={`flex size-5 items-center justify-center rounded-full text-xs ${i < intakeStep ? "bg-primary text-primary-foreground" : i === intakeStep ? "border border-primary text-primary" : "border border-border"}`}>
                        {i < intakeStep ? <Check className="size-3" aria-hidden="true" /> : i + 1}
                      </span>
                      <span className="hidden sm:inline">{label}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            {intakeStep === 0 && (<>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Input label="Full name" required autoComplete="name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} error={form.name.trim() && form.name.trim().length < 2 ? "Enter your full name." : ""} />
              <Input label="Email" required type="email" autoComplete="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} error={form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email) ? "Enter a valid email, like name@example.com." : ""} />
              <Input label="Phone" required type="tel" autoComplete="tel" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} error={form.phone.trim() && form.phone.trim().length < 6 ? "Enter at least 6 digits." : ""} />
              <Input
                label="Years of experience"
                inputMode="decimal"
                value={form.experience}
                onChange={(v) => setForm({ ...form, experience: v.replace(/[^\d.]/g, "") })}
              />
            </div>

            {job && (
              <div className="mt-6 rounded-xl border border-border bg-secondary/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-primary">
                      The role you are being assessed for
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {job.title}
                      {job.company ? ` · ${job.company}` : ""}
                      {job.location ? ` · ${job.location}` : ""}
                    </p>
                  </div>
                  <Button type="button" variant="outline" size="sm" compact aria-expanded={showJd} onClick={() => setShowJd((v) => !v)}>
                    {showJd ? "Hide full JD" : "Read the full job description"}
                  </Button>
                </div>
                {!!job.responsibilities.length && (
                  <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                    {job.responsibilities.slice(0, 4).map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                )}
                {showJd && (
                  <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-background/60 p-3 font-mono text-xs leading-relaxed text-muted-foreground">
                    {job.jd_text}
                  </pre>
                )}
              </div>
            )}
            </>)}

            {intakeStep === 1 && (<>
            <p className="mt-8 text-xs font-medium uppercase tracking-wide text-primary">
              Screening details: asked once, before the AI interview
            </p>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <Input
                label="Total experience (years)"
                inputMode="decimal"
                value={screening.total_experience}
                onChange={(v) =>
                  setScreening({ ...screening, total_experience: v.replace(/[^\d.]/g, "").slice(0, 5) })
                }
              />
              <Input
                label="Current company"
                autoComplete="organization"
                value={screening.current_company}
                onChange={(v) => setScreening({ ...screening, current_company: v })}
              />
              <Input
                label="Current CTC"
                required
                value={screening.current_ctc}
                onChange={(v) => setScreening({ ...screening, current_ctc: v })}
              />
              <Input
                label="Expected CTC"
                required
                value={screening.expected_ctc}
                onChange={(v) => setScreening({ ...screening, expected_ctc: v })}
              />
              <Input
                label="Notice period"
                required
                hint="For example: 30 days, or Immediate"
                value={screening.notice_period}
                onChange={(v) => setScreening({ ...screening, notice_period: v })}
              />
              <Input
                label="Current location"
                autoComplete="address-level2"
                value={screening.current_location}
                onChange={(v) => setScreening({ ...screening, current_location: v })}
              />
            </div>

            {!!skillList.length && (
              <>
                <p className="mt-6 text-xs font-medium uppercase tracking-wide text-primary">
                  Years of hands-on experience per required skill
                </p>
                <div className="mt-3 grid gap-3 md:grid-cols-3">
                  {skillList.map((s) => (
                    <Input
                      key={s}
                      label={s}
                      inputMode="decimal"
                      value={skillYears[s] ?? ""}
                      onChange={(v) =>
                        setSkillYears({ ...skillYears, [s]: v.replace(/[^\d.]/g, "").slice(0, 4) })
                      }
                    />
                  ))}
                </div>
              </>
            )}
            </>)}

            {intakeStep === 2 && (<>
            <p className="mt-8 text-xs font-medium uppercase tracking-wide text-primary">
              Upload your CV. The AI tailors questions to your real experience.
            </p>
            <div className="mt-3 rounded-xl border border-border bg-secondary/20 p-4">
              <input
                type="file"
                aria-label="Upload your CV (PDF, DOCX or TXT)"
                accept={JD_ACCEPT}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setCv({ name: file.name, text: "", busy: true, error: "" });
                  setCvStatus({
                    stage: "Reading the document text…",
                    method: "",
                    notes: [],
                    fields: null,
                    issues: {},
                  });
                  try {
                    const report = await extractTextWithReport(file);
                    const text = report.text;
                    setCv({ name: file.name, text, busy: false, error: "" });
                    // Auto-fill the intake form from the résumé so nothing is retyped.
                    const parsed = parseResume(text);
                    setCvStatus({
                      stage: "done",
                      method:
                        report.method === "ocr"
                          ? "OCR (scanned PDF)"
                          : report.method === "text-layer"
                            ? "PDF text layer"
                            : report.method === "docx"
                              ? "DOCX text"
                              : "Plain text",
                      notes: report.notes,
                      fields: parsed,
                      issues: resumeParseIssues(parsed, text),
                    });
                    const filled: string[] = [];
                    setForm((f) => {
                      const next = { ...f };
                      if (parsed.name && !f.name.trim()) {
                        next.name = parsed.name;
                        filled.push("name");
                      }
                      if (parsed.email && !f.email.trim()) {
                        next.email = parsed.email;
                        filled.push("email");
                      }
                      if (parsed.phone && !f.phone.trim()) {
                        next.phone = parsed.phone;
                        filled.push("phone");
                      }
                      return next;
                    });
                    if (parsed.company) {
                      setScreening((s) =>
                        s.current_company.trim() ? s : { ...s, current_company: parsed.company },
                      );
                      filled.push("current company");
                    }
                    toast.success(
                      filled.length
                        ? `CV analysed — ${filled.join(", ")} filled in from your résumé. Please check them.`
                        : "CV analysed — your interview will be tailored to it",
                    );
                  } catch (err) {
                    setCv({
                      name: file.name,
                      text: "",
                      busy: false,
                      error: (err as Error).message || "Could not read this file",
                    });
                    setCvStatus({
                      stage: "failed",
                      method: "",
                      notes: [(err as Error).message || "Could not read this file"],
                      fields: null,
                      issues: {},
                    });
                  }
                }}
                className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border file:border-primary/50 file:bg-primary/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-primary"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Required. PDF, DOCX or TXT. Your questions are tailored to it and your report includes a CV-vs-JD fit
                analysis.
              </p>
              {cv.busy && (
                <p role="status" className="mt-2 text-xs text-primary">
                  {cvStatus.stage || "Reading your CV…"} (scanned PDFs run OCR and can take ~20s)
                </p>
              )}
              {cv.error && <p role="alert" className="mt-2 text-xs font-medium text-destructive-text">{cv.error} Try a different file, or a PDF with selectable text.</p>}
              {!!cv.text && cv.text.trim().length < 80 && (
                <p role="alert" className="mt-2 text-xs font-medium text-destructive-text">
                  We could only read {cv.text.trim().length} characters from this file. Upload a CV with more readable text to continue.
                </p>
              )}
              {!!cv.text && (
                <>
                  <p role="status" className="mt-2 text-xs text-foreground">
                    <Check className="mr-1 inline size-3.5 text-primary" aria-hidden="true" /> {cv.name} · {cv.text.length.toLocaleString()} characters ready · read via{" "}
                    {cvStatus.method || "text"}
                  </p>
                  {cvStatus.fields && (
                    <div className="mt-3 rounded-lg border border-border bg-background/50 p-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-primary">
                        Résumé parsing preview — check before you start
                      </p>
                      <div className="mt-2 grid gap-2 md:grid-cols-2">
                        {(
                          [
                            ["Name", cvStatus.fields.name],
                            ["Email", cvStatus.fields.email],
                            ["Phone", cvStatus.fields.phone],
                            ["Current company", cvStatus.fields.company],
                          ] as const
                        ).map(([label, value]) => (
                          <div key={label} className="text-xs">
                            <span className="text-muted-foreground">{label}: </span>
                            {value ? (
                              <span className="font-semibold text-foreground">{value}</span>
                            ) : (
                              <span className="font-semibold text-primary">not detected</span>
                            )}
                            {!value && cvStatus.issues[label] && (
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {cvStatus.issues[label]}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                      {!!cvStatus.notes.length && (
                        <ul className="mt-3 list-disc pl-4 text-xs text-muted-foreground">
                          {cvStatus.notes.map((n) => (
                            <li key={n}>{n}</li>
                          ))}
                        </ul>
                      )}
                      <p className="mt-3 text-xs text-muted-foreground">
                        Anything missing or wrong? Edit your details in the earlier steps. Your typed
                        values always win.
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
            </>)}
            {intakeStep === 3 && (<>

            <div className="mt-6 rounded-xl border border-primary/40 bg-primary/10 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-primary">Interview mode</p>
              <p className="mt-2 text-sm font-semibold text-foreground">
                Video, audio and text are required
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Camera frames are processed on your device for visible phone objects and approximate face/head/eye position. These checks are not validated identity or cheating verification. Microphone audio is used for your recorded answers, not reliable speaker identification.
              </p>
            </div>

            <div className="mt-4 space-y-3 border-y border-border py-4 text-sm">
              <p>Tab/focus changes, fullscreen exits, screen-share interruptions, connection changes and code editing events are recorded for recruiter review. Natural glances are not proof of cheating. A webcam cannot see off-camera phones or verify every monitor.</p>
              <p className="text-xs text-muted-foreground">Observations and optional screenshots are available to authorized recruiters for {engineSettings(brief.interview.engine_settings).retention_days} days. No biometric identity template is stored. Vision accuracy and false-positive rates have not yet been measured.</p>
              <label className="flex items-start gap-2"><input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" aria-label="Consent to assessment monitoring" checked={monitoringConsent} onChange={e=>setMonitoringConsent(e.target.checked)} />I consent to camera-based checks, microphone answers, screen sharing and assessment activity monitoring.</label>
              <label className="flex items-start gap-2"><input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" aria-label="Consent to evidence screenshots" checked={evidenceConsent} onChange={e=>setEvidenceConsent(e.target.checked)} />I also consent to timestamped camera screenshots for recruiter review (optional).</label>
            </div>
            <p className="mt-8 text-xs font-medium uppercase tracking-wide text-primary">
              Proctoring check: both are required
            </p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() => void enableCamera()}
                className={`flex min-h-14 items-center gap-3 rounded-xl border p-4 text-left transition ${
                  camOk ? "border-primary/60 bg-primary/10" : "border-border hover:border-primary/40"
                }`}
              >
                <Camera className="size-4 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold text-foreground">
                  {camOk ? "Camera & mic enabled" : "Enable camera & microphone"}
                </span>
                {camOk && <Check className="ml-auto size-4 text-primary" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => void enableScreenShare()}
                className={`flex min-h-14 items-center gap-3 rounded-xl border p-4 text-left transition ${
                  screenOk ? "border-primary/60 bg-primary/10" : "border-border hover:border-primary/40"
                }`}
              >
                <MonitorUp className="size-4 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold text-foreground">
                  {screenOk ? "Screen sharing active" : "Share your entire screen"}
                </span>
                {screenOk && <Check className="ml-auto size-4 text-primary" aria-hidden="true" />}
              </button>
            </div>
            <video
              ref={camPreviewRef}
              muted
              playsInline
              className={`mt-3 aspect-video w-full rounded-lg border border-border object-contain bg-secondary ${camOk ? "" : "hidden"}`}
            />
            <p className="mt-3 text-xs text-foreground/80">
              This assessment runs in fullscreen with a fixed overall timer. Tab switching,
              fullscreen exits, pasted content and screen-sharing interruptions are recorded.{" "}
              <span className="font-semibold text-primary">
                Observations are reviewed by the recruiter, not automatic disqualification
              </span>{" "}
              with the final assessment report.
            </p>

            {(() => {
              const missing: string[] = [];
              if (!stepValid(0)) missing.push("your name, email and phone (step 1)");
              if (!stepValid(1)) missing.push("current CTC, expected CTC and notice period (step 2)");
              if (!stepValid(2)) missing.push("your CV (step 3)");
              if (!monitoringConsent) missing.push("the monitoring consent box");
              if (!camOk) missing.push("camera and microphone access");
              if (!screenOk) missing.push("screen sharing");
              return missing.length ? (
                <p id="enter-hint" role="status" className="mt-6 rounded-lg border border-border bg-secondary/20 px-3 py-2 text-xs text-muted-foreground">
                  To continue, finish: {missing.join(", ")}.
                </p>
              ) : (
                <p id="enter-hint" role="status" className="mt-6 text-xs font-medium text-foreground">Everything is ready. You can enter the assessment.</p>
              );
            })()}
            <Button
              size="lg"
              className="mt-3 w-full"
              aria-describedby="enter-hint"
              loading={start.isPending}
              disabled={
                cv.busy ||
                cv.text.trim().length < 80 ||
                !monitoringConsent ||
                !camOk ||
                !screenOk ||
                form.name.trim().length < 2 ||
                !/^\S+@\S+\.\S+$/.test(form.email) ||
                form.phone.trim().length < 6 ||
                !screening.current_ctc.trim() ||
                !screening.expected_ctc.trim() ||
                !screening.notice_period.trim()
              }
              onClick={() => setIntakeStep(4)}
            >
              {start.isPending ? "Initialising AI interviewer…" : "Enter assessment"}
            </Button>
            <Button type="button" variant="ghost" className="mt-2 w-full" onClick={() => setIntakeStep(2)}>
              Back
            </Button>
            </>)}
            {intakeStep < 3 && (
              <>
              {!stepValid(intakeStep) && !cv.busy && (
                <p id="step-hint" role="status" className="mt-6 text-xs text-muted-foreground">
                  {intakeStep === 0
                    ? "Add your full name, a valid email and a phone number to continue."
                    : intakeStep === 1
                      ? "Current CTC, expected CTC and notice period are required."
                      : "Upload a CV with readable text to continue."}
                </p>
              )}
              <div className="mt-4 flex gap-3">
                {intakeStep > 0 && (
                  <Button type="button" variant="outline" size="lg" className="flex-1" onClick={() => setIntakeStep(intakeStep - 1)}>
                    Back
                  </Button>
                )}
                <Button
                  size="lg"
                  className="flex-[2]"
                  aria-describedby={!stepValid(intakeStep) ? "step-hint" : undefined}
                  disabled={!stepValid(intakeStep) || cv.busy}
                  onClick={() => setIntakeStep(intakeStep + 1)}
                >
                  {intakeStep === 2 && !cv.text ? "Upload your CV to continue" : "Continue"}
                </Button>
              </div>
              </>
            )}
            {start.isPending && slow && (
              <p role="status" className="mt-3 text-center text-xs text-primary">
                The AI interviewer is taking longer than usual — retrying automatically
                {start.failureCount > 0 ? ` (attempt ${start.failureCount + 1} of 3)` : ""}…
              </p>
            )}
            {start.isError && !start.isPending && (
              <Button type="button" variant="outline" className="mt-3 w-full" onClick={() => setIntakeStep(4)}>
                Retry starting the assessment
              </Button>
            )}
          </div>
        )}

        {phase === "intake" && intakeStep === 4 && <>
          <InterviewWelcome name={form.name.trim()} questions={iv.question_count} minutes={iv.duration_min ?? 30} pending={start.isPending} onBegin={introduction => start.mutate(introduction)} onBack={() => setIntakeStep(3)} />
          {start.isError && <p role="alert" className="text-sm text-destructive-text">Couldn't start the interview. Submit your introduction again.</p>}
        </>}
        {phase === "live" && turn && (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <aside className="space-y-4 lg:sticky lg:top-6">
            <div className="relative overflow-hidden rounded-lg border border-border bg-secondary">
            <video
              ref={videoRef}
              muted
              playsInline
              aria-label="Your live camera"
              className="aspect-[4/3] w-full object-contain"
            />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-md bg-background/90 px-3 py-1.5 text-xs text-foreground"><Camera className="size-3.5 text-primary" aria-hidden="true" /> Your live camera</span>
            </div>
            <div className="panel flex flex-wrap items-center gap-3 p-4 text-xs text-foreground">
              <Camera className="size-4 text-primary" /> Video behaviour analysis active
              <Mic className="size-4 animate-pulse text-primary" /> Voice tone, rhythm and hesitation sampling
              active
            </div>

            <div className="panel p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" />
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  Live anti-cheat monitor
                </p>
                <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-foreground">
                  <span className="ai-pulse size-2 rounded-full bg-primary" aria-hidden="true" />
                  {flags ? `${flags} violations` : "clean"} · {evidenceCount} evidence photo
                  {evidenceCount === 1 ? "" : "s"} · {strikes} observation
                  {strikes === 1 ? "" : "s"} recorded
                </span>
              </div>
              <div role="progressbar" aria-label="Observations recorded" aria-valuemin={0} aria-valuemax={STRIKE_LIMIT} aria-valuenow={Math.min(strikes, STRIKE_LIMIT)} className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${(strikes / STRIKE_LIMIT) * 100}%` }}
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                {[
                  ["Tab switches", signals.tabSwitches],
                  ["Fullscreen exits", signals.fullscreenExits],
                  ["Copy / paste", signals.pasteCount],
                  ["Window blur", signals.windowBlur],
                  ["Share stopped", signals.screenShareStops],
                  ["Split screen", signals.windowResizes],
                  ["Face off-screen", signals.presenceViolations],
                  ["2nd-device answers", signals.secondDeviceEvents],
                  ["Phone lookups", phoneSignals.phoneLookupEvents],
                  ["Lookup → answer", phoneSignals.lookupThenAnswerEvents],
                  ["Rhythm shifts", phoneSignals.rhythmShiftEvents],
                  ["LLM-style answers", phoneSignals.llmPhrasingEvents],
                ].map(([label, count]) => (
                  <div
                    key={label as string}
                    className={`rounded-lg border px-3 py-2 ${
                      (count as number) > 0 ? "border-primary/60 bg-primary/10" : "border-border"
                    }`}
                  >
                    <p className="font-mono text-lg font-bold text-foreground">{count as number}</p>
                    <p className="text-xs font-medium uppercase tracking-wide text-primary">{label as string}</p>
                  </div>
                ))}
              </div>
            </div>

            </aside>
            <div className="min-w-0 space-y-5">
            <div className="panel p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Adaptive question {turn.idx}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div role="progressbar" aria-label="Assessment progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={turn.idx} aria-valuetext={`Question ${turn.idx} of ${total}`} className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${(turn.idx / total) * 100}%` }}
                  />
                </div>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {turn.idx} of {total}
                </span>
              </div>
              <p
                className="mt-3 select-none whitespace-pre-wrap text-lg font-medium leading-relaxed text-foreground"
                onCopy={(e) => {
                  e.preventDefault();
                  bump("typingAnomalies", 1, "Tried to copy the question text");
                  toast.warning("Copying the question is disabled and has been recorded");
                }}
              >
                {turn.question}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Your answer is saved when you submit. The next question appears after that.
              </p>
              {turn.kind !== "coding" && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                  <button
                    type="button"
                    aria-pressed={voiceMode}
                    onClick={() => setVoiceMode((v) => !v)}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs ${
                      voiceMode ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"
                    }`}
                  >
                    <Volume2 className="size-3.5" /> Voice interview {voiceMode ? "on" : "off"}
                  </button>
                  {voiceMode && (
                    <>
                      <span
                        role="status"
                        aria-live="polite"
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                          speaking || transcribing
                            ? "border-primary bg-primary/10 text-primary"
                            : recording
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border text-foreground"
                        }`}
                      >
                        {speaking
                          ? "Step 1 · The AI interviewer is asking the question"
                          : recording
                            ? "Step 2 · Listening — speak your answer now"
                            : transcribing
                              ? "Step 3 · Writing down what you said"
                              : answer.trim()
                                ? "Step 4 · Review your answer, then submit"
                                : "Your turn — replay the question or start answering"}
                      </span>
                      <button
                        type="button"
                        onClick={() => void speak(turn.question)}
                        disabled={speaking}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-foreground disabled:opacity-50"
                      >
                        {speaking ? <Loader2 className="size-3.5 animate-spin" /> : <Volume2 className="size-3.5" />}
                        {speaking ? "AI is speaking…" : "Play question"}
                      </button>
                      <Button compact size="sm" disabled={transcribing && !recording} onClick={() => recording ? stopRecording() : void startRecording()}>
                        {recording ? <MicOff className="size-4" /> : <Mic className="size-4" />}
                        {recording ? "Stop recording" : transcribing ? "Transcribing…" : "Start recording"}
                      </Button>
                      {recording && <Button compact size="sm" variant="outline" onClick={() => { if(paused)wavRecorder.current?.resume();else wavRecorder.current?.pause();setPaused(!paused); }}>{paused ? "Resume recording" : "Pause recording"}</Button>}
                      {retainedAudio.current.length > 0 && <Button compact size="sm" variant="outline" onClick={() => {const file=retainedAudio.current[0];if(!file)return;const url=URL.createObjectURL(file);const a=document.createElement("a");a.href=url;a.download="recorded-answer.wav";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Save recording</Button>}
                      {!!voiceFallback && (
                        <p role="status" className="w-full rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs text-primary">
                          {voiceFallback}
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
              {!!timeLimit && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Time remaining for this question:{" "}
                  <span className={`font-mono tabular-nums ${remaining <= 30 ? "text-primary" : "text-foreground"}`}>
                    {fmt(remaining)}
                  </span>
                  . Your answer is submitted automatically when the timer ends.
                </p>
              )}
            </div>

            <p className="text-xs text-muted-foreground" role="status">{visionStatus}</p>
            {turn.kind === "coding" && <ClientOnly fallback={<p role="status" className="text-sm text-muted-foreground">Loading coding workspace…</p>}><Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Loading editor…</p>}><CodingEditor code={code} starter={(turn.meta as {starter_code?:string})?.starter_code ?? ""} functionName={(turn.meta as {function_name?:string})?.function_name ?? "solve"} tests={meta.tests ?? []} approvedLanguages={(turn.meta as {approved_languages?:string[]})?.approved_languages ?? ["javascript"]} selectedLanguage={codeLanguage} onLanguageChange={id=>{setCodeLanguage(id);setCode(starterForLanguage(id));}} editorOnly={!!(turn.meta as {editor_only?:boolean})?.editor_only} onObservation={(kind,detail)=>bump(kind,1,detail)} onChange={setCode} onKeyDown={trackTyping} onResults={setTestOut} /></Suspense></ClientOnly>}

            <div className="panel p-4 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/25">
              <label htmlFor="candidate-answer" className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Your answer</span>
                <span>Assessment time left: <span className="font-mono tabular-nums">{fmt(roundRemaining)}</span></span>
              </label>
              <textarea
                id="candidate-answer"
                value={answer}
                onKeyDown={trackTyping}
                onPaste={() => {
                  forensics.notePaste();
                  bump("pasteCount");
                }}
                onChange={(e) => {
                  forensics.onValue(e.target.value);
                  setAnswer(e.target.value);
                }}
                placeholder={
                  turn.kind === "coding"
                    ? "Explain your approach, complexity and trade-offs…"
                    : "Type your answer here, or use the voice interview above…"
                }
                className="h-40 w-full resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
              />
            </div>

            {voiceMode && turn.kind !== "coding" && (
              <div className="panel p-4">
                <div className="flex items-center gap-2">
                  <Volume2 className="size-4 text-primary" aria-hidden="true" />
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                    Live interview transcript
                  </p>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {transcript.length + 1} of {total} turns
                  </span>
                </div>
                <div className="mt-3 max-h-72 space-y-3 overflow-y-auto pr-1">
                  {transcript
                    .slice()
                    .sort((a, b) => a.idx - b.idx)
                    .map((t) => (
                      <div key={t.idx} className="rounded-lg border border-border bg-secondary/25 p-3">
                        <p className="text-xs font-semibold text-primary">AI · Q{t.idx}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{t.question}</p>
                        <p className="mt-2 text-xs font-semibold text-foreground">You</p>
                        <p className="mt-1 text-xs text-foreground/85">{t.answer || "(no answer)"}</p>
                      </div>
                    ))}
                  <div className="rounded-lg border border-primary/50 bg-primary/5 p-3">
                    <p className="text-xs font-semibold text-primary">AI · Q{turn.idx} (current)</p>
                    <p className="mt-1 text-xs text-muted-foreground">{turn.question}</p>
                    <p className="mt-2 text-xs font-semibold text-foreground">You</p>
                    <p className="mt-1 text-xs text-foreground/85">
                      {answer || (recording ? "listening…" : transcribing ? "transcribing…" : "—")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <Button
              size="lg"
              className="w-full"
              loading={submit.isPending}
              disabled={recording || transcribing || (turn.kind === "coding" ? !code.trim() : answer.trim().length < 5)}
              onClick={() => submit.mutate()}
            >
              {submit.isPending
                ? "AI is evaluating your response…"
                : turn.idx >= total
                  ? "Submit & generate intelligence report"
                  : "Submit answer"}
            </Button>
            {!submit.isPending && (recording || transcribing) && (
              <p role="status" className="text-center text-xs text-muted-foreground">
                {recording ? "Stop recording to review and submit your answer." : "Wait for transcription to finish, then review and submit."}
              </p>
            )}
            {!submit.isPending && !recording && !transcribing && turn.kind !== "coding" && answer.trim().length < 5 && (
              <p className="text-center text-xs text-muted-foreground">
                Type or record your answer (at least 5 characters). Submit turns on when it's ready.
              </p>
            )}
            {submit.isPending && slow && (
              <p role="status" className="text-center text-xs text-primary">
                Still generating the next question — retrying automatically
                {submit.failureCount > 0 ? ` (attempt ${submit.failureCount + 1} of 3)` : ""}…
              </p>
            )}
            {submit.isError && !submit.isPending && (
              <div role="alert" className="space-y-2">
                <p className="text-center text-sm text-destructive-text">We couldn't submit your answer. Nothing is lost: your answer is still here.</p>
                <Button type="button" variant="outline" className="w-full" onClick={() => submit.mutate()}>
                  Retry: your answer is preserved
                </Button>
              </div>
            )}
            </div>
          </div>
        )}

        {phase === "processing" && (
          <AiProcessing
            label={
              terminate.isPending
                ? "Closing the session and recording the integrity breach"
                : "Synthesising your Candidate Intelligence Report"
            }
          />
        )}

        {phase === "terminated" && (
          <div role="alert" className="panel border-primary/50 p-10 text-center">
            <AlertTriangle className="mx-auto size-10 text-primary" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">Assessment terminated</h2>
            <p className="mt-2 text-sm text-foreground/80">
              The proctoring engine detected disqualifying activity and stopped this assessment.
            </p>
            <p className="mt-3 rounded-lg border border-primary/40 bg-primary/10 p-3 text-xs text-foreground">
              {termReason || "Integrity rules were breached."}
            </p>
            {terminate.isError ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-destructive-text">The assessment has stopped. Your report has not been saved yet.</p>
                <Button type="button" onClick={() => terminate.mutate(termReason)} loading={terminate.isPending}>Retry saving report</Button>
              </div>
            ) : <p className="mt-4 text-xs text-muted-foreground">
              A Candidate Intelligence Report marking this attempt as a cheating incident has been sent to the
              recruiting team. You can close this window.
            </p>}
          </div>
        )}

        {phase === "done" && (
          <div role="status" className="panel p-10 text-center">
            <Check className="mx-auto size-10 text-success" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">Assessment complete</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Your responses have been analysed and a Candidate Intelligence Report has been delivered to the
              recruiting team. You can close this window.
            </p>
          </div>
        )}
      </main>

      {locked && phase === "live" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 px-6 backdrop-blur-md">
          <div role="alertdialog" aria-modal="true" aria-labelledby="lock-title" aria-describedby="lock-desc" className="panel max-w-md p-8 text-center">
            <AlertTriangle className="mx-auto size-9 text-primary" aria-hidden="true" />
            <h2 id="lock-title" className="mt-4 text-xl font-semibold tracking-tight text-foreground">Integrity violation recorded</h2>
            <p id="lock-desc" className="mt-2 text-sm text-foreground/80">
              You left the assessment window or exited fullscreen. This observation is recorded for recruiter review; it does not automatically disqualify you.
            </p>
            <Button size="lg" autoFocus className="mt-6 w-full" onClick={() => void resumeLockdown()}>
              Resume assessment in fullscreen
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="relative flex min-h-screen items-center justify-center px-6">{children}</div>;
}

function Input({
  label,
  value,
  onChange,
  required = false,
  error = "",
  hint,
  type,
  autoComplete,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  error?: string;
  hint?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: "decimal" | "numeric" | "text" | "tel" | "email";
}) {
  const id = useId();
  const note = error || hint;
  return (
    <div className="block">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
        {required && <span className="text-destructive-text" aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className="mt-1.5 h-11 w-full rounded-lg border border-border bg-secondary/40 px-3 text-sm text-foreground outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/25 aria-[invalid=true]:border-destructive"
      />
      {note && <p id={`${id}-note`} className={`mt-1 text-xs ${error ? "font-medium text-destructive-text" : "text-muted-foreground"}`}>{note}</p>}
    </div>
  );
}

export default CandidateAssessment;
