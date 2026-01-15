'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ProductListItem } from '@/lib/product-types';

interface ProductCardProps {
  product: ProductListItem;
}

export default function ProductCard({ product }: ProductCardProps) {
  const isInStock = product.stock_quantity > 0;

  return (
    <Link
      href={`/products/${product.id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 animate-fade-in"
    >
      <div className="relative aspect-square overflow-hidden bg-brand-muted/20">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-brand-muted/30">
            <span className="text-4xl">📦</span>
          </div>
        )}
        {!isInStock && (
          <div className="absolute top-3 right-3 bg-brand-error text-white text-xs font-semibold px-3 py-1 rounded-full">
            Out of Stock
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
      </div>
      <div className="p-5">
        {product.category_name && (
          <p className="text-xs text-brand-text-muted mb-1 uppercase tracking-wide font-medium">
            {product.category_name}
          </p>
        )}
        <h3 className="font-display font-semibold text-brand-text group-hover:text-brand-primary transition-colors line-clamp-2">
          {product.name}
        </h3>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-brand-text">
            ${product.price.toFixed(2)}
          </span>
          <button
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
              isInStock
                ? 'bg-brand-primary text-white group-hover:bg-brand-accent group-hover:scale-110 group-hover:animate-pop'
                : 'bg-brand-muted text-brand-text-muted cursor-not-allowed'
            }`}
            disabled={!isInStock}
            onClick={(e) => {
              e.preventDefault();
            }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>
    </Link>
  );
}
