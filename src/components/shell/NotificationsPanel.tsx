import { BellSimple, ChatTeardropDots, CalendarBlank, UserPlus, Trophy, GearSix } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getUser } from "@/mocks/users";
import { useNotifications } from "@/contexts/NotificationsContext";
import { EmptyState } from "@/components/common/EmptyState";

const iconMap = {
  match: Trophy,
  message: ChatTeardropDots,
  event: CalendarBlank,
  application: UserPlus,
  endorsement: Trophy,
  system: GearSix,
};

export function NotificationsPanel() {
  const { items, unread, markAllRead, markRead } = useNotifications();
  const navigate = useNavigate();

  const openNotif = (id: string, href?: string) => {
    markRead(id);
    if (href) navigate(href);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="relative h-9 w-9 rounded-full border bg-background hover:bg-muted flex items-center justify-center">
          <BellSimple className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-pink text-[10px] font-bold text-white flex items-center justify-center">
              {unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[360px] p-0" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-semibold text-sm">Notifications {unread > 0 && <span className="text-muted-foreground font-normal">· {unread} new</span>}</h3>
          <button
            onClick={markAllRead}
            className="text-xs text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
            disabled={unread === 0}
          >
            Mark all read
          </button>
        </div>
        <div className="max-h-[420px] overflow-y-auto">
          {items.length === 0 && (
            <div className="px-4 py-6">
              <EmptyState icon={BellSimple} title="You're all caught up" description="No new notifications. Go explore the platform!" />
            </div>
          )}
          {items.map((n) => {
            const Icon = iconMap[n.type];
            const actor = n.actorId ? getUser(n.actorId) : null;
            return (
              <button
                key={n.id}
                onClick={() => openNotif(n.id, n.href)}
                className={`w-full text-left flex gap-3 px-4 py-3 border-b last:border-0 hover:bg-muted/50 cursor-pointer ${n.unread ? "bg-primary/5" : ""}`}
              >
                {actor ? (
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarImage src={actor.avatarUrl} />
                    <AvatarFallback>{actor.name[0]}</AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="h-9 w-9 shrink-0 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium leading-snug">{n.title}</div>
                  <div className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{n.body}</div>
                  <div className="text-[10px] text-muted-foreground mt-1">{n.time} ago</div>
                </div>
                {n.unread && <div className="h-2 w-2 rounded-full bg-primary mt-2" />}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
