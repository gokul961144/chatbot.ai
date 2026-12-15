import { ArrowLeftRight, Sparkles } from 'lucide-react';
import type { Product } from '../types/shop.ts';
import { buildComparisonSummary, formatInr } from '../utils/shopLogic.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface ComparisonSectionProps {
  products: Product[];
  selectedIds: [string, string];
  onSelectId: (slot: 0 | 1, productId: string) => void;
  onAddToCart: (product: Product) => void;
  onAskAiCompare: (a: Product, b: Product) => void;
}

export function ComparisonSection({
  products,
  selectedIds,
  onSelectId,
  onAddToCart,
  onAskAiCompare,
}: ComparisonSectionProps) {
  if (products.length < 2) return null;

  const productA = products.find((p) => p.id === selectedIds[0]) ?? products[0];
  const productB = products.find((p) => p.id === selectedIds[1]) ?? products[1];

  const allSpecKeys = Array.from(
    new Set([
      ...Object.keys(productA.specifications),
      ...Object.keys(productB.specifications),
    ])
  );

  const summary = buildComparisonSummary(productA, productB);

  return (
    <section
      id="compare"
      className="border-t border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-orange-600 dark:text-orange-400">
              Side-by-Side Gadget Comparator
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl dark:text-white">
              Compare any two gadgets
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Compare prices in ₹, brand origin, RAM, storage, battery capacity, and
              warranty side by side.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onAskAiCompare(productA, productB)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-900"
          >
            <Sparkles className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <span>Ask Chartbot to Compare</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[productA, productB].map((prod, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <label className="block">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Gadget {idx === 0 ? 'A' : 'B'}
                </span>
                <select
                  value={prod.id}
                  onChange={(e) => onSelectId(idx as 0 | 1, e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-blue-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {products.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {formatInr(item.priceInr)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-4">
                <ProductVisual
                  product={prod}
                  className="h-24 w-32 shrink-0 rounded-lg border border-slate-200 dark:border-slate-800"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {prod.brand} ·{' '}
                    {prod.brandOrigin === 'indian'
                      ? 'Indian Brand'
                      : `International (${prod.brandCountry})`}
                  </p>
                  <p className="font-display truncate text-base font-semibold text-slate-900 dark:text-white">
                    {prod.name}
                  </p>
                  <p className="font-mono mt-1 text-lg font-bold text-blue-950 tabular-nums dark:text-white">
                    {formatInr(prod.priceInr)}
                  </p>
                  <button
                    type="button"
                    disabled={prod.availability === 'Out of Stock'}
                    onClick={() => onAddToCart(prod)}
                    className="mt-2 inline-flex h-8 items-center rounded-md bg-blue-950 px-3 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-700"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <ArrowLeftRight className="mt-0.5 h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" />
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              Comparison Summary
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {summary}
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                <th className="w-1/4 px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  Specification
                </th>
                <th className="w-[37.5%] px-4 py-3 font-semibold text-blue-950 dark:text-white">
                  {productA.name}
                </th>
                <th className="w-[37.5%] px-4 py-3 font-semibold text-blue-950 dark:text-white">
                  {productB.name}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">
                  Brand Origin
                </td>
                <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                  {productA.brandOrigin === 'indian'
                    ? 'Indian Brand (India)'
                    : `International (${productA.brandCountry})`}
                </td>
                <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                  {productB.brandOrigin === 'indian'
                    ? 'Indian Brand (India)'
                    : `International (${productB.brandCountry})`}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">
                  Price (INR)
                </td>
                <td className="font-mono px-4 py-3 font-semibold text-slate-900 tabular-nums dark:text-white">
                  {formatInr(productA.priceInr)}
                </td>
                <td className="font-mono px-4 py-3 font-semibold text-slate-900 tabular-nums dark:text-white">
                  {formatInr(productB.priceInr)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">
                  RAM & Storage
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {productA.ram} · {productA.storage}
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {productB.ram} · {productB.storage}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">
                  Battery & Display
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {productA.batteryCapacity} · {productA.displayInfo}
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {productB.batteryCapacity} · {productB.displayInfo}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">
                  Availability & Warranty
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {productA.availability} · {productA.warranty}
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {productB.availability} · {productB.warranty}
                </td>
              </tr>
              {allSpecKeys.map((specKey) => (
                <tr key={specKey}>
                  <td className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">
                    {specKey}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {productA.specifications[specKey] ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {productB.specifications[specKey] ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
