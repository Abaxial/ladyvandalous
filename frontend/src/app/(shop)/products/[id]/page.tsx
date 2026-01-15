'use client';

import { useState, useEffect, Suspense } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { fetchProduct } from '@/lib/api';
import { Product } from '@/lib/product-types';

function ProductDetailContent() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const productId = parseInt(params.id as string);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      const data = await fetchProduct(productId);
      setProduct(data as Product);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse">
          <div className="h-6 bg-brand-muted/30 rounded w-1/4 mb-4" />
          <div className="flex flex-col lg:flex-row gap-12">
            <div className="lg:w-1/2">
              <div className="aspect-square bg-brand-muted/30 rounded-2xl" />
              <div className="flex gap-4 mt-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-20 h-20 bg-brand-muted/30 rounded-lg" />
                ))}
              </div>
            </div>
            <div className="lg:w-1/2 space-y-4">
              <div className="h-8 bg-brand-muted/30 rounded w-3/4" />
              <div className="h-6 bg-brand-muted/30 rounded w-1/4" />
              <div className="h-24 bg-brand-muted/30 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  const images = product.image_url ? [product.image_url] : [];
  const isInStock = product.stock_quantity > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/products' },
          { label: product.category?.name || 'Products', href: `/products?category=${product.category_id}` },
          { label: product.name, href: `/products/${product.id}` },
        ]}
      />

      <div className="flex flex-col lg:flex-row gap-12 mt-8">
        <div className="lg:w-1/2">
          <div className="relative aspect-square bg-brand-muted/20 rounded-2xl overflow-hidden mb-4">
            {images.length > 0 ? (
              <Image
                src={images[selectedImage]}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-8xl">📦</span>
              </div>
            )}
            {!isInStock && (
              <div className="absolute top-4 right-4 bg-brand-error text-white px-4 py-2 rounded-full font-semibold">
                Out of Stock
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-4">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                    selectedImage === idx ? 'border-brand-primary' : 'border-transparent'
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:w-1/2">
          {product.category && (
            <Link
              href={`/products?category=${product.category.id}`}
              className="text-brand-primary hover:underline text-sm font-medium"
            >
              {product.category.name}
            </Link>
          )}

          <h1 className="text-3xl md:text-4xl font-display font-bold text-brand-text mt-2 mb-4">
            {product.name}
          </h1>

          <div className="text-2xl font-bold text-brand-text mb-6">
            ${product.price.toFixed(2)}
          </div>

          {product.description && (
            <div className="prose prose-brand mb-8">
              <p>{product.description}</p>
            </div>
          )}

          <div className="border-t border-brand-muted pt-6">
            {isInStock ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-brand-muted rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 hover:bg-brand-muted transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 min-w-[3rem] text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                    className="px-4 py-2 hover:bg-brand-muted transition-colors"
                  >
                    +
                  </button>
                </div>
                <button className="flex-1 bg-brand-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-brand-accent transition-colors animate-fade-in">
                  Add to Cart
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-brand-error">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">Out of Stock</span>
                </div>
                <button className="w-full bg-brand-muted text-brand-text-muted px-8 py-3 rounded-lg font-semibold cursor-not-allowed">
                  Notify Me When Available
                </button>
              </div>
            )}
          </div>

          {product.stock_quantity > 0 && product.stock_quantity <= 5 && (
            <div className="mt-4 text-sm text-brand-accent">
              Only {product.stock_quantity} left in stock!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse">
          <div className="h-6 bg-brand-muted/30 rounded w-1/4 mb-4" />
          <div className="flex flex-col lg:flex-row gap-12">
            <div className="lg:w-1/2">
              <div className="aspect-square bg-brand-muted/30 rounded-2xl" />
            </div>
            <div className="lg:w-1/2 space-y-4">
              <div className="h-8 bg-brand-muted/30 rounded w-3/4" />
              <div className="h-6 bg-brand-muted/30 rounded w-1/4" />
            </div>
          </div>
        </div>
      </div>
    }>
      <ProductDetailContent />
    </Suspense>
  );
}
