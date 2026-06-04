import { useParams, Link } from "react-router-dom";
import { products } from "@/mocks/marketplace";
import { Star, CheckCircle, Storefront } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import NotFound from "@/pages/NotFound";

export default function MarketplaceDetail() {
  const { id } = useParams();
  const product = products.find((p) => p.id === id);
  if (!product) return <NotFound />;

  const isFree = product.price.toLowerCase().includes("free") || product.price === "₹0";
  const purchase = () => {
    if (isFree) toast.success("Product added to your library!");
    else toast.success("Thank you! Access details would be emailed. (demo)");
  };

  return (
    <div className="container-wide py-8">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-start gap-4">
            <div className="h-20 w-20 rounded-xl bg-violet-100 grid place-items-center text-3xl">{product.emoji}</div>
            <div>
              <span className="text-xs font-semibold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full">{product.category}</span>
              <h1 className="text-2xl font-bold text-zinc-900 mt-1">{product.title}</h1>
              <p className="text-zinc-600 line-clamp-2">{product.desc}</p>
              <p className="text-sm text-zinc-500 mt-1 flex items-center gap-1">
                <Storefront size={14} aria-hidden /> Seller {product.sellerId}
              </p>
            </div>
          </div>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="changelog">Changelog</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="btc-card mt-4 space-y-3">
              <p className="text-sm text-zinc-700">{product.desc}</p>
              <ul className="space-y-2">
                {["Fast setup", "BTC community support", "Verified seller"].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <CheckCircle size={16} className="text-green-600" weight="fill" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </TabsContent>
            <TabsContent value="reviews" className="btc-card mt-4">
              <p className="text-sm text-zinc-600">4.8 average from {product.reviews ?? 12} reviews</p>
            </TabsContent>
            <TabsContent value="changelog" className="btc-card mt-4 text-sm text-zinc-600">
              v1.2 — Performance improvements
            </TabsContent>
          </Tabs>
        </div>
        <div className="btc-card h-fit sticky top-24 space-y-4">
          <div className="flex items-center gap-1 text-amber-600">
            <Star size={18} weight="fill" />
            <span className="font-semibold">{product.rating}</span>
          </div>
          <p className="text-2xl font-bold">{product.price}</p>
          <Button className="w-full" onClick={purchase}>
            {isFree ? "Get Free" : `Buy Now ${product.price}`}
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link to="/app/marketplace/library">View in Library</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
