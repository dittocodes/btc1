import { useEffect, useState } from "react";
import { api } from "@/api/client";
import { hasAuthToken } from "@/lib/demoMode";
import { hasPreviewAccess } from "@/lib/previewAccess";

export function PlatformStatus() {
  const [apiOk, setApiOk] = useState(true);
  const showDemo = hasPreviewAccess() && !hasAuthToken();

  useEffect(() => {
    api.get<{ status?: string }>("/health")
      .then(() => setApiOk(true))
      .catch(() => setApiOk(false));
  }, []);

  return (
    <div className="hidden lg:flex items-center gap-3 text-[10px] text-zinc-500 px-4 py-2 border-t">
      <span className="flex items-center gap-1">
        <span className={`h-1.5 w-1.5 rounded-full ${apiOk ? "bg-green-500" : "bg-red-500"}`} aria-hidden />
        API {apiOk ? "Operational" : "Degraded"}
      </span>
      {showDemo && <span className="rounded-full bg-violet-100 text-violet-700 px-2 py-0.5 font-semibold">Demo Mode Active</span>}
      <a href="/" className="hover:text-violet-600">Platform Status</a>
    </div>
  );
}
