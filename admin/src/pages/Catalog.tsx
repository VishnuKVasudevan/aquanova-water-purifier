import { useMemo, useState } from 'react';
import { Search, Star, ZoomIn } from 'lucide-react';
import { ImageLightbox } from '../components/ImageLightbox';
import { formatINR } from '../lib/dataService';
import type { Product, ProductCategory } from '../types';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Purifiers',
  'Dispensers',
  'Pumps',
  'Filters',
  'Spares',
];

export function Catalog({ products }: { products: Product[] }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [zoomed, setZoomed] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q)
      );
    });
  }, [products, search, category]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Product Catalog ({products.length})</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Retail MRP vs. Wholesale Dealer pricing, MOQ, and stock across all 5 categories.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const count = c === 'All' ? products.length : products.filter((p) => p.category === c).length;
            return (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  category === c
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {c} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU or product..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-4 pl-9 text-sm outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((p) => {
          const margin = Math.round(((p.retailPrice - p.dealerPrice) / p.retailPrice) * 100);
          return (
            <div
              key={p.id}
              className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                onClick={() => setZoomed(p)}
                className="relative block aspect-square w-full overflow-hidden bg-slate-100 dark:bg-slate-950"
              >
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-slate-700 shadow-xs backdrop-blur-xs">
                  {p.category}
                </span>
                <span className="absolute right-2.5 bottom-2.5 rounded-full bg-slate-900/60 p-1.5 text-white opacity-0 transition group-hover:opacity-100">
                  <ZoomIn className="h-3.5 w-3.5" />
                </span>
              </button>

              <div className="p-4">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-mono">{p.sku}</span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {p.rating}
                  </span>
                </div>
                <h3 className="mt-1 line-clamp-1 font-semibold text-slate-900 dark:text-white">
                  {p.name}
                </h3>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                  {p.shortDesc}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Retail</div>
                    <div className="font-bold">{formatINR(p.retailPrice)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-violet-600 uppercase dark:text-violet-400">
                      Dealer (-{margin}%)
                    </div>
                    <div className="font-bold text-violet-700 dark:text-violet-300">
                      {formatINR(p.dealerPrice)}
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Stock: {p.stock}</span>
                  <span>MOQ: {p.minDealerQty} units</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {zoomed && (
        <ImageLightbox
          src={zoomed.imageUrl}
          alt={zoomed.name}
          subtitle={`${zoomed.sku} · Retail ${formatINR(zoomed.retailPrice)} · Dealer ${formatINR(zoomed.dealerPrice)} (MOQ ${zoomed.minDealerQty})`}
          onClose={() => setZoomed(null)}
        />
      )}
    </div>
  );
}
