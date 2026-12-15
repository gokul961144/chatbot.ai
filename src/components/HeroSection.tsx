import { ArrowRight, MessageSquareText, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { Product, ProductCategory } from '../types/shop.ts';
import { formatInr } from '../utils/shopLogic.ts';

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onSelectCategory: (cat: ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
  onOpenChat: (initialPrompt?: string) => void;
  categories: ProductCategory[];
  products: Product[];
}

export function HeroSection({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectCategory,
  onSelectProduct,
  onOpenChat,
  categories,
  products,
}: HeroSectionProps) {
  const [searchFocused, setSearchFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.ram} ${p.storage} ${p.priceInr}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 5);
  }, [searchQuery, products]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    onSearchSubmit();
  };

  return (
    <section
      id="home"
      className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
        {/* Left Hero Column */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-semibold tracking-wide text-orange-600 dark:text-orange-400">
            Discover Indian Brands · Compare Gadgets · Shop Smart
          </p>

          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-blue-950 text-balance sm:text-4xl lg:text-5xl dark:text-white">
            Explore India&apos;s Favourite Gadgets
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Discover smartphones, laptops, smartwatches and electronics from Indian
            brands alongside international brands available across India — all priced
            in Indian Rupees (₹).
          </p>

          {/* Search Bar with Live Autocomplete Suggestions */}
          <form onSubmit={handleSubmit} className="relative mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search boAt, Primebook, 8 GB RAM, power bank, or ₹ price..."
                aria-label="Search gadgets by name, brand, category, price, or specs"
                className="h-12 w-full rounded-lg border border-slate-300 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-orange-500"
              />

              {/* Live Suggestions Dropdown */}
              {searchFocused && suggestions.length > 0 && (
                <div
                  role="listbox"
                  aria-label="Search suggestions"
                  className="absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
                >
                  {suggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={() => {
                        setSearchFocused(false);
                        onSelectProduct(item);
                      }}
                      className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5 text-left text-sm transition-colors last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.brand} ·{' '}
                          {item.brandOrigin === 'indian'
                            ? 'Indian Brand'
                            : `International (${item.brandCountry})`}{' '}
                          · {item.category}
                        </p>
                      </div>
                      <span className="font-mono shrink-0 text-xs font-semibold text-blue-950 tabular-nums dark:text-orange-400">
                        {formatInr(item.priceInr)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-blue-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-900 whitespace-nowrap shrink-0 dark:bg-orange-600 dark:hover:bg-orange-700"
            >
              <span>Search Gadgets</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* AI Assistant CTA & Quick Prompt */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenChat()}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-orange-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 whitespace-nowrap shrink-0"
            >
              <MessageSquareText className="h-4 w-4" />
              <span>Ask Chartbot Assistant</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenChat('Recommend an Indian brand laptop for students under ₹25,000')
              }
              className="inline-flex h-11 items-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Student Indian laptops under ₹25,000
            </button>
          </div>

          {/* 10 Category Quick Shortcuts */}
          <div className="mt-8 border-t border-slate-200 pt-5 dark:border-slate-800">
            <p className="mb-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              Explore all 10 gadget categories
            </p>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-900 hover:text-blue-950 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-orange-500 dark:hover:text-orange-400"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Hero Studio Banner */}
        <div className="lg:col-span-6">
          <div className="relative h-64 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-80 lg:h-full lg:min-h-[440px] dark:border-slate-800 dark:bg-slate-900">
            <img
              src="/src/assets/images/hero_smartshop_showcase_1796994149581.jpg"
              alt="Bharat Gadgets electronics showcase featuring laptop, smartphone, wireless headphones, and smartwatch"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-6">
              <p className="text-xs font-semibold text-orange-400">
                Indian Origin Transparency · INR (₹) Pricing
              </p>
              <p className="font-display mt-1 text-lg font-semibold text-white">
                Compare Indian brands and international tech side by side before you shop.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
