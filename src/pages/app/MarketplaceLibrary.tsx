import { Link } from "react-router-dom";
import { products } from "@/mocks/marketplace";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/EmptyState";
import { Storefront } from "@phosphor-icons/react";

const library = products.slice(0, 2);

export default function MarketplaceLibrary() {
  if (!library.length) {
    return (
      <div className="container-wide py-8">
        <EmptyState icon={Storefront} title="Library empty" description="Get free or paid products from the marketplace." actionLabel="Browse Marketplace" actionTo="/app/marketplace" />
      </div>
    );
  }
  return (
    <div className="container-wide py-8 space-y-6">
      <h1 className="text-3xl font-bold text-zinc-900">Your library</h1>
      <div className="grid md:grid-cols-2 gap-4">
        {library.map((p) => (
          <div key={p.id} className="btc-card flex items-center gap-4">
            <span className="text-3xl">{p.emoji}</span>
            <div className="flex-1">
              <h3 className="font-semibold">{p.title}</h3>
              <Button asChild size="sm" className="mt-2"><Link to={`/app/marketplace/${p.id}`}>Open</Link></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
