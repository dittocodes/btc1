import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import type { Application } from "@/mocks/jobs";
import { getUser } from "@/mocks/users";
import { listings } from "@/mocks/jobs";
import { Envelope, DownloadSimple } from "@phosphor-icons/react";

interface ApplicantDetailPanelProps {
  app: Application;
  open: boolean;
  onClose: () => void;
}

export function ApplicantDetailPanel({ app, open, onClose }: ApplicantDetailPanelProps) {
  const user = getUser(app.applicantId);
  const listing = listings.find((l) => l.id === app.listingId);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-[480px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{user.name}</SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-4 text-sm">
          <img src={user.avatarUrl} alt={user.name} className="h-16 w-16 rounded-full" />
          <p className="text-zinc-600">{user.title} · {user.location}</p>
          <p>{user.bio}</p>
          {listing && (
            <p>
              <strong>Listing:</strong> {listing.title} at {listing.company}
            </p>
          )}
          <p><strong>Stage:</strong> {app.stage}</p>
          <p><strong>Applied:</strong> {app.appliedAt} ago</p>
          {app.note && <p><strong>Note:</strong> {app.note}</p>}
          <div className="flex flex-wrap gap-1.5">
            {user.skills.map((s) => (
              <span key={s.name} className="text-xs bg-zinc-100 px-2 py-0.5 rounded-full">{s.name}</span>
            ))}
          </div>
          {user.links?.github && (
            <a href={`https://github.com/${user.links.github}`} className="text-violet-600 block" target="_blank" rel="noreferrer">
              GitHub: @{user.links.github}
            </a>
          )}
          {user.links?.linkedin && (
            <a href={`https://linkedin.com/in/${user.links.linkedin}`} className="text-violet-600 block" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          )}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" size="sm" asChild>
              <a href={`mailto:${user.slug}@btc.demo?subject=Re: ${listing?.title ?? "Role"}`}>
                <Envelope size={16} className="mr-1" /> Send Email
              </a>
            </Button>
            <Button variant="outline" size="sm" disabled title="No resume uploaded">
              <DownloadSimple size={16} className="mr-1" /> Download Resume
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
