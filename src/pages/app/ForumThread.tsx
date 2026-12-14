import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getUserSafe, profilePath } from "@/lib/userUtils";
import { useForumThread } from "@/hooks/domainQueries";
import { forumApi } from "@/api/domains";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { featureFlags } from "@/api/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CaretLeft, CaretUp, CaretDown, PushPin, Flame, ChatTeardropDots, ShareNetwork } from "@phosphor-icons/react";
import { toast } from "sonner";

const fakeReplies = [
  { id: "r1", authorId: "u3", body: "Massive congrats. Curious — what worked best for first-meeting conversion? Cold intros or warm?", up: 42, time: "2h" },
  { id: "r2", authorId: "u2", body: "Did you have a target multiple in mind, or was it reverse-engineered from runway needs?", up: 28, time: "3h" },
  { id: "r3", authorId: "u5", body: "The 6-week timeline is wild. What was your average meetings/week?", up: 19, time: "1h" },
  { id: "r4", authorId: "u4", body: "Would love to see the deck, even redacted. Any chance?", up: 11, time: "45m" },
];

export default function ForumThread() {
  const { threadId = "" } = useParams();
  const { thread: t, channel: ch } = useForumThread(threadId);
  const { user } = useAuth();
  const [reply, setReply] = useState("");
  const [replies, setReplies] = useState(fakeReplies);
  const [submitting, setSubmitting] = useState(false);

  if (!t) return <div className="container-wide py-12">Thread not found.</div>;

  const a = getUserSafe(t.authorId);

  const postReply = async () => {
    if (reply.trim().length < 5) {
      toast.error("Write a bit more before posting");
      return;
    }
    setSubmitting(true);
    try {
      if (featureFlags.USE_API_FORUM && hasAuthToken() && !isDemoMode) {
        await forumApi.reply(threadId, { body: reply, id: `reply-${Date.now()}` });
      }
      setReplies((prev) => [
        { id: `r${Date.now()}`, authorId: user.id, body: reply, up: 0, time: "just now" },
        ...prev,
      ]);
      setReply("");
      toast.success("Reply posted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not post reply");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-wide py-8 max-w-4xl">
      <Link to="/app/forum" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
        <CaretLeft className="h-4 w-4" /> All threads
      </Link>

      <Card className="mt-4 p-6">
        <div className="flex gap-4">
          <div className="flex flex-col items-center w-12 shrink-0">
            <button type="button" className="h-8 w-8 rounded hover:bg-emerald/10 hover:text-emerald flex items-center justify-center">
              <CaretUp className="h-5 w-5" />
            </button>
            <span className="font-bold">{t.upvotes - t.downvotes}</span>
            <button type="button" className="h-8 w-8 rounded hover:bg-destructive/10 hover:text-destructive flex items-center justify-center">
              <CaretDown className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
              {t.pinned && (
                <span className="flex items-center gap-1 text-amber font-semibold">
                  <PushPin className="h-3 w-3" />
                  Pinned
                </span>
              )}
              {t.trending && (
                <span className="flex items-center gap-1 text-pink font-semibold">
                  <Flame className="h-3 w-3" />
                  Trending
                </span>
              )}
              <span>#{ch?.name}</span>
              <span>· {t.postedAt} ago</span>
            </div>
            <h1 className="text-2xl font-bold mt-2">{t.title}</h1>
            <Link to={profilePath(a)} className="mt-3 flex items-center gap-2 group">
              <Avatar className="h-8 w-8">
                <AvatarImage src={a.avatarUrl} />
                <AvatarFallback>{a.name[0]}</AvatarFallback>
              </Avatar>
              <div>
                <div className="text-sm font-medium group-hover:text-primary">{a.name}</div>
                <div className="text-xs text-muted-foreground">
                  {a.title}
                  {a.company && ` · ${a.company}`}
                </div>
              </div>
            </Link>
            <p className="mt-4 leading-relaxed">{t.body}</p>
            <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <ChatTeardropDots className="h-4 w-4" />
                {t.replies} replies
              </span>
              <Button size="sm" variant="ghost">
                <ShareNetwork className="h-4 w-4" /> Share
              </Button>
              <div className="flex gap-1.5 ml-auto">
                {t.tags.map((tag: string) => (
                  <span key={tag} className="text-xs rounded-full bg-muted px-2 py-0.5">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card className="mt-4 p-4">
        <Textarea rows={4} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Add to the discussion…" />
        <div className="mt-3 flex justify-end">
          <Button onClick={() => void postReply()} disabled={submitting} className="bg-gradient-purple">
            {submitting ? "Posting…" : "Post reply"}
          </Button>
        </div>
      </Card>

      <div className="mt-6 space-y-3">
        {replies.map((r) => {
          const author = getUserSafe(r.authorId);
          return (
            <Card key={r.id} className="p-4">
              <div className="flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={author.avatarUrl} />
                  <AvatarFallback>{author.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{author.name}</span>
                    <span>· {r.time}</span>
                  </div>
                  <p className="mt-1 text-sm">{r.body}</p>
                </div>
                <span className="text-xs font-semibold text-muted-foreground">▲ {r.up}</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
