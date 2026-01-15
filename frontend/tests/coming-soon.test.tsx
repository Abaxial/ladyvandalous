import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ComingSoon from '../src/components/ui/ComingSoon';

describe('ComingSoon', () => {
  it('renders the Coming Soon component', () => {
    render(<ComingSoon />);

    expect(screen.getByText(/something delightful is in the works/i)).toBeInTheDocument();
  });

  it('renders construction emoji', () => {
    render(<ComingSoon />);

    expect(screen.getByText('🚧')).toBeInTheDocument();
  });

  it('renders back to home link', () => {
    render(<ComingSoon />);

    expect(screen.getByRole('link', { name: /back to home/i })).toBeInTheDocument();
  });
});
