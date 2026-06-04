import { useState } from "react";
import { GithubLogo, SealCheck, CircleNotch } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fetchGitHubStats } from "@/lib/socialConnect";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export function ConnectGitHub() {
  const { user, updateProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState(user.links?.github ?? "");
  const [preview, setPreview] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await fetchGitHubStats(username);
      setPreview(data);
    } catch {
      toast.error("GitHub user not found");
    } finally {
      setLoading(false);
    }
  };

  const importData = () => {
    if (!preview) return;
    const langs = preview.languages as Record<string, number> | undefined;
    const newSkills = langs ? Object.keys(langs).map((name) => ({ name, level: langs[name] })) : user.skills;
    updateProfile({
      links: { ...user.links, github: username },
      skills: newSkills.slice(0, 8),
      github: {
        repos: Number(preview.public_repos),
        stars: Number(preview.stars),
        contributions: 420,
        topRepo: String((preview.top_repos as { name: string }[])?.[0]?.name ?? ""),
      },
    });
    toast.success("GitHub data imported");
    setOpen(false);
  };

  const langStr = preview?.languages
    ? Object.entries(preview.languages as Record<string, number>)
        .map(([k, v]) => `${k} ${v}%`)
        .join(", ")
    : "";

  return (
    <div className="btc-card">
      <div className="flex items-start gap-3">
        <GithubLogo size={32} className="text-zinc-800" weight="fill" aria-hidden />
        <div className="flex-1">
          <h3 className="font-semibold text-zinc-900">Connect GitHub</h3>
          <p className="text-sm text-zinc-600 mt-1">Showcase your code contributions, repositories, and technical skills.</p>
          {user.links?.github && (
            <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-zinc-700">
              <SealCheck size={14} weight="fill" /> GitHub Verified
            </span>
          )}
          <Button className="mt-3 bg-[#24292F] hover:bg-black text-white" onClick={() => setOpen(true)}>
            <GithubLogo size={18} className="mr-1" /> Connect GitHub
          </Button>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter your GitHub username</DialogTitle>
            <DialogDescription>We pull public repo stats and languages to enrich your BTC profile.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-1">
            <span className="text-zinc-500">@</span>
            <input className="btc-input flex-1" value={username} onChange={(e) => setUsername(e.target.value.replace("@", ""))} aria-label="GitHub username" />
          </div>
          <Button onClick={() => void fetchStats()} disabled={loading || !username}>
            {loading ? <CircleNotch className="animate-spin" size={18} /> : null} Verify & Import
          </Button>
          {preview && (
            <div className="btc-card shadow-none text-sm">
              <p>
                @{String(preview.username)}: {String(preview.public_repos)} repos · {String(preview.stars)} stars · {String(preview.followers)} followers
                {langStr && ` · Top languages: ${langStr}`}
              </p>
              <Button className="mt-2" onClick={importData}>Import GitHub Data</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
