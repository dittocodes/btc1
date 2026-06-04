import { WarningOctagon, WifiSlash, MagnifyingGlass, ArrowClockwise, House } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { isDemoMode } from "@/lib/demoMode";

type ErrorKind = "server" | "network" | "not_found";

export function FetchErrorState({
  kind = "server",
  onRetry,
}: {
  kind?: ErrorKind;
  onRetry?: () => void;
}) {
  if (kind === "network") {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <WifiSlash size={64} className="text-zinc-300 mb-4" aria-hidden />
        <h2 className="text-xl font-bold text-zinc-900">Can&apos;t reach the server</h2>
        <p className="text-sm text-zinc-600 mt-2 max-w-md">Check your connection or the API server.</p>
        <div className="mt-6 flex gap-3">
          {onRetry && (
            <Button onClick={onRetry}>
              <ArrowClockwise size={18} className="mr-1" /> Retry
            </Button>
          )}
          {isDemoMode && (
            <Button variant="outline" asChild>
              <Link to="/app">Continue in Demo Mode</Link>
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (kind === "not_found") {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="relative mb-4">
          <MagnifyingGlass size={64} className="text-zinc-300" aria-hidden />
        </div>
        <h2 className="text-xl font-bold text-zinc-900">Not found</h2>
        <p className="text-sm text-zinc-600 mt-2">This page or content doesn&apos;t exist.</p>
        <Button asChild className="mt-6">
          <Link to="/">
            <House size={18} className="mr-1" /> Go Home
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <WarningOctagon size={64} className="text-zinc-300 mb-4" aria-hidden />
      <h2 className="text-xl font-bold text-zinc-900">Something went wrong on our end</h2>
      <p className="text-sm text-zinc-600 mt-2 max-w-md">We&apos;re looking into it. Try refreshing.</p>
      {onRetry && (
        <Button className="mt-6" onClick={onRetry}>
          <ArrowClockwise size={18} className="mr-1" /> Refresh
        </Button>
      )}
    </div>
  );
}
