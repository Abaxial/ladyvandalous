import { describe, it, expect, beforeEach } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProductCard from '../src/components/product/ProductCard';
import { ProductListItem } from '../src/lib/product-types';

const mockProduct: ProductListItem = {
  id: 1,
  name: 'Test Product',
  slug: 'test-product',
  price: 29.99,
  image_url: '/test-image.jpg',
  category_name: 'Electronics',
  stock_quantity: 10,
  is_active: true,
};

describe('ProductCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders product name', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('Test Product')).toBeInTheDocument();
  });

  it('renders product price', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('$29.99')).toBeInTheDocument();
  });

  it('renders category name', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('Electronics')).toBeInTheDocument();
  });

  it('renders product image when image_url is provided', () => {
    render(<ProductCard product={mockProduct} />);
    const image = screen.getByAltText('Test Product');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src');
    expect(image.getAttribute('src')).toContain('/test-image.jpg');
  });

  it('shows placeholder when no image_url', () => {
    const productWithoutImage = { ...mockProduct, image_url: undefined };
    render(<ProductCard product={productWithoutImage} />);
    expect(screen.getByText('📦')).toBeInTheDocument();
  });

  it('shows out of stock badge when stock_quantity is 0', () => {
    const outOfStockProduct = { ...mockProduct, stock_quantity: 0 };
    render(<ProductCard product={outOfStockProduct} />);
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });

  it('shows low stock badge when stock_quantity is less than or equal to 5', () => {
    const lowStockProduct = { ...mockProduct, stock_quantity: 3 };
    render(<ProductCard product={lowStockProduct} />);
    expect(screen.getByText('Only 3 left')).toBeInTheDocument();
  });

  it('does not show low stock badge when stock_quantity is more than 5', () => {
    const inStockProduct = { ...mockProduct, stock_quantity: 10 };
    render(<ProductCard product={inStockProduct} />);
    expect(screen.queryByText(/left/i)).not.toBeInTheDocument();
  });

  it('applies opacity to image when out of stock', () => {
    const outOfStockProduct = { ...mockProduct, stock_quantity: 0 };
    render(<ProductCard product={outOfStockProduct} />);
    const image = screen.getByAltText('Test Product');
    expect(image).toHaveClass('opacity-50');
  });

  it('links to product detail page with correct slug', () => {
    render(<ProductCard product={mockProduct} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/products/test-product');
  });
});

describe('ProductCard - Price Formatting', () => {
  const mockProduct: ProductListItem = {
    id: 1,
    name: 'Test Product',
    slug: 'test-product',
    price: 29.99,
    image_url: '/test-image.jpg',
    category_name: 'Electronics',
    stock_quantity: 10,
    is_active: true,
  };

  it('formats price with two decimal places', () => {
    const product = { ...mockProduct, price: 19.5 };
    render(<ProductCard product={product} />);
    expect(screen.getByText('$19.50')).toBeInTheDocument();
  });

  it('handles whole number prices', () => {
    const product = { ...mockProduct, price: 50 };
    render(<ProductCard product={product} />);
    expect(screen.getByText('$50.00')).toBeInTheDocument();
  });

  it('handles large prices', () => {
    const product = { ...mockProduct, price: 9999.99 };
    render(<ProductCard product={product} />);
    expect(screen.getByText('$9999.99')).toBeInTheDocument();
  });
});
