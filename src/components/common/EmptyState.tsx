import { isValidElement, ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Icon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

type EmptyStateProps = {
  icon?: ReactNode | Icon;
  title: string;
  body?: string;
  description?: string;
  action?: ReactNode;
  actionLabel?: string;
  actionTo?: string;
};

function isIconComponent(value: unknown): value is Icon {
  if (typeof value === "function") return true;
  return (
    typeof value === "object" &&
    value !== null &&
    "$$typeof" in value &&
    "render" in value &&
    !isValidElement(value)
  );
}

function renderIcon(icon?: ReactNode | Icon) {
  if (!icon) return <div className="h-16 w-16 rounded-full bg-zinc-100" />;
  if (isIconComponent(icon)) {
    const IconComp = icon;
    return <IconComp size={64} weight="regular" aria-hidden />;
  }
  return icon;
}

export function EmptyState({ icon, title, body, description, action, actionLabel, actionTo }: EmptyStateProps) {
  const text = body ?? description;

  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50">
      <div className="mb-4 text-zinc-300">{renderIcon(icon)}</div>
      <h3 className="font-semibold text-zinc-900">{title}</h3>
      {text && <p className="text-sm text-zinc-600 mt-1 max-w-sm">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
      {actionLabel && actionTo && (
        <Button asChild className="mt-4">
          <Link to={actionTo}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
