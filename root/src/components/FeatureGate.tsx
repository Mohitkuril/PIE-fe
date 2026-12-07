import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldOff } from "lucide-react";
import { hasFeature, useAuth, type FeatureCode } from "@pie/auth";

const FEATURE_LABEL: Record<FeatureCode, string> = { PIE: "PIE Screening", HIRE: "PIE Hire" };

function homeFor(role: string | undefined): string {
  if (role === "super_admin") return "/super-admin";
  if (role === "admin") return "/admin";
  return "/user";
}

/**
 * Route guard for feature-gated modules. When the signed-in account does not have `feature`
 * (for example an Admin with only PIE opening a `/hire/*` link), it renders a friendly
 * "not enabled" panel inside the normal layout instead of a screen full of 403 errors.
 */
export function FeatureGate({ feature, children }: { feature: FeatureCode; children: ReactNode }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  if (hasFeature(user, feature)) return <>{children}</>;

  const label = FEATURE_LABEL[feature] ?? feature;
  return (
    <div className="h-full min-h-[60vh] flex items-center justify-center p-8" data-testid="feature-not-enabled">
      <div className="max-w-md w-full rounded-xl border border-border bg-card p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
          <ShieldOff className="h-6 w-6 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">{label} is not enabled for your account</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Ask your Super Admin to enable {label} for your company from the Features screen.
        </p>
        <button
          type="button"
          onClick={() => navigate(homeFor(user?.role))}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Go to dashboard
        </button>
      </div>
    </div>
  );
}
