import { createParser } from "eventsource-parser";
export async function readTranscript(response: Response, onText: (text: string) => void) {
  if (!response.ok) {
    const body = await response.json().catch(() => null) as {error?: string;message?: string} | null;
    throw new Error(body?.message || body?.error || `Transcription failed (${response.status})`);
  }
  if (!response.body) throw new Error("Transcription returned no audio result.");
  let text="";
  let done=false;
  let failure="";
  const parser=createParser({onEvent(event){
    if(event.data==="[DONE]")return;
    const value=JSON.parse(event.data) as {type?:string;delta?:string;text?:string;error?:{message?:string};message?:string};
    const kind=value.type || event.event;
    if(kind==="transcript.text.delta"){text+=value.delta??"";onText(text);}
    if(kind==="transcript.text.done"){text=value.text??text;done=true;onText(text);}
    if(kind==="error")failure=value.error?.message || value.message || "Transcription stopped.";
  }});
  const reader=response.body.getReader();const decoder=new TextDecoder();
  while(true){const part=await reader.read();if(part.done)break;parser.feed(decoder.decode(part.value,{stream:true}));}
  parser.feed(decoder.decode());
  if(failure)throw new Error(failure);
  if(!done)throw new Error("Transcription was interrupted. Your recording has been retained.");
  return text;
}