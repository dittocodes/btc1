import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Role } from "@/mocks/users";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock } from "@phosphor-icons/react";
import { canPreviewRoles } from "@/lib/demoMode";

type Props = {
  allow: Role[];
  title?: string;
  body?: string;
  children: ReactNode;
};

export function RoleGate({ allow, title, body, children }: Props) {
  const { user, isApiSession } = useAuth();
  if (allow.includes(user.role)) return <>{children}</>;

  const demoHint = canPreviewRoles(isApiSession);

  return (
    <div className="container-wide py-16 flex items-center justify-center">
      <Card className="max-w-md w-full p-8 text-center">
        <div className="h-14 w-14 mx-auto rounded-2xl bg-gradient-purple flex items-center justify-center text-primary-foreground">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold mt-4">{title ?? "Restricted module"}</h2>
        <p className="text-sm text-muted-foreground mt-2">
          {body ??
            (demoHint
              ? `This module isn't part of the ${user.role} experience. Switch role from your profile menu to preview, or head back to your dashboard.`
              : `Your account role (${user.role}) does not have access to this module. Contact an admin if you need access.`)}
        </p>
        <p className="mt-3 text-[11px] uppercase tracking-wider text-muted-foreground">
          Available to: {allow.join(" · ")}
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Button asChild className="bg-gradient-purple shadow-button">
            <Link to="/app">Back to dashboard</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
