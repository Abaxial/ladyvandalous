'use client';

import { PRODUCT_SORT_OPTIONS, ProductSortValue } from '@/lib/product-types';

interface ProductSortProps {
  value: ProductSortValue;
  onChange: (value: ProductSortValue) => void;
}

export default function ProductSort({ value, onChange }: ProductSortProps) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="text-sm text-brand-text-muted whitespace-nowrap">
        Sort by:
      </label>
      <div className="relative">
        <select
          id="sort"
          value={value}
          onChange={(e) => onChange(e.target.value as ProductSortValue)}
          className="appearance-none bg-white border border-brand-muted rounded-lg px-4 py-2 pr-10 text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary cursor-pointer hover:border-brand-primary/50 transition-colors"
        >
          {PRODUCT_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg className="w-4 h-4 text-brand-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
