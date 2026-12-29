import rawCatalog from './products.json';
import type { Product, ProductCategory } from '../types';

export const CATALOG: Product[] = rawCatalog as unknown as Product[];

export const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Purifiers',
  'Dispensers',
  'Pumps',
  'Filters',
  'Spares',
];

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
