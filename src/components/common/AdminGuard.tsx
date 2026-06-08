import { ReactNode, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { hasAuthToken } from "@/lib/demoMode";
import { hasPreviewAccess } from "@/lib/previewAccess";

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, isApiSession } = useAuth();
  const isAdmin = user.role === "admin";

  useEffect(() => {
    if (!isAdmin && hasPreviewAccess()) {
      toast.error("Admin access required", {
        description: "Sign in at the admin login page with an administrator account.",
      });
    } else if (!isAdmin && isApiSession) {
      toast.error("Admin access required");
    }
  }, [isAdmin, isApiSession]);

  // Preview-only sessions have no JWT; real admin JWT always wins over preview flag.
  if (!hasAuthToken() || !isApiSession) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) return <Navigate to="/app" replace />;

  return <>{children}</>;
}
