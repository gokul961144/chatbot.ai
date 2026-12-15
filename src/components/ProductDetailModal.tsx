import {
  ArrowLeftRight,
  Check,
  Heart,
  MessageSquareText,
  Plus,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import type { Product } from '../types/shop.ts';
import { formatInr } from '../utils/shopLogic.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  isCompared: boolean;
  isWishlisted: boolean;
  justAdded: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onAskAi: (prompt: string) => void;
}

export function ProductDetailModal({
  product,
  isCompared,
  isWishlisted,
  justAdded,
  onClose,
  onAddToCart,
  onOrderNow,
  onToggleCompare,
  onToggleWishlist,
  onAskAi,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const coreSpecs: Array<[string, string]> = [
    ['Brand Origin', product.brandOrigin === 'indian' ? 'Indian Brand (India)' : `International Brand (${product.brandCountry}, available in India)`],
    ['RAM', product.ram],
    ['Storage', product.storage],
    ['Battery Capacity', product.batteryCapacity],
    ['Display Information', product.displayInfo],
    ...Object.entries(product.specifications),
    ['Warranty', product.warranty],
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span>{product.id}</span> <span aria-hidden="true">·</span>{' '}
            <span>{product.brand}</span> <span aria-hidden="true">·</span>{' '}
            <span>{product.category}</span>
            {product.isDemoData && (
              <>
                {' '}
                <span aria-hidden="true">·</span>{' '}
                <span className="font-medium text-orange-600 dark:text-orange-400">
                  Demonstration Data
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gadget details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ProductVisual
              product={product}
              className="aspect-[4/3] w-full rounded-xl border border-slate-200 dark:border-slate-800"
            />
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Key Highlights
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {product.features.map((feat) => (
                  <li key={feat}>• {feat}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2
              id="product-modal-title"
              className="font-display text-2xl font-bold text-blue-950 dark:text-white"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-2xl font-bold text-blue-950 tabular-nums dark:text-white">
                {formatInr(product.priceInr)}
              </span>
              {product.originalPriceInr && (
                <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                  {formatInr(product.originalPriceInr)}
                </span>
              )}
              {product.discountPercent && (
                <span className="text-xs font-semibold text-orange-600 tabular-nums dark:text-orange-400">
                  {product.discountPercent}% off
                </span>
              )}
              <span
                className={`text-xs font-semibold ${
                  product.availability === 'In Stock'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {product.availability}
              </span>
              {typeof product.rating === 'number' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                  <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  {product.rating.toFixed(1)} (Demo)
                </span>
              )}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {product.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={product.availability === 'Out of Stock'}
                onClick={() => {
                  onClose();
                  onOrderNow(product);
                }}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-orange-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {product.availability === 'Out of Stock' ? 'Unavailable' : 'Order Now'}
                </span>
              </button>

              <button
                type="button"
                disabled={product.availability === 'Out of Stock'}
                onClick={() => onAddToCart(product)}
                className={`inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold text-white transition-colors disabled:opacity-50 ${
                  justAdded
                    ? 'bg-emerald-600'
                    : 'bg-blue-950 hover:bg-blue-900 dark:bg-slate-800 dark:hover:bg-slate-700'
                }`}
              >
                {justAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>{justAdded ? 'Added to Cart' : 'Add to Cart'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product)}
                className={`inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors ${
                  isWishlisted
                    ? 'border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                <span>{isWishlisted ? 'Wishlisted' : 'Wishlist'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                className={`inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors ${
                  isCompared
                    ? 'border-blue-900 bg-blue-50 text-blue-900 dark:border-orange-500 dark:bg-orange-950/40 dark:text-orange-300'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span>Compare</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAskAi(
                    `Tell me more about ${product.name}, its brand origin, specifications, pros and cons, and whether it suits my needs.`
                  );
                }}
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <MessageSquareText className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <span>Ask Chartbot</span>
              </button>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Complete Specifications
              </h3>
              <dl className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {coreSpecs.map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-1 gap-1 px-4 py-2.5 text-sm sm:grid-cols-3 sm:gap-4"
                  >
                    <dt className="font-medium text-slate-500 dark:text-slate-400">
                      {key}
                    </dt>
                    <dd className="text-slate-900 sm:col-span-2 dark:text-slate-100">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Advantages
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {product.pros.map((pro) => (
                    <li key={pro}>• {pro}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  Considerations
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {product.cons.map((con) => (
                    <li key={con}>• {con}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
