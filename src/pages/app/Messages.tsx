import { useState, useRef, useEffect } from "react";
import { useConversations } from "@/hooks/domainQueries";
import { useAuth } from "@/contexts/AuthContext";
import { users } from "@/mocks/users";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { getUserSafe, profilePath } from "@/lib/userUtils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PaperPlaneTilt, MagnifyingGlass } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export default function Messages() {
  const { user } = useAuth();
  const { conversations: seedConversations } = useConversations();
  const [convos, setConvos] = useState(seedConversations.filter((c) => c?.id && c?.withId));
  useEffect(() => setConvos(seedConversations.filter((c) => c?.id && c?.withId)), [seedConversations]);
  const [activeId, setActiveId] = useState(convos[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [newUserId, setNewUserId] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const active = convos.find((c) => c.id === activeId);
  if (!active) {
    return (
      <div className="container-wide py-6">
        <h1 className="text-3xl font-bold">Messages</h1>
        <p className="text-muted-foreground mt-2">No conversations yet.</p>
        <Button className="mt-4" onClick={() => setNewOpen(true)}>Start a conversation</Button>
        <NewConvoDialog open={newOpen} onOpenChange={setNewOpen} userId={newUserId} setUserId={setNewUserId} onStart={startConversation} currentUserId={user.id} />
      </div>
    );
  }
  const filtered = convos.filter((c) => {
    const u = getUserSafe(c.withId);
    const q = filter.toLowerCase();
    return !q || u.name.toLowerCase().includes(q) || c.preview.toLowerCase().includes(q);
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [activeId, active.messages.length]);

  // Mark active conversation read
  useEffect(() => {
    setConvos((prev) =>
      prev.map((c) => (c.id === activeId ? { ...c, unread: 0 } : c)),
    );
  }, [activeId]);

  const send = () => {
    if (!draft.trim() || !activeId) return;
    const text = draft.trim();
    const tempId = `m${Date.now()}`;
    setConvos((prev) =>
      prev.map((c) =>
        c.id === activeId
          ? {
              ...c,
              preview: text,
              lastTime: "now",
              messages: [
                ...c.messages,
                { id: tempId, fromId: user.id, text, time: "now", mine: true },
              ],
            }
          : c,
      ),
    );
    setDraft("");
  };

  const startConversation = () => {
    const u = users.find((x) => x.id === newUserId);
    if (!u) {
      toast.error("Select a member");
      return;
    }
    const existing = convos.find((c) => c.withId === u.id);
    if (existing) {
      setActiveId(existing.id);
      setNewOpen(false);
      return;
    }
    const id = `c${Date.now()}`;
    setConvos((prev) => [
      { id, withId: u.id, preview: "New conversation", lastTime: "now", unread: 0, messages: [] },
      ...prev,
    ]);
    setActiveId(id);
    setNewOpen(false);
    toast.success(`Started chat with ${u.name}`);
  };

  return (
    <div className="container-wide py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
          <p className="text-muted-foreground mt-1">Direct conversations with your matches and connections.</p>
        </div>
        <Button variant="outline" onClick={() => setNewOpen(true)}>New message</Button>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-[320px_1fr] gap-4 h-[calc(100vh-220px)] min-h-[520px]">
        {/* Conversation list */}
        <aside className="rounded-2xl border bg-card overflow-hidden flex flex-col">
          <div className="p-3 border-b">
            <div className="flex items-center gap-2 h-9 px-3 rounded-full bg-muted/60">
              <MagnifyingGlass className="h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Filter conversations"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filtered.map((c) => {
              const u = getUserSafe(c.withId);
              const isActive = c.id === activeId;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className={cn(
                    "w-full text-left flex gap-3 px-4 py-3 border-b last:border-0 hover:bg-muted/50 transition-colors",
                    isActive && "bg-primary/5",
                  )}
                >
                  <Avatar className="h-10 w-10 shrink-0">
                    <AvatarImage src={u.avatarUrl} />
                    <AvatarFallback>{u.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm truncate">{u.name}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0">{c.lastTime}</span>
                    </div>
                    {c.context && (
                      <div className="text-[10px] uppercase tracking-wider text-primary font-bold truncate">{c.context}</div>
                    )}
                    <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{c.preview}</div>
                  </div>
                  {c.unread > 0 && (
                    <span className="h-5 min-w-5 px-1.5 rounded-full bg-pink text-[10px] font-bold text-white flex items-center justify-center self-center">
                      {c.unread}
                    </span>
                  )}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-muted-foreground">No matches.</div>
            )}
          </div>
        </aside>

        {/* Active thread */}
        <section className="rounded-2xl border bg-card overflow-hidden flex flex-col">
          <ThreadHeader withId={active.withId} context={active.context} />
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
            {active.messages.map((m) => {
              const sender = getUserSafe(m.fromId);
              return (
                <div
                  key={m.id}
                  className={cn("flex gap-3", m.mine ? "flex-row-reverse" : "")}
                >
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage src={sender.avatarUrl} />
                    <AvatarFallback>{sender.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className={cn("max-w-[70%]", m.mine ? "items-end" : "items-start", "flex flex-col gap-1")}>
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-2.5 text-sm",
                        m.mine
                          ? "bg-gradient-purple text-primary-foreground rounded-br-md"
                          : "bg-muted text-foreground rounded-bl-md",
                      )}
                    >
                      {m.text}
                    </div>
                    <span className="text-[10px] text-muted-foreground">{m.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="p-3 border-t flex gap-2">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send())}
              placeholder="Type a message…"
              className="flex-1"
            />
            <Button onClick={send} disabled={!draft.trim()} className="bg-gradient-purple shadow-button">
              <PaperPlaneTilt className="h-4 w-4" />
            </Button>
          </div>
        </section>
      </div>
      <NewConvoDialog open={newOpen} onOpenChange={setNewOpen} userId={newUserId} setUserId={setNewUserId} onStart={startConversation} currentUserId={user.id} />
    </div>
  );
}

function NewConvoDialog({
  open,
  onOpenChange,
  userId,
  setUserId,
  onStart,
  currentUserId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  userId: string;
  setUserId: (id: string) => void;
  onStart: () => void;
  currentUserId: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New conversation</DialogTitle>
        </DialogHeader>
        <select
          className="w-full h-10 rounded-md border px-3 text-sm"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          aria-label="Select member"
        >
          <option value="">Choose a member…</option>
          {users.filter((u) => u.id !== currentUserId).slice(0, 20).map((u) => (
            <option key={u.id} value={u.id}>{u.name} · {u.title}</option>
          ))}
        </select>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="bg-gradient-purple" onClick={onStart}>Start chat</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ThreadHeader({ withId, context }: { withId: string; context?: string }) {
  const u = getUserSafe(withId);
  return (
    <div className="px-5 py-3 border-b flex items-center gap-3">
      <Avatar className="h-10 w-10">
        <AvatarImage src={u.avatarUrl} />
        <AvatarFallback>{u.name[0]}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="font-bold leading-tight">{u.name}</div>
        <div className="text-xs text-muted-foreground truncate">
          {context ?? `${u.title}${u.company ? ` · ${u.company}` : ""}`}
        </div>
      </div>
      <Button variant="outline" size="sm">View profile</Button>
    </div>
  );
}
