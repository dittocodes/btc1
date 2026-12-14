import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MarketCategory, ListingType } from "@/mocks/marketplace";
import { useMarketplaceProducts } from "@/hooks/domainQueries";
import { getUserSafe, profilePath, userInitial } from "@/lib/userUtils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MagnifyingGlass, Star, Check, ShoppingBag, Target } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import { useAI, getMatchedContent } from "@/contexts/AIContext";
import { useAuth } from "@/contexts/AuthContext";
import { MatchScoreRing } from "@/components/common/MatchScoreRing";
import { CardSkeleton } from "@/components/common/Skeletons";
import { EmptyState } from "@/components/common/EmptyState";
import { MarketplaceListingCard } from "@/components/marketplace/MarketplaceListingCard";
import { personalizeFeed, userToProfile } from "@/services/matching";

const CATS: (MarketCategory | "All")[] = ["All", "Tools", "Services", "Templates", "Office Space", "Equipment"];

const LISTING_TYPES: { id: ListingType | "all"; label: string }[] = [
  { id: "all", label: "All types" },
  { id: "saas", label: "SaaS" },
  { id: "oss", label: "Open Source" },
  { id: "api", label: "API / SDK" },
  { id: "template", label: "Template" },
  { id: "course", label: "Course" },
  { id: "service", label: "Service" },
  { id: "mobile", label: "Mobile" },
  { id: "extension", label: "Extension" },
];

export default function Marketplace() {
  const { products: rawProducts, isLoading } = useMarketplaceProducts();
  const products = useMemo(
    () => (Array.isArray(rawProducts) ? rawProducts : []).filter((p) => p?.id),
    [rawProducts],
  );
  const { smartMatch } = useAI();
  const { user } = useAuth();
  const [cat, setCat] = useState<MarketCategory | "All">("All");
  const [typeFilter, setTypeFilter] = useState<ListingType | "all">("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");
  const [openId, setOpenId] = useState<string | null>(null);
  const [purchased, setPurchased] = useState<Set<string>>(new Set());

  const list = useMemo(() => {
    let l = products.filter(
      (p) =>
        (cat === "All" || p.category === cat) &&
        (typeFilter === "all" || p.listingType === typeFilter) &&
        (!q || `${p.title ?? ""}${p.desc ?? ""}${p.tagline ?? ""}`.toLowerCase().includes(q.toLowerCase())),
    );
    if (sort === "price-asc") l = [...l].sort((a, b) => priceNum(a.price) - priceNum(b.price));
    else if (sort === "price-desc") l = [...l].sort((a, b) => priceNum(b.price) - priceNum(a.price));
    else if (sort === "rating") l = [...l].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    else l = [...l].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    if (smartMatch && sort === "featured") {
      return personalizeFeed(userToProfile(user), l, "marketplace") as typeof l;
    }
    return l;
  }, [cat, typeFilter, q, sort, smartMatch, user, products]);

  const featured = products.filter((p) => p.featured);
  const open = openId ? products.find((p) => p.id === openId) : null;

  const buy = () => {
    if (!open) return;
    setPurchased((s) => new Set(s).add(open.id));
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.4 } });
    toast.success("Purchase complete ✓", { description: `${open.title} is in your library.` });
    setOpenId(null);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="bg-gradient-to-br from-cyan/10 via-primary/10 to-pink/10 border-b">
        <div className="container-wide py-10 flex flex-wrap items-start justify-between gap-4">
          <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">The community marketplace</h1>
          <p className="mt-2 text-muted-foreground">{products.length} listings from {new Set(products.map((p) => p.sellerId)).size} community members</p>
          {smartMatch && (
            <p className="text-xs font-semibold text-violet-600 flex items-center gap-1 mt-1">
              <Target size={14} aria-hidden /> Personalized for you
            </p>
          )}
          <div className="mt-6 flex items-center gap-2 h-12 max-w-xl rounded-full border bg-background px-5 shadow-soft">
            <MagnifyingGlass className="h-5 w-5 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search marketplace…" className="flex-1 bg-transparent outline-none" />
            <Button size="sm" className="bg-gradient-purple">Search</Button>
          </div>
          </div>
          <Button asChild className="bg-gradient-purple shadow-button shrink-0">
            <Link to="/app/marketplace/new">+ List your product</Link>
          </Button>
        </div>
      </div>

      <div className="container-wide space-y-8">
        <div className="flex flex-wrap gap-2">
          {LISTING_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={cn(
                "h-8 px-3 rounded-full text-xs font-medium border transition-colors",
                typeFilter === t.id ? "bg-violet-600 text-white border-violet-600" : "bg-background hover:border-violet-300",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {CATS.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={cn("p-4 rounded-xl border text-center transition-all active:scale-[0.97]", cat === c ? "border-primary bg-primary/5" : "hover:border-primary/40 bg-background")}>
              <div className="text-2xl">{c === "Tools" ? "🛠️" : c === "Services" ? "🤝" : c === "Templates" ? "📋" : c === "Office Space" ? "🏢" : c === "Equipment" ? "💻" : "📦"}</div>
              <div className="text-xs font-medium mt-1">{c}</div>
            </button>
          ))}
        </div>

        {cat === "All" && (
          <div>
            <h2 className="font-semibold text-lg mb-3">⭐ Featured this week</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {featured.map((p) => (
                <Link key={p.id} to={`/app/marketplace/${p.id}`} className="block">
                <Card className="p-6 hover:shadow-card-hover transition-shadow cursor-pointer">
                  <div className="flex gap-4">
                    <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-cyan/20 to-primary/20 flex items-center justify-center text-3xl shrink-0">{p.emoji}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] uppercase tracking-wider font-bold text-cyan">{p.category}</div>
                      <h3 className="font-semibold mt-0.5">{p.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{p.desc}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-1 text-xs"><Star className="h-3.5 w-3.5 fill-amber text-amber" /><span className="font-semibold">{p.rating}</span> <span className="text-muted-foreground">({p.reviews})</span></div>
                        <div className="text-lg font-bold">{p.price}</div>
                      </div>
                    </div>
                  </div>
                </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-lg flex items-center gap-2">
              {cat === "All" ? "All listings" : cat}
              {typeFilter !== "all" && <span className="text-xs text-muted-foreground font-normal">· {LISTING_TYPES.find((t) => t.id === typeFilter)?.label}</span>}
              {smartMatch && sort === "featured" && (
                <span className="inline-flex items-center text-[11px] font-semibold text-primary">Recommended for you</span>
              )}
            </h2>
            <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="text-xs border rounded-full px-3 h-8 bg-background">
              <option value="featured">Featured first</option>
              <option value="rating">Highest rated</option>
              <option value="price-asc">Price: low → high</option>
              <option value="price-desc">Price: high → low</option>
            </select>
          </div>
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : list.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title="No listings match"
              body="Try a different category or clear your search."
            />
          ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {list.map((p) => (
              <MarketplaceListingCard
                key={p.id}
                product={p}
                showMatch={smartMatch && sort === "featured"}
                matchScore={(p as { matchScore?: number }).matchScore}
              />
            ))}
          </div>
          )}
        </div>
      </div>

      <Dialog open={!!openId} onOpenChange={(v) => !v && setOpenId(null)}>
        <DialogContent className="max-w-2xl">
          {open && (() => {
            const seller = getUserSafe(open.sellerId);
            const owned = purchased.has(open.id);
            return (
              <>
                <DialogHeader>
                  <div className="flex gap-4">
                    <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-cyan/20 to-primary/20 flex items-center justify-center text-4xl shrink-0">{open.emoji}</div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider font-bold text-cyan">{open.category}</div>
                      <DialogTitle className="text-2xl mt-1">{open.title}</DialogTitle>
                      <DialogDescription className="flex items-center gap-2 mt-1">
                        <Star className="h-3.5 w-3.5 fill-amber text-amber" /> {open.rating} ({open.reviews} reviews)
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
                <p className="text-sm leading-relaxed">{open.desc}</p>
                <div className="rounded-xl bg-muted/40 p-4 flex items-center gap-3">
                  <Avatar className="h-10 w-10"><AvatarImage src={seller.avatarUrl} /><AvatarFallback>{userInitial(seller.name)}</AvatarFallback></Avatar>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{seller.name}</div>
                    <div className="text-xs text-muted-foreground">{seller.title}</div>
                  </div>
                  <div className="text-2xl font-bold">{open.price}</div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenId(null)}>Close</Button>
                  {owned ? (
                    <Button disabled className="bg-emerald hover:bg-emerald text-white"><Check className="h-4 w-4" /> Owned</Button>
                  ) : (
                    <Button onClick={buy} className="bg-gradient-purple">Buy now · {open.price}</Button>
                  )}
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function priceNum(p?: string) {
  if (!p) return 0;
  const n = parseFloat(p.replace(/[^\d.]/g, ""));
  return isNaN(n) ? 0 : n;
}
