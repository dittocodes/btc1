import { Button } from "@/components/ui/button";
import { Warning } from "@phosphor-icons/react";

const reports = [
  { id: "r1", preview: "Spam link in fundraising thread…", reason: "Spam", author: "user_x", count: 3 },
  { id: "r2", preview: "Off-topic marketplace listing…", reason: "Off-topic", author: "user_y", count: 1 },
];

export default function AdminModeration() {
  return (
    <div className="container-wide py-8 space-y-6">
      <h1 className="text-3xl font-bold text-zinc-900">Moderation</h1>
      <div className="space-y-3">
        {reports.map((r) => (
          <div key={r.id} className="btc-card flex flex-col md:flex-row md:items-center gap-4">
            <Warning size={32} className="text-amber-500 shrink-0" aria-hidden />
            <div className="flex-1">
              <p className="text-sm text-zinc-800">{r.preview}</p>
              <p className="text-xs text-zinc-500 mt-1">{r.reason} · {r.count} reports · @{r.author}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline">Keep Content</Button>
              <Button size="sm" variant="secondary">Remove Content</Button>
              <Button size="sm" variant="destructive">Ban User</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
