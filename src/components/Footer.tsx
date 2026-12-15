import type { CatalogueData } from '../types/shop.ts';

interface FooterProps {
  contact: CatalogueData['contact'];
  storeNotice: string;
}

export function Footer({ contact, storeNotice }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-blue-950 py-12 text-slate-200 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <p className="font-display text-lg font-bold text-white">
              Bharat <span className="text-orange-400">Gadgets</span>
            </p>
            <p className="mt-1 text-xs font-medium text-orange-300">
              Discover Indian Brands. Compare Gadgets. Shop Smart.
            </p>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-300">
              {storeNotice}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Explore Bharat Gadgets
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-200">
              <li>
                <a href="#home" className="hover:text-orange-400">
                  Home & Search
                </a>
              </li>
              <li>
                <a href="#indian-brands" className="hover:text-orange-400">
                  Indian-Origin Brands
                </a>
              </li>
              <li>
                <a href="#international-brands" className="hover:text-orange-400">
                  International Brands in India
                </a>
              </li>
              <li>
                <a href="#compare" className="hover:text-orange-400">
                  Compare Gadgets
                </a>
              </li>
              <li>
                <a href="#support" className="hover:text-orange-400">
                  Customer Support
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Customer Care (India)
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-200">
              <li>{contact.storeName}</li>
              <li>{contact.email}</li>
              <li>{contact.phone}</li>
              <li>{contact.hours}</li>
              <li className="text-xs text-slate-400">{contact.address}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-xs text-slate-400">
          © 2026 Bharat Gadgets · Demonstration E-Commerce Storefront for Indian Customers. Prices shown in Indian Rupees (₹).
        </div>
      </div>
    </footer>
  );
}
