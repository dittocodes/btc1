import type { Notification } from "@/mocks/notifications";

export type NotificationAction =
  | { type: "event_rsvp"; eventName: string; date: string; href?: string }
  | { type: "application"; title: string; company: string; actorId?: string }
  | { type: "application_stage"; company: string; title: string; stage: string }
  | { type: "cofounder_connect"; name: string; actorId?: string }
  | { type: "cofounder_match"; name: string; score: number; href?: string }
  | { type: "mentor_booking"; mentorName: string; when: string }
  | { type: "forum_reply"; name: string; channel: string; href?: string }
  | { type: "account_approved" }
  | { type: "custom"; title: string; body: string; notifType?: Notification["type"]; href?: string; actorId?: string };

export function buildNotification(action: NotificationAction): Omit<Notification, "id" | "time" | "unread"> {
  switch (action.type) {
    case "event_rsvp":
      return { type: "event", title: `You're going to ${action.eventName} on ${action.date}`, body: "RSVP confirmed.", href: action.href };
    case "application":
      return { type: "application", title: `Application submitted for ${action.title} at ${action.company}`, body: "The team will review your application.", actorId: action.actorId };
    case "application_stage":
      return { type: "application", title: `${action.company} moved your application for ${action.title} to ${action.stage}`, body: "Check your pipeline for updates." };
    case "cofounder_connect":
      return { type: "match", title: `${action.name} sent you a co-founder connection request`, body: "You'll be notified when they respond.", actorId: action.actorId };
    case "cofounder_match":
      return { type: "match", title: `New co-founder match: ${action.name} — ${action.score}% compatible`, body: "View their profile and connect.", href: action.href };
    case "mentor_booking":
      return { type: "event", title: `Session with ${action.mentorName} confirmed for ${action.when}`, body: "A confirmation email would be sent to your registered email." };
    case "forum_reply":
      return { type: "message", title: `${action.name} replied to your post in #${action.channel}`, body: "Join the conversation.", href: action.href };
    case "account_approved":
      return { type: "system", title: "Your BTC account has been approved. Welcome!", body: "Complete your profile to unlock all features." };
    case "custom":
      return { type: action.notifType ?? "system", title: action.title, body: action.body, href: action.href, actorId: action.actorId };
  }
}

export function notify(push: (n: Omit<Notification, "id" | "time" | "unread">) => void, action: NotificationAction) {
  if (process.env.NODE_ENV === "development") {
    console.group("notification");
    console.log(action);
    console.groupEnd();
  }
  push(buildNotification(action));
}
