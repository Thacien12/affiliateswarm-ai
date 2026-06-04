import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { ArrowRight, BookOpen, RefreshCw } from 'lucide-react';
import { fetchBlogPosts, type BlogPost } from '@/lib/publicApi';

export function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogPosts().then(setPosts).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">Product Reviews & Buying Guides</h1>
        <p className="text-gray-400 max-w-2xl">Honest, helpful product guides written for real shoppers. Every article includes a clear affiliate disclosure — we earn a small commission from qualifying purchases at no cost to you.</p>
      </div>

      <div className="rounded-xl bg-[#162040] border border-[#1E3A6E] p-4 mb-8 text-sm text-gray-400">
        <strong className="text-[#F4B942]">Affiliate Disclosure:</strong> This website contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you. All reviews reflect our genuine opinion.
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <RefreshCw size={24} className="animate-spin text-[#F4B942]" />
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div className="flex flex-col items-center py-20 text-center">
          <BookOpen size={48} className="text-gray-600 mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No posts yet</h3>
          <p className="text-gray-400">Approve products in the dashboard to auto-generate blog posts.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map(post => {
          const date = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '';
          return (
            <article key={post.id} className="bg-[#162040] rounded-2xl overflow-hidden border border-[#1E3A6E] hover:border-[#F4B942]/40 transition-all group">
              <div className="relative overflow-hidden h-44">
                <img src={post.featuredImage ?? `https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=400&h=200&fit=crop`}
                  alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-gray-500">{date}</p>
                <h2 className="font-bold text-white leading-tight line-clamp-2 group-hover:text-[#F4B942] transition-colors">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                {post.excerpt && <p className="text-sm text-gray-400 leading-relaxed line-clamp-3">{post.excerpt}</p>}
                <Link href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-[#F4B942] text-sm font-medium hover:gap-2.5 transition-all">
                  Read More <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <footer className="mt-10 text-xs text-gray-500 text-center">
        <p>All articles include an affiliate disclosure. We only recommend products we genuinely believe provide value.</p>
        <div className="flex justify-center gap-4 mt-2">
          <Link href="/affiliate-disclosure" className="hover:text-gray-300">Affiliate Disclosure</Link>
          <Link href="/privacy-policy" className="hover:text-gray-300">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-gray-300">Terms</Link>
        </div>
      </footer>
    </div>
  );
}
