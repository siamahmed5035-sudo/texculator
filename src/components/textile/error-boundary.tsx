"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary] caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-rose-500/10 text-rose-500">
            <AlertTriangle className="size-8" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Something went wrong</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              An unexpected error occurred. Please refresh the page to continue.
            </p>
            {this.state.error && (
              <p className="mt-2 rounded-md bg-muted px-3 py-1.5 font-mono text-xs text-muted-foreground">
                {this.state.error.message}
              </p>
            )}
          </div>
          <Button onClick={() => window.location.reload()} size="sm">
            <RefreshCw className="size-4" />
            Refresh Page
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
