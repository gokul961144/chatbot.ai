import { Download, Edit3, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  BrandOrigin,
  Product,
  ProductAvailability,
  ProductCategory,
} from '../types/shop.ts';
import { formatInr } from '../utils/shopLogic.ts';

interface AdminCatalogueModalProps {
  isOpen: boolean;
  products: Product[];
  categories: ProductCategory[];
  onClose: () => void;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onResetDefault: () => void;
}

const EMPTY_FORM = {
  id: '',
  name: '',
  brand: '',
  brandOrigin: 'indian' as BrandOrigin,
  brandCountry: 'India',
  category: 'Smartphones' as ProductCategory,
  priceInr: '',
  originalPriceInr: '',
  ram: '',
  storage: '',
  batteryCapacity: '',
  displayInfo: '',
  warranty: '1 Year Warranty',
  availability: 'In Stock' as ProductAvailability,
  rating: '',
  description: '',
  isDemoData: false,
};

export function AdminCatalogueModal({
  isOpen,
  products,
  categories,
  onClose,
  onSaveProduct,
  onDeleteProduct,
  onResetDefault,
}: AdminCatalogueModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      id: p.id,
      name: p.name,
      brand: p.brand,
      brandOrigin: p.brandOrigin,
      brandCountry: p.brandCountry,
      category: p.category,
      priceInr: String(p.priceInr),
      originalPriceInr: p.originalPriceInr ? String(p.originalPriceInr) : '',
      ram: p.ram,
      storage: p.storage,
      batteryCapacity: p.batteryCapacity,
      displayInfo: p.displayInfo,
      warranty: p.warranty,
      availability: p.availability,
      rating: typeof p.rating === 'number' ? String(p.rating) : '',
      description: p.description,
      isDemoData: p.isDemoData,
    });
    setFeedback(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const price = Number(form.priceInr);
    if (!form.name.trim() || !form.brand.trim() || !Number.isFinite(price) || price <= 0) {
      setFeedback('Please enter a valid gadget name, brand, and positive INR price.');
      return;
    }

    const original = form.originalPriceInr ? Number(form.originalPriceInr) : undefined;
    const discountPercent =
      original && original > price
        ? Math.round(((original - price) / original) * 100)
        : undefined;
    const ratingVal = form.rating ? Math.min(5, Math.max(1, Number(form.rating))) : undefined;

    const existing = editingId ? products.find((p) => p.id === editingId) : undefined;
    const variantMap: Record<ProductCategory, string> = {
      Smartphones: 'phone-cobalt',
      Laptops: 'laptop-silver',
      Smartwatches: 'watch-square',
      Earphones: 'earbuds-tws',
      Headphones: 'headphones-overear',
      Tablets: 'tablet-pro',
      'Bluetooth Speakers': 'speaker-cylinder',
      'Power Banks': 'powerbank-slim',
      Chargers: 'charger-gan',
      'Electronics Accessories': 'hub-usbc',
    };

    const nextProduct: Product = {
      id: editingId || `BG-CUSTOM-${Date.now().toString().slice(-4)}`,
      name: form.name.trim(),
      brand: form.brand.trim(),
      brandOrigin: form.brandOrigin,
      brandCountry: form.brandOrigin === 'indian' ? 'India' : form.brandCountry.trim() || 'International',
      category: form.category,
      image: existing?.image,
      visualVariant: existing?.visualVariant ?? variantMap[form.category],
      accentColor: form.brandOrigin === 'indian' ? '#EA580C' : '#1E3A8A',
      priceInr: price,
      originalPriceInr: original && original > price ? original : undefined,
      discountPercent,
      ram: form.ram.trim() || 'N/A',
      storage: form.storage.trim() || 'N/A',
      batteryCapacity: form.batteryCapacity.trim() || 'Standard',
      displayInfo: form.displayInfo.trim() || 'N/A',
      specifications: existing?.specifications ?? {
        'Brand Origin':
          form.brandOrigin === 'indian'
            ? 'Indian Brand'
            : `International (${form.brandCountry.trim() || 'Global'})`,
      },
      description: form.description.trim() || `${form.brand.trim()} ${form.name.trim()}`,
      features: existing?.features ?? ['Added via Bharat Gadgets Admin Catalogue Editor'],
      pros: existing?.pros ?? ['Verified admin listing'],
      cons: existing?.cons ?? ['Check seller warranty terms'],
      warranty: form.warranty.trim() || '1 Year Warranty',
      availability: form.availability,
      rating: ratingVal,
      isDemoData: form.isDemoData,
      trending: existing?.trending ?? false,
      bestDeal: Boolean(discountPercent),
      newArrival: true,
      recommendedFor: existing?.recommendedFor ?? ['general'],
    };

    onSaveProduct(nextProduct);
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFeedback(`Saved "${nextProduct.name}" to the live catalogue.`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(products, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bharat-gadgets-catalogue.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin Catalogue Editor"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-bold text-blue-950 dark:text-white">
              Admin Catalogue Editor
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add, edit, or export verified product records. Saved locally and synced with Chartbot.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDefault();
                setEditingId(null);
                setForm(EMPTY_FORM);
                setFeedback('Catalogue reset to default demonstration entries.');
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin editor"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12">
          {/* Add / Edit Form */}
          <form onSubmit={handleSubmit} className="space-y-3 lg:col-span-5">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {editingId ? `Editing ${editingId}` : 'Add New Gadget Entry'}
            </h3>

            {feedback && (
              <p className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-900 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200">
                {feedback}
              </p>
            )}

            <input
              type="text"
              required
              placeholder="Product Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="Brand Name *"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as ProductCategory })
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={form.brandOrigin}
                onChange={(e) => {
                  const origin = e.target.value as BrandOrigin;
                  setForm({
                    ...form,
                    brandOrigin: origin,
                    brandCountry: origin === 'indian' ? 'India' : 'USA',
                  });
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="indian">Indian Brand</option>
                <option value="international">International Brand</option>
              </select>

              <input
                type="text"
                placeholder="Origin Country"
                disabled={form.brandOrigin === 'indian'}
                value={form.brandOrigin === 'indian' ? 'India' : form.brandCountry}
                onChange={(e) => setForm({ ...form, brandCountry: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                required
                min={1}
                placeholder="Price in ₹ *"
                value={form.priceInr}
                onChange={(e) => setForm({ ...form, priceInr: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="number"
                min={1}
                placeholder="Original ₹ (Optional)"
                value={form.originalPriceInr}
                onChange={(e) =>
                  setForm({ ...form, originalPriceInr: e.target.value })
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="RAM (e.g. 8 GB)"
                value={form.ram}
                onChange={(e) => setForm({ ...form, ram: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="text"
                placeholder="Storage (e.g. 256 GB)"
                value={form.storage}
                onChange={(e) => setForm({ ...form, storage: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Battery (e.g. 5000 mAh)"
                value={form.batteryCapacity}
                onChange={(e) =>
                  setForm({ ...form, batteryCapacity: e.target.value })
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="text"
                placeholder="Display (e.g. 6.7-inch AMOLED)"
                value={form.displayInfo}
                onChange={(e) => setForm({ ...form, displayInfo: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <select
                value={form.availability}
                onChange={(e) =>
                  setForm({
                    ...form,
                    availability: e.target.value as ProductAvailability,
                  })
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="In Stock">In Stock</option>
                <option value="Limited Stock">Limited Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
              <input
                type="text"
                placeholder="Warranty"
                value={form.warranty}
                onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                placeholder="Rating (1-5)"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <textarea
              rows={2}
              placeholder="Product Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-950 px-4 text-sm font-semibold text-white hover:bg-blue-900 dark:bg-orange-600 dark:hover:bg-orange-700"
              >
                <Plus className="h-4 w-4" />
                <span>{editingId ? 'Update Listing' : 'Add to Catalogue'}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(EMPTY_FORM);
                  }}
                  className="inline-flex h-10 items-center rounded-lg border border-slate-300 px-3 text-sm font-medium dark:border-slate-700"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Existing Catalogue Entries */}
          <div className="lg:col-span-7">
            <h3 className="font-display mb-3 text-sm font-bold text-slate-900 dark:text-white">
              Catalogue Entries ({products.length})
            </h3>
            <div className="max-h-[460px] divide-y divide-slate-200 overflow-y-auto rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {p.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {p.brand} ·{' '}
                      {p.brandOrigin === 'indian' ? 'Indian Brand' : p.brandCountry} ·{' '}
                      {p.category} ·{' '}
                      <span className="font-mono font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                        {formatInr(p.priceInr)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(p)}
                      aria-label={`Edit ${p.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProduct(p.id)}
                      aria-label={`Delete ${p.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
