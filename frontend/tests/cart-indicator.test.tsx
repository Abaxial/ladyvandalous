import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CartIndicator from '../src/components/navigation/CartIndicator';

describe('CartIndicator', () => {
  let getItemSpy: jest.SpyInstance;

  beforeEach(() => {
    getItemSpy = jest.spyOn(Storage.prototype, 'getItem');
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark');
    getItemSpy.mockRestore();
  });

  it('renders cart button', () => {
    getItemSpy.mockReturnValue(null);
    render(<CartIndicator />);

    const button = screen.getByRole('button', { name: /view cart/i });
    expect(button).toBeInTheDocument();
  });

  it('shows zero items when cart is empty', () => {
    getItemSpy.mockReturnValue(null);
    render(<CartIndicator />);

    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('shows item count badge when items exist', () => {
    getItemSpy.mockImplementation((key: string) => {
      if (key === 'cart') {
        return JSON.stringify({ items: [{ quantity: 3 }, { quantity: 2 }] });
      }
      return null;
    });

    render(<CartIndicator />);

    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('shows 99+ when items exceed 99', () => {
    getItemSpy.mockImplementation((key: string) => {
      if (key === 'cart') {
        return JSON.stringify({ items: Array(100).fill({ quantity: 1 }) });
      }
      return null;
    });

    render(<CartIndicator />);

    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it('handles invalid cart data gracefully', () => {
    getItemSpy.mockImplementation((key: string) => {
      if (key === 'cart') {
        return 'invalid-json';
      }
      return null;
    });

    render(<CartIndicator />);

    expect(screen.queryByRole('button', { name: /view cart/i })).toBeInTheDocument();
  });
});
