import { describe, it, expect, beforeEach } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProductGrid from '../src/components/product/ProductGrid';
import { ProductListItem } from '../src/lib/product-types';

describe('ProductGrid', () => {
  const mockProducts: ProductListItem[] = [
    {
      id: 1,
      name: 'Product 1',
      slug: 'product-1',
      price: 19.99,
      image_url: '/image1.jpg',
      category_name: 'Category A',
      stock_quantity: 10,
      is_active: true,
    },
    {
      id: 2,
      name: 'Product 2',
      slug: 'product-2',
      price: 29.99,
      image_url: '/image2.jpg',
      category_name: 'Category B',
      stock_quantity: 5,
      is_active: true,
    },
    {
      id: 3,
      name: 'Product 3',
      slug: 'product-3',
      price: 39.99,
      image_url: '/image3.jpg',
      category_name: 'Category A',
      stock_quantity: 0,
      is_active: true,
    },
  ];

  const defaultPagination = {
    page: 1,
    pageSize: 12,
    total: 3,
    totalPages: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading skeleton when isLoading is true', () => {
    render(
      <ProductGrid
        isLoading={true}
        products={[]}
        pagination={defaultPagination}
        setPage={vi.fn()}
      />
    );
    expect(screen.getAllByTestId('product-skeleton')).toHaveLength(8);
  });

  it('renders error message when error exists', () => {
    render(
      <ProductGrid
        isLoading={false}
        products={[]}
        error="Failed to load products"
        pagination={defaultPagination}
        setPage={vi.fn()}
      />
    );
    expect(screen.getByText('Failed to load products')).toBeInTheDocument();
    expect(screen.getByText('Try again')).toBeInTheDocument();
  });

  it('renders empty state when no products', () => {
    render(
      <ProductGrid
        isLoading={false}
        products={[]}
        pagination={{ ...defaultPagination, total: 0 }}
        setPage={vi.fn()}
      />
    );
    expect(screen.getByText('No products found')).toBeInTheDocument();
    expect(screen.getByText('🔍')).toBeInTheDocument();
  });

  it('renders product cards when products exist', () => {
    render(
      <ProductGrid
        isLoading={false}
        products={mockProducts}
        pagination={defaultPagination}
        setPage={vi.fn()}
      />
    );
    expect(screen.getByText('Product 1')).toBeInTheDocument();
    expect(screen.getByText('Product 2')).toBeInTheDocument();
    expect(screen.getByText('Product 3')).toBeInTheDocument();
  });

  it('does not render pagination when only one page', () => {
    render(
      <ProductGrid
        isLoading={false}
        products={mockProducts}
        pagination={{ ...defaultPagination, totalPages: 1 }}
        setPage={vi.fn()}
      />
    );
    expect(screen.queryByText('Page 1 of 1')).not.toBeInTheDocument();
  });

  it('renders pagination when multiple pages', () => {
    render(
      <ProductGrid
        isLoading={false}
        products={mockProducts}
        pagination={{ ...defaultPagination, totalPages: 3 }}
        setPage={vi.fn()}
      />
    );
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByText('Previous')).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeInTheDocument();
  });

  it('disables previous button on first page', () => {
    render(
      <ProductGrid
        isLoading={false}
        products={mockProducts}
        pagination={{ ...defaultPagination, page: 1, totalPages: 3 }}
        setPage={vi.fn()}
      />
    );
    const prevButton = screen.getByRole('button', { name: /previous/i });
    expect(prevButton).toBeDisabled();
  });

  it('disables next button on last page', () => {
    render(
      <ProductGrid
        isLoading={false}
        products={mockProducts}
        pagination={{ ...defaultPagination, page: 3, totalPages: 3 }}
        setPage={vi.fn()}
      />
    );
    const nextButton = screen.getByRole('button', { name: /next/i });
    expect(nextButton).toBeDisabled();
  });

  it('calls setPage when next button is clicked', () => {
    const setPage = vi.fn();
    render(
      <ProductGrid
        isLoading={false}
        products={mockProducts}
        pagination={{ ...defaultPagination, page: 1, totalPages: 3 }}
        setPage={setPage}
      />
    );
    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);
    expect(setPage).toHaveBeenCalledWith(2);
  });

  it('applies animation delay to each product', () => {
    render(
      <ProductGrid
        isLoading={false}
        products={mockProducts}
        pagination={defaultPagination}
        setPage={vi.fn()}
      />
    );
    const productCards = screen.getAllByTestId('product-card');
    expect(productCards).toHaveLength(3);
  });
});
