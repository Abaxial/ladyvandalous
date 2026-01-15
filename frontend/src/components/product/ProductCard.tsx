'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ProductListItem } from '@/lib/product-types';

interface ProductCardProps {
  product: ProductListItem;
}

export default function ProductCard({ product }: ProductCardProps) {
  const isOutOfStock = product.stock_quantity <= 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
    >
      <div className="aspect-square relative overflow-hidden bg-brand-muted/20">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className={`object-cover transition-transform duration-500 group-hover:scale-110 ${
              isOutOfStock ? 'opacity-50' : ''
            }`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-brand-muted/30">
            <span className="text-4xl">📦</span>
          </div>
        )}
        {isOutOfStock && (
          <div className="absolute top-3 right-3 bg-brand-error text-white text-xs font-medium px-3 py-1 rounded-full">
            Out of Stock
          </div>
        )}
        {!isOutOfStock && product.stock_quantity <= 5 && (
          <div className="absolute top-3 right-3 bg-brand-warning text-white text-xs font-medium px-3 py-1 rounded-full">
            Only {product.stock_quantity} left
          </div>
        )}
      </div>
      <div className="p-5">
        <p className="text-xs text-brand-text-muted mb-1">{product.category_name}</p>
        <h3 className="font-display font-semibold text-lg text-brand-text group-hover:text-brand-primary transition-colors line-clamp-2">
          {product.name}
        </h3>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xl font-bold text-brand-primary">${product.price.toFixed(2)}</span>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-muted/30 text-brand-primary opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
