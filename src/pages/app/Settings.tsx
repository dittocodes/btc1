import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { toast } from "sonner";
import { usersApi } from "@/api/users";
import { Envelope, BellSimple, Lock, UserCircle, Trash, Plugs } from "@phosphor-icons/react";
import { ConnectLinkedIn } from "@/components/profile/ConnectLinkedIn";
import { ConnectGitHub } from "@/components/profile/ConnectGitHub";
import { MentorAvailabilityEditor } from "@/components/mentorship/MentorAvailabilityEditor";
import { Chalkboard } from "@phosphor-icons/react";

export default function Settings() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const showMentorTab = user.role === "mentor" || user.role === "admin";
  const defaultTab = showMentorTab && searchParams.get("tab") === "mentorship" ? "mentorship" : "profile";

  return (
    <div className="container-wide py-8 max-w-4xl">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      <p className="text-muted-foreground mt-1">Manage your account, notifications, and privacy.</p>

      <Tabs defaultValue={defaultTab} className="mt-8">
        <TabsList className={`grid w-full grid-cols-2 ${showMentorTab ? "md:grid-cols-6" : "md:grid-cols-5"}`}>
          <TabsTrigger value="profile"><UserCircle className="h-4 w-4 mr-1.5" /> Profile</TabsTrigger>
          {showMentorTab && (
            <TabsTrigger value="mentorship"><Chalkboard className="h-4 w-4 mr-1.5" /> Mentorship</TabsTrigger>
          )}
          <TabsTrigger value="accounts"><Plugs className="h-4 w-4 mr-1.5" /> Accounts</TabsTrigger>
          <TabsTrigger value="notifications"><BellSimple className="h-4 w-4 mr-1.5" /> Notifications</TabsTrigger>
          <TabsTrigger value="privacy"><Lock className="h-4 w-4 mr-1.5" /> Privacy</TabsTrigger>
          <TabsTrigger value="account"><Trash className="h-4 w-4 mr-1.5" /> Account</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6" id="profile">
          <ProfileTab user={user} />
        </TabsContent>
        {showMentorTab && (
          <TabsContent value="mentorship" className="mt-6" id="mentor-availability">
            <MentorAvailabilityEditor />
          </TabsContent>
        )}
        <TabsContent value="accounts" className="mt-6 space-y-4" id="accounts">
          <ConnectLinkedIn />
          <ConnectGitHub />
        </TabsContent>
        <TabsContent value="notifications" className="mt-6">
          <NotificationsTab />
        </TabsContent>
        <TabsContent value="privacy" className="mt-6">
          <PrivacyTab />
        </TabsContent>
        <TabsContent value="account" className="mt-6">
          <AccountTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProfileTab({ user }: { user: ReturnType<typeof useAuth>["user"] }) {
  const { updateProfile, refreshFromApi, isApiSession } = useAuth();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(`${user.slug}@bengalurutech.com`);
  const useApi = usersApi.enabled && isApiSession;

  const save = async () => {
    try {
      if (useApi) {
        const updated = await usersApi.updateMe({ name });
        updateProfile(updated as Partial<typeof user>);
        await refreshFromApi();
      }
      toast.success("Profile saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    }
  };

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Public profile</h3>
        <Button variant="outline" size="sm" asChild>
          <Link to={`/app/profile/${user.slug}`}>Full editor (photo & links)</Link>
        </Button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="set-name">Display name</Label>
          <Input id="set-name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="set-email">Email</Label>
          <Input id="set-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="set-role">Role</Label>
          <Select defaultValue={user.role}>
            <SelectTrigger id="set-role" className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["founder", "developer", "designer", "investor", "mentor", "student", "admin"].map((r) => (
                <SelectItem key={r} value={r}>{r}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground mt-1">Role changes require admin approval.</p>
        </div>
        <div>
          <Label htmlFor="set-loc">Location</Label>
          <Input id="set-loc" defaultValue={user.location} className="mt-1" />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button onClick={() => void save()} className="bg-gradient-purple shadow-button">
          Save changes
        </Button>
      </div>
    </Card>
  );
}

function Toggle({
  title,
  desc,
  defaultChecked,
}: {
  title: string;
  desc: string;
  defaultChecked?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b last:border-0">
      <div>
        <div className="font-medium text-sm">{title}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
      </div>
      <Switch defaultChecked={defaultChecked} onCheckedChange={(v) => toast(v ? "Enabled" : "Disabled", { description: title })} />
    </div>
  );
}

const NOTIF_KEYS = [
  "cofounder_matches",
  "job_applicants",
  "mentor_reminders",
  "forum_replies",
  "event_rsvps",
  "weekly_digest",
  "product_updates",
] as const;

type NotifKey = (typeof NOTIF_KEYS)[number];

const NOTIF_DEFAULTS: Record<NotifKey, boolean> = {
  cofounder_matches: true,
  job_applicants: true,
  mentor_reminders: true,
  forum_replies: true,
  event_rsvps: true,
  weekly_digest: false,
  product_updates: false,
};

function loadNotifPrefs(): Record<NotifKey, boolean> {
  try {
    const raw = localStorage.getItem("btc-notif-prefs");
    if (!raw) return { ...NOTIF_DEFAULTS };
    return { ...NOTIF_DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...NOTIF_DEFAULTS };
  }
}

function NotificationsTab() {
  const [prefs, setPrefs] = useState(loadNotifPrefs);

  const setKey = (key: NotifKey, v: boolean) => {
    setPrefs((p) => {
      const next = { ...p, [key]: v };
      localStorage.setItem("btc-notif-prefs", JSON.stringify(next));
      return next;
    });
  };

  const save = () => {
    localStorage.setItem("btc-notif-prefs", JSON.stringify(prefs));
    toast.success("Notification preferences saved");
  };

  const rows: { key: NotifKey; title: string; desc: string }[] = [
    { key: "cofounder_matches", title: "New co-founder matches", desc: "Email when someone matches above 80%." },
    { key: "job_applicants", title: "Job applicants", desc: "Push when a candidate applies to your listing." },
    { key: "mentor_reminders", title: "Mentor session reminders", desc: "24h + 1h before each booked session." },
    { key: "forum_replies", title: "Forum replies", desc: "When someone replies to your thread." },
    { key: "event_rsvps", title: "Event RSVPs", desc: "Confirmation + reminder for events you've RSVP'd to." },
    { key: "weekly_digest", title: "Weekly digest", desc: "A summary of activity every Monday." },
    { key: "product_updates", title: "Product updates", desc: "New BTC features and major changes." },
  ];

  return (
    <Card className="p-6">
      <h3 className="font-semibold flex items-center gap-2"><Envelope className="h-4 w-4" /> Email + push</h3>
      <div className="mt-3">
        {rows.map((r) => (
          <div key={r.key} className="flex items-start justify-between gap-4 py-3 border-b last:border-0">
            <div>
              <div className="font-medium text-sm">{r.title}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{r.desc}</div>
            </div>
            <Switch checked={prefs[r.key]} onCheckedChange={(v) => setKey(r.key, v)} />
          </div>
        ))}
      </div>
      <Button className="mt-4 bg-gradient-purple shadow-button" onClick={save}>Save preferences</Button>
    </Card>
  );
}

function PrivacyTab() {
  return (
    <Card className="p-6">
      <h3 className="font-semibold">Visibility</h3>
      <div className="mt-3">
        <Toggle title="Public profile" desc="Show your profile to non-members of BTC." defaultChecked />
        <Toggle title="Show in co-founder search" desc="Appear in match results for builders looking for co-founders." defaultChecked />
        <Toggle title="Show on Talent board" desc="Recruiters can find your skills + open-to status." defaultChecked />
        <Toggle title="Allow DMs from non-connections" desc="Let any verified member message you." />
        <Toggle title="Hide reputation score" desc="Don't display your numerical reputation publicly." />
      </div>
    </Card>
  );
}

function AccountTab() {
  const [deleteConfirm, setDeleteConfirm] = useState("");
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="font-semibold">Change email</h3>
        <p className="text-sm text-muted-foreground mt-2">Contact support to change email.</p>
      </Card>
      <Card className="p-6">
        <h3 className="font-semibold">Sessions</h3>
        <div className="mt-3 text-sm text-muted-foreground">
          You're signed in on <span className="font-medium text-foreground">2 devices</span>. Sign out of all sessions if you suspect unauthorized access.
        </div>
        <Button variant="outline" className="mt-4" onClick={() => toast.success("Signed out of all other sessions")}>
          Sign out other sessions
        </Button>
      </Card>

      <Card className="p-6 border-destructive/30">
        <h3 className="font-semibold text-destructive flex items-center gap-2"><Trash className="h-4 w-4" /> Danger zone</h3>
        <p className="text-sm text-muted-foreground mt-2">
          Deleting your account removes your profile, posts, listings and applications. This action cannot be undone.
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="mt-4 border-red-300 text-red-700">Delete my account</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete account?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes your BTC profile, posts, listings, and applications. Type DELETE MY ACCOUNT to confirm.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <input
              className="btc-input mt-2"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE MY ACCOUNT"
              aria-label="Confirm delete"
            />
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={deleteConfirm !== "DELETE MY ACCOUNT"}
                onClick={() => toast.error("Account deletion is disabled in this preview build")}
              >
                Confirm delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </div>
  );
}
