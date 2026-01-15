'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import ShippingAddressForm from '@/components/checkout/ShippingAddressForm';
import CheckoutPayment from '@/components/checkout/CheckoutPayment';
import { api } from '@/lib/api';

type CheckoutStep = 'shipping' | 'payment' | 'confirmation';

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

export default function CheckoutPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('shipping');
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress | null>(null);
  const [cartTotal, setCartTotal] = useState<number>(0);
  const [itemCount, setItemCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    // Fetch checkout session info
    const fetchCheckoutSession = async () => {
      try {
        const response = await api.get('/api/v1/checkout/session');
        setCartTotal(response.data.cart_total);
        setItemCount(response.data.item_count);
        setIsLoading(false);
        
        // Show celebration animation on page load
        setTimeout(() => setShowCelebration(true), 100);
      } catch (err: any) {
        setError(err.message || 'Failed to load checkout');
        setIsLoading(false);
      }
    };

    fetchCheckoutSession();
  }, []);

  const handleShippingSubmit = (address: ShippingAddress) => {
    setShippingAddress(address);
    setCurrentStep('payment');
    
    // Celebration for completing shipping step
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 1000);
  };

  const handleBackToShipping = () => {
    setCurrentStep('shipping');
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-2">Checkout Error</h2>
          <p>{error}</p>
          <button
            onClick={() => router.push('/cart')}
            className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
          >
            ← Return to Cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs items={[
        { label: 'Cart', href: '/cart' },
        { label: 'Checkout' },
      ]} />
      
      {/* Header with celebration */}
      <div className="mb-8 relative">
        <h1 className={`text-3xl md:text-4xl font-display font-bold text-brand-text mb-2 transition-all duration-500 ${showCelebration ? 'scale-105' : 'scale-100'}`}>
          Checkout {showCelebration && '🎉'}
        </h1>
        <p className="text-brand-text-muted">
          Complete your purchase securely
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-4">
          {/* Shipping Step */}
          <div className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
              currentStep === 'shipping' 
                ? 'bg-purple-600 text-white scale-110' 
                : currentStep === 'payment' 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-300 text-gray-600'
            }`}>
              {currentStep === 'payment' ? '✓' : '1'}
            </div>
            <span className={`ml-2 font-medium ${currentStep === 'shipping' ? 'text-purple-600' : 'text-gray-600'}`}>
              Shipping
            </span>
          </div>

          {/* Connector */}
          <div className={`w-16 h-1 transition-all duration-500 ${
            currentStep === 'payment' ? 'bg-purple-600' : 'bg-gray-300'
          }`}></div>

          {/* Payment Step */}
          <div className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
              currentStep === 'payment' 
                ? 'bg-purple-600 text-white scale-110' 
                : 'bg-gray-300 text-gray-600'
            }`}>
              2
            </div>
            <span className={`ml-2 font-medium ${currentStep === 'payment' ? 'text-purple-600' : 'text-gray-600'}`}>
              Payment
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {currentStep === 'shipping' && (
            <ShippingAddressForm
              onSubmit={handleShippingSubmit}
              initialData={shippingAddress}
            />
          )}

          {currentStep === 'payment' && shippingAddress && (
            <CheckoutPayment
              shippingAddress={shippingAddress}
              onBack={handleBackToShipping}
            />
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Order Summary</h2>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Items ({itemCount})</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600 font-medium">FREE</span>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 mb-4">
              <div className="flex justify-between text-lg font-bold text-gray-800">
                <span>Total</span>
                <span className="text-purple-600">${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <p className="text-sm text-purple-800 text-center">
                🎉 Almost there! Your order is secure and encrypted.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
