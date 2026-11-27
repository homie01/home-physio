import { Component, type ErrorInfo, type ReactNode } from "react";
import { HashRouter } from "react-router-dom";
import { AppRoutes } from "@/routes";
import { ScrollToTop, ToastHost } from "@/components/common/misc";

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application render error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 text-center">
          <h1 className="text-2xl font-bold text-ink">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm text-muted">An unexpected error occurred while rendering this page.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-forest px-5 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:bg-forest-dark"
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <ScrollToTop />
        <AppRoutes />
        <ToastHost />
      </HashRouter>
    </ErrorBoundary>
  );
}
