import { memo } from "react";
import { ArrowFatUp, ChatTeardropDots } from "@phosphor-icons/react";
import type { Thread } from "@/mocks/forum";
import { getUser } from "@/mocks/users";

export interface ForumThreadRowProps {
  thread: Thread;
  voted?: boolean;
  preview?: boolean;
}

export const ForumThreadRow = memo(function ForumThreadRow({ thread, voted = false, preview = false }: ForumThreadRowProps) {
  const author = getUser(thread.authorId);

  return (
    <article className="flex gap-3 p-4 border-b border-zinc-100 last:border-0 hover:bg-zinc-50/80 transition-colors">
      <div className="flex flex-col items-center gap-0.5 shrink-0 w-10">
        <button
          type="button"
          aria-label="Upvote"
          className="p-1 rounded hover:bg-violet-50"
          disabled={preview}
        >
          <ArrowFatUp size={18} weight={voted ? "fill" : "regular"} className={voted ? "text-violet-600" : "text-zinc-400"} />
        </button>
        <span className="text-xs font-bold text-zinc-800">{thread.upvotes}</span>
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-zinc-900 text-sm leading-snug">{thread.title}</h4>
        <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{thread.body}</p>
        <div className="flex items-center gap-3 mt-2 text-[11px] text-zinc-400">
          <img src={author.avatar} alt="" className="h-5 w-5 rounded-full" />
          <span>{author.name}</span>
          <span>· {thread.postedAt}</span>
          <span className="flex items-center gap-0.5">
            <ChatTeardropDots size={12} aria-hidden />
            {thread.replies}
          </span>
        </div>
      </div>
    </article>
  );
});
