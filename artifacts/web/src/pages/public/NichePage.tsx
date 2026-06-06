import { useState, useEffect } from 'react';
import { Link, useRoute } from 'wouter';
import { ArrowRight, RefreshCw, ExternalLink, ArrowLeft } from 'lucide-react';
import { fetchNiches, fetchProducts, type Niche, type PublicProduct, API } from '@/lib/publicApi';
import { apiFetch } from '@/lib/authToken';

function ProductGrid({ products }: { products: PublicProduct[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {products.map(product => (
        <article key={product.id} className="bg-[#162040] rounded-2xl overflow-hidden border border-[#1E3A6E] hover:border-[#F4B942]/40 transition-all group">
          <div className="relative overflow-hidden h-40">
            <img src={product.imageUrl ?? `https://images.unsplash.com/photo-1560343090-f0409e92791a?w=300&h=200&fit=crop`}
              alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            {product.trendScore && product.trendScore >= 80 && (
              <span className="absolute top-2 left-2 bg-[#F4B942] text-[#0B1426] text-[10px] font-bold px-2 py-0.5 rounded-full">Trending</span>
            )}
          </div>
          <div className="p-4 space-y-2">
            <h3 className="font-semibold text-white text-sm leading-tight line-clamp-2">{product.title}</h3>
            <p className="text-gray-400 text-xs leading-relaxed line-clamp-3">{product.description}</p>
            <div className="flex items-baseline justify-between">
              <span className="text-white font-bold">{product.price}</span>
              {product.estimatedCommission && (
                <span className="text-green-400 text-xs">Est. {product.estimatedCommission}</span>
              )}
            </div>
            <p className="text-[10px] text-gray-600 italic">*Affiliate link</p>
            <div className="flex gap-2 pt-1">
              <Link href={`/blog?product=${product.slug}`}
                className="flex-1 text-center text-xs py-1.5 rounded-lg border border-[#1E3A6E] text-gray-300 hover:border-[#F4B942]/50 hover:text-white transition-colors">
                Read Review
              </Link>
              {product.affiliateUrl && (
                <a href={product.affiliateUrl} target="_blank" rel="sponsored nofollow noopener"
                  className="flex items-center gap-1 text-xs py-1.5 px-3 rounded-lg bg-[#F4B942] text-[#0B1426] font-semibold hover:bg-[#F4B942]/90 transition-colors">
                  View Deal <ExternalLink size={10} />
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

const CATEGORY_CONTENT: Record<string, { guide: string; examples: string[] }> = {
  dogs: { guide: "Finding the right products for your dog depends on their breed, size, age, and activity level. Always check sizing charts, material safety, and reviews from other dog owners.", examples: ['Dog harnesses', 'Dog beds', 'Dog toys', 'Dog grooming tools', 'Dog feeders', 'Dog training products'] },
  cats: { guide: "Cats are picky — but the right toy or accessory can enrich their environment and keep them active and happy. Look for stimulating, durable, and easy-to-clean items.", examples: ['Cat toys', 'Cat trees', 'Cat beds', 'Litter accessories', 'Grooming tools', 'Feeding products'] },
  horses: { guide: "Horse care requires quality tools that are durable and safe. Investing in the right grooming kit, tack, and stable supplies improves your horse's health and your bond with them.", examples: ['Horse grooming tools', 'Stable supplies', 'Riding accessories', 'Horse care products', 'Tack organizers'] },
  '90s-toys': { guide: "90s toys are back — whether you're collecting originals or gifting reproductions to a new generation. Authenticity, condition, and packaging matter most to collectors.", examples: ['Action figures', 'Trading cards', 'Handheld games', 'Yo-yos', 'Slap bracelets', 'Troll dolls'] },
  'retro-tech': { guide: "Retro tech is a booming collectible category. From handheld LCD games to vintage cassette players, these pieces appeal to nostalgia and aesthetics equally.", examples: ['Handheld game consoles', 'Cassette players', 'Retro radios', 'Polaroid cameras', 'Pagers', 'Mini-disc players'] },
  'vintage-collectibles': { guide: "Vintage collectibles span decades and categories. Rarity, condition, and provenance determine value. Always verify authenticity before purchasing higher-value items.", examples: ['Sports cards', 'Vintage toys', 'Advertising memorabilia', 'Coin collections', 'Stamps', 'Movie posters'] },
  'classic-games': { guide: "Board games and card games create lasting memories. Classic titles remain popular across generations, and many are still in print with updated editions.", examples: ['Board games', 'Card games', 'Strategy games', 'Party games', 'Word games', 'Trivia games'] },
};

export function NichePage() {
  const [matchNiche] = useRoute('/:nicheSlug');
  const [matchCategory] = useRoute('/:nicheSlug/:categorySlug');

  const path = window.location.pathname;
  const parts = path.replace(/^\/web\//, '/').replace(/^\//, '').split('/');
  const nicheSlug = parts[0];
  const categorySlug = parts[1];

  const [niche, setNiche] = useState<Niche | null>(null);
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRunningScout, setIsRunningScout] = useState(false);

  useEffect(() => {
    if (!nicheSlug) return;
    setLoading(true);
    fetchNiches()
      .then(niches => {
        const found = niches.find(n => n.slug === nicheSlug) ?? null;
        setNiche(found);
      });
    fetchProducts({ limit: 20 })
      .then(all => {
        setProducts(all);
      })
      .finally(() => setLoading(false));
  }, [nicheSlug, categorySlug]);

  const runScout = async () => {
    setIsRunningScout(true);
    try {
      const r = await apiFetch(API('/agents/product-scout/run'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchType: 'category', query: niche?.name ?? nicheSlug, platform: 'any', audience: 'general' }),
      });
      if (r.ok) {
        setTimeout(() => window.location.reload(), 1500);
      }
    } finally { setTimeout(() => setIsRunningScout(false), 2000); }
  };

  const displayedProducts = products;
  const currentCategory = niche?.categories?.find(c => c.slug === categorySlug);
  const categoryContent = CATEGORY_CONTENT[categorySlug ?? ''] ?? CATEGORY_CONTENT[nicheSlug];

  const title = categorySlug
    ? (currentCategory?.name ?? categorySlug.replace(/-/g, ' '))
    : (niche?.name ?? nicheSlug.replace(/-/g, ' '));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-2">
        <Link href="/" className="inline-flex items-center gap-1 text-gray-400 hover:text-white text-xs mb-3 transition-colors">
          <ArrowLeft size={12} /> Home
          {categorySlug && (
            <><span className="mx-1">/</span><Link href={`/${nicheSlug}`} className="hover:text-white">{niche?.name}</Link></>
          )}
        </Link>
        <h1 className="text-3xl font-extrabold text-white capitalize mb-2">{title}</h1>
        {niche && !categorySlug && <p className="text-gray-400 max-w-2xl">{niche.description}</p>}
        {currentCategory && <p className="text-gray-400 max-w-2xl">{currentCategory.description}</p>}
      </div>

      {/* Category nav */}
      {niche?.categories && !categorySlug && (
        <div className="flex flex-wrap gap-2 mb-6">
          {niche.categories.map(cat => (
            <Link key={cat.id} href={`/${nicheSlug}/${cat.slug}`}
              className="px-3 py-1.5 rounded-full text-sm border border-[#1E3A6E] text-gray-300 hover:border-[#F4B942]/50 hover:text-white transition-colors">
              {cat.name}
            </Link>
          ))}
        </div>
      )}

      {/* Scout button for nostalgic */}
      {nicheSlug === 'nostalgic-products' && (
        <div className="mb-6 bg-[#162040] border border-[#1E3A6E] rounded-xl p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-white font-semibold text-sm">Run Nostalgic Product Scout</p>
            <p className="text-xs text-gray-400">Let the AI agent find trending nostalgic affiliate products with blog and social media potential.</p>
          </div>
          <button onClick={runScout} disabled={isRunningScout}
            className="shrink-0 px-4 py-2 bg-[#F4B942] text-[#0B1426] font-bold rounded-full text-sm hover:bg-[#F4B942]/90 disabled:opacity-60 transition-colors flex items-center gap-2">
            {isRunningScout ? <><RefreshCw size={13} className="animate-spin" /> Running…</> : '🕹️ Run Scout'}
          </button>
        </div>
      )}

      {/* Buying guide */}
      {categoryContent && (
        <div className="mb-6 bg-[#162040] rounded-xl border border-[#1E3A6E] p-5">
          <h2 className="font-bold text-white mb-2 text-sm">Buying Guide</h2>
          <p className="text-gray-400 text-sm mb-3">{categoryContent.guide}</p>
          <div className="flex flex-wrap gap-2">
            {categoryContent.examples.map(ex => (
              <span key={ex} className="px-2.5 py-1 rounded-full text-xs bg-[#1C2D56] border border-[#1E3A6E] text-gray-300">{ex}</span>
            ))}
          </div>
        </div>
      )}

      {/* Disclosure */}
      <p className="text-xs text-gray-600 mb-4 italic">
        Affiliate disclosure: Links below are affiliate links. As an eBay Partner, we may earn a commission from qualifying purchases at no extra cost to you.
      </p>

      {loading ? (
        <div className="flex justify-center py-20"><RefreshCw size={28} className="animate-spin text-[#F4B942]" /></div>
      ) : displayedProducts.length > 0 ? (
        <ProductGrid products={displayedProducts} />
      ) : (
        <div className="text-center py-20">
          <p className="text-gray-400">No products available yet. Run the Product Scout to discover products.</p>
        </div>
      )}

      {/* Sub-category links if on niche root */}
      {!categorySlug && niche?.categories && niche.categories.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold text-white mb-4">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {niche.categories.map(cat => (
              <Link key={cat.id} href={`/${nicheSlug}/${cat.slug}`}
                className="bg-[#162040] border border-[#1E3A6E] hover:border-[#F4B942]/40 rounded-xl p-4 transition-colors group">
                <h3 className="font-semibold text-white text-sm mb-1 group-hover:text-[#F4B942] transition-colors">{cat.name}</h3>
                <p className="text-xs text-gray-400 line-clamp-2">{cat.description}</p>
                <span className="text-[#F4B942] text-xs mt-2 flex items-center gap-1">View <ArrowRight size={10} /></span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
