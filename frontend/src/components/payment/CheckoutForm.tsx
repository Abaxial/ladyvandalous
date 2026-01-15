/**
 * Checkout form wrapper that initializes Stripe Elements.
 * Fetches Payment Intent client secret from backend.
 */
'use client';

import { useEffect, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { getStripe } from '@/lib/stripe';
import { api } from '@/lib/api';
import PaymentForm from './PaymentForm';

interface CheckoutFormProps {
  cartId?: number;
  sessionId?: string;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export default function CheckoutForm({ 
  cartId, 
  sessionId, 
  onSuccess, 
  onError 
}: CheckoutFormProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const createPaymentIntent = async () => {
      try {
        setLoading(true);
        const response = await api.post('/payments/create-payment-intent', {
          cart_id: cartId,
          session_id: sessionId,
        });
        
        setClientSecret(response.data.client_secret);
      } catch (err: any) {
        const message = err.response?.data?.detail || 'Failed to initialize payment';
        setError(message);
        onError?.(message);
      } finally {
        setLoading(false);
      }
    };

    createPaymentIntent();
  }, [cartId, sessionId, onError]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-600">Loading payment form...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        {error}
      </div>
    );
  }

  if (!clientSecret) {
    return null;
  }

  const stripePromise = getStripe();

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: 'stripe',
          variables: {
            colorPrimary: '#2563eb',
          },
        },
      }}
    >
      <PaymentForm onSuccess={onSuccess} onError={onError} />
    </Elements>
  );
}
