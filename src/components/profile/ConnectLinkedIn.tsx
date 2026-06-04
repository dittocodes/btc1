import { useState } from "react";
import { LinkedinLogo, SealCheck, CircleNotch } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fetchLinkedInPreview } from "@/lib/socialConnect";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export function ConnectLinkedIn() {
  const { user, updateProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(user.links?.linkedin ? `https://linkedin.com/in/${user.links.linkedin}` : "");
  const [preview, setPreview] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const verified = !!user.links?.linkedin && user.verified;

  const fetchPreview = async () => {
    setLoading(true);
    try {
      const data = await fetchLinkedInPreview(url);
      setPreview(data);
    } catch {
      toast.error("Could not fetch LinkedIn profile");
    } finally {
      setLoading(false);
    }
  };

  const importData = () => {
    if (!preview) return;
    updateProfile({
      bio: String(preview.summary ?? user.bio),
      links: { ...user.links, linkedin: url.split("/").pop() || user.links?.linkedin },
    });
    toast.success("LinkedIn data imported");
    setOpen(false);
  };

  return (
    <div className="btc-card">
      <div className="flex items-start gap-3">
        <LinkedinLogo size={32} className="text-[#0A66C2]" weight="fill" aria-hidden />
        <div className="flex-1">
          <h3 className="font-semibold text-zinc-900">Connect LinkedIn</h3>
          <p className="text-sm text-zinc-600 mt-1">Verify your professional background and auto-fill work history, skills, and bio.</p>
          {verified && (
            <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-[#0A66C2]">
              <SealCheck size={14} weight="fill" /> LinkedIn Verified
            </span>
          )}
          <Button className="mt-3 bg-[#0A66C2] hover:bg-[#004182] text-white" onClick={() => setOpen(true)}>
            <LinkedinLogo size={18} className="mr-1" /> Connect LinkedIn
          </Button>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter your LinkedIn Profile URL</DialogTitle>
            <DialogDescription>Paste your public profile link. We fetch a preview you can import into BTC.</DialogDescription>
          </DialogHeader>
          <input className="btc-input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.linkedin.com/in/your-username" aria-label="LinkedIn URL" />
          <Button onClick={() => void fetchPreview()} disabled={loading || !url}>
            {loading ? <CircleNotch className="animate-spin" size={18} /> : null} Verify & Import
          </Button>
          {preview && (
            <div className="btc-card shadow-none text-sm">
              <p>We found: <strong>{String(preview.name)}</strong> · {String(preview.headline)}</p>
              <Button className="mt-2" onClick={importData}>Import This Data</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
