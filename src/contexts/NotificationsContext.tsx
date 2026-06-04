import { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from "react";
import { notifications as seed, Notification } from "@/mocks/notifications";
import { notificationsApi } from "@/api/domains";
import { featureFlags } from "@/api/client";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { toast } from "sonner";

type NotifInput = Omit<Notification, "id" | "time" | "unread"> & { time?: string };

type Ctx = {
  items: Notification[];
  unread: number;
  push: (n: NotifInput) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  refresh: () => Promise<void>;
};

const NotificationsContext = createContext<Ctx | undefined>(undefined);

function mapApiItem(raw: Record<string, unknown>): Notification {
  return {
    id: String(raw.id ?? ""),
    type: (raw.type as Notification["type"]) ?? "system",
    title: String(raw.title ?? ""),
    body: String(raw.body ?? raw.message ?? ""),
    time: String(raw.time ?? "recently"),
    unread: Boolean(raw.unread ?? true),
    href: raw.href as string | undefined,
  };
}

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const useApi = featureFlags.USE_API_NOTIFICATIONS && hasAuthToken() && !isDemoMode;
  const [items, setItems] = useState<Notification[]>(seed);

  const refresh = useCallback(async () => {
    if (!useApi) {
      setItems(seed);
      return;
    }
    try {
      const rows = (await notificationsApi.list()) as Record<string, unknown>[];
      if (rows.length) setItems(rows.map(mapApiItem));
    } catch {
      /* keep local */
    }
  }, [useApi]);

  const prevUnread = useRef(0);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const poll = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const id = setInterval(poll, 60_000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [refresh]);

  useEffect(() => {
    const u = items.filter((n) => n.unread).length;
    if (u > prevUnread.current && prevUnread.current >= 0) {
      const latest = items.find((n) => n.unread);
      if (latest?.type === "match") {
        toast(latest.title, {
          description: latest.body,
          action: latest.href ? { label: "View", onClick: () => { window.location.href = latest.href!; } } : undefined,
        });
      }
    }
    prevUnread.current = u;
  }, [items]);

  const push = useCallback((n: NotifInput) => {
    setItems((prev) => [
      { id: `n${Date.now()}`, time: n.time ?? "just now", unread: true, ...n },
      ...prev,
    ]);
  }, []);

  const markAllRead = useCallback(() => {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
    if (useApi) void notificationsApi.markAllRead();
  }, [useApi]);

  const markRead = useCallback(
    (id: string) => {
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
      if (useApi) void notificationsApi.markRead(id);
    },
    [useApi],
  );

  const unread = items.filter((n) => n.unread).length;

  return (
    <NotificationsContext.Provider value={{ items, unread, push, markAllRead, markRead, refresh }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used inside NotificationsProvider");
  return ctx;
}
