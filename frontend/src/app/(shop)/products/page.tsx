'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductGrid from '@/components/products/ProductGrid';
import ProductSort from '@/components/products/ProductSort';
import { fetchProducts, fetchCategories } from '@/lib/api';
import { ProductListItem, Category, PaginatedResponse, ProductSortValue, PRODUCT_SORT_OPTIONS } from '@/lib/product-types';

function ProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [filters, setFilters] = useState({
    category_id: undefined as number | undefined,
    min_price: undefined as number | undefined,
    max_price: undefined as number | undefined,
    in_stock: false,
  });

  const [sort, setSort] = useState<ProductSortValue>('newest');
  const page = parseInt(searchParams.get('page') || '1', 10);
  const searchQuery = searchParams.get('search') || '';

  useEffect(() => {
    const savedSort = sessionStorage.getItem('products_sort') as ProductSortValue;
    if (savedSort && ['newest', 'price_asc', 'price_desc', 'name_asc', 'name_desc', 'popular'].includes(savedSort)) {
      setSort(savedSort);
    }
  }, []);

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data as Category[]);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await fetchProducts({
        page,
        page_size: 12,
        category_id: filters.category_id,
        min_price: filters.min_price,
        max_price: filters.max_price,
        in_stock: filters.in_stock || undefined,
        sort_by: sort,
        search: searchQuery || undefined,
      }) as PaginatedResponse<ProductListItem>;
      setProducts(response.items);
      setTotalPages(response.total_pages);
      setTotal(response.total);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [page, filters, sort, searchQuery]);

  const clearFilters = () => {
    setFilters({
      category_id: undefined,
      min_price: undefined,
      max_price: undefined,
      in_stock: false,
    });
    setSort('newest');
    window.location.href = '/products';
  };

  const hasActiveFilters = filters.category_id !== undefined || filters.min_price !== undefined ||
    filters.max_price !== undefined || filters.in_stock || searchQuery;

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    window.location.href = `/products?${params.toString()}`;
  };

  const handleCategoryChange = (categoryId: number | undefined) => {
    setFilters({ ...filters, category_id: categoryId });
    const params = new URLSearchParams(searchParams.toString());
    if (categoryId) {
      params.set('category_id', categoryId.toString());
    } else {
      params.delete('category_id');
    }
    params.set('page', '1');
    window.location.href = `/products?${params.toString()}`;
  };

  const handleSortChange = (sortBy: ProductSortValue) => {
    setSort(sortBy);
    sessionStorage.setItem('products_sort', sortBy);
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort_by', sortBy);
    params.set('page', '1');
    window.location.href = `/products?${params.toString()}`;
  };

  const selectedCategory = categories.find(c => c.id === filters.category_id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-brand-text mb-2">
          {selectedCategory ? selectedCategory.name : 'Our Products'}
        </h1>
        <p className="text-brand-text-muted">
          {selectedCategory?.description || 'Discover our delightful collection of treasures'}
          {total > 0 && ` (${total} products)`}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 flex-shrink-0">
          <div className="sticky top-8 space-y-6 bg-white rounded-2xl p-6 shadow-sm">
            <div>
              <h3 className="font-semibold text-brand-text mb-3">Categories</h3>
              <div className="space-y-2">
                <button
                  onClick={() => handleCategoryChange(undefined)}
                  className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    filters.category_id === undefined
                      ? 'bg-brand-primary text-white'
                      : 'hover:bg-brand-muted text-brand-text'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      filters.category_id === cat.id
                        ? 'bg-brand-primary text-white'
                        : 'hover:bg-brand-muted text-brand-text'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-brand-text mb-3">Price Range</h3>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.min_price || ''}
                  onChange={(e) => {
                    const val = e.target.value ? parseFloat(e.target.value) : undefined;
                    setFilters({ ...filters, min_price: val });
                  }}
                  onBlur={() => loadProducts()}
                  className="w-full px-3 py-2 rounded-lg border border-brand-muted text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
                <span className="text-brand-text-muted">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.max_price || ''}
                  onChange={(e) => {
                    const val = e.target.value ? parseFloat(e.target.value) : undefined;
                    setFilters({ ...filters, max_price: val });
                  }}
                  onBlur={() => loadProducts()}
                  className="w-full px-3 py-2 rounded-lg border border-brand-muted text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.in_stock}
                onChange={(e) => {
                  setFilters({ ...filters, in_stock: e.target.checked });
                }}
                onBlur={() => loadProducts()}
                className="w-4 h-4 rounded border-brand-muted text-brand-primary focus:ring-brand-primary"
              />
              <span className="text-brand-text text-sm">In Stock Only</span>
            </label>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="w-full px-4 py-2 text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-colors text-sm"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </aside>

        <main className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <span className="text-sm text-brand-text-muted">
              {total > 0 ? `Showing ${products.length} of ${total} products` : 'No products found'}
            </span>
            <ProductSort value={sort} onChange={handleSortChange} />
          </div>

          {loading ? (
            <ProductGrid loading count={12} />
          ) : products.length > 0 ? (
            <>
              <ProductGrid products={products} />
              {totalPages > 1 && (
                <nav className="flex items-center justify-center gap-2 mt-8" aria-label="Pagination">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="p-2 rounded-lg border border-brand-muted text-brand-text-muted hover:bg-brand-muted/30 hover:text-brand-text disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    aria-label="Previous page"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>

                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-lg transition-all ${
                          page === pageNum
                            ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/30'
                            : 'text-brand-text-muted hover:bg-brand-muted/30 hover:text-brand-text'
                        }`}
                        aria-label={`Page ${pageNum}`}
                        aria-current={page === pageNum ? 'page' : undefined}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg border border-brand-muted text-brand-text-muted hover:bg-brand-muted/30 hover:text-brand-text disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    aria-label="Next page"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
              <div className="w-24 h-24 bg-brand-muted/30 rounded-full flex items-center justify-center mb-6">
                <span className="text-4xl">🔍</span>
              </div>
              <h3 className="text-xl font-display font-semibold text-brand-text mb-2">
                No products found
              </h3>
              <p className="text-brand-text-muted max-w-md mb-6">
                Try adjusting your filters or browse our categories to find something delightful.
              </p>
              <button
                onClick={clearFilters}
                className="px-6 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-accent transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-brand-text mb-2">
              Our Products
            </h1>
          </div>
          <ProductGrid loading count={12} />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
