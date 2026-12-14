import { useParams } from "react-router-dom";
import { findUser, type User } from "@/mocks/users";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SealCheck, MapPin, Globe, GithubLogo, LinkedinLogo, XLogo, Envelope, Star, GitFork, Trophy, ChatTeardropDots, PencilSimple, X } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { useState, useMemo, useEffect } from "react";
import { hasAuthToken } from "@/lib/demoMode";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { usersApi } from "@/api/users";
import { AvatarEditor } from "@/components/profile/AvatarEditor";
import { ProfileCompletenessBanner } from "@/components/profile/ProfileCompletenessBanner";
import { BadgeDisplay } from "@/components/profile/BadgeDisplay";
import { cn } from "@/lib/utils";
import { normalizeUserPayload, userInitial } from "@/lib/userUtils";

const COVER_PRESETS = [
  { id: "default", label: "Purple", value: "var(--gradient-cover)" },
  { id: "sunset", label: "Sunset", value: "linear-gradient(135deg, #f97316, #ec4899)" },
  { id: "ocean", label: "Ocean", value: "linear-gradient(135deg, #0ea5e9, #6366f1)" },
  { id: "forest", label: "Forest", value: "linear-gradient(135deg, #10b981, #14b8a6)" },
  { id: "night", label: "Night", value: "linear-gradient(135deg, #1e1b4b, #312e81)" },
];

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60),
  title: z.string().min(2).max(80),
  company: z.string().max(80).optional(),
  bio: z.string().min(20, "Bio should be at least 20 characters").max(280, "Keep it under 280"),
  location: z.string().min(2).max(80),
  openTo: z.string().max(120).optional(),
  skills: z.string().max(200).optional(),
  linkedin: z.string().url("Invalid URL").or(z.literal("")).optional(),
  github: z.string().url("Invalid URL").or(z.literal("")).optional(),
  twitter: z.string().url("Invalid URL").or(z.literal("")).optional(),
  website: z.string().url("Invalid URL").or(z.literal("")).optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

type ProfileOverride = Partial<
  Pick<User, "name" | "title" | "company" | "bio" | "location" | "openTo" | "avatarUrl" | "coverGradient" | "links">
>;
const overrides: Record<string, ProfileOverride> = {};

export default function Profile() {
  const { slug } = useParams();
  const { user: me, updateProfile, refreshFromApi, isApiSession } = useAuth();
  const [fetchedUser, setFetchedUser] = useState<User | null>(null);
  useEffect(() => {
    if (!slug || slug === me.slug || !usersApi.enabled || !hasAuthToken()) {
      setFetchedUser(null);
      return;
    }
    void usersApi
      .getBySlug(slug)
      .then((data) => setFetchedUser(normalizeUserPayload(data as Record<string, unknown>, findUser(slug) ?? me)))
      .catch(() => setFetchedUser(null));
  }, [slug, me.slug]);
  const baseUser = fetchedUser ?? findUser(slug || me.slug);
  const [editing, setEditing] = useState(false);
  const useApi = usersApi.enabled && isApiSession && me.id === (baseUser?.id ?? me.id);

  const user = useMemo(() => {
    if (!baseUser) return null;
    const o = overrides[baseUser.id];
    if (!o) return baseUser.id === me.id ? me : baseUser;
    return {
      ...baseUser,
      ...o,
      openTo: o.openTo ?? baseUser.openTo,
      links: o.links ? { ...baseUser.links, ...o.links } : baseUser.links,
    };
  }, [baseUser, me, editing]);

  if (!user) return <div className="p-12 text-center">Profile not found.</div>;

  const isOwnProfile = me.id === user.id;

  return (
    <div className="pb-12">
      {/* Cover */}
      <div className="h-48 md:h-64 relative" style={{ background: user.coverGradient }}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,hsl(0_0%_100%/0.18),transparent_60%)]" />
      </div>

      <div className="container-wide mt-6 md:mt-8">
        {/* Hero card */}
        <Card className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="h-28 w-28 md:h-32 md:w-32 ring-4 ring-background shrink-0">
              <AvatarImage src={user.avatarUrl} />
              <AvatarFallback>{userInitial(user.name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              {!editing ? (
                <ViewMode user={user} isOwn={isOwnProfile} onEdit={() => setEditing(true)} />
              ) : (
                <EditMode
                  user={user}
                  useApi={useApi}
                  onCancel={() => setEditing(false)}
                  onSave={async (values, extras) => {
                    const openTo = (values.openTo ?? "")
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const skills = (values.skills ?? "")
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((name) => ({ name, level: 75 }));
                    const links = {
                      linkedin: values.linkedin || undefined,
                      github: values.github || undefined,
                      twitter: values.twitter || undefined,
                      website: values.website || undefined,
                    };
                    try {
                      if (useApi) {
                        const updated = await usersApi.updateMe({
                          name: values.name,
                          title: values.title,
                          company: values.company || undefined,
                          bio: values.bio,
                          location: values.location,
                          openTo,
                          skills: skills.length > 0 ? skills : undefined,
                          avatarUrl: extras.avatarUrl,
                          coverGradient: extras.coverGradient,
                          links,
                        });
                        updateProfile(updated as Partial<User>);
                        await refreshFromApi();
                      } else {
                        overrides[user.id] = {
                          name: values.name,
                          title: values.title,
                          company: values.company,
                          bio: values.bio,
                          location: values.location,
                          openTo,
                          avatarUrl: extras.avatarUrl,
                          coverGradient: extras.coverGradient,
                          links,
                        };
                        if (user.id === me.id) updateProfile(overrides[user.id]);
                      }
                      setEditing(false);
                      toast.success("Profile updated", {
                        description: useApi ? "Saved to your account." : "Your changes are visible across the platform.",
                      });
                    } catch (e) {
                      toast.error(e instanceof Error ? e.message : "Could not save profile");
                    }
                  }}
                />
              )}
            </div>
          </div>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="mt-8">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="endorsements">Endorsements</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="grid md:grid-cols-3 gap-6 mt-6">
            <Card className="p-6 md:col-span-2">
              <h3 className="font-semibold mb-4">Skills & expertise</h3>
              <div className="space-y-3">
                {(user.skills ?? []).map((s) => (
                  <div key={s.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{s.name}</span><span className="text-muted-foreground">{s.level}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-purple rounded-full" style={{ width: `${s.level}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {user.github && (
              <Card className="p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2"><GithubLogo className="h-4 w-4" /> GitHub</h3>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div><div className="text-xl font-bold">{user.github.repos}</div><div className="text-[10px] text-muted-foreground uppercase">Repos</div></div>
                  <div><div className="text-xl font-bold flex items-center justify-center gap-1"><Star className="h-3.5 w-3.5 text-amber" />{user.github.stars}</div><div className="text-[10px] text-muted-foreground uppercase">Stars</div></div>
                  <div><div className="text-xl font-bold">{user.github.contributions}</div><div className="text-[10px] text-muted-foreground uppercase">Commits</div></div>
                </div>
                <div className="mt-4 text-xs text-muted-foreground">Top: <span className="font-mono text-foreground">{user.github.topRepo}</span></div>
              </Card>
            )}
            {!user.github && (
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Quick facts</h3>
                <ul className="text-sm space-y-2 text-muted-foreground">
                  <li>· Joined Apr 2024</li>
                  <li>· {user.stats.posts} forum posts</li>
                  <li>· {user.role === "founder" ? "Series A in progress" : "Active contributor"}</li>
                </ul>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="projects" className="mt-6">
            <div className="grid md:grid-cols-2 gap-4">
              {(user.projects ?? []).map((p) => (
                <Card key={p.name} className="p-5 hover:shadow-card-hover transition-shadow">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">{p.name}</h4>
                    <span className="text-[10px] uppercase tracking-wider rounded-full bg-secondary text-secondary-foreground px-2 py-0.5 font-semibold">{p.tag}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{p.desc}</p>
                </Card>
              ))}
              {!user.projects?.length && <div className="text-sm text-muted-foreground">No projects yet.</div>}
            </div>
          </TabsContent>

          <TabsContent value="endorsements" className="mt-6">
            <div className="space-y-4">
              {(user.endorsements ?? []).map((e, i) => (
                <Card key={i} className="p-5">
                  <div className="text-sm italic">"{e.text}"</div>
                  <div className="mt-3 text-xs text-muted-foreground">— {e.from}, {e.role}</div>
                </Card>
              ))}
              {!user.endorsements?.length && <div className="text-sm text-muted-foreground">No endorsements yet.</div>}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="mt-6">
            <Card className="p-5">
              <div className="space-y-4 text-sm">
                <div className="flex gap-3"><ChatTeardropDots className="h-4 w-4 mt-0.5 text-primary" /><div><span className="font-medium">Posted</span> in #fundraising · 4h ago<div className="text-muted-foreground text-xs">"We just closed our seed round — AMA on what worked"</div></div></div>
                <div className="flex gap-3"><Star className="h-4 w-4 mt-0.5 text-amber" /><div><span className="font-medium">Got endorsed</span> by Anita Rao · 3h ago</div></div>
                <div className="flex gap-3"><GitFork className="h-4 w-4 mt-0.5 text-muted-foreground" /><div><span className="font-medium">RSVP'd</span> to Demo Day #7 · yesterday</div></div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// ===== View Mode =====
function ViewMode({
  user,
  isOwn,
  onEdit,
}: {
  user: ReturnType<typeof findUser> & {};
  isOwn: boolean;
  onEdit: () => void;
}) {
  return (
    <>
      <ProfileCompletenessBanner user={user!} isOwn={isOwn} />
      <div className="flex items-start justify-between gap-4 flex-wrap mt-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            {user!.name}
            {user!.verified && <SealCheck className="h-6 w-6 text-primary" />}
          </h1>
          <p className="text-muted-foreground mt-0.5">{user!.title}{user!.company && ` · ${user!.company}`}</p>
          <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {user!.location}</span>
            <span className="inline-block text-[10px] uppercase tracking-wider rounded-full bg-primary/10 text-primary px-2 py-0.5 font-semibold">
              {user!.role}
            </span>
          </div>
          <BadgeDisplay user={user!} className="mt-3" />
        </div>
        <div className="flex gap-2">
          {isOwn ? (
            <Button onClick={onEdit} className="bg-gradient-purple shadow-button">
              <PencilSimple className="h-4 w-4" /> Edit profile
            </Button>
          ) : (
            <>
              <Button className="bg-gradient-purple shadow-button"><Envelope className="h-4 w-4" /> Connect</Button>
              <Button variant="outline">Follow</Button>
            </>
          )}
        </div>
      </div>

      <p className="mt-4 max-w-2xl">{user!.bio}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {(user!.openTo ?? []).map((t) => (
          <span key={t} className="text-xs rounded-full border border-primary/30 bg-primary/5 text-primary px-2.5 py-1 font-medium">
            Open to · {t}
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-4 text-sm">
        <div><span className="font-semibold">{(user!.stats?.followers ?? 0).toLocaleString()}</span> <span className="text-muted-foreground">followers</span></div>
        <div><span className="font-semibold">{user!.stats.following}</span> <span className="text-muted-foreground">following</span></div>
        <div className="flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-primary" /><span className="font-semibold">{(user!.reputation ?? 0).toLocaleString()}</span> <span className="text-muted-foreground">reputation</span></div>
      </div>

      <div className="mt-4 flex gap-2">
        {user!.links.linkedin && <a className="h-8 w-8 rounded-md border flex items-center justify-center hover:bg-muted" href={user!.links.linkedin} target="_blank" rel="noreferrer"><LinkedinLogo className="h-4 w-4" /></a>}
        {user!.links.github && <a className="h-8 w-8 rounded-md border flex items-center justify-center hover:bg-muted" href={user!.links.github} target="_blank" rel="noreferrer"><GithubLogo className="h-4 w-4" /></a>}
        {user!.links.twitter && <a className="h-8 w-8 rounded-md border flex items-center justify-center hover:bg-muted" href={user!.links.twitter} target="_blank" rel="noreferrer"><XLogo className="h-4 w-4" /></a>}
        {user!.links.website && <a className="h-8 w-8 rounded-md border flex items-center justify-center hover:bg-muted" href={user!.links.website} target="_blank" rel="noreferrer"><Globe className="h-4 w-4" /></a>}
      </div>
    </>
  );
}

// ===== Edit Mode =====
type EditExtras = { avatarUrl: string; coverGradient: string };

function EditMode({
  user,
  useApi,
  onCancel,
  onSave,
}: {
  user: User;
  useApi: boolean;
  onCancel: () => void;
  onSave: (v: ProfileForm, extras: EditExtras) => void | Promise<void>;
}) {
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [coverGradient, setCoverGradient] = useState(user.coverGradient);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      title: user.title,
      company: user.company ?? "",
      bio: user.bio,
      location: user.location,
      openTo: (user.openTo ?? []).join(", "),
      skills: (user.skills ?? []).map((s) => s.name).join(", "),
      linkedin: user.links?.linkedin ?? "",
      github: user.links?.github ?? "",
      twitter: user.links?.twitter ?? "",
      website: user.links?.website ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit((v) => onSave(v, { avatarUrl, coverGradient }))} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Edit profile</h2>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-4 w-4" /> Cancel
        </Button>
      </div>

      <AvatarEditor
        name={user.name}
        avatarUrl={avatarUrl}
        onAvatarChange={setAvatarUrl}
        onUploadFile={useApi ? (file) => usersApi.uploadAvatar(file).then((r) => r.avatarUrl) : undefined}
        onRemoveAvatar={useApi ? () => usersApi.removeAvatar().then((r) => r.avatarUrl) : undefined}
      />

      <div>
        <Label className="text-sm">Cover style</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {COVER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setCoverGradient(p.value)}
              className={cn(
                "h-10 w-16 rounded-lg border-2 transition-all",
                coverGradient === p.value ? "border-primary ring-2 ring-primary/30" : "border-transparent",
              )}
              style={{ background: p.value }}
              title={p.label}
            />
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register("name")} className="mt-1" />
          {errors.name && <p className="text-xs text-destructive mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <Label htmlFor="title">Title</Label>
          <Input id="title" {...register("title")} className="mt-1" />
          {errors.title && <p className="text-xs text-destructive mt-1">{errors.title.message}</p>}
        </div>
        <div>
          <Label htmlFor="company">Company</Label>
          <Input id="company" {...register("company")} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="location">Location</Label>
          <Input id="location" {...register("location")} className="mt-1" />
          {errors.location && <p className="text-xs text-destructive mt-1">{errors.location.message}</p>}
        </div>
      </div>
      <div>
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" rows={3} {...register("bio")} className="mt-1" />
        {errors.bio && <p className="text-xs text-destructive mt-1">{errors.bio.message}</p>}
      </div>
      <div>
        <Label htmlFor="openTo">Open to (comma-separated)</Label>
        <Input id="openTo" {...register("openTo")} className="mt-1" placeholder="Co-founder, Hiring, Investors" />
      </div>
      <div>
        <Label htmlFor="skills">Skills (comma-separated, at least 3)</Label>
        <Input id="skills" {...register("skills")} className="mt-1" placeholder="Product Strategy, Fintech, Go-to-Market" />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="linkedin">LinkedIn URL</Label>
          <Input id="linkedin" {...register("linkedin")} className="mt-1" placeholder="https://linkedin.com/in/…" />
          {errors.linkedin && <p className="text-xs text-destructive mt-1">{errors.linkedin.message}</p>}
        </div>
        <div>
          <Label htmlFor="github">GitHub URL</Label>
          <Input id="github" {...register("github")} className="mt-1" placeholder="https://github.com/…" />
          {errors.github && <p className="text-xs text-destructive mt-1">{errors.github.message}</p>}
        </div>
        <div>
          <Label htmlFor="twitter">Twitter / X URL</Label>
          <Input id="twitter" {...register("twitter")} className="mt-1" placeholder="https://x.com/…" />
          {errors.twitter && <p className="text-xs text-destructive mt-1">{errors.twitter.message}</p>}
        </div>
        <div>
          <Label htmlFor="website">Website</Label>
          <Input id="website" {...register("website")} className="mt-1" placeholder="https://yoursite.com" />
          {errors.website && <p className="text-xs text-destructive mt-1">{errors.website.message}</p>}
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={isSubmitting} className="bg-gradient-purple shadow-button">
          Save changes
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>Discard</Button>
      </div>
    </form>
  );
}
