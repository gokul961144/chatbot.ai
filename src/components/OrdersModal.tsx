import {
  CheckCircle2,
  MapPin,
  Package,
  Search,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Order } from '../types/shop.ts';
import { formatInr } from '../utils/shopLogic.ts';

interface OrdersModalProps {
  isOpen: boolean;
  orders: Order[];
  defaultEmail?: string;
  onClose: () => void;
  onCancelOrder: (orderId: string, email: string) => Promise<void>;
  onLookupOrder: (orderId: string, email: string) => Promise<void>;
}

export function OrdersModal({
  isOpen,
  orders,
  defaultEmail,
  onClose,
  onCancelOrder,
  onLookupOrder,
}: OrdersModalProps) {
  const [lookupId, setLookupId] = useState('');
  const [lookupEmail, setLookupEmail] = useState(defaultEmail ?? '');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (defaultEmail && !lookupEmail) {
      setLookupEmail(defaultEmail);
    }
  }, [defaultEmail, lookupEmail]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupMessage(null);
    const id = lookupId.trim().toUpperCase();
    const email = lookupEmail.trim();
    if (!id || !email) {
      setLookupError('Enter both Order ID and customer email to track an order.');
      return;
    }

    setLookupBusy(true);
    try {
      await onLookupOrder(id, email);
      setLookupMessage(`Order ${id} synced from server.`);
      setLookupId('');
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to find that order.');
    } finally {
      setLookupBusy(false);
    }
  };

  const handleConfirmCancel = async (order: Order) => {
    setCancellingId(order.id);
    setLookupError(null);
    try {
      await onCancelOrder(order.id, order.customer.email);
      setConfirmCancelId(null);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to cancel order.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="My Orders"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Package className="h-5 w-5 text-blue-950 dark:text-orange-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-blue-950 dark:text-white">
                My Orders ({orders.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track placed orders, delivery estimates, and cancellations.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close orders window"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Track Existing Order Form */}
          <form
            onSubmit={handleLookup}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60"
          >
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Track Order by Order ID & Email
            </p>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                placeholder="Order ID (e.g. BG-ORD-2026-A1B2C3)"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 uppercase placeholder:normal-case dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="email"
                placeholder="Order Email"
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={lookupBusy}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-blue-950 px-4 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-700"
              >
                <Search className="h-3.5 w-3.5" />
                <span>{lookupBusy ? 'Tracking...' : 'Track'}</span>
              </button>
            </div>
            {lookupError && (
              <p className="mt-2 text-xs text-red-700 dark:text-red-400">{lookupError}</p>
            )}
            {lookupMessage && (
              <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                {lookupMessage}
              </p>
            )}
          </form>

          {orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <Package className="mx-auto h-9 w-9 text-slate-400" />
              <p className="font-display mt-3 text-base font-semibold text-slate-900 dark:text-white">
                No orders placed yet
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Click <strong>Order Now</strong> on any gadget or proceed to checkout from
                your Shopping Cart to place an order.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const isCancelled = order.status === 'Cancelled';
                return (
                  <article
                    key={order.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-blue-950 dark:text-white">
                            {order.id}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              isCancelled
                                ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}
                          >
                            {isCancelled ? (
                              <XCircle className="h-3 w-3" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3" />
                            )}
                            <span>{order.status}</span>
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Placed on{' '}
                          {new Date(order.placedAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}{' '}
                          · {order.paymentMethod}
                          {order.upiId ? ` (${order.upiId})` : ''}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Total Paid / Payable
                        </p>
                        <p className="font-mono text-base font-bold text-blue-950 tabular-nums dark:text-white">
                          {formatInr(order.totalInr)}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-3 divide-y divide-slate-100 text-sm dark:divide-slate-800">
                      {order.items.map((item) => (
                        <li
                          key={`${order.id}-${item.productId}`}
                          className="flex items-center justify-between gap-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {item.brand} · Qty {item.quantity} ×{' '}
                              {formatInr(item.unitPriceInr)}
                            </p>
                          </div>
                          <span className="font-mono shrink-0 text-xs font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                            {formatInr(item.lineTotalInr)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-col justify-between gap-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 sm:flex-row sm:items-center dark:bg-slate-900 dark:text-slate-300">
                      <div className="space-y-1">
                        <p className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-orange-400" />
                          <span>
                            {order.customer.fullName} · {order.customer.phone} ·{' '}
                            {order.customer.addressLine}, {order.customer.city},{' '}
                            {order.customer.state} - {order.customer.pinCode}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Truck className="h-3.5 w-3.5 shrink-0 text-blue-900 dark:text-blue-400" />
                          <span>
                            {isCancelled
                              ? `Cancelled${
                                  order.cancelledAt
                                    ? ` on ${new Date(order.cancelledAt).toLocaleDateString('en-IN')}`
                                    : ''
                                }`
                              : `Estimated Delivery: ${order.estimatedDelivery}`}
                          </span>
                        </p>
                      </div>

                      {!isCancelled && (
                        <div className="shrink-0">
                          {confirmCancelId === order.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={cancellingId === order.id}
                                onClick={() => handleConfirmCancel(order)}
                                className="inline-flex h-8 items-center rounded-md bg-red-600 px-2.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                {cancellingId === order.id
                                  ? 'Cancelling...'
                                  : 'Confirm Cancel'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="inline-flex h-8 items-center rounded-md border border-slate-300 px-2.5 text-xs font-medium dark:border-slate-700"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(order.id)}
                              className="inline-flex h-8 items-center rounded-md border border-red-300 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:bg-slate-950 dark:text-red-300 dark:hover:bg-red-950/40"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
