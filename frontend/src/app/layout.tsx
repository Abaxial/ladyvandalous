import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { CartProvider } from '@/components/providers/CartProvider';

export const metadata: Metadata = {
  title: {
    default: 'Lady Vandalous | A Delightful Shopping Experience',
    template: '%s | Lady Vandalous',
  },
  description: 'Discover joy in every purchase with Lady Vandalous - a delightful online shopping experience.',
  keywords: ['shopping', 'store', 'online shop', 'delightful', 'products'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              {children}
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
