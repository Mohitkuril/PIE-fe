import { useState, useRef, KeyboardEvent, ClipboardEvent } from "react";

interface OTPInputProps {
  length?: number;
  onComplete: (otp: string) => void;
  disabled?: boolean;
}

export function OTPInput({ length = 6, onComplete, disabled = false }: OTPInputProps) {
  const [values, setValues] = useState<string[]>(Array(length).fill(""));
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newValues = [...values];
    newValues[index] = value.slice(-1);
    setValues(newValues);

    if (value && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }

    const otp = newValues.join("");
    if (otp.length === length) onComplete(otp);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent) => {
    if (e.key === "Backspace" && !values[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    const newValues = [...values];
    pasted.split("").forEach((char, i) => { newValues[i] = char; });
    setValues(newValues);
    if (pasted.length === length) onComplete(pasted);
    else inputs.current[pasted.length]?.focus();
  };

  return (
    <div role="group" aria-label={`${length}-digit verification code`} className="flex w-full gap-1.5 sm:gap-3">
      {values.map((val, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={i === 0}
          aria-label={`Digit ${i + 1} of ${length}`}
          maxLength={1}
          value={val}
          disabled={disabled}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={i === 0 ? handlePaste : undefined}
          className="h-12 min-w-0 flex-1 rounded-lg border border-input bg-card text-center font-mono text-xl font-semibold tabular-nums text-foreground
                     transition-colors focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20
                     disabled:opacity-60 sm:h-14"
        />
      ))}
    </div>
  );
}
