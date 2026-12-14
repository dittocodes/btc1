import { memo } from "react";
import { Link } from "react-router-dom";
import { Star, BookmarkSimple, Cloud, Code, Database, PuzzlePiece, Student, Storefront, DeviceMobile } from "@phosphor-icons/react";
import type { MarketplaceProduct } from "@/mocks/marketplace";
import { getUser } from "@/mocks/users";
import { cn } from "@/lib/utils";

const TYPE_STYLES: Record<string, { label: string; className: string; Icon: typeof Cloud }> = {
  saas: { label: "SaaS Tool", className: "bg-cyan-50 text-cyan-700 border-cyan-200", Icon: Cloud },
  oss: { label: "Open Source", className: "bg-violet-50 text-violet-700 border-violet-200", Icon: Code },
  api: { label: "API / SDK", className: "bg-indigo-50 text-indigo-700 border-indigo-200", Icon: Database },
  template: { label: "Template", className: "bg-green-50 text-green-700 border-green-200", Icon: PuzzlePiece },
  course: { label: "Course", className: "bg-amber-50 text-amber-700 border-amber-200", Icon: Student },
  service: { label: "Service", className: "bg-pink-50 text-pink-700 border-pink-200", Icon: Storefront },
  mobile: { label: "Mobile App", className: "bg-blue-50 text-blue-700 border-blue-200", Icon: DeviceMobile },
  extension: { label: "Extension", className: "bg-teal-50 text-teal-700 border-teal-200", Icon: PuzzlePiece },
};

export const MarketplaceListingCard = memo(function MarketplaceListingCard({
  product,
  saved,
  onSave,
  showMatch,
  matchScore,
}: {
  product: MarketplaceProduct;
  saved?: boolean;
  onSave?: () => void;
  showMatch?: boolean;
  matchScore?: number;
}) {
  const seller = getUser(product.sellerId);
  const typeKey = product.listingType ?? "saas";
  const meta = TYPE_STYLES[typeKey] ?? TYPE_STYLES.saas;
  const Icon = meta.Icon;
  const isFree = product.price === "Free" || product.price === "₹0";

  return (
    <article className="btc-card flex flex-col h-full">
      <div className="flex justify-between items-start gap-2">
        <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border", meta.className)}>
          <Icon size={12} aria-hidden />
          {meta.label}
        </span>
        {showMatch && matchScore != null && (
          <span className="text-[10px] font-bold text-violet-600">{matchScore}%</span>
        )}
      </div>
      <div className="mt-3 flex gap-3">
        <div className="h-16 w-16 rounded-xl bg-zinc-100 flex items-center justify-center text-3xl shrink-0">
          {product.emoji || product.title?.trim()?.[0] || "📦"}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-lg text-zinc-900 leading-tight line-clamp-2">{product.title}</h3>
          <p className="text-sm text-zinc-600 line-clamp-2 mt-0.5">{product.tagline || product.desc || ""}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {(product.techStack || []).slice(0, 4).map((t) => (
          <span key={t} className="text-[10px] bg-zinc-100 px-2 py-0.5 rounded-full">{t}</span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
        <Link to={`/app/profile/${seller.slug}`} className="hover:text-violet-600">
          by @{seller.slug}
        </Link>
        <span className="flex items-center gap-0.5 text-amber-600">
          <Star size={12} weight="fill" aria-hidden />
          {product.rating ?? 0} ({product.reviews ?? 0})
        </span>
      </div>
      <div className="mt-auto pt-4 flex items-center gap-2 border-t border-zinc-100 mt-4">
        {onSave && (
          <button type="button" onClick={onSave} aria-label="Save" className="h-9 w-9 rounded-lg border flex items-center justify-center">
            <BookmarkSimple size={18} weight={saved ? "fill" : "regular"} className={saved ? "text-violet-600" : ""} />
          </button>
        )}
        <ButtonLink productId={product.id} isFree={isFree} price={product.price} />
      </div>
    </article>
  );
});

function ButtonLink({ productId, isFree, price }: { productId: string; isFree: boolean; price: string }) {
  return (
    <Link to={`/app/marketplace/${productId}`} className="flex-1 btc-btn-primary text-sm py-2 text-center">
      {isFree ? "Get Free" : `Buy ${price}`}
    </Link>
  );
}
