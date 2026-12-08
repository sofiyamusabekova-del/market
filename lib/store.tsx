'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Product, CartItem } from '@/types';
import { generateOrderNumber } from './order-number';
import { getDeliveryFee } from './delivery';
import { showToast } from '@/components/ui/Toaster';

export interface OrderItem {
  id: string;
  slug: string;
  title: {
    ru: string;
    en: string;
  };
  price: number;
  quantity: number;
  image: string;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  deliveryMethod: 'courier' | 'pickup' | 'express';
  paymentMethod: 'test_card' | 'payme' | 'click' | 'stripe' | 'cash';
  notes?: string;
}

export interface Order {
  orderNumber: string;
  createdAt: string;
  items: OrderItem[];
  customer: CustomerInfo;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  status: 'pending' | 'processing' | 'paid' | 'delivered';
}

export type CartChange =
  | { kind: 'price'; title: { ru: string; en: string }; from: number; to: number }
  | { kind: 'qty'; title: { ru: string; en: string }; to: number }
  | { kind: 'out'; title: { ru: string; en: string } };

interface StoreContextType {
  favorites: string[]; // array of product slugs
  compareList: string[]; // array of product slugs (up to 4)
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  discountTotal: number;
  totalAmount: number;
  /** Pass the product title to show an "Undo" toast when removing. */
  toggleFavorite: (idOrSlug: string, title?: { ru: string; en: string }) => void;
  isFavorite: (idOrSlug: string) => boolean;
  replaceFavorites: (slugs: string[]) => void;
  /** Pass meta so the per-category limit works and the customer is told what was removed. */
  toggleCompare: (idOrSlug: string, meta?: CompareMeta) => void;
  replaceCompare: (slugs: string[]) => void;
  isInCompare: (idOrSlug: string) => boolean;
  clearCompare: () => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  replaceCart: (items: CartItem[]) => void;
  refreshCart: (fresh: Product[]) => CartChange[];
  /** Сохраняет заказ локально. Если передан serverOrder — сохраняются цены и номер, рассчитанные сервером. */
  createOrder: (customer: CustomerInfo, serverOrder?: Order) => Order;
  getOrder: (orderNumber: string) => Order | null;
  updateOrderStatus: (orderNumber: string, status: 'pending' | 'processing' | 'paid' | 'delivered') => void;
  orders: Order[];
  mounted: boolean;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const FAVORITES_KEY = 'voltstore_favorites';
const COMPARE_KEY = 'voltstore_compare';
const CART_KEY = 'voltstore_cart';
const ORDERS_KEY = 'voltstore_orders';
const COMPARE_META_KEY = 'voltstore_compare_meta';
export const COMPARE_LIMIT = 4;

export interface CompareMeta {
  categorySlug: string;
  title: { ru: string; en: string };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [compareMeta, setCompareMeta] = useState<Record<string, CompareMeta>>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem(FAVORITES_KEY);
      if (savedFavs) setFavorites(JSON.parse(savedFavs));

      const savedCompare = localStorage.getItem(COMPARE_KEY);
      if (savedCompare) setCompareList(JSON.parse(savedCompare));

      const savedMeta = localStorage.getItem(COMPARE_META_KEY);
      if (savedMeta) setCompareMeta(JSON.parse(savedMeta));

      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedOrders = localStorage.getItem(ORDERS_KEY);
      if (savedOrders) setOrders(JSON.parse(savedOrders));
    } catch {
      // Ignore localStorage read errors
    }
    setMounted(true);
  }, []);

  // Keep several open tabs in sync: hearts, compare and cart update when another tab changes them
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      try {
        const value = e.newValue ? JSON.parse(e.newValue) : null;
        if (e.key === FAVORITES_KEY) setFavorites(value ?? []);
        else if (e.key === COMPARE_KEY) setCompareList(value ?? []);
        else if (e.key === COMPARE_META_KEY) setCompareMeta(value ?? {});
        else if (e.key === CART_KEY) setCart(value ?? []);
        else if (e.key === ORDERS_KEY) setOrders(value ?? []);
      } catch {
        // Ignore malformed values written by someone else
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const saveCartToStorage = (updatedCart: CartItem[]) => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
    } catch {}
  };

  const saveFavorites = (next: string[]) => {
    setFavorites(next);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {}
  };

  const saveCompare = (next: string[]) => {
    setCompareList(next);
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    } catch {}
  };

  /** Pass the product title to get an "Undo" toast when the item is removed. */
  const toggleFavorite = (idOrSlug: string, title?: { ru: string; en: string }) => {
    const before = favorites;
    if (before.includes(idOrSlug)) {
      saveFavorites(before.filter((id) => id !== idOrSlug));
      if (title) {
        showToast({
          kind: 'removed',
          heading: { ru: 'Удалено из избранного', en: 'Removed from favorites' },
          title,
          onUndo: () => setFavorites((cur) => {
            if (cur.includes(idOrSlug)) return cur;
            // Restore the original order
            const next = before.filter((id) => id === idOrSlug || cur.includes(id));
            try {
              localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
            } catch {}
            return next;
          }),
        });
      }
    } else {
      saveFavorites([...before, idOrSlug]);
    }
  };

  const replaceFavorites = (next: string[]) => saveFavorites(next);
  const replaceCompare = (next: string[]) => saveCompare(next);

  const isFavorite = (idOrSlug: string) => {
    return favorites.includes(idOrSlug);
  };

  /**
   * Up to COMPARE_LIMIT items per category (items are compared within a category).
   * When a category is full, its oldest item makes room, and the customer is told which one.
   */
  const toggleCompare = (idOrSlug: string, meta?: CompareMeta) => {
    const prev = compareList;
    if (prev.includes(idOrSlug)) {
      saveCompare(prev.filter((id) => id !== idOrSlug));
      return;
    }
    if (meta) {
      const nextMeta = { ...compareMeta, [idOrSlug]: meta };
      setCompareMeta(nextMeta);
      try {
        localStorage.setItem(COMPARE_META_KEY, JSON.stringify(nextMeta));
      } catch {}
    }
    // Items saved before categories were remembered are not counted: better one extra column
    // than removing a product from another category by mistake
    const sameCategory = meta
      ? prev.filter((s) => compareMeta[s]?.categorySlug === meta.categorySlug)
      : prev.length >= COMPARE_LIMIT * 3
      ? prev
      : [];
    if (sameCategory.length >= COMPARE_LIMIT) {
      const dropped = sameCategory[0];
      saveCompare([...prev.filter((s) => s !== dropped), idOrSlug]);
      const droppedTitle = compareMeta[dropped]?.title;
      showToast({
        kind: 'success',
        title: { ru: 'Добавлено в сравнение', en: 'Added to compare' },
        text: droppedTitle
          ? {
              ru: `Можно сравнить до ${COMPARE_LIMIT} товаров одной категории — убран ${droppedTitle.ru}`,
              en: `Up to ${COMPARE_LIMIT} items per category — removed ${droppedTitle.en || droppedTitle.ru}`,
            }
          : {
              ru: `Можно сравнить до ${COMPARE_LIMIT} товаров — самый старый убран`,
              en: `Up to ${COMPARE_LIMIT} items — the oldest was removed`,
            },
      });
      return;
    }
    saveCompare([...prev, idOrSlug]);
  };

  const isInCompare = (idOrSlug: string) => {
    return compareList.includes(idOrSlug);
  };

  const clearCompare = () => {
    setCompareList([]);
    try {
      localStorage.removeItem(COMPARE_KEY);
    } catch {}
  };

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      let updated: CartItem[];
      if (existing) {
        updated = prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        updated = [...prev, { product, quantity }];
      }
      saveCartToStorage(updated);
      return updated;
    });
    showToast({ kind: 'cart', title: product.title });
  };

  const removeFromCart = (productId: string) => {
    const index = cart.findIndex((item) => item.product.id === productId);
    const removed = cart[index];
    setCart((prev) => {
      const updated = prev.filter((item) => item.product.id !== productId);
      saveCartToStorage(updated);
      return updated;
    });
    if (removed) {
      showToast({
        kind: 'removed',
        title: removed.product.title,
        // Put the item back where it was, unless it was re-added meanwhile
        onUndo: () =>
          setCart((prev) => {
            if (prev.some((i) => i.product.id === productId)) return prev;
            const updated = [...prev];
            updated.splice(Math.min(index, updated.length), 0, removed);
            saveCartToStorage(updated);
            return updated;
          }),
      });
    }
  };

  /** Replaces the whole cart (used to undo "clear cart"). */
  const replaceCart = (items: CartItem[]) => {
    setCart(items);
    saveCartToStorage(items);
  };

  /**
   * Brings saved cart items up to date with the catalog: current price, stock and photos.
   * Quantities are capped by stock; unavailable items stay in the cart, marked by inStock=false,
   * so the customer decides. Returns what changed so the page can tell the customer.
   */
  const refreshCart = (fresh: Product[]): CartChange[] => {
    const byId = new Map(fresh.map((p) => [p.id, p]));
    const changes: CartChange[] = [];
    let touched = false;
    const updated = cart.map((item) => {
        const p = byId.get(item.product.id);
        if (!p) return item;
        let quantity = item.quantity;
        if (p.price !== item.product.price) {
          changes.push({ kind: 'price', title: p.title, from: item.product.price, to: p.price });
        }
        if (!p.inStock && item.product.inStock !== false) {
          changes.push({ kind: 'out', title: p.title });
        } else if (p.inStock && p.stockCount > 0 && quantity > p.stockCount) {
          quantity = p.stockCount;
          changes.push({ kind: 'qty', title: p.title, to: quantity });
        }
        const same =
          quantity === item.quantity &&
          p.price === item.product.price &&
          p.oldPrice === item.product.oldPrice &&
          p.inStock === item.product.inStock &&
          p.stockCount === item.product.stockCount;
        if (same) return item;
        touched = true;
        return { product: p, quantity };
    });
    if (touched) {
      setCart(updated);
      saveCartToStorage(updated);
    }
    return changes;
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) => {
      const updated = prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      );
      saveCartToStorage(updated);
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    try {
      localStorage.removeItem(CART_KEY);
    } catch {}
  };

  const createOrder = (customer: CustomerInfo, serverOrder?: Order): Order => {
    let newOrder: Order;
    if (serverOrder) {
      newOrder = serverOrder;
    } else {
      const orderItems: OrderItem[] = cart.map((item) => ({
        id: item.product.id,
        slug: item.product.slug,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.images[0] || '',
      }));
      const deliveryFee = getDeliveryFee(customer.deliveryMethod);
      const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      newOrder = {
        orderNumber: generateOrderNumber(),
        createdAt: new Date().toISOString(),
        items: orderItems,
        customer,
        subtotal,
        discount: 0,
        deliveryFee,
        total: subtotal + deliveryFee,
        // Оплаченным заказ становится только после подтверждения оплаты сервером.
        status: 'pending',
      };
    }

    setOrders((prev) => {
      const nextOrders = [newOrder, ...prev];
      try {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(nextOrders));
      } catch {}
      return nextOrders;
    });

    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderNumber: string, status: 'pending' | 'processing' | 'paid' | 'delivered') => {
    setOrders((prev) => {
      const next = prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o));
      try {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const getOrder = (orderNumber: string): Order | null => {
    const found = orders.find((o) => o.orderNumber === orderNumber);
    if (found) return found;

    try {
      const savedOrders = localStorage.getItem(ORDERS_KEY);
      if (savedOrders) {
        const parsed: Order[] = JSON.parse(savedOrders);
        return parsed.find((o) => o.orderNumber === orderNumber) || null;
      }
    } catch {}

    return null;
  };

  // Calculations
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => {
    const regularPrice = item.product.oldPrice || item.product.price;
    return sum + regularPrice * item.quantity;
  }, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountTotal = Math.max(0, subtotal - totalAmount);

  return (
    <StoreContext.Provider
      value={{
        favorites: mounted ? favorites : [],
        compareList: mounted ? compareList : [],
        cart: mounted ? cart : [],
        cartCount: mounted ? cartCount : 0,
        subtotal: mounted ? subtotal : 0,
        discountTotal: mounted ? discountTotal : 0,
        totalAmount: mounted ? totalAmount : 0,
        toggleFavorite,
        isFavorite,
        replaceFavorites,
        toggleCompare,
        replaceCompare,
        isInCompare,
        clearCompare,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        replaceCart,
        refreshCart,
        createOrder,
        getOrder,
        updateOrderStatus,
        orders: mounted ? orders : [],
        mounted,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}

