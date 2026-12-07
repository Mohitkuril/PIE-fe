import type { EngineSettings } from "@pie/hire/utils/assessment-engine";
import type { Observation } from "./proctor-risk";
// Lovable-hosted face/wasm assets are not available outside that platform.
// Phone detection uses the bundled phone-model.json when present; face checks degrade.
const phoneModelUrl = new URL("../assets/vision/phone-model.json", import.meta.url).href;

/** Raw frames stay on this device. Models emit observations, never cheating verdicts. */
export async function startVisionMonitor(video: HTMLVideoElement, settings: EngineSettings, emit: (e: Observation)=>void, status: (s:string)=>void) {
  let stopped=false, busy=false;
  const event=(kind:string,source:string,detail:string,confidence:number|null=null,duration_ms=0,severity:Observation["severity"]="low")=>emit({event_key:crypto.randomUUID(),observed_at:new Date().toISOString(),kind,source,detail,confidence,duration_ms,severity});
  status("Loading local phone and face models…");
  const tf=await import("@tensorflow/tfjs");
  await tf.setBackend("webgl").catch(()=>tf.setBackend("cpu"));await tf.ready();
  const coco=await import("@tensorflow-models/coco-ssd");
  const object=await coco.load({base:"lite_mobilenet_v2",modelUrl: phoneModelUrl});
  const vision=await import("@mediapipe/tasks-vision");
  let face: Awaited<ReturnType<typeof vision.FaceLandmarker.createFromOptions>> | null=null;
  try {face=await vision.FaceLandmarker.createFromOptions({wasmLoaderPath: "", wasmBinaryPath: ""},{baseOptions:{modelAssetPath: ""},runningMode:"VIDEO",numFaces:3,outputFacialTransformationMatrixes:false,outputFaceBlendshapes:false});}
  catch {event("faceModelUnavailable","face-landmarks","Face landmarks could not initialize; head orientation and eye position are unverified.");}
  let baseline:{yaw:number;pitch:number;iris:number}|null=null;
  const calibration:Array<{yaw:number;pitch:number;iris:number}>=[];
  let runKind="",runAt=0,lastGaze=0,phoneSamples=0,lastPhone=0,missingAt=0,lastMissing=0,multiAt=0,lastMulti=0;
  status(face?"Calibrating face position: look naturally at the screen. Phone model ready; accuracy not yet validated.":"Phone model ready; face checks unavailable. Detection accuracy not yet validated.");
  const timer=setInterval(async()=>{
    if(stopped||busy||video.readyState<2)return;busy=true;
    try {
      const now=Date.now();
      const predictions=await object.detect(video,10,settings.phone_confidence);
      const phone=predictions.find(p=>p.class==="cell phone"&&p.score>=settings.phone_confidence);
      phoneSamples=phone?phoneSamples+1:0;
      if(phone&&phoneSamples>=2&&now-lastPhone>15000){lastPhone=now;event("phoneDetected","object-model",`Possible visible mobile phone; object confidence ${Math.round(phone.score*100)}%. This does not establish use or cheating.`,phone.score,2000,"high");}
      if(face){
        const result=face.detectForVideo(video,performance.now());
        const landmarks=result.faceLandmarks;
        if(!landmarks.length){missingAt=missingAt||now;if(now-missingAt>=5000&&now-lastMissing>15000){lastMissing=now;event("faceAwayEvents","face-landmarks","No face landmarks detected for five seconds; lighting or occlusion can also cause this.",null,now-missingAt,"medium");}}
        else missingAt=0;
        if(landmarks.length>1){multiAt=multiAt||now;if(now-multiAt>=3000&&now-lastMulti>15000){lastMulti=now;event("multiFaceEvents","face-landmarks","Multiple face landmark sets detected over repeated frames.",null,now-multiAt,"high");}}
        else multiAt=0;
        const points=landmarks.length===1?landmarks[0]:null;
        const nose=points?.[1],left=points?.[33],right=points?.[263],chin=points?.[152],brow=points?.[10],iris=points?.[468],eyeInner=points?.[133];
        if(nose&&left&&right&&chin&&brow){
          const yaw=(nose.x-(left.x+right.x)/2)/Math.max(0.001,Math.abs(right.x-left.x));
          const pitch=(nose.y-brow.y)/Math.max(0.001,chin.y-brow.y);
          const irisPosition=iris&&eyeInner?(iris.x-left.x)/Math.max(0.001,eyeInner.x-left.x):0.5;
          if(!baseline){calibration.push({yaw,pitch,iris:irisPosition});if(calibration.length>=10){baseline={yaw:calibration.reduce((s,x)=>s+x.yaw,0)/10,pitch:calibration.reduce((s,x)=>s+x.pitch,0)/10,iris:calibration.reduce((s,x)=>s+x.iris,0)/10};status("Phone and face models active · calibrated orientation estimates · accuracy unverified");event("visionCalibrated","face-landmarks","Baseline established from ten face frames. Orientation estimates are not validated gaze measurements.");}}
          else {
            const direction=pitch-baseline.pitch>0.09?"gazeDown":Math.abs(yaw-baseline.yaw)>0.18||Math.abs(irisPosition-baseline.iris)>0.25?"gazeAway":"";
            if(direction!==runKind){runKind=direction;runAt=now;}
            if(direction&&now-runAt>=settings.gaze_duration_ms&&now-lastGaze>15000){lastGaze=now;event(direction,"face-landmarks",`${direction==="gazeDown"?"Downward":"Off-center"} head/eye position relative to calibration sustained; not proof of phone use or cheating.`,null,now-runAt,"medium");}
          }
        }
      }
    }catch{event("visionUnavailable","vision","Vision processing failed; affected checks are unverified.");status("Vision interrupted; checks unverified");stopped=true;clearInterval(timer);object.dispose();face?.close();}
    finally{busy=false;}
  },1000);
  return ()=>{stopped=true;clearInterval(timer);object.dispose();face?.close();};
}