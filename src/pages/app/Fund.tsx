import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { AccessGate } from "@/components/common/AccessGate";
import { fundDeals, portfolioCompanies } from "@/mocks/fund";
import { useFundPanels } from "@/hooks/domainQueries";
import { getUserSafe, profilePath } from "@/lib/userUtils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Lock, TrendUp, Signature, CaretLeft, CaretRight, DownloadSimple, ShieldCheck, Coins, Suitcase } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { toast } from "@/components/ui/use-toast";

function Sparkline({ data, color = "hsl(var(--primary))" }: { data: number[]; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height={36}>
      <LineChart data={data.map((v, i) => ({ i, v }))}>
        <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default function Fund() {
  const { panels: rawStartups } = useFundPanels();
  const startups = rawStartups.filter((s) => s?.slug);
  const { user } = useAuth();
  const isInvestor = user.role === "investor" || user.role === "admin";
  const [ndaOpen, setNdaOpen] = useState<string | null>(null);
  const [signed, setSigned] = useState<Set<string>>(new Set());
  const [deckOpen, setDeckOpen] = useState<string | null>(null);
  const [agree, setAgree] = useState(false);
  const [meetingFor, setMeetingFor] = useState<string | null>(null);
  const [meetingNote, setMeetingNote] = useState("");

  const openDeal = (slug: string) => {
    if (signed.has(slug)) setDeckOpen(slug);
    else setNdaOpen(slug);
  };

  const signNda = () => {
    if (!ndaOpen) return;
    setSigned((s) => new Set(s).add(ndaOpen));
    toast({ title: "NDA signed ✓", description: "Deck unlocked for 7 days. Watermarked with your name." });
    setDeckOpen(ndaOpen);
    setNdaOpen(null);
    setAgree(false);
  };

  // ────────────────────────────── Non-investor blurred preview
  if (!isInvestor) {
    return (
      <div className="container-wide py-8 relative">
        <div className="filter blur-md pointer-events-none select-none">
          <FundContent investor={false} startups={startups} onOpen={() => {}} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Card className="max-w-md p-8 text-center shadow-card-hover">
            <div className="h-14 w-14 mx-auto rounded-2xl bg-gradient-purple flex items-center justify-center text-primary-foreground">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold mt-4">Fund is investor-only</h2>
            <p className="text-sm text-muted-foreground mt-2">
              Verified investors get curated deal flow, NDA-gated decks, and portfolio analytics. Apply or switch role to preview.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <Button asChild className="bg-gradient-purple shadow-button">
                <Link to="/app/community/join">Apply for investor access</Link>
              </Button>
              <Button variant="outline" asChild><Link to="/app">Back to dashboard</Link></Button>
            </div>
            <p className="mt-4 text-[11px] text-muted-foreground">Verification typically takes 2-3 business days.</p>
          </Card>
        </div>
      </div>
    );
  }

  // ────────────────────────────── Investor view
  const activeDeck = deckOpen ? startups.find((s) => s.slug === deckOpen) ?? null : null;

  const investorBody = (
    <div className="container-wide py-8 space-y-8">
      <FundContent investor startups={startups} onOpen={openDeal} signed={signed} onMeeting={(slug) => setMeetingFor(slug)} />

      {/* NDA modal */}
      <Dialog open={!!ndaOpen} onOpenChange={(v) => { if (!v) { setNdaOpen(null); setAgree(false); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Signature className="h-5 w-5 text-primary" /> Mutual Non-Disclosure Agreement</DialogTitle>
            <DialogDescription>
              Required before viewing {ndaOpen ? startups.find((s) => s.slug === ndaOpen)?.name : ""}'s confidential materials.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border bg-muted/40 p-4 max-h-56 overflow-y-auto text-xs leading-relaxed text-muted-foreground space-y-2">
            <p><strong className="text-foreground">1. Definition of Confidential Information.</strong> All financials, customer lists, technical architecture, pitch materials, and forward-looking projections shared via the BTC Fund module.</p>
            <p><strong className="text-foreground">2. Use Restrictions.</strong> Recipient agrees to use Confidential Information solely for the purpose of evaluating a potential investment.</p>
            <p><strong className="text-foreground">3. Term.</strong> Obligations survive for two (2) years from disclosure date.</p>
            <p><strong className="text-foreground">4. No License.</strong> No rights granted by implication. Recipient acknowledges decks are watermarked and any redistribution is breach.</p>
            <p><strong className="text-foreground">5. Governing Law.</strong> Karnataka, India.</p>
          </div>
          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <Checkbox checked={agree} onCheckedChange={(v) => setAgree(!!v)} className="mt-0.5" />
            <span>I, <strong>{user.name}</strong>, agree to the terms above. My name & timestamp will be embedded on every page of the deck.</span>
          </label>
          {agree && (
            <p className="text-2xl text-primary" style={{ fontFamily: '"Dancing Script", cursive' }}>
              {user.name}
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setNdaOpen(null); setAgree(false); }}>Cancel</Button>
            <Button disabled={!agree} onClick={signNda} className="bg-gradient-purple">
              <ShieldCheck className="h-4 w-4" /> Sign & unlock deck
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deck viewer */}
      <Dialog open={!!deckOpen} onOpenChange={(v) => !v && setDeckOpen(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden">
          {activeDeck && <DeckViewer startup={activeDeck} viewerName={user.name} onClose={() => setDeckOpen(null)} onRequestMeeting={() => { setMeetingFor(activeDeck.slug); setDeckOpen(null); }} />}
        </DialogContent>
      </Dialog>

      {/* Meeting Request modal */}
      <Dialog open={!!meetingFor} onOpenChange={(v) => { if (!v) { setMeetingFor(null); setMeetingNote(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a meeting</DialogTitle>
            <DialogDescription>
              {meetingFor ? startups.find((s) => s.slug === meetingFor)?.name : ""} — the founder will be notified directly.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <label className="text-sm font-medium">Why are you interested?</label>
            <textarea rows={5} value={meetingNote} onChange={(e) => setMeetingNote(e.target.value)} placeholder="Thesis fit, similar portfolio companies, specific questions…" className="w-full rounded-md border bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
            <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">📅 Founder typically replies within 24h with 3 calendar slots.</div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMeetingFor(null)}>Cancel</Button>
            <Button onClick={() => { toast({ title: "Meeting requested ✓", description: "We've notified the founder. Check your inbox." }); setMeetingFor(null); setMeetingNote(""); }} className="bg-gradient-purple">Send request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );

  return (
    <AccessGate user={user} featureName="Fund deal flow" minPercent={80}>
      {investorBody}
    </AccessGate>
  );
}

// ────────────────────────────── Fund content (shared for blurred + real)
function FundContent({
  investor,
  startups,
  onOpen,
  signed,
  onMeeting,
}: {
  investor: boolean;
  startups: typeof import("@/mocks/fund").startups;
  onOpen: (slug: string) => void;
  signed?: Set<string>;
  onMeeting?: (slug: string) => void;
}) {
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-primary">
            Investor lounge
          </div>
          <h1 className="text-3xl font-bold tracking-tight mt-1">Fund</h1>
          <p className="text-muted-foreground mt-1">Curated deal flow, watermarked decks, and portfolio tracking — only for verified investors.</p>
        </div>
        {investor && <Button onClick={() => onMeeting?.(startups[0]?.slug)} className="bg-gradient-purple shadow-button"><Coins className="h-4 w-4" /> Express interest</Button>}
      </header>

      {/* Pipeline */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {fundDeals.map((d) => (
          <Card key={d.stage} className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{d.stage}</div>
            <div className="text-3xl font-bold mt-1">{d.count}</div>
            <div className={cn("mt-3 h-1.5 rounded-full", d.color === "indigo" && "bg-indigo", d.color === "amber" && "bg-amber", d.color === "primary" && "bg-primary", d.color === "emerald" && "bg-emerald")} />
          </Card>
        ))}
      </div>

      {/* Active deals */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-lg">Active deals</h2>
          <span className="text-xs text-muted-foreground">{startups.length} open · re-ranked weekly</span>
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          {startups.map((s, i) => {
            const founder = getUserSafe(s.founderId);
            const unlocked = signed?.has(s.slug);
            return (
              <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="p-6 hover:shadow-card-hover transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/15 to-pink/15 flex items-center justify-center text-3xl shrink-0">{s.emoji}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] uppercase tracking-wider font-bold rounded px-1.5 py-0.5 bg-primary/10 text-primary">{s.stage}</span>
                        <span className="text-[10px] uppercase tracking-wider font-bold rounded px-1.5 py-0.5 bg-secondary text-secondary-foreground">{s.sector}</span>
                        {unlocked && <span className="text-[10px] uppercase tracking-wider font-bold rounded px-1.5 py-0.5 bg-emerald/15 text-emerald flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> NDA signed</span>}
                      </div>
                      <h3 className="font-semibold text-lg mt-1">{s.name}</h3>
                      <p className="text-sm text-muted-foreground">{s.tagline}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-lg bg-muted/40 p-3">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">MRR</div>
                      <div className="font-bold mt-0.5">{s.traction?.mrr ?? "—"}</div>
                    </div>
                    <div className="rounded-lg bg-muted/40 p-3">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Growth</div>
                      <div className="font-bold mt-0.5 text-emerald">{s.traction?.growth ?? "—"}</div>
                    </div>
                    <div className="rounded-lg bg-muted/40 p-3">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Customers</div>
                      <div className="font-bold mt-0.5">{Number(s.traction?.customers ?? 0).toLocaleString()}</div>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-sm">
                    {(s.highlights ?? []).map((h) => (
                      <li key={h} className="flex gap-2"><span className="text-primary">▸</span><span className="text-muted-foreground">{h}</span></li>
                    ))}
                  </ul>

                  <div className="mt-5 flex items-center justify-between">
                    <Link to={profilePath(founder)} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary">
                      <Avatar className="h-7 w-7"><AvatarImage src={founder.avatarUrl} /><AvatarFallback>{founder.name[0]}</AvatarFallback></Avatar>
                      <div><div className="font-medium text-foreground">{founder.name}</div><div>Founder</div></div>
                    </Link>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">Ask · Valuation</div>
                      <div className="font-bold">{s.ask} <span className="text-muted-foreground font-normal">@ {s.valuation}</span></div>
                    </div>
                  </div>

                  <Button onClick={() => onOpen(s.slug)} className="w-full mt-5 bg-gradient-purple shadow-button">
                    {unlocked ? <><Suitcase className="h-4 w-4" /> Open deck</> : <><Lock className="h-4 w-4" /> Sign NDA to view deck</>}
                  </Button>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Portfolio */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-lg flex items-center gap-2"><TrendUp className="h-5 w-5 text-emerald" /> Your portfolio</h2>
          <span className="text-xs text-muted-foreground">{portfolioCompanies.length} companies</span>
        </div>
        <Card className="overflow-hidden">
          <div className="grid grid-cols-12 gap-4 px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground border-b font-semibold">
            <div className="col-span-3">Company</div>
            <div className="col-span-2">Sector</div>
            <div className="col-span-2">Invested</div>
            <div className="col-span-2">Multiple</div>
            <div className="col-span-3">Trend</div>
          </div>
          {portfolioCompanies.map((p) => (
            <div key={p.name} className="grid grid-cols-12 gap-4 px-5 py-4 items-center border-b last:border-b-0 hover:bg-muted/30 transition-colors">
              <div className="col-span-3 font-semibold">{p.name}</div>
              <div className="col-span-2 text-sm text-muted-foreground">{p.sector}</div>
              <div className="col-span-2 text-sm">{p.invested}</div>
              <div className="col-span-2 text-sm font-bold text-emerald">{p.multiple}</div>
              <div className="col-span-3 h-9"><Sparkline data={p.trend} color="hsl(var(--emerald))" /></div>
            </div>
          ))}
        </Card>
      </section>
    </>
  );
}

// ────────────────────────────── Watermarked deck viewer
function DeckViewer({ startup, viewerName, onClose, onRequestMeeting }: { startup: import("@/mocks/fund").Startup; viewerName: string; onClose: () => void; onRequestMeeting?: () => void }) {
  const [i, setI] = useState(0);
  const slides = startup.deckSlides ?? [];
  const slide = slides[i] ?? { title: "Overview", body: "Deck not available yet." };
  const total = Math.max(slides.length, 1);

  return (
    <div className="bg-foreground/95 text-background relative">
      {/* Watermark */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none opacity-[0.06]" aria-hidden>
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-4 gap-0">
          {Array.from({ length: 12 }).map((_, k) => (
            <div key={k} className="flex items-center justify-center text-background text-[11px] -rotate-12 font-mono">
              {viewerName} · {new Date().toLocaleDateString()}
            </div>
          ))}
        </div>
      </div>

      <div className="relative p-8 md:p-12 min-h-[480px] flex flex-col">
        <div className="flex items-center justify-between text-xs text-background/60">
          <div className="flex items-center gap-2 font-semibold">
            <span className="text-2xl">{startup.emoji}</span> {startup.name} · Confidential
          </div>
          <div className="font-mono">{i + 1} / {total}</div>
        </div>

        <div className="flex-1 flex flex-col justify-center mt-8">
          <div className="text-[10px] uppercase tracking-widest text-background/50">{slide.title}</div>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">{slide.body.split(".")[0]}.</h2>
          {slide.body.split(".").slice(1).join(".").trim() && (
            <p className="mt-4 text-background/75 max-w-2xl leading-relaxed">{slide.body.split(".").slice(1).join(".").trim()}</p>
          )}

          {slide.chart && (
            <div className="mt-8 max-w-md">
              <div className="text-[10px] uppercase tracking-wider text-background/50 mb-2">MRR (₹L) — last 6 months</div>
              <div className="flex items-end gap-2 h-32">
                {slide.chart.map((v, k) => {
                  const max = Math.max(...slide.chart!);
                  return (
                    <div key={k} className="flex-1 flex flex-col items-center gap-1">
                      <div className="text-[10px] text-background/60">{v}</div>
                      <div className="w-full rounded-t bg-gradient-to-t from-primary to-pink" style={{ height: `${(v / max) * 100}%` }} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-8 pt-4 border-t border-background/10">
          <Button variant="ghost" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} className="text-background hover:bg-background/10 hover:text-background">
            <CaretLeft className="h-4 w-4" /> Prev
          </Button>
          <div className="flex gap-1">
            {slides.map((_, k) => (
              <button key={k} onClick={() => setI(k)} className={cn("h-1.5 rounded-full transition-all", k === i ? "w-8 bg-background" : "w-1.5 bg-background/30")} />
            ))}
          </div>
          <Button variant="ghost" onClick={() => i === total - 1 ? onClose() : setI((x) => Math.min(total - 1, x + 1))} className="text-background hover:bg-background/10 hover:text-background">
            {i === total - 1 ? "Close" : "Next"} <CaretRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-4 flex items-center justify-between text-[10px] text-background/40">
          <div>🔒 Watermarked · Do not redistribute</div>
          <button onClick={onRequestMeeting} className="hover:text-background flex items-center gap-1"><DownloadSimple className="h-3 w-3" /> Request meeting</button>
        </div>
      </div>
    </div>
  );
}
