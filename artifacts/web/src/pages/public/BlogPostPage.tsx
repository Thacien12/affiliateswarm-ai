import { useState, useEffect } from 'react';
import { Link, useRoute } from 'wouter';
import { ArrowLeft, RefreshCw, ExternalLink, AlertCircle } from 'lucide-react';
import { fetchBlogPost, fetchProducts, type BlogPost, type PublicProduct } from '@/lib/publicApi';

function MarkdownContent({ content }: { content: string }) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];

  lines.forEach((line, i) => {
    if (line.startsWith('# ')) {
      elements.push(<h1 key={i} className="text-2xl md:text-3xl font-extrabold text-white mt-8 mb-4">{line.slice(2)}</h1>);
    } else if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="text-xl font-bold text-white mt-7 mb-3 border-b border-[#1E3A6E] pb-2">{line.slice(3)}</h2>);
    } else if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="text-lg font-semibold text-[#F4B942] mt-5 mb-2">{line.slice(4)}</h3>);
    } else if (line.startsWith('**') && line.endsWith('**')) {
      elements.push(<p key={i} className="font-semibold text-white my-2">{line.slice(2, -2)}</p>);
    } else if (line.startsWith('- ')) {
      elements.push(<li key={i} className="text-gray-300 ml-4 mb-1 list-disc text-sm leading-relaxed">{line.slice(2)}</li>);
    } else if (line.startsWith('*') && line.endsWith('*') && !line.startsWith('**')) {
      elements.push(<p key={i} className="text-gray-500 text-sm italic my-2">{line.slice(1, -1)}</p>);
    } else if (line.trim() === '') {
      elements.push(<div key={i} className="my-2" />);
    } else {
      const html = line
        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em class="text-gray-300">$1</em>');
      elements.push(<p key={i} className="text-gray-300 text-sm leading-7 my-1" dangerouslySetInnerHTML={{ __html: html }} />);
    }
  });

  return <div className="prose-dark">{elements}</div>;
}

export function BlogPostPage() {
  const [, params] = useRoute('/blog/:slug');
  const slug = params?.slug ?? '';
  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    Promise.all([fetchBlogPost(slug), fetchProducts({ limit: 3 })])
      .then(([p, prods]) => {
        if (!p) setNotFound(true);
        else setPost(p);
        setRelated(prods);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div className="flex justify-center items-center py-32">
      <RefreshCw size={28} className="animate-spin text-[#F4B942]" />
    </div>
  );

  if (notFound || !post) return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <AlertCircle size={48} className="text-gray-600 mx-auto mb-4" />
      <h1 className="text-2xl font-bold text-white mb-2">Article not found</h1>
      <p className="text-gray-400 mb-6">This post may have been moved or removed.</p>
      <Link href="/blog" className="inline-flex items-center gap-2 text-[#F4B942] hover:gap-3 transition-all">
        <ArrowLeft size={16} /> Back to Blog
      </Link>
    </div>
  );

  const date = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '';

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/blog" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft size={14} /> Back to Blog
      </Link>

      <article>
        {/* Meta */}
        <div className="mb-4">
          <p className="text-[#F4B942] text-xs font-semibold uppercase tracking-wide mb-2">Product Review & Buying Guide</p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-3">{post.title}</h1>
          {post.metaDescription && <p className="text-gray-400 text-base leading-relaxed mb-4">{post.metaDescription}</p>}
          {date && <p className="text-xs text-gray-500">{date}</p>}
        </div>

        {/* Featured image */}
        {post.featuredImage && (
          <div className="rounded-2xl overflow-hidden mb-6 border border-[#1E3A6E]">
            <img src={post.featuredImage} alt={post.title} className="w-full h-56 md:h-80 object-cover" loading="lazy" />
          </div>
        )}

        {/* Disclosure banner */}
        <div className="bg-[#162040] border border-[#1E3A6E] rounded-xl p-4 mb-6 text-xs text-gray-400">
          <span className="font-semibold text-[#F4B942]">Affiliate Disclosure: </span>
          {post.affiliateDisclosure ?? 'This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.'}
        </div>

        {/* Content */}
        {post.content && (
          <div className="mb-8">
            <MarkdownContent content={post.content} />
          </div>
        )}

        {/* Footer disclosure */}
        <div className="border-t border-[#1E3A6E] pt-6 mt-8">
          <p className="text-xs text-gray-500 italic">{post.affiliateDisclosure}</p>
        </div>
      </article>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold text-white mb-4">Trending Products You Might Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map(product => (
              <div key={product.id} className="bg-[#162040] rounded-xl border border-[#1E3A6E] overflow-hidden hover:border-[#F4B942]/40 transition-colors">
                {product.imageUrl && (
                  <img src={product.imageUrl} alt={product.title} className="w-full h-28 object-cover" loading="lazy" />
                )}
                <div className="p-3 space-y-2">
                  <h3 className="text-sm font-semibold text-white line-clamp-2">{product.title}</h3>
                  <p className="text-sm text-white font-bold">{product.price}</p>
                  {product.affiliateUrl && (
                    <a href={product.affiliateUrl} target="_blank" rel="sponsored nofollow noopener"
                      className="flex items-center gap-1 text-xs text-[#F4B942] hover:gap-2 transition-all">
                      View Deal <ExternalLink size={10} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-gray-600 mt-2 italic">*Affiliate links — we may earn a commission on qualifying purchases.</p>
        </section>
      )}

      {/* Legal footer */}
      <div className="mt-10 pt-4 border-t border-[#1E3A6E] flex flex-wrap gap-4 text-xs text-gray-600">
        <Link href="/affiliate-disclosure" className="hover:text-gray-400">Affiliate Disclosure</Link>
        <Link href="/privacy-policy" className="hover:text-gray-400">Privacy Policy</Link>
        <Link href="/terms" className="hover:text-gray-400">Terms of Service</Link>
        <Link href="/contact" className="hover:text-gray-400">Contact</Link>
      </div>
    </div>
  );
}
