import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { recentMessages } from "@/mocks/dashboard";
import { getUser } from "@/mocks/users";
import { ChatTeardropDots } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export function RecentMessages() {
  const unread = recentMessages.filter((m) => m.unread).length;
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <ChatTeardropDots className="h-4 w-4 text-primary" /> Messages
          {unread > 0 && (
            <span className="text-[10px] font-bold rounded-full bg-pink text-white px-1.5 py-0.5">{unread} new</span>
          )}
        </h3>
        <Link to="/app/forum" className="text-xs text-primary font-medium hover:underline">Inbox →</Link>
      </div>
      <div className="mt-3 -mx-2 space-y-1">
        {recentMessages.map((m) => {
          const u = getUser(m.fromId);
          return (
            <Link
              to={`/app/profile/${u.slug}`}
              key={m.id}
              className={cn(
                "flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted/60 group",
                m.unread && "bg-primary/[0.04]",
              )}
            >
              <div className="relative shrink-0">
                <Avatar className="h-9 w-9"><AvatarImage src={u.avatarUrl} /><AvatarFallback>{u.name[0]}</AvatarFallback></Avatar>
                {m.unread && <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-pink ring-2 ring-card" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className={cn("text-sm truncate", m.unread ? "font-semibold" : "font-medium")}>{u.name}</span>
                  <span className="text-[10px] text-muted-foreground shrink-0">{m.time}</span>
                </div>
                <div className={cn("text-xs truncate mt-0.5", m.unread ? "text-foreground/80" : "text-muted-foreground")}>
                  {m.preview}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      <Button variant="outline" className="w-full mt-3" size="sm">Compose new message</Button>
    </Card>
  );
}
