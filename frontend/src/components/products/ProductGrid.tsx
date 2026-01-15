'use client';

import { ProductListItem } from '@/lib/product-types';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products?: ProductListItem[];
  loading?: boolean;
  count?: number;
}

export default function ProductGrid({ products, loading, count = 8 }: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
            <div className="aspect-square bg-brand-muted/30" />
            <div className="p-5 space-y-3">
              <div className="h-3 bg-brand-muted/30 rounded w-1/3" />
              <div className="h-5 bg-brand-muted/30 rounded w-3/4" />
              <div className="h-6 bg-brand-muted/30 rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
        <div className="w-24 h-24 bg-brand-muted/30 rounded-full flex items-center justify-center mb-6">
          <span className="text-4xl">🔍</span>
        </div>
        <h3 className="text-xl font-display font-semibold text-brand-text mb-2">
          No products found
        </h3>
        <p className="text-brand-text-muted max-w-md">
          Try adjusting your filters or browse our categories to find something delightful.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
