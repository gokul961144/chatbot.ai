import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type {
  CartItem,
  DemoUser,
  Order,
  OrderCustomerInfo,
  PaymentMethod,
  Product,
} from '../types/shop.ts';
import { formatInr } from '../utils/shopLogic.ts';
import { ProductVisual } from './ProductVisual.tsx';

export type CartDrawerStep = 'cart' | 'checkout' | 'confirmation';

interface CartDrawerProps {
  isOpen: boolean;
  step: CartDrawerStep;
  items: CartItem[];
  products: Product[];
  user: DemoUser | null;
  lastPlacedOrder: Order | null;
  onStepChange: (step: CartDrawerStep) => void;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (payload: {
    customer: OrderCustomerInfo;
    paymentMethod: PaymentMethod;
    upiId?: string;
  }) => Promise<Order>;
  onOpenOrders: () => void;
}

const INDIAN_STATES = [
  'Karnataka',
  'Maharashtra',
  'Delhi',
  'Tamil Nadu',
  'Telangana',
  'Gujarat',
  'Uttar Pradesh',
  'West Bengal',
  'Rajasthan',
  'Kerala',
  'Andhra Pradesh',
  'Madhya Pradesh',
  'Punjab',
  'Haryana',
  'Bihar',
  'Odisha',
  'Other Indian State / UT',
];

const PAYMENT_OPTIONS: PaymentMethod[] = [
  'Cash on Delivery (COD)',
  'UPI (Pay via UPI ID)',
  'Net Banking',
];

export function CartDrawer({
  isOpen,
  step,
  items,
  products,
  user,
  lastPlacedOrder,
  onStepChange,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
  onOpenOrders,
}: CartDrawerProps) {
  const [fullName, setFullName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Karnataka');
  const [pinCode, setPinCode] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Cash on Delivery (COD)');
  const [upiId, setUpiId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      if (user.phone) setPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const lineItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(
      (x): x is { productId: string; quantity: number; product: Product } => Boolean(x)
    );

  const subtotal = lineItems.reduce(
    (sum, entry) => sum + entry.product.priceInr * entry.quantity,
    0
  );
  const shippingFee = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const total = subtotal + shippingFee;

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    const cleanPin = pinCode.replace(/\D/g, '');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (addressLine.trim().length < 5 || city.trim().length < 2) {
      setError('Please enter your street/house address and city.');
      return;
    }
    if (!/^[1-9]\d{5}$/.test(cleanPin)) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (
      paymentMethod === 'UPI (Pay via UPI ID)' &&
      !/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/.test(upiId.trim())
    ) {
      setError('Please enter a valid UPI ID (e.g. name@okicici).');
      return;
    }

    setSubmitting(true);
    try {
      await onPlaceOrder({
        customer: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: cleanPhone,
          addressLine: addressLine.trim(),
          city: city.trim(),
          state: stateName,
          pinCode: cleanPin,
        },
        paymentMethod,
        upiId: paymentMethod === 'UPI (Pay via UPI ID)' ? upiId.trim() : undefined,
      });
      onStepChange('confirmation');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to place order right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart and Checkout"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' ? (
              <button
                type="button"
                onClick={() => onStepChange('cart')}
                aria-label="Back to cart"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <ShoppingBag className="h-5 w-5 text-blue-950 dark:text-orange-400" />
            )}
            <h2 className="font-display text-lg font-bold text-blue-950 dark:text-white">
              {step === 'cart'
                ? 'Shopping Cart'
                : step === 'checkout'
                ? 'Checkout & Place Order'
                : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* STEP 3: ORDER CONFIRMATION */}
        {step === 'confirmation' && lastPlacedOrder ? (
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
              <p className="font-display mt-3 text-lg font-bold text-slate-900 dark:text-white">
                Order Placed Successfully!
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Your order ID is{' '}
                <strong className="font-mono text-blue-950 dark:text-orange-400">
                  {lastPlacedOrder.id}
                </strong>
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Estimated Delivery: {lastPlacedOrder.estimatedDelivery}
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 p-4 text-xs dark:border-slate-800">
              <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {lastPlacedOrder.customer.fullName} · {lastPlacedOrder.customer.phone}
                  </p>
                  <p className="mt-0.5">
                    {lastPlacedOrder.customer.addressLine}, {lastPlacedOrder.customer.city},{' '}
                    {lastPlacedOrder.customer.state} - {lastPlacedOrder.customer.pinCode}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-slate-100 pt-2.5 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                <CreditCard className="h-4 w-4 shrink-0 text-blue-900 dark:text-blue-400" />
                <span>
                  {lastPlacedOrder.paymentMethod}
                  {lastPlacedOrder.upiId ? ` (${lastPlacedOrder.upiId})` : ''}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Items Ordered
              </p>
              <ul className="mt-2 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {lastPlacedOrder.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <span className="truncate text-slate-700 dark:text-slate-300">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-mono shrink-0 font-semibold text-slate-900 tabular-nums dark:text-white">
                      {formatInr(item.lineTotalInr)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2.5 text-sm font-bold text-blue-950 dark:border-slate-800 dark:text-white">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatInr(lastPlacedOrder.totalInr)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrders();
                }}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-950 text-sm font-semibold text-white hover:bg-blue-900 dark:bg-orange-600 dark:hover:bg-orange-700"
              >
                <Package className="h-4 w-4" />
                <span>View & Track My Orders</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : step === 'checkout' && lineItems.length > 0 ? (
          /* STEP 2: CHECKOUT FORM */
          <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-3.5 overflow-y-auto p-5">
              {error && (
                <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
                  {error}
                </p>
              )}

              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  1. Delivery Details (India)
                </p>
                <div className="mt-2 space-y-2.5">
                  <input
                    type="text"
                    required
                    placeholder="Recipient Full Name *"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="email"
                      required
                      placeholder="Email *"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="10-digit Mobile *"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="House / Flat No., Building, Street *"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="City *"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                    <select
                      aria-label="State"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="PIN Code *"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3.5 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  2. Payment Method
                </p>
                <div className="mt-2 space-y-2">
                  {PAYMENT_OPTIONS.map((option) => (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 text-xs font-medium transition-colors ${
                        paymentMethod === option
                          ? 'border-orange-500 bg-orange-50/70 text-blue-950 dark:bg-orange-950/30 dark:text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === option}
                        onChange={() => setPaymentMethod(option)}
                        className="accent-orange-600"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>

                {paymentMethod === 'UPI (Pay via UPI ID)' && (
                  <div className="mt-2.5">
                    <input
                      type="text"
                      required
                      placeholder="Enter UPI ID (e.g. aarav@okicici)"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      For your security, no UPI PIN or password is requested here.
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Items ({lineItems.reduce((s, i) => s + i.quantity, 0)})</span>
                  <span className="font-mono tabular-nums">{formatInr(subtotal)}</span>
                </div>
                <div className="mt-1 flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Pan-India Delivery</span>
                  <span className="font-mono tabular-nums">
                    {shippingFee === 0 ? 'Free' : formatInr(shippingFee)}
                  </span>
                </div>
                <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-blue-950 dark:border-slate-800 dark:text-white">
                  <span>Order Total</span>
                  <span className="font-mono tabular-nums">{formatInr(total)}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
              >
                {submitting
                  ? 'Placing Order...'
                  : `Place Order · ${formatInr(total)}`}
              </button>
            </div>
          </form>
        ) : (
          /* STEP 1: CART ITEMS */
          <>
            <div className="flex-1 overflow-y-auto p-5">
              {lineItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="font-display mt-4 text-base font-semibold text-slate-900 dark:text-white">
                    Your shopping cart is empty
                  </p>
                  <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                    Explore Indian-origin brands or ask Chartbot Shopping Assistant for
                    gadget recommendations in ₹.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {lineItems.map(({ product, quantity }) => (
                    <li
                      key={product.id}
                      className="flex gap-3.5 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                    >
                      <ProductVisual
                        product={product}
                        className="h-20 w-24 shrink-0 rounded-lg border border-slate-200 dark:border-slate-800"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {product.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`Remove ${product.name}`}
                            className="text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="font-mono mt-0.5 text-sm font-semibold text-blue-950 tabular-nums dark:text-slate-200">
                          {formatInr(product.priceInr)}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, -1)}
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="font-mono min-w-8 text-center text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, 1)}
                              aria-label={`Increase quantity of ${product.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                            Line: {formatInr(product.priceInr * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {lineItems.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                <dl className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <dt>Subtotal</dt>
                    <dd className="font-mono font-medium tabular-nums">
                      {formatInr(subtotal)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <dt>Pan-India Delivery</dt>
                    <dd className="font-mono font-medium tabular-nums">
                      {shippingFee === 0 ? 'Free' : formatInr(shippingFee)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-blue-950 dark:border-slate-800 dark:text-white">
                    <dt>Total Payable</dt>
                    <dd className="font-mono tabular-nums">{formatInr(total)}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => onStepChange('checkout')}
                    className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700"
                  >
                    Proceed to Place Order
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
