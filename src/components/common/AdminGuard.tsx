import { ReactNode, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { canPreviewRoles } from "@/lib/demoMode";

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, isApiSession } = useAuth();
  const isAdmin = user.role === "admin";

  useEffect(() => {
    if (!isAdmin && canPreviewRoles(isApiSession)) {
      toast.error("Admin access required", {
        description: "Switch to the Admin role from your avatar menu to preview this page.",
      });
    } else if (!isAdmin && isApiSession) {
      toast.error("Admin access required");
    }
  }, [isAdmin, isApiSession]);

  if (!isAdmin) return <Navigate to="/app" replace />;
  return <>{children}</>;
}
