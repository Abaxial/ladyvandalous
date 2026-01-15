'use client';

import { useEffect } from 'react';
import { useProducts } from '@/components/products/ProductsProvider';
import ProductCard from '@/components/product/ProductCard';

interface ProductGridProps {
  showFilters?: boolean;
}

export default function ProductGrid({ showFilters = true }: ProductGridProps) {
  const { products, isLoading, error, pagination, setPage } = useProducts();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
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

  if (error) {
    return (
      <div className="text-center py-12">
        <span className="text-5xl mb-4 block">😔</span>
        <p className="text-brand-text-muted mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="text-brand-primary hover:text-brand-secondary transition-colors"
        >
          Try again
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <span className="text-6xl mb-4 block">🔍</span>
        <h3 className="text-xl font-display font-semibold text-brand-text mb-2">
          No products found
        </h3>
        <p className="text-brand-text-muted max-w-md mx-auto">
          We couldn't find any products matching your criteria. Try adjusting your filters or browse our other categories.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product, index) => (
          <div
            key={product.id}
            className="animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {pagination.totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage(pagination.page - 1)}
            disabled={pagination.page === 1}
            className="px-4 py-2 rounded-xl border border-gray-200 text-brand-text hover:bg-brand-muted/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-brand-text-muted">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
            className="px-4 py-2 rounded-xl border border-gray-200 text-brand-text hover:bg-brand-muted/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
