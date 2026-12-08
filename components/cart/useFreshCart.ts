'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore, CartChange } from '@/lib/store';
import { Product } from '@/types';

/**
 * The cart is stored in the browser, so its prices and stock can be out of date.
 * Once per page visit (and on demand via recheck), load the current catalog and update the cart.
 * The server still re-checks prices and stock when the order is placed.
 */
export function useFreshCart() {
  const { mounted, cart, refreshCart } = useStore();
  const [changes, setChanges] = useState<CartChange[]>([]);
  const [products, setProducts] = useState<Product[] | null>(null);
  const done = useRef(false);
  const alive = useRef(true);

  const load = useCallback(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data: { success?: boolean; products?: Product[] }) => {
        if (alive.current && data?.success && Array.isArray(data.products)) setProducts(data.products);
      })
      .catch(() => {
        // Offline: keep the saved cart; the server checks everything at checkout
      });
  }, []);

  useEffect(() => {
    if (!mounted || done.current || cart.length === 0) return;
    done.current = true;
    load();
  }, [mounted, cart.length, load]);

  // Apply in a separate render so refreshCart sees the latest cart (items may change while loading)
  useEffect(() => {
    if (!products) return;
    setChanges(refreshCart(products));
    setProducts(null);
    // refreshCart is recreated on every provider render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  return { changes, recheck: load };
}
