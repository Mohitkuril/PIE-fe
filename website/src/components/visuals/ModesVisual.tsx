import { MessageSquare, Mic, Video } from "lucide-react";
import { HIRE_MODES } from "@/views/content";
import { VisualFrame } from "./shared";

const ICONS = { Text: MessageSquare, Audio: Mic, Video: Video } as const;

/** Hire: the three interview modes. The marks are abstract (lines, a waveform, a frame), not real responses. */
export function ModesVisual() {
  return (
    <VisualFrame>
      <p className="label-mono text-muted-foreground">Interview modes</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-3">
        {HIRE_MODES.map((m) => {
          const I = ICONS[m.name as keyof typeof ICONS];
          return (
            <li key={m.name} className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-center justify-between">
                <I className="size-5 text-primary" />
                <span className="font-display text-base font-semibold text-foreground">{m.name}</span>
              </div>
              <div className="mt-4 flex h-10 items-end gap-1">
                {m.name === "Text" && <span className="flex w-full flex-col gap-1.5">{[100, 80, 92, 60].map((w, i) => <span key={i} className="h-1 rounded-full bg-muted-foreground/40" style={{ width: `${w}%` }} />)}</span>}
                {m.name === "Audio" && [30, 60, 90, 50, 75, 40, 95, 55, 35, 70, 45, 80].map((h, i) => <span key={i} className="flex-1 rounded-full bg-primary/60" style={{ height: `${h}%` }} />)}
                {m.name === "Video" && <span className="relative block h-full w-full rounded-md border border-muted-foreground/40"><span className="absolute left-2 top-2 size-2 rounded-full bg-primary" /><span className="absolute inset-x-3 bottom-2 h-1 rounded-full bg-muted-foreground/40" /></span>}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">{m.copy}</p>
            </li>
          );
        })}
      </ul>
    </VisualFrame>
  );
}
