import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { grantPreviewAccess } from "@/lib/previewAccess";
import { useAuth } from "@/contexts/AuthContext";

export default function PreviewGate() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { enterPreviewMode } = useAuth();
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    const key = searchParams.get("key") ?? "";
    if (grantPreviewAccess(key)) {
      enterPreviewMode();
      navigate("/app", { replace: true });
      return;
    }
    setDenied(true);
  }, [searchParams, navigate, enterPreviewMode]);

  if (!denied) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white/60">
        <p className="font-sans text-sm">Verifying access…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-zinc-950 px-6 text-center">
      <p className="font-display text-lg font-semibold text-white">Access denied</p>
      <p className="max-w-sm font-sans text-sm text-white/50">
        This page is not available. Return to the homepage.
      </p>
      <a href="/" className="mt-4 font-sans text-sm text-violet-400 hover:text-violet-300">
        Go home
      </a>
    </div>
  );
}
