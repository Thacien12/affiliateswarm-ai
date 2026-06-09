import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { Search, ChevronRight, ArrowRight, Star, TrendingUp, BookOpen, Zap } from 'lucide-react';
import { fetchNiches, fetchProducts, fetchBlogPosts, type Niche, type PublicProduct, type BlogPost } from '@/lib/publicApi';

const NICHE_IMAGES: Record<string, string> = {
  pets: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&h=140&fit=crop',
  'nostalgic-products': 'https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?w=200&h=140&fit=crop',
  'home-kitchen': 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200&h=140&fit=crop',
};

function ProductCard({ product }: { product: PublicProduct }) {
  return (
    <div className="shrink-0 w-56 bg-[#162040] rounded-2xl overflow-hidden border border-[#1E3A6E] hover:border-[#F4B942]/40 transition-all group">
      <div className="relative">
        <img src={product.imageUrl ?? `https://images.unsplash.com/photo-1560343090-f0409e92791a?w=224&h=150&fit=crop`}
          alt={product.title} className="w-full h-36 object-cover" loading="lazy" />
        <span className="absolute top-2 left-2 bg-[#F4B942] text-[#0B1426] text-[10px] font-bold px-2 py-0.5 rounded-full">Trending</span>
      </div>
      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-white text-sm leading-tight line-clamp-2">{product.title}</h3>
        <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed">{product.description}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-white font-bold">{product.price}</span>
          {product.estimatedCommission && (
            <span className="text-green-400 text-xs">Est. Comm. {product.estimatedCommission}</span>
          )}
        </div>
        <p className="text-[10px] text-gray-500 italic">*Affiliate link — we may earn a commission.</p>
        <div className="flex gap-2 pt-1">
          <Link href={`/blog?product=${product.slug}`}
            className="flex-1 text-center text-xs py-1.5 rounded-lg border border-[#1E3A6E] text-gray-300 hover:border-[#F4B942]/50 hover:text-white transition-colors">
            Read Review
          </Link>
          {product.affiliateUrl && (
            <a href={product.affiliateUrl} target="_blank" rel="sponsored nofollow noopener"
              className="flex items-center gap-1 text-xs py-1.5 px-3 rounded-lg bg-[#F4B942] text-[#0B1426] font-semibold hover:bg-[#F4B942]/90 transition-colors">
              Deal <ArrowRight size={10} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function BlogCard({ post }: { post: BlogPost }) {
  const date = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  return (
    <div className="shrink-0 w-52 bg-[#162040] rounded-2xl overflow-hidden border border-[#1E3A6E] hover:border-[#F4B942]/40 transition-all group">
      <img src={post.featuredImage ?? `https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=208&h=130&fit=crop`}
        alt={post.title} className="w-full h-32 object-cover" loading="lazy" />
      <div className="p-3 space-y-2">
        <p className="text-[10px] text-gray-500">{date}</p>
        <h3 className="font-semibold text-white text-xs leading-tight line-clamp-3">{post.title}</h3>
        <Link href={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1 text-[#F4B942] text-xs font-medium hover:gap-2 transition-all">
          Read More <ArrowRight size={10} />
        </Link>
      </div>
    </div>
  );
}

function NicheCard({ niche }: { niche: Niche }) {
  return (
    <div className="shrink-0 w-56 bg-[#162040] rounded-2xl overflow-hidden border border-[#1E3A6E] hover:border-[#F4B942]/40 transition-all">
      <div className="relative h-32 overflow-hidden">
        <img src={NICHE_IMAGES[niche.slug] ?? `https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=224&h=128&fit=crop`}
          alt={niche.name} className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#162040] to-transparent" />
        <div className="absolute bottom-2 left-3 flex items-center gap-2">
          <span className="text-2xl">{niche.icon}</span>
          <span className="font-bold text-white">{niche.name}</span>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <p className="text-xs text-gray-400 leading-relaxed">{niche.description}</p>
        {niche.categories && niche.categories.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Top Categories</p>
            <ul className="space-y-1">
              {niche.categories.slice(0, 3).map(cat => (
                <li key={cat.id}>
                  <Link href={`/${niche.slug}/${cat.slug}`} className="text-xs text-gray-300 hover:text-[#F4B942] flex items-center gap-1">
                    <ChevronRight size={10} /> {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Link href={`/${niche.slug}`}
          className="block w-full text-center text-xs py-2 rounded-xl bg-[#F4B942]/10 border border-[#F4B942]/30 text-[#F4B942] font-semibold hover:bg-[#F4B942]/20 transition-colors">
          View Products
        </Link>
      </div>
    </div>
  );
}

function HScrollRow({ children, title, href }: { children: React.ReactNode; title: string; href?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <section className="py-6">
      <div className="px-4 flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white">{title}</h2>
        {href && (
          <Link href={href} className="text-[#F4B942] text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View All <ChevronRight size={14} />
          </Link>
        )}
      </div>
      <div ref={ref} className="flex gap-4 overflow-x-auto px-4 pb-3 snap-x scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
        {children}
      </div>
    </section>
  );
}

export function HomePage() {
  const [niches, setNiches] = useState<Niche[]>([]);
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([fetchNiches(), fetchProducts({ limit: 8 }), fetchBlogPosts()])
      .then(([n, p, b]) => { setNiches(n); setProducts(p); setPosts(b); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto md:max-w-7xl">
      {/* Hero */}
      <section className="px-4 pt-8 pb-6 md:py-16 md:text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight mb-3">
          Discover. Create.{' '}
          <span className="text-[#F4B942]">Earn.</span>
        </h1>
        <p className="text-gray-400 text-base md:text-xl max-w-2xl mx-auto leading-relaxed mb-6">
          AI agents find trending products, create helpful content, and connect shoppers to useful products through trusted affiliate recommendations.
        </p>

        <div className="relative max-w-lg mx-auto mb-6">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search trending products, topics, or niches…"
            className="w-full bg-[#162040] border border-[#1E3A6E] focus:border-[#F4B942]/50 rounded-full pl-10 pr-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-3 justify-center md:justify-center">
          <Link href="/pets" className="px-5 py-2.5 bg-[#F4B942] text-[#0B1426] font-bold rounded-full text-sm hover:bg-[#F4B942]/90 transition-colors">
            Explore Products
          </Link>
          <Link href="/blog" className="px-5 py-2.5 bg-transparent border border-[#1E3A6E] text-white font-semibold rounded-full text-sm hover:border-[#F4B942]/50 transition-colors">
            Read Blog
          </Link>
          <Link href="/dashboard" className="px-5 py-2.5 bg-[#2563EB] text-white font-semibold rounded-full text-sm hover:bg-[#2563EB]/90 transition-colors">
            Start Campaign
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-6 md:py-10">
        <h2 className="text-lg font-bold text-white mb-4 md:text-center">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Search, title: 'Scout Products', desc: 'AI finds trending affiliate products based on your niche, audience, and platform.' },
            { icon: Zap, title: 'Create Content', desc: 'Automatically generate SEO blog posts, social captions, and review articles.' },
            { icon: TrendingUp, title: 'Earn Commission', desc: 'Share content with your audience and earn commission on qualifying purchases.' },
          ].map(step => (
            <div key={step.title} className="bg-[#162040] rounded-2xl p-5 border border-[#1E3A6E] flex gap-4 items-start">
              <div className="w-10 h-10 rounded-xl bg-[#F4B942]/10 flex items-center justify-center shrink-0">
                <step.icon size={18} className="text-[#F4B942]" />
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">{step.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Niches */}
      {!loading && niches.length > 0 && (
        <HScrollRow title="Explore Niches" href="/pets">
          {niches.map(n => <NicheCard key={n.id} niche={n} />)}
        </HScrollRow>
      )}

      {/* Trending Products */}
      {!loading && products.length > 0 && (
        <HScrollRow title="Trending Products" href="/trending">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </HScrollRow>
      )}

      {loading && (
        <div className="px-4 py-10 text-center text-gray-500 text-sm">Loading products…</div>
      )}

      {/* Blog */}
      {!loading && posts.length > 0 && (
        <HScrollRow title="Latest Blog Posts" href="/blog">
          {posts.map(p => <BlogCard key={p.id} post={p} />)}
        </HScrollRow>
      )}

      {/* AdSense-ready full width CTA */}
      <section className="mx-4 my-6 bg-gradient-to-r from-[#162040] to-[#1C2D56] rounded-2xl border border-[#1E3A6E] p-6 md:p-10 text-center">
        <BookOpen size={32} className="text-[#F4B942] mx-auto mb-3" />
        <h2 className="text-xl md:text-3xl font-bold text-white mb-2">Read Our Buying Guides</h2>
        <p className="text-gray-400 text-sm md:text-base max-w-lg mx-auto mb-5">
          Honest, in-depth product reviews and buying guides written with real shoppers in mind. No fluff, no fake reviews.
        </p>
        <Link href="/blog" className="inline-block px-6 py-3 bg-[#F4B942] text-[#0B1426] font-bold rounded-full hover:bg-[#F4B942]/90 transition-colors">
          Browse All Guides
        </Link>
      </section>
    </div>
  );
}
