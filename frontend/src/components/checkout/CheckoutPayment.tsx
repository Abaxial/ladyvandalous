'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { getStripe } from '@/lib/stripe';
import { api } from '@/lib/api';

interface ShippingAddress {
  full_name: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone?: string;
}

interface CheckoutPaymentProps {
  shippingAddress: ShippingAddress;
  onBack: () => void;
}

function PaymentFormContent({ shippingAddress, onBack }: CheckoutPaymentProps) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      // Confirm payment with Stripe
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });

      if (error) {
        setErrorMessage(error.message || 'Payment failed');
        setIsProcessing(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Create order in backend
        try {
          const sessionId = document.cookie
            .split('; ')
            .find(row => row.startsWith('cart_session='))
            ?.split('=')[1];

          const response = await api.post('/api/v1/checkout/create-order', {
            shipping_address: shippingAddress,
            payment_intent_id: paymentIntent.id,
            session_id: sessionId,
          });

          // Redirect to confirmation page with order data
          router.push(`/checkout/confirmation?order=${response.data.order_number}`);
        } catch (err: any) {
          setErrorMessage(err.message || 'Order creation failed');
          setIsProcessing(false);
        }
      } else {
        setErrorMessage('Payment was not completed');
        setIsProcessing(false);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred';
      setErrorMessage(message);
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Payment Information</h2>
        
        {/* Shipping Address Summary */}
        <div className="mb-6 pb-6 border-b border-gray-200">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-sm font-medium text-gray-700">Shipping to:</h3>
            <button
              type="button"
              onClick={onBack}
              className="text-sm text-purple-600 hover:text-purple-700 font-medium"
            >
              Edit
            </button>
          </div>
          <div className="text-sm text-gray-600">
            <p className="font-medium text-gray-800">{shippingAddress.full_name}</p>
            <p>{shippingAddress.address_line1}</p>
            {shippingAddress.address_line2 && <p>{shippingAddress.address_line2}</p>}
            <p>
              {shippingAddress.city}, {shippingAddress.state} {shippingAddress.postal_code}
            </p>
          </div>
        </div>

        {/* Payment Element */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Card Information
          </label>
          <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
            <PaymentElement 
              options={{
                layout: 'tabs',
              }}
            />
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            <span>Secured by Stripe • Your payment information is encrypted</span>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
            <p className="font-medium">Payment Error</p>
            <p className="text-sm mt-1">{errorMessage}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button
            type="button"
            onClick={onBack}
            disabled={isProcessing}
            className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors font-medium"
          >
            ← Back to Shipping
          </button>
          <button
            type="submit"
            disabled={!stripe || isProcessing}
            className="flex-1 bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isProcessing ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              'Complete Purchase'
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

export default function CheckoutPayment({ shippingAddress, onBack }: CheckoutPaymentProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch payment intent on component mount
  useEffect(() => {
    const createPaymentIntent = async () => {
      try {
        setLoading(true);
        const sessionId = document.cookie
          .split('; ')
          .find(row => row.startsWith('cart_session='))
          ?.split('=')[1];

        const response = await api.post('/api/v1/payments/create-payment-intent', {
          session_id: sessionId,
        });

        setClientSecret(response.data.client_secret);
      } catch (err: any) {
        const message = err.response?.data?.detail || 'Failed to initialize payment';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    createPaymentIntent();
  }, []); // Empty dependency array ensures this runs once on mount

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg">
          <h3 className="font-bold mb-2">Payment Initialization Error</h3>
          <p>{error}</p>
          <button
            onClick={onBack}
            className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
          >
            ← Go Back
          </button>
        </div>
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
            colorPrimary: '#9333ea',
            colorBackground: '#ffffff',
            colorText: '#1f2937',
            colorDanger: '#ef4444',
            borderRadius: '8px',
          },
        },
      }}
    >
      <PaymentFormContent shippingAddress={shippingAddress} onBack={onBack} />
    </Elements>
  );
}
