import { describe, it, expect } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Header from '../src/components/layout/Header';
import { ThemeProvider } from '../src/components/providers/ThemeProvider';

describe('Header', () => {
  const renderHeader = () => {
    return render(
      <ThemeProvider>
        <Header />
      </ThemeProvider>
    );
  };

  it('renders logo and brand name', () => {
    renderHeader();

    expect(screen.getByText('✨')).toBeInTheDocument();
    expect(screen.getByText('Lady Vandalous')).toBeInTheDocument();
  });

  it('renders navigation links', () => {
    renderHeader();

    expect(screen.getByRole('link', { name: /home/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /products/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /about/i })).toBeInTheDocument();
  });

  it('renders cart indicator', () => {
    renderHeader();

    expect(screen.getByRole('button', { name: /view cart/i })).toBeInTheDocument();
  });

  it('renders sign in and get started buttons', () => {
    renderHeader();

    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /get started/i })).toBeInTheDocument();
  });

  it('shows hamburger menu on mobile', () => {
    renderHeader();

    const hamburgerButton = screen.getByRole('button', { name: /toggle menu/i });
    expect(hamburgerButton).toBeInTheDocument();
  });

  it('opens mobile menu when hamburger is clicked', () => {
    renderHeader();

    const hamburgerButton = screen.getByRole('button', { name: /toggle menu/i });
    fireEvent.click(hamburgerButton);

    // Check that mobile menu is visible by checking for a link in the mobile menu
    const mobileProductsLink = screen.getAllByText('Products')[1];
    expect(mobileProductsLink).toBeInTheDocument();
  });
});
