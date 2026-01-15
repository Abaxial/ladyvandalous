import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Breadcrumbs from '../src/components/navigation/Breadcrumbs';

describe('Breadcrumbs', () => {
  it('renders home link by default', () => {
    render(<Breadcrumbs items={[]} />);

    expect(screen.getByRole('link', { name: /home/i })).toBeInTheDocument();
  });

  it('renders breadcrumb items correctly', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Products', href: '/products' },
          { label: 'Category', href: '/products/category' },
          { label: 'Product Name' },
        ]}
      />
    );

    expect(screen.getByRole('link', { name: /products/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /category/i })).toBeInTheDocument();
    expect(screen.getByText('Product Name')).toBeInTheDocument();
  });

  it('renders only current page (no href) as span', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Current Page' },
        ]}
      />
    );

    const currentPage = screen.getByText('Current Page');
    expect(currentPage).toBeInTheDocument();
    expect(currentPage.tagName).toBe('SPAN');
  });
});
