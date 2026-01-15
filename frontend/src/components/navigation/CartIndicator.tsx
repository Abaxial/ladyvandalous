'use client';

import { CartIcon } from '@/components/cart/CartIcon';
import { CartDrawer } from '@/components/cart/CartDrawer';

export default function CartIndicator() {
  return (
    <>
      <CartIcon />
      <CartDrawer />
    </>
  );
}
