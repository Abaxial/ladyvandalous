import Link from 'next/link';
import { api } from '@/lib/api';

interface HeroContent {
  headline?: string;
  subheadline?: string;
  cta_text?: string;
  cta_link?: string;
}

export default async function Home() {
  const heroContent: HeroContent = await api.getHeroContent().catch(() => null) || {};

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-muted/20 to-white py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-muted/50 px-4 py-2 rounded-full text-brand-primary text-sm font-medium mb-8 animate-fade-in">
            <span className="animate-bounce">✨</span>
            <span>Welcome to the funkiest shop in town</span>
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-brand-text mb-6 animate-slide-up">
            {heroContent?.headline || 'Shop with'} <span className="text-brand-primary">{heroContent?.headline ? '' : 'Joy'}</span>
          </h1>
          {heroContent?.headline && (
            <span className="text-brand-primary text-4xl md:text-6xl lg:text-7xl font-display font-bold">Joy</span>
          )}
          <p className="text-xl text-brand-text-muted max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            {heroContent?.subheadline || 'Discover whimsical products, hand-picked treasures, and a shopping experience that will make you smile.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link href={heroContent?.cta_link || '/products'} className="btn-primary text-lg px-8 py-4">
              {heroContent?.cta_text || 'Start Exploring'}
            </Link>
            <Link href="/about" className="btn-secondary text-lg px-8 py-4">
              Our Story
            </Link>
          </div>
        </div>

        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-brand-secondary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-brand-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-display font-bold text-brand-text text-center mb-4">
            Why Shop With Us?
          </h2>
          <p className="text-brand-text-muted text-center max-w-2xl mx-auto mb-12">
            Every interaction is designed to bring a little joy to your day
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: '🎁', title: 'Curated Selection', desc: 'Products we genuinely love, hand-picked for you' },
              { icon: '🚀', title: 'Fast & Fun', desc: 'Quick shipping with packaging that puts a smile on your face' },
              { icon: '💬', title: 'Here to Help', desc: 'Real humans, real responses, no robots holding your hand' },
            ].map((feature, i) => (
              <div key={i} className="card p-8 text-center hover:scale-105 transition-transform duration-300">
                <span className="text-4xl mb-4 block">{feature.icon}</span>
                <h3 className="text-xl font-semibold text-brand-text mb-2">{feature.title}</h3>
                <p className="text-brand-text-muted">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-brand-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-display font-bold text-brand-text mb-4">
            Ready to Discover?
          </h2>
          <p className="text-brand-text-muted mb-8">
            Our catalog is filled with delightful treasures waiting for you
          </p>
          <Link href="/products" className="btn-primary inline-flex items-center gap-2">
            <span>Browse Products</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}
