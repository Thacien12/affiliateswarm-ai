import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { ArrowRight, TrendingUp, Flame } from 'lucide-react';
import { fetchProducts, type PublicProduct } from '@/lib/publicApi';

function ProductCard({ product, rank }: { product: PublicProduct; rank: number }) {
  return (
    <div className="bg-[#162040] rounded-2xl overflow-hidden border border-[#1E3A6E] hover:border-[#F4B942]/40 transition-all group flex flex-col">
      <div className="relative">
        <img
          src={product.imageUrl ?? `https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&h=240&fit=crop`}
          alt={product.title}
          className="w-full h-40 object-cover"
          loading="lazy"
        />
        <span className="absolute top-2 left-2 bg-[#0B1426]/80 text-[#F4B942] text-[10px] font-bold px-2 py-0.5 rounded-full">
          #{rank}
        </span>
        {typeof product.trendScore === 'number' && (
          <span className="absolute top-2 right-2 flex items-center gap-1 bg-[#F4B942] text-[#0B1426] text-[10px] font-bold px-2 py-0.5 rounded-full">
            <Flame size={10} /> {product.trendScore}
          </span>
        )}
      </div>
      <div className="p-4 space-y-2 flex flex-col flex-1">
        <h3 className="font-semibold text-white text-sm leading-tight line-clamp-2">{product.title}</h3>
        <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed flex-1">{product.description}</p>
        <div className="flex items-baseline gap-2">
          {product.price && <span className="text-white font-bold">{product.price}</span>}
          {product.estimatedCommission && (
            <span className="text-green-400 text-xs">Est. Comm. {product.estimatedCommission}</span>
          )}
        </div>
        <p className="text-[10px] text-gray-500 italic">*Affiliate link — we may earn a commission.</p>
        <div className="flex gap-2 pt-1">
          <Link
            href={`/blog?product=${product.slug}`}
            className="flex-1 text-center text-xs py-1.5 rounded-lg border border-[#1E3A6E] text-gray-300 hover:border-[#F4B942]/50 hover:text-white transition-colors"
          >
            Read Review
          </Link>
          {product.affiliateUrl && (
            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="flex items-center gap-1 text-xs py-1.5 px-3 rounded-lg bg-[#F4B942] text-[#0B1426] font-semibold hover:bg-[#F4B942]/90 transition-colors"
            >
              Deal <ArrowRight size={10} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export function TrendingPage() {
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts({ limit: 60 })
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto md:max-w-7xl px-4 py-8">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-[#F4B942]/10 flex items-center justify-center">
          <TrendingUp size={20} className="text-[#F4B942]" />
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">Trending Products</h1>
      </div>
      <p className="text-gray-400 text-sm md:text-base mb-8 max-w-2xl">
        AI-curated affiliate products ranked by trend score. Our Product Scout agent discovers and adds the most promising
        finds across all niches every day.
      </p>

      {loading && <div className="py-16 text-center text-gray-500 text-sm">Loading trending products…</div>}

      {!loading && products.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-gray-400 text-sm">No trending products yet.</p>
          <p className="text-gray-500 text-xs mt-1">Check back soon — the Product Scout agent adds new finds daily.</p>
        </div>
      )}

      {!loading && products.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} rank={i + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
