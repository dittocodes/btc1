import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { approvals as mockApprovals, approvalActor, ApprovalKind } from "@/mocks/admin";
import { adminApi, type Approval, type AwaitingActivationApproval } from "@/api/admin";
import { featureFlags } from "@/api/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CaretLeft, Check, X, Warning, Eye, CircleNotch, EnvelopeSimple } from "@phosphor-icons/react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { formatDistanceToNow, parseISO } from "date-fns";

const TABS: { id: ApprovalKind | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "member", label: "Members" },
  { id: "event", label: "Events" },
  { id: "listing", label: "Listings" },
  { id: "startup", label: "Startups" },
  { id: "report", label: "Reports" },
  { id: "contact", label: "Contact" },
];

const REJECT_REASONS = [
  "Incomplete profile / missing info",
  "Doesn't meet community criteria",
  "Spam or self-promotion",
  "Duplicate submission",
  "Suspicious activity",
  "Other",
];

function formatSubmittedAt(value: string) {
  try {
    return formatDistanceToNow(parseISO(value), { addSuffix: false });
  } catch {
    return value;
  }
}

function displayActor(a: Approval) {
  if (a.applicant?.name) {
    return {
      name: a.applicant.name,
      slug: a.applicant.email?.split("@")[0] || "applicant",
      avatarUrl: `https://i.pravatar.cc/150?u=${encodeURIComponent(a.applicant.email || a.applicant.name)}`,
    };
  }
  return approvalActor(a.submittedBy);
}

export default function AdminApprovals() {
  const useApi = featureFlags.USE_API_ADMIN && adminApi.enabled;
  const [items, setItems] = useState<Approval[]>(useApi ? [] : mockApprovals);
  const [loading, setLoading] = useState(useApi);
  const [tab, setTab] = useState<ApprovalKind | "all">("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [rejecting, setRejecting] = useState<{ ids: string[] } | null>(null);
  const [previewItem, setPreviewItem] = useState<Approval | null>(null);
  const [reason, setReason] = useState(REJECT_REASONS[0]);
  const [note, setNote] = useState("");
  const [awaitingActivation, setAwaitingActivation] = useState<AwaitingActivationApproval[]>([]);
  const [awaitingLoading, setAwaitingLoading] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);

  const loadApprovals = useCallback(async () => {
    if (!useApi) return;
    setLoading(true);
    try {
      const rows = await adminApi.listApprovals();
      setItems(rows);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not load approvals");
    } finally {
      setLoading(false);
    }
  }, [useApi]);

  const loadAwaitingActivation = useCallback(async () => {
    if (!useApi) return;
    setAwaitingLoading(true);
    try {
      const rows = await adminApi.listAwaitingActivation();
      setAwaitingActivation(rows);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not load awaiting-login members");
    } finally {
      setAwaitingLoading(false);
    }
  }, [useApi]);

  useEffect(() => {
    void loadApprovals();
    void loadAwaitingActivation();
  }, [loadApprovals, loadAwaitingActivation]);

  const resendInvite = async (approvalId: string) => {
    if (!useApi) {
      toast.message("API required", { description: "Sign in via /admin/login to resend invites." });
      return;
    }
    setResendingId(approvalId);
    try {
      const res = await adminApi.resendApprovalInvite(approvalId);
      toast.success(res.message || "Invite email sent");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not resend invite");
    } finally {
      setResendingId(null);
    }
  };

  const visible = useMemo(() => (tab === "all" ? items : items.filter((a) => a.kind === tab)), [items, tab]);
  const allChecked = visible.length > 0 && visible.every((a) => selected.has(a.id));

  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected((s) => {
    const n = new Set(s);
    if (allChecked) visible.forEach((a) => n.delete(a.id));
    else visible.forEach((a) => n.add(a.id));
    return n;
  });

  const removeLocal = (ids: string[]) => {
    setItems((cur) => cur.filter((a) => !ids.includes(a.id)));
    setSelected(new Set());
  };

  const approve = async (ids: string[]) => {
    if (useApi) {
      try {
        await Promise.all(ids.map((id) => adminApi.approve(id)));
        removeLocal(ids);
        toast.success(`Approved ${ids.length} ${ids.length === 1 ? "item" : "items"} ✓`, {
          description: "Notifications sent to submitters.",
        });
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Approve failed");
      }
      return;
    }
    removeLocal(ids);
    toast.success(`Approved ${ids.length} ${ids.length === 1 ? "item" : "items"} ✓`, {
      description: "Notifications sent to submitters.",
    });
  };

  const openReject = (ids: string[]) => {
    setRejecting({ ids });
    setReason(REJECT_REASONS[0]);
    setNote("");
  };

  const confirmReject = async () => {
    if (!rejecting) return;
    if (useApi) {
      try {
        const fullReason = note.trim() ? `${reason}: ${note}` : reason;
        await Promise.all(rejecting.ids.map((id) => adminApi.reject(id, fullReason)));
        removeLocal(rejecting.ids);
        toast.error(`Rejected ${rejecting.ids.length} ${rejecting.ids.length === 1 ? "item" : "items"}`, {
          description: reason,
        });
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Reject failed");
      }
      setRejecting(null);
      return;
    }
    removeLocal(rejecting.ids);
    toast.error(`Rejected ${rejecting.ids.length} ${rejecting.ids.length === 1 ? "item" : "items"}`, { description: reason });
    setRejecting(null);
  };

  return (
    <div className="container-wide py-8 space-y-6">
      <Link to="/app/admin" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"><CaretLeft className="h-4 w-4" /> Back to overview</Link>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Approvals queue</h1>
          <p className="text-muted-foreground mt-1">
            {loading ? "Loading…" : `${items.length} pending`} · review and decide.
            {useApi && (
              <span className="block text-xs mt-1">
                Login as <span className="font-medium">admin@demo.btcdemo.com</span> to use the live queue.
              </span>
            )}
          </p>
        </div>
        {useApi && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void loadApprovals();
              void loadAwaitingActivation();
            }}
            disabled={loading || awaitingLoading}
          >
            {loading || awaitingLoading ? <CircleNotch className="h-4 w-4 animate-spin" /> : "Refresh"}
          </Button>
        )}
      </header>

      <Tabs value={tab} onValueChange={(v) => setTab(v as ApprovalKind | "all")}>
        <TabsList className="flex-wrap h-auto">
          {TABS.map((t) => {
            const count = t.id === "all" ? items.length : items.filter((a) => a.kind === t.id).length;
            return (
              <TabsTrigger key={t.id} value={t.id} className="data-[state=active]:bg-background">
                {t.label}
                <span className="ml-2 text-[10px] rounded-full bg-primary/10 text-primary px-1.5 py-0.5 font-semibold">{count}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <Card className="p-3 flex items-center gap-3">
        <Checkbox checked={allChecked} onCheckedChange={toggleAll} />
        <span className="text-sm text-muted-foreground">
          {selected.size > 0 ? `${selected.size} selected` : "Select all visible"}
        </span>
        {selected.size > 0 && (
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="outline" onClick={() => openReject(Array.from(selected))}><X className="h-4 w-4" /> Reject</Button>
            <Button size="sm" className="bg-emerald hover:bg-emerald/90 text-white" onClick={() => void approve(Array.from(selected))}><Check className="h-4 w-4" /> Approve</Button>
          </div>
        )}
      </Card>

      <div className="space-y-2">
        {loading && (
          <div className="flex justify-center py-12 text-muted-foreground">
            <CircleNotch className="h-8 w-8 animate-spin" />
          </div>
        )}
        <AnimatePresence>
          {!loading &&
            visible.map((a) => {
              const u = displayActor(a);
              const checked = selected.has(a.id);
              const when = formatSubmittedAt(a.submittedAt);
              return (
                <motion.div key={a.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <Card className={`p-4 transition-colors ${checked ? "ring-2 ring-primary/40 bg-primary/5" : ""}`}>
                    <div className="flex items-start gap-3">
                      <Checkbox checked={checked} onCheckedChange={() => toggle(a.id)} className="mt-1" />
                      <Avatar className="h-10 w-10"><AvatarImage src={u.avatarUrl} /><AvatarFallback>{u.name[0]}</AvatarFallback></Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] uppercase tracking-wider font-bold rounded px-1.5 py-0.5 bg-secondary text-secondary-foreground capitalize">{a.kind}</span>
                          {a.flagged && <span className="text-[10px] uppercase tracking-wider font-bold rounded px-1.5 py-0.5 bg-amber/15 text-amber flex items-center gap-1"><Warning className="h-3 w-3" /> {a.flagged}</span>}
                          <span className="text-xs text-muted-foreground">{when} ago · {u.name}</span>
                        </div>
                        <h3 className="font-semibold mt-1">{a.title}</h3>
                        <p className="text-sm text-muted-foreground mt-0.5">{a.preview}</p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                        <Button size="sm" variant="outline" onClick={() => setPreviewItem(a)} aria-label="Preview application">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openReject([a.id])}><X className="h-4 w-4" /></Button>
                        <Button size="sm" className="bg-emerald hover:bg-emerald/90 text-white" onClick={() => void approve([a.id])}><Check className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
        </AnimatePresence>

        {!loading && visible.length === 0 && (
          <EmptyState title="All caught up 🎉" body="No pending items in this queue. Take a coffee break — you've earned it." />
        )}
      </div>

      {useApi && (
        <section className="space-y-3 pt-4 border-t border-zinc-200">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Awaiting first login</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Approved members who haven&apos;t set their password yet. Resend the invite email with a fresh link.
            </p>
          </div>
          {awaitingLoading && (
            <div className="flex justify-center py-8 text-muted-foreground">
              <CircleNotch className="h-6 w-6 animate-spin" />
            </div>
          )}
          {!awaitingLoading && awaitingActivation.length === 0 && (
            <p className="text-sm text-muted-foreground py-4">No approved members waiting to activate.</p>
          )}
          {!awaitingLoading &&
            awaitingActivation.map((a) => {
              const u = displayActor(a);
              const email = a.memberEmail || a.email || a.applicant?.email;
              const when = formatSubmittedAt(a.submittedAt);
              return (
                <Card key={a.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={u.avatarUrl} />
                      <AvatarFallback>{u.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] uppercase tracking-wider font-bold rounded px-1.5 py-0.5 bg-amber/15 text-amber">
                          Awaiting login
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Approved {when} ago · {u.name}
                        </span>
                      </div>
                      <h3 className="font-semibold mt-1">{a.title}</h3>
                      {email && <p className="text-sm text-muted-foreground mt-0.5">{email}</p>}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0 gap-1.5"
                      disabled={resendingId === a.id}
                      onClick={() => void resendInvite(a.id)}
                    >
                      {resendingId === a.id ? (
                        <CircleNotch className="h-4 w-4 animate-spin" />
                      ) : (
                        <EnvelopeSimple className="h-4 w-4" />
                      )}
                      Resend email
                    </Button>
                  </div>
                </Card>
              );
            })}
        </section>
      )}

      <Dialog open={!!previewItem} onOpenChange={(open) => !open && setPreviewItem(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          {previewItem && (() => {
            const u = displayActor(previewItem);
            const app = previewItem.application;
            const contact = previewItem.contact;
            const email = previewItem.email || app?.email || contact?.email || previewItem.applicant?.email;
            const when = formatSubmittedAt(previewItem.submittedAt);
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="pr-6">{previewItem.title}</DialogTitle>
                  <DialogDescription>
                    {previewItem.kind} {previewItem.kind === "contact" ? "request" : "application"} · submitted {when} ago by {u.name}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={u.avatarUrl} />
                      <AvatarFallback>{u.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold">{app?.name || contact?.name || u.name}</div>
                      {email && <div className="text-sm text-muted-foreground">{email}</div>}
                      {(app?.role || contact?.role) && (
                        <span className="inline-block mt-1 text-[10px] uppercase tracking-wider font-bold rounded px-1.5 py-0.5 bg-secondary text-secondary-foreground capitalize">
                          {app?.role || contact?.role}
                        </span>
                      )}
                    </div>
                  </div>

                  {previewItem.flagged && (
                    <div className="rounded-lg border border-amber/30 bg-amber/10 px-3 py-2 text-sm text-amber flex items-center gap-2">
                      <Warning className="h-4 w-4 shrink-0" />
                      {previewItem.flagged}
                    </div>
                  )}

                  {contact ? (
                    <div className="space-y-3 text-sm">
                      <div>
                        <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Type</div>
                        <p className="capitalize">{contact.type || "message"}</p>
                      </div>
                      {contact.subject && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Subject</div>
                          <p>{contact.subject}</p>
                        </div>
                      )}
                      {contact.message && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Message</div>
                          <p className="leading-relaxed whitespace-pre-wrap">{contact.message}</p>
                        </div>
                      )}
                      {contact.notes && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Notes</div>
                          <p className="leading-relaxed whitespace-pre-wrap">{contact.notes}</p>
                        </div>
                      )}
                      {(contact.scheduled_date || contact.scheduled_time) && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Scheduled</div>
                          <p>
                            {contact.scheduled_date} {contact.scheduled_time}
                          </p>
                        </div>
                      )}
                      {contact.guests && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Guests</div>
                          <p>{contact.guests}</p>
                        </div>
                      )}
                    </div>
                  ) : app ? (
                    <>
                      {(app.profDetail || app.location) && (
                        <div className="text-sm">
                          {app.profDetail && <div className="font-medium">{app.profDetail}</div>}
                          {app.location && <div className="text-muted-foreground">{app.location}</div>}
                        </div>
                      )}
                      {(app.bio || previewItem.preview) && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Bio</div>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{app.bio || previewItem.preview}</p>
                        </div>
                      )}
                      {app.interests && app.interests.length > 0 && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Interests</div>
                          <div className="flex flex-wrap gap-1.5">
                            {app.interests.map((i) => (
                              <span key={i} className="text-xs rounded-full bg-secondary px-2.5 py-0.5 font-medium">
                                {i}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span>LinkedIn: {app.linkedin ? "Linked" : "Not linked"}</span>
                        <span>GitHub: {app.github ? "Linked" : "Not linked"}</span>
                      </div>
                    </>
                  ) : (
                    <div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Summary</div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{previewItem.preview || "No details provided."}</p>
                    </div>
                  )}
                </div>
                <DialogFooter className="gap-2 sm:gap-0">
                  <Button variant="outline" onClick={() => setPreviewItem(null)}>Close</Button>
                  <Button variant="outline" onClick={() => { openReject([previewItem.id]); setPreviewItem(null); }}>
                    <X className="h-4 w-4 mr-1" /> Reject
                  </Button>
                  <Button
                    className="bg-emerald hover:bg-emerald/90 text-white"
                    onClick={() => { void approve([previewItem.id]); setPreviewItem(null); }}
                  >
                    <Check className="h-4 w-4 mr-1" /> Approve
                  </Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={!!rejecting} onOpenChange={(v) => !v && setRejecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject {rejecting?.ids.length ?? 0} {rejecting?.ids.length === 1 ? "item" : "items"}?</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Reason</label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>{REJECT_REASONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Internal note <span className="text-muted-foreground font-normal">(optional)</span></label>
              <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Context for the audit log…" className="mt-1.5" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejecting(null)}>Cancel</Button>
            <Button onClick={() => void confirmReject()} variant="destructive">Confirm reject</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

