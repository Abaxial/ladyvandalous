'use client';

import { useEffect, useState } from 'react';
import { ProductsProvider, useProducts } from '@/components/products/ProductsProvider';
import ProductGrid from '@/components/product/ProductGrid';
import ProductFilters from '@/components/product/ProductFilters';

function ProductsContent() {
  const { refresh, categories, isLoading } = useProducts();
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-brand-text mb-2">
          Our Products
        </h1>
        <p className="text-brand-text-muted">
          Discover our delightful collection of treasures
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-72 flex-shrink-0">
          <div className="lg:sticky lg:top-24">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden w-full py-3 px-4 bg-brand-muted/30 rounded-xl text-brand-text font-medium flex items-center justify-between mb-4"
            >
              <span>Filters</span>
              <svg className={`w-5 h-5 transition-transform ${showMobileFilters ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div className={`${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
              <ProductFilters />
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-brand-text-muted">
              {isLoading ? 'Loading...' : 'Browse our products'}
            </span>
          </div>
          <ProductGrid />
        </main>
      </div>
    </>
  );
}

export default function ProductsPage() {
  return (
    <ProductsProvider>
      <ProductsContent />
    </ProductsProvider>
  );
}
