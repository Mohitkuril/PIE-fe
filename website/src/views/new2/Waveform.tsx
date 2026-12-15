import type { CSSProperties } from "react";

export function Waveform() {
  return (
    <span className="ph-wave" aria-hidden="true">
      {Array.from({ length: 37 }, (_, i) => {
        const amplitude = Math.abs(Math.sin(i * .33) * Math.cos(i * 1.7));
        return <i key={i} style={{ height: (14 + 86 * amplitude) + "%", "--beat": i * -.17 + "s" } as CSSProperties} />;
      })}
    </span>
  );
}
