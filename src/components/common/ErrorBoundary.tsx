import { Component, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Warning } from "@phosphor-icons/react";

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error("[ErrorBoundary]", error, info);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="container-wide py-16 flex items-center justify-center">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="h-14 w-14 mx-auto rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center">
            <Warning className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold mt-4">Something went wrong</h2>
          <p className="text-sm text-muted-foreground mt-2">
            This page hit an unexpected error. The team has been notified.
          </p>
          <pre className="mt-3 text-[11px] text-left bg-muted/40 rounded-md p-3 overflow-auto max-h-32">
            {this.state.error.message}
          </pre>
          <div className="mt-5 flex gap-2 justify-center">
            <Button variant="outline" onClick={this.reset}>Try again</Button>
            <Button asChild className="bg-gradient-purple"><Link to="/app">Dashboard</Link></Button>
          </div>
        </Card>
      </div>
    );
  }
}
