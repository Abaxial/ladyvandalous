import ComingSoon from '@/components/ui/ComingSoon';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';

export default function CheckoutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs items={[
        { label: 'Cart', href: '/cart' },
        { label: 'Checkout' },
      ]} />
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-brand-text mb-2">
          Checkout
        </h1>
        <p className="text-brand-text-muted">
          Complete your purchase securely
        </p>
      </div>
      <ComingSoon />
    </div>
  );
}
