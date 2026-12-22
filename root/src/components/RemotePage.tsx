import { Component, Suspense, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

const Loading = () => (
  <div role="status" className="w-full min-h-[50vh] flex items-center justify-center bg-background">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" aria-hidden="true"></div>
    <span className="sr-only">Loading…</span>
  </div>
);

function Fallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="w-full min-h-[50vh] flex flex-col items-center justify-center gap-4 p-6 text-center bg-background"
    >
      <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">This section could not be loaded</h2>
      <p className="text-sm text-muted-foreground max-w-md">
        This part of the app is temporarily unavailable. The rest of the site is still working. You
        can try again, or go back to the home page.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          className="pie-primary-action inline-flex min-h-10 cursor-pointer items-center rounded-full px-5 py-2 text-sm font-semibold"
          onClick={onRetry}
        >
          Retry
        </button>
        <Link to="/" className="text-sm text-primary underline underline-offset-4 hover:no-underline">
          Back to home
        </Link>
      </div>
    </div>
  );
}

class RemoteErrorBoundary extends Component<
  { children: ReactNode; onRetry: () => void },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error("Failed to load micro frontend", error);
  }

  private retry = () => {
    this.setState({ error: null });
    this.props.onRetry();
  };

  render() {
    if (this.state.error) {
      return <Fallback onRetry={this.retry} />;
    }
    return this.props.children;
  }
}

/** Error boundary + suspense around a page that comes from a remote. */
export function RemotePage({ children }: { children: ReactNode }) {
  const [retryKey, setRetryKey] = useState(0);
  return (
    <RemoteErrorBoundary onRetry={() => setRetryKey((key) => key + 1)}>
      <Suspense fallback={<Loading />}>
        <div key={retryKey}>{children}</div>
      </Suspense>
    </RemoteErrorBoundary>
  );
}
