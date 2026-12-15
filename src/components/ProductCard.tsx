import { ArrowLeftRight, Check, Eye, Heart, Plus, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types/shop.ts';
import { formatInr } from '../utils/shopLogic.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface ProductCardProps {
  product: Product;
  isCompared: boolean;
  isWishlisted: boolean;
  justAdded: boolean;
  onViewDetails: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
}

export function ProductCard({
  product,
  isCompared,
  isWishlisted,
  justAdded,
  onViewDetails,
  onAddToCart,
  onOrderNow,
  onToggleCompare,
  onToggleWishlist,
}: ProductCardProps) {
  const originLabel =
    product.brandOrigin === 'indian'
      ? 'Indian Brand'
      : `International (${product.brandCountry})`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="relative">
        <button
          type="button"
          onClick={() => onViewDetails(product)}
          aria-label={`View details for ${product.name}`}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-blue-900"
        >
          <ProductVisual product={product} className="aspect-[4/3] w-full" />
        </button>

        <button
          type="button"
          onClick={() => onToggleWishlist(product)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className={`absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border backdrop-blur-xs transition-colors ${
            isWishlisted
              ? 'border-orange-500 bg-orange-50 text-orange-600 dark:border-orange-500 dark:bg-orange-950/80 dark:text-orange-400'
              : 'border-slate-200/90 bg-white/90 text-slate-600 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate">
            <strong
              className={
                product.brandOrigin === 'indian'
                  ? 'font-semibold text-orange-700 dark:text-orange-400'
                  : 'font-semibold text-blue-900 dark:text-blue-300'
              }
            >
              {originLabel}
            </strong>{' '}
            <span aria-hidden="true">·</span> {product.brand}{' '}
            <span aria-hidden="true">·</span> {product.category}
          </span>
          <span
            className={`shrink-0 font-medium ${
              product.availability === 'In Stock'
                ? 'text-emerald-700 dark:text-emerald-400'
                : product.availability === 'Limited Stock'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-red-700 dark:text-red-400'
            }`}
          >
            {product.availability}
          </span>
        </div>

        <h3 className="font-display mt-2 text-base font-semibold leading-snug text-slate-900 dark:text-white">
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="text-left hover:text-blue-900 dark:hover:text-orange-400"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {product.ram !== 'N/A' && `${product.ram} · `}
          {product.storage !== 'N/A' && `${product.storage} · `}
          {product.batteryCapacity}
        </p>

        {/* Price + Discount + Rating */}
        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-lg font-bold text-blue-950 tabular-nums dark:text-white">
                {formatInr(product.priceInr)}
              </span>
              {product.originalPriceInr && (
                <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                  {formatInr(product.originalPriceInr)}
                </span>
              )}
              {product.discountPercent && (
                <span className="text-xs font-semibold text-orange-600 tabular-nums dark:text-orange-400">
                  {product.discountPercent}% off
                </span>
              )}
            </div>

            {typeof product.rating === 'number' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                {product.rating.toFixed(1)}
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {product.warranty}
          </p>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              disabled={product.availability === 'Out of Stock'}
              onClick={() => onOrderNow(product)}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-orange-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-orange-700 whitespace-nowrap disabled:opacity-50"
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
              aria-label={`Add ${product.name} to cart`}
              title="Add to cart"
              className={`inline-flex h-10 items-center justify-center gap-1 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-blue-950 text-white hover:bg-blue-900 dark:bg-slate-800 dark:hover:bg-slate-700'
              }`}
            >
              {justAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{justAdded ? 'Added' : 'Cart'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleCompare(product)}
              aria-pressed={isCompared}
              aria-label={`Compare ${product.name}`}
              title="Compare gadget"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors shrink-0 ${
                isCompared
                  ? 'border-blue-900 bg-blue-50 text-blue-900 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-400'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onViewDetails(product)}
              aria-label={`View specifications of ${product.name}`}
              title="View full specs"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 shrink-0 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
