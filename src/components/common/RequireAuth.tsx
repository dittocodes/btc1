import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { canAccessAppWithoutLogin, hasAuthToken } from "@/lib/demoMode";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { loading, isAuthenticated } = useAuth();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/app/admin");

  if (isAdminRoute) {
    if (loading && hasAuthToken()) {
      return (
        <div className="min-h-[40vh] flex items-center justify-center text-muted-foreground text-sm">
          Loading your session…
        </div>
      );
    }
    if (!hasAuthToken() || !isAuthenticated) {
      return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
    }
    return <>{children}</>;
  }

  if (canAccessAppWithoutLogin()) return <>{children}</>;

  if (loading && hasAuthToken()) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-muted-foreground text-sm">
        Loading your session…
      </div>
    );
  }

  if (!isAuthenticated && !hasAuthToken()) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
}
