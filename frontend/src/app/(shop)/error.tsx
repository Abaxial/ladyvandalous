'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <span className="text-6xl mb-6">😵</span>
      <h2 className="text-3xl font-display font-bold text-brand-text mb-4">
        Something went wrong!
      </h2>
      <p className="text-brand-text-muted max-w-md mb-6">
        We encountered an unexpected error. Our team has been notified.
      </p>

      {showDetails && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 max-w-lg text-left overflow-auto">
          <p className="text-red-800 font-mono text-sm">{error.message}</p>
          {error.digest && (
            <p className="text-red-600 text-xs mt-2">Error ID: {error.digest}</p>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="btn-secondary"
        >
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
        <button onClick={reset} className="btn-primary">
          Try Again
        </button>
        <Link href="/" className="btn-secondary">
          Go Home
        </Link>
      </div>
    </div>
  );
}
