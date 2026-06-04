export const API = (p: string) => `/api${p}`;

export interface Niche {
  id: number; name: string; slug: string; description?: string; icon?: string;
  categories?: Category[];
}
export interface Category {
  id: number; nicheId: number; name: string; slug: string; description?: string;
}
export interface PublicProduct {
  id: number; nicheId?: number; categoryId?: number;
  title: string; slug: string; description?: string; price?: string;
  imageUrl?: string; productUrl?: string; affiliateUrl?: string;
  estimatedCommission?: string; trendScore?: number; status: string; createdAt: string;
}
export interface BlogPost {
  id: number; productId?: number; nicheId?: number; categoryId?: number;
  title: string; slug: string; metaDescription?: string; excerpt?: string;
  featuredImage?: string; content?: string; status: string;
  publishedAt?: string; affiliateDisclosure?: string; createdAt: string;
}

export async function fetchNiches(): Promise<Niche[]> {
  const r = await fetch(API('/public/niches'));
  return r.ok ? r.json() : [];
}
export async function fetchProducts(params?: { limit?: number }): Promise<PublicProduct[]> {
  const qs = params?.limit ? `?limit=${params.limit}` : '';
  const r = await fetch(API(`/public/products${qs}`));
  return r.ok ? r.json() : [];
}
export async function fetchProduct(slug: string): Promise<PublicProduct | null> {
  const r = await fetch(API(`/public/products/${slug}`));
  return r.ok ? r.json() : null;
}
export async function fetchBlogPosts(): Promise<BlogPost[]> {
  const r = await fetch(API('/public/blog'));
  return r.ok ? r.json() : [];
}
export async function fetchBlogPost(slug: string): Promise<BlogPost | null> {
  const r = await fetch(API(`/public/blog/${slug}`));
  return r.ok ? r.json() : null;
}
