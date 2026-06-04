import { Link } from 'wouter';
import { Mail, MapPin, Clock, Shield, FileText, Info, ArrowLeft } from 'lucide-react';

const DISCLOSURE = "This website contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.";

function PageShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/" className="inline-flex items-center gap-1.5 text-gray-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft size={14} /> Home
      </Link>
      <h1 className="text-3xl font-extrabold text-white mb-6 pb-4 border-b border-[#1E3A6E]">{title}</h1>
      <div className="prose-dark space-y-4 text-gray-300 text-sm leading-7">{children}</div>
      <div className="mt-10 pt-6 border-t border-[#1E3A6E] flex flex-wrap gap-4 text-xs text-gray-600">
        <Link href="/about" className="hover:text-gray-400">About</Link>
        <Link href="/contact" className="hover:text-gray-400">Contact</Link>
        <Link href="/privacy-policy" className="hover:text-gray-400">Privacy Policy</Link>
        <Link href="/terms" className="hover:text-gray-400">Terms</Link>
        <Link href="/affiliate-disclosure" className="hover:text-gray-400">Affiliate Disclosure</Link>
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <PageShell title="About AffiliateSwarm AI">
      <div className="bg-[#162040] rounded-xl border border-[#1E3A6E] p-5 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Info size={20} className="text-[#F4B942]" />
          <span className="font-semibold text-white">Our Mission</span>
        </div>
        <p>AffiliateSwarm AI helps content creators, bloggers, and affiliate marketers discover trending products, generate helpful content, and build sustainable income through honest affiliate marketing.</p>
      </div>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">What We Do</h2>
      <p>We use AI to scout trending affiliate products across popular niches including Pets, Nostalgic Products, and Home & Kitchen. Our AI agents analyze trend data, commission rates, and audience fit to surface the most promising products for content creators.</p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">Our Content Standards</h2>
      <ul className="list-disc ml-5 space-y-2">
        <li>Every product featured on this site is selected based on genuine value to the consumer</li>
        <li>We never write fake reviews or unsupported product claims</li>
        <li>All affiliate links are clearly disclosed with proper rel="sponsored nofollow" attributes</li>
        <li>We do not promote adult content, gambling, or unsafe products</li>
        <li>Our buying guides are written to help shoppers make informed decisions</li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">Affiliate Relationships</h2>
      <p>{DISCLOSURE} We are a participant in the eBay Partner Network, an affiliate advertising program. Our editorial decisions are not influenced by affiliate relationships — we recommend products we genuinely believe in.</p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">Contact Us</h2>
      <p>Have questions? Visit our <Link href="/contact" className="text-[#F4B942] hover:underline">Contact page</Link> or read our <Link href="/affiliate-disclosure" className="text-[#F4B942] hover:underline">full affiliate disclosure</Link>.</p>
    </PageShell>
  );
}

export function ContactPage() {
  return (
    <PageShell title="Contact Us">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { icon: Mail, label: 'Email', value: 'hello@affiliateswarm.ai' },
          { icon: Clock, label: 'Response Time', value: 'Within 48 hours' },
          { icon: MapPin, label: 'Location', value: 'Online Business' },
        ].map(item => (
          <div key={item.label} className="bg-[#162040] border border-[#1E3A6E] rounded-xl p-4 flex items-start gap-3">
            <item.icon size={18} className="text-[#F4B942] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500 mb-0.5">{item.label}</p>
              <p className="text-white text-sm font-medium">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold text-white mb-3">Get in Touch</h2>
      <p>We welcome feedback, collaboration inquiries, and content partnership requests. Whether you have a question about a product featured on our site, a press inquiry, or a suggestion for a new category to cover, we'd love to hear from you.</p>

      <div className="bg-[#162040] border border-[#1E3A6E] rounded-xl p-5 mt-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-400 block mb-1">Your Name</label>
            <input className="w-full bg-[#0B1426] border border-[#1E3A6E] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#F4B942]/50" placeholder="Jane Smith" />
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Email Address</label>
            <input type="email" className="w-full bg-[#0B1426] border border-[#1E3A6E] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#F4B942]/50" placeholder="jane@example.com" />
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">Subject</label>
          <input className="w-full bg-[#0B1426] border border-[#1E3A6E] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#F4B942]/50" placeholder="Product question, partnership, feedback…" />
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">Message</label>
          <textarea rows={5} className="w-full bg-[#0B1426] border border-[#1E3A6E] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#F4B942]/50 resize-none" placeholder="Your message…" />
        </div>
        <button className="w-full py-2.5 bg-[#F4B942] text-[#0B1426] font-bold rounded-full text-sm hover:bg-[#F4B942]/90 transition-colors">
          Send Message
        </button>
        <p className="text-xs text-gray-600">We respond to all messages within 48 business hours.</p>
      </div>
    </PageShell>
  );
}

export function PrivacyPolicyPage() {
  return (
    <PageShell title="Privacy Policy">
      <p className="text-gray-500 text-xs">Last updated: January 2025</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Information We Collect</h2>
      <p>When you visit AffiliateSwarm AI, we may collect non-personally identifiable information including browser type, device type, pages visited, and referral source. This data is used solely to improve the quality and relevance of our content.</p>
      <p>We do not collect personal information unless you voluntarily provide it (e.g., through a contact form). We do not sell personal data to third parties.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Affiliate Links & Third-Party Sites</h2>
      <p>This site contains links to third-party websites including eBay. When you click an affiliate link, you are directed to a third-party site. We are not responsible for the privacy practices of those sites. We encourage you to review their privacy policies.</p>
      <p>Our affiliate links contain tracking parameters (campid, customid) used by the eBay Partner Network to attribute commissions. These parameters are standard affiliate tracking identifiers.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Cookies</h2>
      <p>We may use cookies to improve site functionality and user experience. We do not use cookies to track you across third-party sites. You may disable cookies in your browser settings, though some features may not function correctly.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Analytics</h2>
      <p>We may use web analytics tools to understand how visitors use our site. This data is aggregated and anonymized and is used only to improve our content and user experience.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Children's Privacy</h2>
      <p>This site is not directed at children under 13. We do not knowingly collect personal information from children.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Contact</h2>
      <p>For privacy-related questions, please use our <Link href="/contact" className="text-[#F4B942] hover:underline">contact form</Link>.</p>
    </PageShell>
  );
}

export function TermsPage() {
  return (
    <PageShell title="Terms of Service">
      <p className="text-gray-500 text-xs">Last updated: January 2025</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Acceptance of Terms</h2>
      <p>By accessing and using AffiliateSwarm AI, you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use this site.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Use of Content</h2>
      <p>All content on this site — including articles, product reviews, and buying guides — is provided for informational purposes only. Content may not be reproduced without written permission.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Affiliate Disclaimer</h2>
      <p>{DISCLOSURE} Affiliate commissions help fund our content creation and do not influence our editorial recommendations.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">No Warranties</h2>
      <p>This site is provided "as is" without warranties of any kind. We make no representations about the accuracy, completeness, or suitability of information for any purpose. Product prices, availability, and commission rates are subject to change without notice.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Limitation of Liability</h2>
      <p>AffiliateSwarm AI is not responsible for any losses or damages arising from the use of this site or from purchases made through affiliate links. Always conduct your own research before making purchasing decisions.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Third-Party Links</h2>
      <p>We link to third-party sites for user convenience. We are not responsible for the content, privacy practices, or availability of those sites.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Changes to Terms</h2>
      <p>We reserve the right to update these terms at any time. Continued use of the site after changes constitutes acceptance of the updated terms.</p>
    </PageShell>
  );
}

export function AffiliateDisclosurePage() {
  return (
    <PageShell title="Affiliate Disclosure">
      <div className="bg-[#F4B942]/10 border border-[#F4B942]/30 rounded-xl p-5 mb-6">
        <div className="flex items-center gap-2 text-[#F4B942] font-bold mb-2"><Shield size={18} /> Full Affiliate Disclosure</div>
        <p className="text-white">{DISCLOSURE}</p>
      </div>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">What Are Affiliate Links?</h2>
      <p>Affiliate links are special URLs that contain a tracking code. When you click one of these links and make a purchase, the retailer (in our case, primarily eBay) pays us a small commission. The price you pay is exactly the same whether you use our affiliate link or navigate to the site directly — there is no additional cost to you.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Our Affiliate Relationships</h2>
      <p>We are a participant in the <strong className="text-white">eBay Partner Network</strong>, an affiliate advertising program operated by eBay Inc. Through this program, we earn commissions on qualifying purchases made through our links.</p>
      <p>Our affiliate links contain tracking parameters including <code className="bg-[#162040] px-1.5 py-0.5 rounded text-[#F4B942] text-xs">campid</code> and <code className="bg-[#162040] px-1.5 py-0.5 rounded text-[#F4B942] text-xs">customid</code>. These are standard eBay Partner Network identifiers.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">How We Identify Affiliate Links</h2>
      <p>All affiliate links on this site:</p>
      <ul className="list-disc ml-5 space-y-1 mt-2">
        <li>Include the label "View Deal" or similar action-oriented text</li>
        <li>Use <code className="bg-[#162040] px-1 py-0.5 rounded text-xs">rel="sponsored nofollow noopener"</code> attributes</li>
        <li>Are accompanied by the disclosure: <em>"*Affiliate link — we may earn a commission."</em></li>
        <li>Open in a new tab/window with <code className="bg-[#162040] px-1 py-0.5 rounded text-xs">target="_blank"</code></li>
      </ul>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Our Editorial Independence</h2>
      <p>Affiliate relationships do not influence which products we feature or how we review them. We only recommend products that we believe offer genuine value to our readers. Our editorial team selects products based on quality, relevance, and value — not commission rate.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">FTC Compliance</h2>
      <p>This disclosure complies with the Federal Trade Commission's guidelines on endorsements and testimonials (16 CFR Part 255). We are committed to transparency about our affiliate relationships.</p>

      <h2 className="text-lg font-bold text-white mt-6 mb-2">Questions?</h2>
      <p>If you have questions about our affiliate relationships or content standards, please <Link href="/contact" className="text-[#F4B942] hover:underline">contact us</Link>.</p>
    </PageShell>
  );
}
