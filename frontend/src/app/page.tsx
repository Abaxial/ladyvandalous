import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Lady Vandalous</h1>
      <p className="text-xl text-gray-600 mb-8">A delightful shopping experience</p>
      <div className="flex gap-4">
        <Link 
          href="/api/health"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Check API Health
        </Link>
      </div>
    </main>
  );
}
