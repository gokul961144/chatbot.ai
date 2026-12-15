import { Heart, Plus, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import type { Product } from '../types/shop.ts';
import { formatInr } from '../utils/shopLogic.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface WishlistDrawerProps {
  isOpen: boolean;
  wishlistIds: string[];
  products: Product[];
  onClose: () => void;
  onRemoveWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onViewProduct: (product: Product) => void;
}

export function WishlistDrawer({
  isOpen,
  wishlistIds,
  products,
  onClose,
  onRemoveWishlist,
  onAddToCart,
  onViewProduct,
}: WishlistDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const savedProducts = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            <h2 className="font-display text-lg font-bold text-blue-950 dark:text-white">
              Saved Wishlist ({savedProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {savedProducts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
                <Heart className="h-6 w-6" />
              </div>
              <p className="font-display mt-4 text-base font-semibold text-slate-900 dark:text-white">
                Your wishlist is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                Tap the heart icon on any gadget card to save items for comparison later.
              </p>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {savedProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex gap-3.5 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewProduct(product);
                    }}
                    className="shrink-0"
                  >
                    <ProductVisual
                      product={product}
                      className="h-20 w-24 rounded-lg border border-slate-200 dark:border-slate-800"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onViewProduct(product);
                        }}
                        className="font-display truncate text-left text-sm font-semibold text-slate-900 hover:text-blue-900 dark:text-white dark:hover:text-orange-400"
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {product.brand} ·{' '}
                      {product.brandOrigin === 'indian' ? 'Indian Brand' : product.brandCountry}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-blue-950 tabular-nums dark:text-white">
                        {formatInr(product.priceInr)}
                      </span>
                      <button
                        type="button"
                        disabled={product.availability === 'Out of Stock'}
                        onClick={() => onAddToCart(product)}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-blue-950 px-2.5 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Move to Cart</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
