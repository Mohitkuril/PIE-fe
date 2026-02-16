import { DEFAULT_OTP } from "@/contexts/AuthContext";
import { Info } from "lucide-react";

interface DemoCredentialsProps {
  email: string;
  password: string;
  onFill?: () => void;
}

export function DemoCredentials({ email, password, onFill }: DemoCredentialsProps) {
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
