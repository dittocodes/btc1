import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { House, Suitcase, CalendarBlank, ChatTeardropDots, DotsThreeOutline, Handshake, Vault, Chalkboard, Storefront, UsersThree, Gear, ShieldCheck, ChatsCircle } from "@phosphor-icons/react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import type { Role } from "@/mocks/users";

type TabItem = { to: string; label: string; icon: any; end?: boolean };

const PRIMARY_BY_ROLE: Record<Role, TabItem[]> = {
  founder: [
    { to: "/app", label: "Home", icon: House, end: true },
    { to: "/app/talent", label: "Hiring", icon: Suitcase },
    { to: "/app/events", label: "Events", icon: CalendarBlank },
    { to: "/app/forum", label: "Forum", icon: ChatTeardropDots },
  ],
  developer: [
    { to: "/app", label: "Home", icon: House, end: true },
    { to: "/app/talent", label: "Jobs", icon: Suitcase },
    { to: "/app/forum", label: "Forum", icon: ChatTeardropDots },
    { to: "/app/events", label: "Events", icon: CalendarBlank },
  ],
  investor: [
    { to: "/app", label: "Home", icon: House, end: true },
    { to: "/app/fund", label: "Fund", icon: Vault },
    { to: "/app/events", label: "Events", icon: CalendarBlank },
    { to: "/app/forum", label: "Forum", icon: ChatTeardropDots },
  ],
  designer: [
    { to: "/app", label: "Home", icon: House, end: true },
    { to: "/app/talent", label: "Gigs", icon: Suitcase },
    { to: "/app/forum", label: "Forum", icon: ChatTeardropDots },
    { to: "/app/events", label: "Events", icon: CalendarBlank },
  ],
  mentor: [
    { to: "/app", label: "Home", icon: House, end: true },
    { to: "/app/mentorship", label: "Sessions", icon: Chalkboard },
    { to: "/app/forum", label: "Forum", icon: ChatTeardropDots },
    { to: "/app/events", label: "Events", icon: CalendarBlank },
  ],
  student: [
    { to: "/app", label: "Home", icon: House, end: true },
    { to: "/app/talent", label: "Internships", icon: Suitcase },
    { to: "/app/events", label: "Events", icon: CalendarBlank },
    { to: "/app/forum", label: "Forum", icon: ChatTeardropDots },
  ],
  admin: [
    { to: "/app", label: "Home", icon: House, end: true },
    { to: "/app/admin/approvals", label: "Queue", icon: ShieldCheck },
    { to: "/app/forum", label: "Forum", icon: ChatTeardropDots },
    { to: "/app/events", label: "Events", icon: CalendarBlank },
  ],
};

const ALL_MORE_ITEMS: { item: TabItem; roles: Role[] }[] = [
  { item: { to: "/app/cofounder", label: "Co-Founder", icon: Handshake }, roles: ["founder", "developer", "designer", "admin"] },
  { item: { to: "/app/fund", label: "Fund", icon: Vault }, roles: ["investor", "founder", "admin"] },
  { item: { to: "/app/mentorship", label: "Mentorship", icon: Chalkboard }, roles: ["founder", "developer", "designer", "student", "mentor", "admin"] },
  { item: { to: "/app/marketplace", label: "Marketplace", icon: Storefront }, roles: ["founder", "developer", "investor", "mentor", "designer", "student", "admin"] },
  { item: { to: "/app/messages", label: "Messages", icon: ChatsCircle }, roles: ["founder", "developer", "investor", "mentor", "designer", "student", "admin"] },
  { item: { to: "/app/community/join", label: "Community", icon: UsersThree }, roles: ["founder", "developer", "investor", "mentor", "designer", "student", "admin"] },
  { item: { to: "/app/settings", label: "Settings", icon: Gear }, roles: ["founder", "developer", "investor", "mentor", "designer", "student", "admin"] },
];

export function MobileTabBar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const primary = PRIMARY_BY_ROLE[user.role] ?? PRIMARY_BY_ROLE.founder;
  const primaryPaths = new Set(primary.map((p) => p.to));
  const moreItems = ALL_MORE_ITEMS.filter((m) => m.roles.includes(user.role) && !primaryPaths.has(m.item.to)).map((m) => m.item);

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur border-t flex items-center justify-around px-2 py-1.5 safe-bottom">
      {primary.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end={it.end}
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] font-medium",
              isActive ? "text-primary" : "text-muted-foreground",
            )
          }
        >
          <it.icon className="h-5 w-5" weight="regular" />
          {it.label}
        </NavLink>
      ))}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button className="flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] font-medium text-muted-foreground">
            <DotsThreeOutline className="h-5 w-5" />
            More
          </button>
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>More</SheetTitle>
          </SheetHeader>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {moreItems.map((it) => (
              <Link
                key={it.to}
                to={it.to}
                onClick={() => setOpen(false)}
                className="flex flex-col items-center gap-2 rounded-xl border p-4 hover:bg-muted/50 transition-colors active:scale-[0.97]"
              >
                <it.icon className="h-6 w-6 text-primary" />
                <span className="text-xs font-medium text-center">{it.label}</span>
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/app/admin"
                onClick={() => setOpen(false)}
                className="flex flex-col items-center gap-2 rounded-xl border p-4 hover:bg-muted/50 transition-colors active:scale-[0.97]"
              >
                <ShieldCheck className="h-6 w-6 text-primary" />
                <span className="text-xs font-medium text-center">Admin</span>
              </Link>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
