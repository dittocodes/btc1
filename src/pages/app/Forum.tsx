import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useForumData } from "@/hooks/domainQueries";
import { getUser } from "@/mocks/users";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CaretUp, CaretDown, ChatTeardropDots, PushPin, Flame, Hash } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { notify } from "@/lib/notificationEvents";
import { useNotifications } from "@/contexts/NotificationsContext";
import { useAI, getMatchedContent } from "@/contexts/AIContext";
import { useDelayedLoading } from "@/hooks/use-delayed-loading";
import { ListSkeleton } from "@/components/common/Skeletons";
import { EmptyState } from "@/components/common/EmptyState";

type Vote = 1 | -1 | 0;

export default function Forum() {
  const { channels: apiChannels, threads: apiThreads } = useForumData();
  const { user } = useAuth();
  const { push } = useNotifications();
  const { smartMatch } = useAI();
  const loading = useDelayedLoading(500);
  const visibleChannels = apiChannels.filter((c) => !c.restrictTo || c.restrictTo.includes(user.role));
  const [channels, setChannels] = useState(visibleChannels);
  const [threads, setThreads] = useState(apiThreads);
  useEffect(() => setThreads(apiThreads), [apiThreads]);
  const [activeChannel, setActiveChannel] = useState(visibleChannels[0]?.id ?? "c1");
  const [sort, setSort] = useState<"hot" | "new" | "top">("hot");
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const [postOpen, setPostOpen] = useState(false);
  const [pTitle, setPTitle] = useState("");
  const [pBody, setPBody] = useState("");
  const [pChannel, setPChannel] = useState(visibleChannels[0]?.id ?? "c1");

  const allowedChannelIds = new Set(visibleChannels.map((c) => c.id));

  const handleChannel = (id: string) => {
    setActiveChannel(id);
    setChannels((cs) => cs.map((c) => c.id === id ? { ...c, unread: undefined } : c));
  };

  const vote = (id: string, dir: 1 | -1) => {
    setVotes((v) => {
      const cur = v[id] ?? 0;
      const next: Vote = cur === dir ? 0 : dir;
      const diff = next - cur;
      setThreads((ts) => ts.map((t) => {
        if (t.id !== id) return t;
        if (dir === 1) return { ...t, upvotes: t.upvotes + (next === 1 ? 1 : 0) - (cur === 1 ? 1 : 0) };
        return { ...t, downvotes: t.downvotes + (next === -1 ? 1 : 0) - (cur === -1 ? 1 : 0) };
      }));
      return { ...v, [id]: next };
    });
  };

  const submitPost = () => {
    if (pTitle.trim().length < 8 || pBody.trim().length < 20) {
      toast.error("Title needs 8+ chars and body needs 20+");
      return;
    }
    const id = `t${Date.now()}`;
    setThreads((ts) => [
      { id, channelId: pChannel, authorId: user.id, title: pTitle, body: pBody, upvotes: 1, downvotes: 0, replies: 0, postedAt: "just now", tags: [] },
      ...ts,
    ]);
    setVotes((v) => ({ ...v, [id]: 1 }));
    notify(push, { type: "custom", title: "Thread published", body: pTitle.trim(), notifType: "message" });
    toast.success("Posted ✓", { description: "Your thread is live in the channel." });
    setPostOpen(false);
    setPTitle(""); setPBody("");
  };

  let list = activeChannel === "all"
    ? threads.filter((t) => allowedChannelIds.has(t.channelId))
    : threads.filter((t) => t.channelId === activeChannel && allowedChannelIds.has(t.channelId));
  if (smartMatch && sort === "hot") {
    list = getMatchedContent(list as any, user, true) as any;
  } else if (sort === "hot") {
    list = [...list].sort((a, b) => (Number(b.trending ?? false) - Number(a.trending ?? false)) || (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes));
  }
  if (sort === "new") list = [...list].sort((a, b) => a.postedAt.localeCompare(b.postedAt));
  if (sort === "top") list = [...list].sort((a, b) => b.upvotes - a.upvotes);

  const trending = threads.filter((t) => t.trending && allowedChannelIds.has(t.channelId)).slice(0, 3);

  return (
    <div className="container-wide py-8">
      <div className="grid lg:grid-cols-[220px,1fr,280px] gap-6">
        <aside className="space-y-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3 mb-2">Channels</h2>
          <button onClick={() => handleChannel("all")} className={cn("w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium", activeChannel === "all" ? "bg-secondary text-secondary-foreground" : "hover:bg-muted")}>
            <Hash className="h-4 w-4" /> All
          </button>
          {channels.map((c) => (
            <button key={c.id} onClick={() => handleChannel(c.id)} className={cn("w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium", activeChannel === c.id ? "bg-secondary text-secondary-foreground" : "hover:bg-muted")}>
              <span className="text-base leading-none">{c.emoji}</span>
              <span className="flex-1 text-left">{c.name}</span>
              {c.unread && <span className="text-[10px] font-bold rounded-full bg-pink text-white px-1.5 py-0.5">{c.unread}</span>}
            </button>
          ))}
          <Button onClick={() => setPostOpen(true)} className="w-full mt-3 bg-gradient-purple">+ New post</Button>
        </aside>

        <main>
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold tracking-tight">
              {activeChannel === "all" ? "All discussions" : `#${channels.find((c) => c.id === activeChannel)?.name}`}
            </h1>
            <div className="flex rounded-full border bg-background p-0.5 text-xs">
              {(["hot", "new", "top"] as const).map((s) => (
                <button key={s} onClick={() => setSort(s)} className={cn("px-3 py-1 rounded-full font-medium capitalize", sort === s && "bg-muted")}>{s}</button>
              ))}
            </div>
          </div>

          {smartMatch && sort === "hot" && (
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-primary">
              Recommended for you
            </div>
          )}
          {loading ? (
            <ListSkeleton count={4} />
          ) : list.length === 0 ? (
            <EmptyState
              icon={<ChatTeardropDots className="h-6 w-6" />}
              title="No discussions yet"
              body="Be the first to start a conversation in this channel."
              action={<Button onClick={() => setPostOpen(true)} className="bg-gradient-purple">+ New post</Button>}
            />
          ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {list.map((t) => {
                const a = getUser(t.authorId);
                const ch = channels.find((c) => c.id === t.channelId);
                const v = votes[t.id] ?? 0;
                return (
                  <motion.div key={t.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Card className="p-4 hover:shadow-card-hover transition-shadow">
                      <div className="flex gap-3">
                        <div className="flex flex-col items-center text-xs gap-0.5 w-10 shrink-0">
                          <button onClick={() => vote(t.id, 1)} className={cn("h-7 w-7 rounded flex items-center justify-center transition active:scale-90", v === 1 ? "bg-emerald/15 text-emerald" : "hover:bg-emerald/10 hover:text-emerald")}>
                            <CaretUp className="h-4 w-4" />
                          </button>
                          <span className="font-bold text-sm">{t.upvotes - t.downvotes}</span>
                          <button onClick={() => vote(t.id, -1)} className={cn("h-7 w-7 rounded flex items-center justify-center transition active:scale-90", v === -1 ? "bg-destructive/15 text-destructive" : "hover:bg-destructive/10 hover:text-destructive")}>
                            <CaretDown className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                            {t.pinned && <span className="flex items-center gap-1 text-amber font-semibold"><PushPin className="h-3 w-3" />Pinned</span>}
                            {t.trending && <span className="flex items-center gap-1 text-pink font-semibold"><Flame className="h-3 w-3" />Trending</span>}
                            <span className="hover:text-primary">#{ch?.name}</span>
                            <span>· {t.postedAt} ago</span>
                            <span>· by</span>
                            <Link to={`/app/profile/${a.slug}`} className="flex items-center gap-1 hover:text-primary">
                              <Avatar className="h-4 w-4"><AvatarImage src={a.avatarUrl} /><AvatarFallback>{a.name[0]}</AvatarFallback></Avatar>
                              {a.name}
                            </Link>
                          </div>
                          <Link to={`/app/forum/${t.id}`} className="block">
                            <h3 className="font-semibold mt-1 hover:text-primary">{t.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{t.body}</p>
                          </Link>
                          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><ChatTeardropDots className="h-3.5 w-3.5" />{t.replies}</span>
                            <div className="flex gap-1.5">
                              {t.tags.map((tag) => <span key={tag} className="rounded-full bg-muted px-2 py-0.5">{tag}</span>)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          )}
        </main>

        <aside className="hidden lg:block space-y-4">
          <Card className="p-5">
            <h3 className="font-semibold text-sm flex items-center gap-2"><Flame className="h-4 w-4 text-pink" /> Trending now</h3>
            <div className="mt-3 space-y-3">
              {trending.map((t, i) => (
                <Link key={t.id} to={`/app/forum/${t.id}`} className="block group">
                  <div className="flex gap-3">
                    <div className="text-2xl font-bold text-muted-foreground/40">{i + 1}</div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium line-clamp-2 group-hover:text-primary">{t.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{t.upvotes} ▲ · {t.replies} replies</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="font-semibold text-sm">Community rules</h3>
            <ol className="mt-3 text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
              <li>Be kind. We're all building.</li>
              <li>No spam, no DMs without consent.</li>
              <li>Source your strong claims.</li>
              <li>Don't dox. Ever.</li>
            </ol>
          </Card>
        </aside>
      </div>

      <Dialog open={postOpen} onOpenChange={setPostOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Start a discussion</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Channel</label>
              <Select value={pChannel} onValueChange={setPChannel}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {channels.map((c) => <SelectItem key={c.id} value={c.id}>{c.emoji} #{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Title</label>
              <Input value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="What's the headline?" className="mt-1.5" />
            </div>
            <div>
              <label className="text-sm font-medium">Body</label>
              <Textarea rows={6} value={pBody} onChange={(e) => setPBody(e.target.value)} placeholder="Add context, links, code blocks…" className="mt-1.5" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPostOpen(false)}>Cancel</Button>
            <Button onClick={submitPost} className="bg-gradient-purple">Post</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
