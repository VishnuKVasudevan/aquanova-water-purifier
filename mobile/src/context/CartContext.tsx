import React, { createContext, useContext, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import type { OrderItem, Product } from '../types';

export interface CartEntry {
  product: Product;
  quantity: number;
}

interface CartContextValue {
  items: CartEntry[];
  itemCount: number;
  subtotal: number;
  retailComparisonTotal: number;
  wholesaleSavings: number;
  unitPriceFor: (product: Product) => number;
  addToCart: (product: Product, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  toOrderItems: () => OrderItem[];
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isDealer } = useAuth();
  const [items, setItems] = useState<CartEntry[]>([]);

  const unitPriceFor = (product: Product) => (isDealer ? product.dealerPrice : product.retailPrice);

  const addToCart = (product: Product, qty?: number) => {
    const defaultQty = qty ?? (isDealer ? product.minDealerQty : 1);
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + defaultQty } : i
        );
      }
      return [...prev, { product, quantity: defaultQty }];
    });
  };

  const updateQty = (productId: string, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((i) => i.product.id !== productId);
      return prev.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i));
    });
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    const itemCount = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce(
      (s, i) => s + (isDealer ? i.product.dealerPrice : i.product.retailPrice) * i.quantity,
      0
    );
    const retailComparisonTotal = items.reduce(
      (s, i) => s + i.product.retailPrice * i.quantity,
      0
    );
    const wholesaleSavings = Math.max(0, retailComparisonTotal - subtotal);
    return { itemCount, subtotal, retailComparisonTotal, wholesaleSavings };
  }, [items, isDealer]);

  const toOrderItems = (): OrderItem[] =>
    items.map(({ product, quantity }) => {
      const unitPrice = unitPriceFor(product);
      return {
        productId: product.id,
        sku: product.sku,
        name: product.name,
        category: product.category,
        imageKey: product.imageKey,
        imageUrl: product.imageUrl,
        quantity,
        unitPrice,
        totalPrice: unitPrice * quantity,
      };
    });

  return (
    <CartContext.Provider
      value={{
        items,
        ...summary,
        unitPriceFor,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        toOrderItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
