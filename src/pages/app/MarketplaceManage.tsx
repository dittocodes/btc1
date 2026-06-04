import { Link } from "react-router-dom";
import { products } from "@/mocks/marketplace";
import { Button } from "@/components/ui/button";

export default function MarketplaceManage() {
  const mine = products.filter((p) => p.sellerId === "u1");
  return (
    <div className="container-wide py-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-zinc-900">Seller dashboard</h1>
        <Button asChild><Link to="/app/marketplace/new">+ New listing</Link></Button>
      </div>
      <div className="space-y-3">
        {mine.map((p) => (
          <div key={p.id} className="btc-card flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-2xl">{p.emoji}</span>
              <h3 className="font-semibold">{p.title}</h3>
              <p className="text-xs text-zinc-500">{p.reviews} reviews · Active</p>
            </div>
            <div className="flex gap-2">
              <Button asChild size="sm" variant="outline"><Link to={`/app/marketplace/${p.id}`}>View</Link></Button>
              <Button size="sm" variant="secondary">Pause</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
