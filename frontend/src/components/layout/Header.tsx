'use client';

import Link from 'next/link';
import { useState } from 'react';
import CartIndicator from '@/components/navigation/CartIndicator';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useAuth } from '@/components/providers/AuthProvider';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'Products' },
    { href: '/about', label: 'About' },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="text-2xl">✨</span>
              <span className="font-display font-semibold text-xl text-brand-text group-hover:text-brand-primary transition-colors">
                Lady Vandalous
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-brand-text-muted hover:text-brand-primary transition-colors link-underline font-medium"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <CartIndicator />

            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated && user ? (
                <>
                  <span className="text-brand-text-muted text-sm">
                    Hi, {user.first_name || user.email.split('@')[0]}!
                  </span>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-brand-text-muted hover:text-brand-primary transition-colors font-medium"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/account"
                    className="px-4 py-2 text-brand-text-muted hover:text-brand-primary transition-colors font-medium"
                  >
                    Sign In
                  </Link>
                  <Link href="/account" className="btn-primary text-sm py-2">
                    Get Started
                  </Link>
                </>
              )}
            </div>

            <button
              className="md:hidden p-2 text-brand-text hover:text-brand-primary transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 animate-fade-in">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-4 py-2 text-brand-text hover:text-brand-primary hover:bg-brand-muted/30 rounded-lg transition-all"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
                {isAuthenticated && user ? (
                  <>
                    <span className="px-4 py-2 text-brand-text-muted text-sm">
                      Hi, {user.first_name || user.email.split('@')[0]}!
                    </span>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 text-center text-brand-text hover:text-brand-primary transition-colors font-medium"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/account"
                      className="px-4 py-2 text-center text-brand-text hover:text-brand-primary transition-colors font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link href="/account" className="btn-primary text-center" onClick={() => setMobileMenuOpen(false)}>
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
