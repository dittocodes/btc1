import { NavLink } from "react-router-dom";
import { House, Suitcase, CalendarBlank, Handshake, Vault, Chalkboard, ChatTeardropDots, Storefront, ShieldCheck, GearSix, UsersThree, ChatsCircle, ChartBar, ListChecks, Users, Shield } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import type { Role } from "@/mocks/users";

type Item = {
  to: string;
  label: string;
  icon: any;
  end?: boolean;
  badge?: string | number;
  roles?: Role[]; // when omitted: visible to all (except admin's own slot)
  labelByRole?: Partial<Record<Role, string>>;
};

const ALL_USER_ROLES: Role[] = ["founder", "developer", "investor", "mentor", "designer", "student", "admin"];

const groups: { label: string; items: Item[] }[] = [
  {
    label: "Discover",
    items: [
      { to: "/app", label: "Dashboard", icon: House, end: true, roles: ALL_USER_ROLES },
      {
        to: "/app/talent",
        label: "Talent Board",
        icon: Suitcase,
        badge: 3,
        // Investors and mentors don't apply for jobs
        roles: ["founder", "developer", "designer", "student", "admin"],
        labelByRole: { founder: "Hiring Board" },
      },
      { to: "/app/events", label: "Events", icon: CalendarBlank, badge: 2, roles: ALL_USER_ROLES },
    ],
  },
  {
    label: "Your Work",
    items: [
      {
        to: "/app/cofounder",
        label: "Co-Founder Match",
        icon: Handshake,
        badge: "94%",
        // Only roles that look for a co-founder
        roles: ["founder", "developer", "designer", "admin"],
      },
      {
        to: "/app/fund",
        label: "Fund",
        icon: Vault,
        // Investors only (admin too for moderation)
        roles: ["investor", "founder", "admin"],
        labelByRole: { founder: "Investors" },
      },
      {
        to: "/app/mentorship",
        label: "Mentorship",
        icon: Chalkboard,
        roles: ["founder", "developer", "designer", "student", "mentor", "admin"],
        labelByRole: { mentor: "My Sessions" },
      },
    ],
  },
  {
    label: "Connect",
    items: [
      { to: "/app/forum", label: "Forum", icon: ChatTeardropDots, badge: 12, roles: ALL_USER_ROLES },
      { to: "/app/messages", label: "Messages", icon: ChatsCircle, roles: ALL_USER_ROLES },
      { to: "/app/marketplace", label: "Marketplace", icon: Storefront, roles: ALL_USER_ROLES },
      { to: "/app/community/join", label: "Community", icon: UsersThree, roles: ALL_USER_ROLES },
    ],
  },
];

export function AppSidebar({ collapsed }: { collapsed: boolean }) {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col border-r bg-sidebar transition-[width] duration-300 sticky top-16 self-start",
        collapsed ? "w-[64px]" : "w-[240px]",
        "h-[calc(100vh-4rem)]",
      )}
    >
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-4">
        {groups.map((group) => {
          const visible = group.items.filter((i) => !i.roles || i.roles.includes(user.role));
          if (!visible.length) return null;
          return (
            <div key={group.label} className="space-y-1">
              <div
                className={cn(
                  "px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70",
                  collapsed && "hidden",
                )}
              >
                {group.label}
              </div>
              {visible.map((item) => {
                const label = item.labelByRole?.[user.role] ?? item.label;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                        collapsed && "justify-center px-2",
                      )
                    }
                  >
                    <item.icon className="h-[18px] w-[18px] shrink-0" weight="regular" />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{label}</span>
                        {item.badge !== undefined && (
                          <span className="rounded-full bg-primary/15 text-primary text-[10px] font-semibold px-2 py-0.5">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}

        {isAdmin && (
          <div className="space-y-1">
            <div className={cn("px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70", collapsed && "hidden")}>
              Admin
            </div>
            {[
              { to: "/app/admin", label: "Overview", icon: ChartBar, end: true },
              { to: "/app/admin/approvals", label: "Approvals", icon: ListChecks },
              { to: "/app/admin/members", label: "Members", icon: Users },
              { to: "/app/admin/moderation", label: "Moderation", icon: Shield },
              { to: "/app/admin/settings", label: "Settings", icon: GearSix },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50",
                    collapsed && "justify-center px-2",
                  )
                }
              >
                <item.icon className="h-[18px] w-[18px] shrink-0" weight="regular" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      <div className="border-t p-2">
        <NavLink
          to="/app/settings"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50",
              collapsed && "justify-center px-2",
            )
          }
        >
          <GearSix className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </div>
    </aside>
  );
}
