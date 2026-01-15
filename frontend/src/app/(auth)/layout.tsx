'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLogin = pathname === '/account';
  const isRegister = pathname === '/account/register';

  return (
    <div className="min-h-screen bg-brand-background flex flex-col">
      <header className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-2xl">✨</span>
            <span className="font-display font-semibold text-xl text-brand-text group-hover:text-brand-primary transition-colors">
              Lady Vandalous
            </span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-brand-text mb-2">
              {isLogin ? 'Welcome Back!' : 'Create Account'}
            </h1>
            <p className="text-brand-text-muted">
              {isLogin ? 'Sign in to access your account' : 'Join our delightful shopping community'}
            </p>
          </div>

          <div className="card p-8 animate-fade-in">
            {children}
          </div>

          <p className="text-center text-brand-text-muted mt-6 text-sm">
            {isLogin ? (
              <>
                Don&apos;t have an account?{' '}
                <Link href="/account/register" className="text-brand-primary hover:underline font-medium">
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link href="/account" className="text-brand-primary hover:underline font-medium">
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>
      </main>

      <footer className="py-6 text-center text-brand-text-muted text-sm">
        <Link href="/" className="hover:text-brand-primary transition-colors">
          ← Back to shop
        </Link>
      </footer>
    </div>
  );
}
