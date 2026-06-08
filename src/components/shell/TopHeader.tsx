import { Link } from "react-router-dom";
import { SidebarSimple } from "@phosphor-icons/react";
import { GlobalSearch } from "./GlobalSearch";
import { AIToggle } from "./AIToggle";
import { NotificationsPanel } from "./NotificationsPanel";
import { UserMenu } from "./UserMenu";

export function TopHeader({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b bg-background/85 backdrop-blur-md flex items-center gap-3 px-4 lg:px-6">
      <button
        onClick={onToggle}
        className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted"
        aria-label="Toggle sidebar"
      >
        <SidebarSimple className="h-4 w-4" weight={collapsed ? "regular" : "fill"} />
      </button>
      <Link to="/app" className="flex items-center gap-2 font-bold tracking-tight">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600"
          aria-hidden
        >
          <span className="font-display text-xs font-bold text-white">BT</span>
        </div>
        <span className="hidden sm:inline text-base">Bengaluru Tech Community</span>
      </Link>
      <div className="flex-1 flex justify-center">
        <GlobalSearch />
      </div>
      <div className="flex items-center gap-2">
        <AIToggle />
        <NotificationsPanel />
        <UserMenu />
      </div>
    </header>
  );
}
