'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Confetti from 'react-confetti';

function ConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order');
  
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // Set window size for confetti
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    // Start confetti after a brief delay
    setTimeout(() => setShowConfetti(true), 300);
    
    // Stop confetti after 5 seconds
    setTimeout(() => setShowConfetti(false), 5000);
  }, []);

  if (!orderNumber) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-2">Order Not Found</h2>
          <p>We couldn't find your order. Please check your email for confirmation.</p>
          <Link 
            href="/"
            className="mt-4 inline-block text-purple-600 hover:text-purple-700 font-medium"
          >
            ← Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Confetti Animation */}
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={500}
          gravity={0.3}
        />
      )}

      {/* Success Animation */}
      <div className="text-center mb-8 animate-bounce">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-4">
          <svg 
            className="w-12 h-12 text-green-600" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M5 13l4 4L19 7" 
            />
          </svg>
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-2">
          You did it! 🎉
        </h1>
        <p className="text-xl text-gray-600">
          Your order has been confirmed
        </p>
      </div>

      {/* Order Details Card */}
      <div className="bg-white rounded-xl border-2 border-purple-200 shadow-lg p-8 mb-6">
        <div className="text-center mb-8 pb-8 border-b border-gray-200">
          <p className="text-sm text-gray-600 mb-2">Order Number</p>
          <p className="text-3xl font-bold text-purple-600">{orderNumber}</p>
        </div>

        <div className="space-y-6">
          {/* Confirmation Message */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 text-center">
            <p className="text-purple-800 font-medium mb-2">
              📧 Check your email!
            </p>
            <p className="text-sm text-purple-700">
              We've sent a confirmation email with your order details and tracking information.
            </p>
          </div>

          {/* Delivery Estimate */}
          <div className="text-center py-6">
            <p className="text-gray-600 mb-2">Estimated Delivery</p>
            <p className="text-2xl font-bold text-gray-800">5-7 Business Days</p>
            <p className="text-sm text-gray-500 mt-2">
              Your order is on an adventure! 🚀
            </p>
          </div>

          {/* What's Next */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-bold text-gray-800 mb-4">What happens next?</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start">
                <svg className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>We'll send you an email when your order ships with tracking information</span>
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Track your order status anytime in your account</span>
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Questions? Contact our support team anytime</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          href="/products"
          className="flex-1 text-center bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          Continue Shopping
        </Link>
        <Link
          href="/orders"
          className="flex-1 text-center bg-white text-purple-600 border-2 border-purple-600 py-3 px-6 rounded-lg hover:bg-purple-50 transition-colors font-medium"
        >
          View Order Details
        </Link>
      </div>

      {/* Social Sharing (Optional) */}
      <div className="mt-8 text-center">
        <p className="text-sm text-gray-500 mb-4">
          Love your purchase? Share your excitement!
        </p>
        <div className="flex justify-center space-x-4">
          <button className="p-2 text-gray-400 hover:text-purple-600 transition-colors">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </button>
          <button className="p-2 text-gray-400 hover:text-purple-600 transition-colors">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    }>
      <ConfirmationContent />
    </Suspense>
  );
}
