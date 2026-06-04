import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Compass, House } from "@phosphor-icons/react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-background via-secondary/30 to-primary/5 px-6">
      {/* Decorative orbs */}
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl animate-pulse-glow" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-pink/20 blur-3xl animate-pulse-glow" />

      <div className="relative max-w-lg w-full text-center">
        {/* Inline SVG illustration */}
        <svg viewBox="0 0 240 160" className="mx-auto h-40 w-auto text-primary mb-6">
          <defs>
            <linearGradient id="g404" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--pink))" />
            </linearGradient>
          </defs>
          <text x="50%" y="65%" textAnchor="middle" fontSize="120" fontWeight="900" fill="url(#g404)" fontFamily="system-ui">404</text>
          <circle cx="40" cy="40" r="6" fill="hsl(var(--primary)/0.4)" />
          <circle cx="200" cy="120" r="4" fill="hsl(var(--pink)/0.5)" />
          <circle cx="210" cy="30" r="3" fill="hsl(var(--amber)/0.5)" />
          <circle cx="30" cy="130" r="5" fill="hsl(var(--emerald)/0.4)" />
        </svg>

        <h1 className="text-3xl font-bold tracking-tight">Lost in the metaverse</h1>
        <p className="mt-3 text-muted-foreground">
          We couldn't find <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{location.pathname}</code>. It may have been moved, renamed, or never existed.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-2 justify-center">
          <Button asChild className="bg-gradient-purple shadow-button"><Link to="/app"><House className="h-4 w-4" /> Go to dashboard</Link></Button>
          <Button asChild variant="outline"><Link to="/"><Compass className="h-4 w-4" /> Back to home</Link></Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
