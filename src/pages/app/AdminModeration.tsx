import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Warning } from "@phosphor-icons/react";
import { adminApi, type ModerationReport } from "@/api/admin";
import { toast } from "sonner";

const MOCK_REPORTS: ModerationReport[] = [
  { id: "r1", preview: "Spam link in fundraising thread…", reason: "Spam", author: "user_x", count: 3, status: "pending" },
  { id: "r2", preview: "Off-topic marketplace listing…", reason: "Off-topic", author: "user_y", count: 1, status: "pending" },
];

export default function AdminModeration() {
  const [reports, setReports] = useState<ModerationReport[]>(adminApi.enabled ? [] : MOCK_REPORTS);
  const [loading, setLoading] = useState(adminApi.enabled);

  useEffect(() => {
    if (!adminApi.enabled) return;
    void adminApi
      .listReports()
      .then(setReports)
      .catch(() => toast.error("Could not load reports"))
      .finally(() => setLoading(false));
  }, []);

  const resolve = async (id: string, action: "keep" | "remove" | "ban") => {
    if (!adminApi.enabled) {
      toast.message("API required", { description: "Sign in via /admin/login to moderate content." });
      return;
    }
    try {
      await adminApi.resolveReport(id, action);
      setReports((cur) => cur.filter((r) => r.id !== id));
      toast.success(action === "keep" ? "Content kept" : action === "remove" ? "Content removed" : "User suspended");
    } catch {
      toast.error("Action failed");
    }
  };

  return (
    <div className="container-wide space-y-6 py-8">
      <h1 className="text-3xl font-bold text-zinc-900">Moderation</h1>
      {loading && <p className="text-sm text-zinc-500">Loading reports…</p>}
      <div className="space-y-3">
        {reports.map((r) => (
          <div key={r.id} className="btc-card flex flex-col gap-4 md:flex-row md:items-center">
            <Warning size={32} className="shrink-0 text-amber-500" aria-hidden />
            <div className="flex-1">
              <p className="text-sm text-zinc-800">{r.preview}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {r.reason} · {r.count} reports · @{r.author}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => void resolve(r.id, "keep")}>
                Keep Content
              </Button>
              <Button size="sm" variant="secondary" onClick={() => void resolve(r.id, "remove")}>
                Remove Content
              </Button>
              <Button size="sm" variant="destructive" onClick={() => void resolve(r.id, "ban")}>
                Ban User
              </Button>
            </div>
          </div>
        ))}
        {!loading && reports.length === 0 && (
          <p className="text-sm text-zinc-500">No pending reports.</p>
        )}
      </div>
    </div>
  );
}
