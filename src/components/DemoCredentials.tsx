import { DEFAULT_OTP } from "@/contexts/AuthContext";
import { Info } from "lucide-react";

interface DemoCredentialsProps {
  email: string;
  password: string;
  onFill?: () => void;
  allCredentials?: Array<{ role: string; email: string; password: string }>;
}

export function DemoCredentials({ email, password, onFill, allCredentials }: DemoCredentialsProps) {
  return (
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 animate-fade-in">
      <div className="flex items-center gap-2 mb-3">
        <Info className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold text-primary">Demo Credentials</span>
      </div>
      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Email:</span>
          <span className="font-mono text-foreground">{email}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Password:</span>
          <span className="font-mono text-foreground">{password}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">OTP:</span>
          <span className="font-mono text-foreground">{DEFAULT_OTP}</span>
        </div>
      </div>
      {allCredentials && allCredentials.length > 0 && (
        <div className="mt-3 border-t border-primary/20 pt-3 space-y-1.5">
          {allCredentials.map((cred) => (
            <div key={cred.role} className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{cred.role}:</span> {cred.email} / {cred.password}
            </div>
          ))}
        </div>
      )}
      {onFill && (
        <button
          onClick={onFill}
          className="mt-3 w-full text-xs py-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-medium"
        >
          Auto-fill credentials
        </button>
      )}
    </div>
  );
}
