'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ProductListItem, Category, PRODUCT_SORT_OPTIONS, ProductSortValue } from '@/lib/product-types';
import { getProducts, getCategories, ProductsFilters } from '@/lib/products';

interface ProductsContextType {
  products: ProductListItem[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  filters: ProductsFilters;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  setFilters: (filters: Partial<ProductsFilters>) => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  clearFilters: () => void;
  refresh: () => Promise<void>;
}

const defaultFilters: ProductsFilters = {
  sortBy: 'newest',
  page: 1,
  pageSize: 20,
};

const defaultPagination = {
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
};

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<ProductsFilters>(defaultFilters);
  const [pagination, setPagination] = useState(defaultPagination);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getProducts(filters);
      setProducts(result.items);
      setPagination({
        page: result.page,
        pageSize: result.page_size,
        total: result.total,
        totalPages: result.total_pages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const fetchCategories = useCallback(async () => {
    try {
      const cats = await getCategories();
      setCategories(cats);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  }, []);

  const refresh = useCallback(async () => {
    await fetchProducts();
  }, [fetchProducts]);

  const setFilters = useCallback((newFilters: Partial<ProductsFilters>) => {
    setFiltersState((prev) => {
      const updated = { ...prev, ...newFilters };
      if (newFilters.sortBy || newFilters.categoryId || newFilters.search || 
          newFilters.minPrice !== undefined || newFilters.maxPrice !== undefined ||
          newFilters.inStock !== undefined) {
        return { ...updated, page: 1 };
      }
      return updated;
    });
  }, []);

  const setPage = useCallback((page: number) => {
    setFiltersState((prev) => ({ ...prev, page }));
  }, []);

  const setPageSize = useCallback((pageSize: number) => {
    setFiltersState((prev) => ({ ...prev, pageSize, page: 1 }));
  }, []);

  const clearFilters = useCallback(() => {
    setFiltersState(defaultFilters);
  }, []);

  return (
    <ProductsContext.Provider
      value={{
        products,
        categories,
        isLoading,
        error,
        filters,
        pagination,
        setFilters,
        setPage,
        setPageSize,
        clearFilters,
        refresh,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return context;
}

export { PRODUCT_SORT_OPTIONS };
export type { ProductSortValue };
