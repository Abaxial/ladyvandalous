import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <span className="text-6xl mb-6 animate-bounce">🔍</span>
      <h1 className="text-4xl font-display font-bold text-brand-text mb-4">
        Oops! Page Not Found
      </h1>
      <p className="text-brand-text-muted max-w-md mb-8">
        Looks like this page has gone on an adventure. Let&apos;s get you back to the shop!
      </p>
      <Link href="/" className="btn-primary">
        Back to Home
      </Link>
    </div>
  );
}
