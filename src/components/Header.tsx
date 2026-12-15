import {
  Heart,
  Menu,
  Moon,
  Package,
  ShoppingBag,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { DemoUser } from '../types/shop.ts';

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  ordersCount: number;
  isDark: boolean;
  user: DemoUser | null;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenOrders: () => void;
  onOpenAuth: () => void;
  onOpenChat: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Indian Brands', href: '#indian-brands' },
  { label: 'International', href: '#international-brands' },
  { label: 'Compare', href: '#compare' },
  { label: 'Support', href: '#support' },
];

export function Header({
  cartCount,
  wishlistCount,
  ordersCount,
  isDark,
  user,
  onToggleTheme,
  onOpenCart,
  onOpenWishlist,
  onOpenOrders,
  onOpenAuth,
  onOpenChat,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          className="font-display text-xl font-bold tracking-tight text-blue-950 whitespace-nowrap shrink-0 dark:text-white"
        >
          Bharat <span className="text-orange-600 dark:text-orange-400">Gadgets</span>
        </a>

        {/* Zone 2: Single-line navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-950 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Utility & Primary AI Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist with ${wishlistCount} items`}
            title="Wishlist"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-900"
          >
            <Heart className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <span className="tabular-nums hidden sm:inline">{wishlistCount}</span>
          </button>

          <button
            type="button"
            onClick={onOpenOrders}
            aria-label={`Open orders with ${ordersCount} orders`}
            title="My Orders"
            className="hidden h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 sm:inline-flex dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-900"
          >
            <Package className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <span className="tabular-nums">Orders ({ordersCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-900"
          >
            <ShoppingBag className="h-4 w-4 text-blue-900 dark:text-blue-400" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={user ? `Signed in as ${user.name}` : 'Login or sign up'}
            className="hidden h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 sm:inline-flex dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-900"
          >
            <User className="h-4 w-4" />
            <span className="max-w-[96px] truncate">
              {user ? user.name.split(' ')[0] : 'Login'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenChat}
            className="hidden h-10 items-center gap-1.5 rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-700 whitespace-nowrap shrink-0 md:inline-flex"
          >
            <Sparkles className="h-4 w-4" />
            <span>Chartbot</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden dark:border-slate-800 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenOrders();
              }}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              My Orders ({ordersCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth();
              }}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              {user ? `Account (${user.name})` : 'Login / Sign Up'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenChat();
              }}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white"
            >
              <Sparkles className="h-4 w-4" />
              <span>Open Chartbot Shopping Assistant</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
