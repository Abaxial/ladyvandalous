'use client';

import { useState, useEffect } from 'react';
import { Suspense } from 'react';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { api } from '@/lib/api';

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category_id: number | null;
  category?: { id: number; name: string } | null;
}

function FAQItem({ faq }: { faq: FAQ }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          {faq.category && (
            <span className="px-2 py-1 bg-brand-muted text-brand-primary text-xs rounded-full">
              {faq.category.name}
            </span>
          )}
          <span className="font-medium text-brand-text">{faq.question}</span>
        </div>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
        </div>
      )}
    </div>
  );
}

function FAQList({ faqs }: { faqs: FAQ[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = Array.from(new Set(faqs.map(f => f.category?.name).filter(Boolean)));

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || faq.category?.name === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (faqs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">No FAQs yet</p>
        <p className="text-sm text-gray-400">Check back soon for answers to common questions!</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          type="text"
          placeholder="Search FAQs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
        />
        <select
          value={selectedCategory || ''}
          onChange={(e) => setSelectedCategory(e.target.value || null)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filteredFaqs.map(faq => (
          <FAQItem key={faq.id} faq={faq} />
        ))}
      </div>

      {filteredFaqs.length === 0 && (
        <p className="text-center text-gray-500 py-8">
          No FAQs match your search criteria
        </p>
      )}
    </>
  );
}

function LoadingFallback() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map(i => (
        <div key={i} className="border border-gray-200 rounded-lg p-4 animate-pulse">
          <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
        </div>
      ))}
    </div>
  );
}

export default function FAQPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFaqs = async () => {
      try {
        const data = await api.getFAQs().catch(() => []);
        setFaqs(data as FAQ[]);
      } finally {
        setLoading(false);
      }
    };
    loadFaqs();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs items={[{ label: 'FAQ' }]} />
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-brand-text mb-2">
          Frequently Asked Questions
        </h1>
        <p className="text-brand-text-muted">
          Everything you need to know
        </p>
      </div>
      <Suspense fallback={<LoadingFallback />}>
        {loading ? <LoadingFallback /> : <FAQList faqs={faqs} />}
      </Suspense>
    </div>
  );
}
