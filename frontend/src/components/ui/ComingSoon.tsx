'use client';

import Link from 'next/link';

export default function ComingSoon() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 animate-fade-in">
      <div className="mb-8 relative">
        <div className="w-24 h-24 bg-brand-muted/30 rounded-full flex items-center justify-center animate-pulse">
          <span className="text-4xl">🚧</span>
        </div>
        <div className="absolute -bottom-2 -right-2 bg-brand-primary text-white text-sm px-3 py-1 rounded-full font-medium">
          Coming Soon
        </div>
      </div>
      <h2 className="text-2xl md:text-3xl font-display font-semibold text-brand-text mb-4">
        Something delightful is in the works
      </h2>
      <p className="text-brand-text-muted max-w-md mb-8">
        We&apos;re putting the finishing touches on this page. Soon you&apos;ll be able to enjoy all the wonderful features we&apos;re preparing!
      </p>
      <Link href="/" className="btn-primary">
        Back to Home
      </Link>
    </div>
  );
}
