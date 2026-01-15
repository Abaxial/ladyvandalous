import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Products | Lady Vandalous',
  description: 'Browse our delightful collection of products',
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
