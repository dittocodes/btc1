import { ReactNode } from "react";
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

export function EmptyState({ icon: IconOrNode, title, body, description, action, actionLabel, actionTo }: EmptyStateProps) {
  const text = body ?? description;
  const IconComp = IconOrNode && typeof IconOrNode === "function" ? IconOrNode : null;

  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50">
      <div className="mb-4 text-zinc-300">
        {IconComp ? <IconComp size={64} weight="regular" aria-hidden /> : IconOrNode ?? <div className="h-16 w-16 rounded-full bg-zinc-100" />}
      </div>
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
