import { useEffect, useRef, useState } from 'react';
import { fnSpeakQuestion, fnTranscribeAnswer } from '@pie/api-client';
import { createWavRecorder } from '@pie/hire/utils/wav-recorder';
import { Mic, Square, Volume2 } from 'lucide-react';
import { Button, Textarea } from "@pie/ui";

export function InterviewWelcome({ name, questions, minutes, pending, onBegin, onBack }: {
  name: string; questions: number; minutes: number; pending: boolean; onBegin: (introduction: string) => void; onBack: () => void;
}) {
  const synthesize = fnSpeakQuestion;
  const transcribe = fnTranscribeAnswer;
  const [ready, setReady] = useState(true);
  const [introduction, setIntroduction] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const audio = useRef<HTMLAudioElement | null>(null);
  const audioUrl = useRef('');
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<Awaited<ReturnType<typeof createWavRecorder>> | null>(null);
  const active = useRef(true);
  const autoPlayed = useRef(false);
  const playWelcomeOnMount = useRef(playWelcome); // the first render's playWelcome, for the mount-only effect below
  const welcome = `Hello ${name}, welcome. I'm your interviewer today. We'll cover ${questions} adaptive questions over ${minutes} minutes. First, please introduce yourself: your current role, relevant experience and a recent project. We'll use your introduction alongside your CV and the job requirements to guide the questions.`;
  useEffect(() => {
    active.current = true;
    if (!autoPlayed.current) { autoPlayed.current = true; void playWelcomeOnMount.current(); }
    return () => {
      active.current = false;
      audio.current?.pause();
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
      void recorder.current?.stop().catch(() => {});
      stream.current?.getTracks().forEach(track => track.stop());
    };
  }, []);
  async function playWelcome() {
    setReady(true); setError(''); setSpeaking(true);
    try {
      if (!audio.current) {
        const result = await synthesize({ data: { text: welcome.slice(0, 1200) } });
        if (!active.current) return;
        if (!result.audio) throw new Error(result.error || 'Voice is unavailable. You can read the welcome and enter your introduction.');
        const bytes = Uint8Array.from(atob(result.audio), c => c.charCodeAt(0));
        audioUrl.current = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
        const player = new Audio(audioUrl.current);
        player.onended = () => { if (active.current) setSpeaking(false); };
        player.onerror = () => { if (active.current) { setSpeaking(false); setError('Audio could not play. Read the welcome or try Play welcome again.'); } };
        audio.current = player;
      }
      audio.current.currentTime = 0;
      await audio.current.play();
    } catch (e) { if (active.current) { setError(e instanceof Error ? e.message : 'Could not play the welcome'); setSpeaking(false); } }
  }
  async function recordIntroduction() {
    setError(''); audio.current?.pause(); setSpeaking(false);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorder.current = await createWavRecorder(stream.current, async file => {
        if (!active.current) return;
        setProcessing(true);
        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte);
          const result = await transcribe({ data: { audio: btoa(binary), mime: 'audio/wav' } });
          if (!active.current) return;
          if (result.error) throw new Error(result.error);
          setIntroduction(value => `${value} ${result.text}`.trim());
        } catch (e) { if (active.current) setError(e instanceof Error ? e.message : 'Could not transcribe your introduction'); }
        finally { if (active.current) setProcessing(false); }
      });
      setRecording(true);
    } catch { stream.current?.getTracks().forEach(track => track.stop()); setError('Microphone access is unavailable. You can type your introduction instead.'); }
  }
  async function stopRecording() {
    setRecording(false); setProcessing(true);
    try { await recorder.current?.stop(); }
    finally { recorder.current = null; stream.current?.getTracks().forEach(track => track.stop()); setProcessing(false); }
  }
  return <section className="panel overflow-hidden motion-safe:animate-fade-in" aria-label="Interview welcome">
    <div className="pie-ink space-y-4 bg-ink p-5 text-ink-foreground sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="label-mono text-coral">Interviewer · Introduction</h1>
        <Button size="sm" variant="outline" disabled={pending || speaking || recording || processing} onClick={() => void playWelcome()}>
          <Volume2 aria-hidden="true" />{speaking ? 'Interviewer speaking…' : 'Replay'}
        </Button>
      </div>
      <p className="text-base leading-relaxed [overflow-wrap:anywhere] sm:text-lg">{welcome}</p>
    </div>
    {ready && <div className="space-y-4 p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="interview-introduction" className="font-display text-lg font-semibold tracking-tight">Your introduction</label>
        <Button variant={recording ? "default" : "outline"} disabled={pending || processing} onClick={() => void (recording ? stopRecording() : recordIntroduction())}>{recording ? <Square /> : <Mic />}{recording ? 'Stop & transcribe' : 'Answer by voice'}</Button>
      </div>
      <Textarea id="interview-introduction" className="min-h-36" maxLength={4000} value={introduction} disabled={pending || recording || processing} onChange={e => setIntroduction(e.target.value)} placeholder="Speak, or type your introduction here" />
      {processing && <p role="status" className="text-sm text-muted-foreground">Transcribing your introduction…</p>}
      <p className="text-xs text-muted-foreground">Your introduction is not scored. The interviewer uses it with your CV and the job description to shape your questions.</p>
      {error && <p role="alert" className="text-sm text-destructive-text">{error}</p>}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
        <Button variant="ghost" disabled={pending || recording || processing} onClick={() => { audio.current?.pause(); setSpeaking(false); onBack(); }}>Back</Button>
        <Button className="h-auto min-h-10 whitespace-normal" disabled={pending || speaking || recording || processing || introduction.trim().length < 20} onClick={() => onBegin(introduction.trim())}>{pending ? 'Preparing your first question…' : 'Submit introduction'}</Button>
      </div>
    </div>}
  </section>;
}
