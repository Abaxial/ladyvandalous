import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto dark:bg-gray-900 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">✨</span>
              <span className="font-display font-semibold text-lg text-brand-text dark:text-white">
                Lady Vandalous
              </span>
            </div>
            <p className="text-brand-text-muted text-sm dark:text-gray-400">
              A delightful shopping experience filled with joy and wonder.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-brand-text mb-4 dark:text-white">Shop</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/products" className="text-brand-text-muted hover:text-brand-primary transition-colors text-sm dark:text-gray-400 dark:hover:text-white">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products?category=new" className="text-brand-text-muted hover:text-brand-primary transition-colors text-sm dark:text-gray-400 dark:hover:text-white">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/products?category=sale" className="text-brand-text-muted hover:text-brand-primary transition-colors text-sm dark:text-gray-400 dark:hover:text-white">
                  Sale
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-brand-text mb-4 dark:text-white">Support</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/help" className="text-brand-text-muted hover:text-brand-primary transition-colors text-sm dark:text-gray-400 dark:hover:text-white">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-brand-text-muted hover:text-brand-primary transition-colors text-sm dark:text-gray-400 dark:hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-brand-text-muted hover:text-brand-primary transition-colors text-sm dark:text-gray-400 dark:hover:text-white">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-brand-text mb-4 dark:text-white">Company</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-brand-text-muted hover:text-brand-primary transition-colors text-sm dark:text-gray-400 dark:hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/careers" className="text-brand-text-muted hover:text-brand-primary transition-colors text-sm dark:text-gray-400 dark:hover:text-white">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-brand-text-muted hover:text-brand-primary transition-colors text-sm dark:text-gray-400 dark:hover:text-white">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 dark:border-gray-800">
          <p className="text-brand-text-muted text-sm dark:text-gray-400">
            © {new Date().getFullYear()} Lady Vandalous. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-brand-text-muted text-sm dark:text-gray-400">Made with ✨</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
