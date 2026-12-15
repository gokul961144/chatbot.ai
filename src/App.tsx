import { Settings2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import catalogueJson from './data/products.json';
import { AdminCatalogueModal } from './components/AdminCatalogueModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import type { CartDrawerStep } from './components/CartDrawer.tsx';
import { ChatbotWidget } from './components/ChatbotWidget.tsx';
import { ComparisonSection } from './components/ComparisonSection.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { OrdersModal } from './components/OrdersModal.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { SupportSection } from './components/SupportSection.tsx';
import { WishlistDrawer } from './components/WishlistDrawer.tsx';
import type {
  BrandOrigin,
  CartItem,
  CatalogueData,
  ChatLanguage,
  ChatMessage,
  DemoUser,
  KnowledgeDocument,
  Order,
  OrderCustomerInfo,
  PaymentMethod,
  Product,
  ProductAvailability,
  ProductCategory,
  PromptConfig,
} from './types/shop.ts';
import {
  WELCOME_MESSAGE_EN,
  WELCOME_MESSAGE_KN,
  sanitizeChatMessageText,
} from './utils/shopLogic.ts';

const defaultCatalogue = catalogueJson as unknown as CatalogueData;

const CART_STORAGE_KEY = 'bharat_gadgets_cart_v1';
const WISHLIST_STORAGE_KEY = 'bharat_gadgets_wishlist_v1';
const CHAT_STORAGE_KEY = 'bharat_gadgets_chat_v1';
const THEME_STORAGE_KEY = 'bharat_gadgets_theme_v1';
const USER_STORAGE_KEY = 'bharat_gadgets_user_v1';
const PRODUCTS_STORAGE_KEY = 'bharat_gadgets_products_v1';
const ORDERS_STORAGE_KEY = 'bharat_gadgets_orders_v1';
const PROMPT_STORAGE_KEY = 'bharat_gadgets_prompt_v1';
const DOCS_STORAGE_KEY = 'bharat_gadgets_docs_v1';

type ShelfTab = 'trending' | 'deals' | 'new';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function createWelcomeMessage(lang: ChatLanguage): ChatMessage {
  return {
    id: makeId('welcome'),
    role: 'assistant',
    text: lang === 'kn' ? WELCOME_MESSAGE_KN : WELCOME_MESSAGE_EN,
    timestamp: Date.now(),
  };
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed as Product[];
        }
      }
    } catch {
      // ignore
    }
    return defaultCatalogue.products;
  });

  const [promoVisible, setPromoVisible] = useState(true);
  const [shelfTab, setShelfTab] = useState<ShelfTab>('trending');

  // Search & Advanced Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [originFilter, setOriginFilter] = useState<BrandOrigin | 'all'>('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<ProductAvailability | 'All'>('All');
  const [minRating, setMinRating] = useState<string>('0');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Cart, Wishlist, Auth, Admin
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [user, setUser] = useState<DemoUser | null>(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DemoUser) : null;
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Order[]) : [];
    } catch {
      return [];
    }
  });
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [cartStep, setCartStep] = useState<CartDrawerStep>('cart');
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [compareIds, setCompareIds] = useState<[string, string]>([
    defaultCatalogue.products[0].id,
    defaultCatalogue.products[1].id,
  ]);

  // Chartbot Chat
  const [chatOpen, setChatOpen] = useState(false);
  const [chatLanguage, setChatLanguage] = useState<ChatLanguage>('en');
  const [chatLoading, setChatLoading] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [promptConfig, setPromptConfig] = useState<PromptConfig>(() => {
    try {
      const raw = localStorage.getItem(PROMPT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PromptConfig>;
        if (
          parsed &&
          (parsed.presetId === 'advisor' ||
            parsed.presetId === 'technical' ||
            parsed.presetId === 'budget' ||
            parsed.presetId === 'custom')
        ) {
          return {
            presetId: parsed.presetId,
            customInstructions:
              typeof parsed.customInstructions === 'string'
                ? parsed.customInstructions.slice(0, 500)
                : '',
          };
        }
      }
    } catch {
      // ignore
    }
    return { presetId: 'advisor', customInstructions: '' };
  });
  const [knowledgeDocs, setKnowledgeDocs] = useState<KnowledgeDocument[]>(() => {
    try {
      const raw = localStorage.getItem(DOCS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          return parsed
            .filter(
              (d): d is KnowledgeDocument =>
                Boolean(d) &&
                typeof d === 'object' &&
                typeof (d as KnowledgeDocument).id === 'string' &&
                typeof (d as KnowledgeDocument).fileName === 'string' &&
                typeof (d as KnowledgeDocument).extractedText === 'string'
            )
            .slice(0, 5);
        }
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (m): m is ChatMessage =>
              Boolean(m) &&
              typeof m === 'object' &&
              typeof (m as ChatMessage).id === 'string' &&
              ((m as ChatMessage).role === 'user' || (m as ChatMessage).role === 'assistant') &&
              typeof (m as ChatMessage).text === 'string'
          );
          if (valid.length > 0) {
            return valid.map((m) => ({
              ...m,
              text: sanitizeChatMessageText(
                m.text
                  .replace(/Bharat AI Shopping Assistant/g, 'Chartbot Shopping Assistant')
                  .replace(/ಭಾರತ AI ಶಾಪಿಂಗ್ ಸಹಾಯಕಕ್ಕೆ/g, 'Chartbot ಶಾಪಿಂಗ್ ಸಹಾಯಕಕ್ಕೆ')
                  .replace(/Bharat AI/g, 'Chartbot')
              ),
            }));
          }
        }
      }
    } catch {
      // ignore
    }
    return [createWelcomeMessage('en')];
  });
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders.slice(0, 50)));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(PROMPT_STORAGE_KEY, JSON.stringify(promptConfig));
    } catch {
      // ignore
    }
  }, [promptConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(knowledgeDocs.slice(0, 5)));
    } catch {
      // ignore
    }
  }, [knowledgeDocs]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        setGeminiConfigured(Boolean(data.geminiConfigured));
      })
      .catch(() => setGeminiConfigured(false));
  }, []);

  useEffect(() => {
    if (orders.length === 0) return;
    const entries = orders.slice(0, 25).map((o) => ({
      id: o.id,
      email: o.customer.email,
    }));
    fetch('/api/orders/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entries }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { orders?: Order[] } | null) => {
        if (!data?.orders || data.orders.length === 0) return;
        const byId = new Map(data.orders.map((o) => [o.id, o]));
        setOrders((prev) => prev.map((existing) => byId.get(existing.id) ?? existing));
      })
      .catch(() => {
        // ignore background refresh errors
      });
    // sync once on mount for persisted orders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const availableBrands = useMemo(() => {
    const names = Array.from(new Set(products.map((p) => p.brand)));
    return names.sort((a, b) => a.localeCompare(b));
  }, [products]);

  const shelfProducts = useMemo(() => {
    if (shelfTab === 'deals') return products.filter((p) => p.bestDeal).slice(0, 3);
    if (shelfTab === 'new') return products.filter((p) => p.newArrival).slice(0, 3);
    return products.filter((p) => p.trending).slice(0, 3);
  }, [products, shelfTab]);

  const internationalProducts = useMemo(
    () => products.filter((p) => p.brandOrigin === 'international'),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minP = minPrice ? Number(minPrice) : null;
    const maxP = maxPrice ? Number(maxPrice) : null;
    const minR = Number(minRating) || 0;

    let list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
      if (originFilter !== 'all' && p.brandOrigin !== originFilter) return false;
      if (availabilityFilter !== 'All' && p.availability !== availabilityFilter) return false;
      if (minP !== null && Number.isFinite(minP) && p.priceInr < minP) return false;
      if (maxP !== null && Number.isFinite(maxP) && p.priceInr > maxP) return false;
      if (minR > 0 && (typeof p.rating !== 'number' || p.rating < minR)) return false;

      if (q) {
        const hay = `${p.id} ${p.name} ${p.brand} ${p.brandCountry} ${p.category} ${p.ram} ${p.storage} ${p.batteryCapacity} ${p.displayInfo} ${p.priceInr} ${p.description} ${Object.values(
          p.specifications
        ).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.priceInr - b.priceInr);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.priceInr - a.priceInr);
    } else if (sortBy === 'rating-desc') {
      list = [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else {
      list = [...list].sort(
        (a, b) =>
          Number(b.brandOrigin === 'indian') - Number(a.brandOrigin === 'indian') ||
          Number(b.trending) - Number(a.trending)
      );
    }

    return list;
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedBrand,
    originFilter,
    minPrice,
    maxPrice,
    availabilityFilter,
    minRating,
    sortBy,
  ]);

  const handleAddToCart = (product: Product) => {
    if (product.availability === 'Out of Stock') return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  const handleOrderNow = (product: Product) => {
    if (product.availability === 'Out of Stock') return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) return prev;
      return [...prev, { productId: product.id, quantity: 1 }];
    });
    setCartStep('checkout');
    setCartOpen(true);
  };

  const handlePlaceOrder = async (payload: {
    customer: OrderCustomerInfo;
    paymentMethod: PaymentMethod;
    upiId?: string;
  }): Promise<Order> => {
    const itemsPayload = cart
      .map((entry) => {
        const prod = products.find((p) => p.id === entry.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          quantity: entry.quantity,
          name: prod.name,
          brand: prod.brand,
          brandOrigin: prod.brandOrigin,
          priceInr: prod.priceInr,
        };
      })
      .filter(Boolean);

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: itemsPayload,
        customer: payload.customer,
        paymentMethod: payload.paymentMethod,
        upiId: payload.upiId,
      }),
    });

    const data = (await res.json()) as { order?: Order; error?: string };
    if (!res.ok || !data.order) {
      throw new Error(data.error || `Unable to place order (HTTP ${res.status}).`);
    }

    const placed = data.order;
    setOrders((prev) => [placed, ...prev.filter((o) => o.id !== placed.id)]);
    setLastPlacedOrder(placed);
    setCart([]);
    return placed;
  };

  const handleLookupOrder = async (orderId: string, email: string) => {
    const res = await fetch('/api/orders/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, email }),
    });
    const data = (await res.json()) as { orders?: Order[]; error?: string };
    if (!res.ok || !data.orders || data.orders.length === 0) {
      throw new Error(data.error || 'No matching order found.');
    }
    const found = data.orders[0];
    setOrders((prev) => {
      const rest = prev.filter((o) => o.id !== found.id);
      return [found, ...rest];
    });
  };

  const handleCancelOrder = async (orderId: string, email: string) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json()) as { order?: Order; error?: string };
    if (!res.ok || !data.order) {
      throw new Error(data.error || 'Unable to cancel order.');
    }
    const updated = data.order;
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlist((prev) =>
      prev.includes(product.id)
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id]
    );
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleToggleCompare = (product: Product) => {
    setCompareIds((prev) => {
      if (prev[0] === product.id || prev[1] === product.id) return prev;
      return [prev[1], product.id];
    });
  };

  const handleSetComparisonPair = (ids: [string, string]) => {
    setCompareIds(ids);
    document.getElementById('compare')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSaveAdminProduct = (next: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === next.id);
      return exists
        ? prev.map((p) => (p.id === next.id ? next : p))
        : [next, ...prev];
    });
  };

  const handleDeleteAdminProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleUploadKnowledgeDoc = async (file: File) => {
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const maxBytes = isPdf ? 4 * 1024 * 1024 : 300 * 1024;
    if (file.size > maxBytes) {
      throw new Error(
        isPdf
          ? 'PDF files must be 4 MB or smaller.'
          : 'Text documents must be 300 KB or smaller.'
      );
    }

    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') {
          reject(new Error('Could not read the selected file.'));
          return;
        }
        const commaIdx = reader.result.indexOf(',');
        resolve(commaIdx >= 0 ? reader.result.slice(commaIdx + 1) : reader.result);
      };
      reader.onerror = () => reject(new Error('Failed to read file from disk.'));
      reader.readAsDataURL(file);
    });

    const res = await fetch('/api/knowledge/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: file.name,
        mimeType: file.type,
        contentBase64: base64Data,
      }),
    });
    const data = (await res.json()) as {
      document?: KnowledgeDocument;
      error?: string;
    };
    if (!res.ok || !data.document) {
      throw new Error(data.error || `Failed to process document (HTTP ${res.status}).`);
    }

    const uploadedDoc = data.document;
    setKnowledgeDocs((prev) => [uploadedDoc, ...prev.filter((d) => d.fileName !== uploadedDoc.fileName)].slice(0, 5));
  };

  const handleRemoveKnowledgeDoc = (docId: string) => {
    setKnowledgeDocs((prev) => prev.filter((d) => d.id !== docId));
  };

  const sendChatMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || chatLoading) return;

    const historyForApi = messagesRef.current
      .filter((m) => !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    const userMsg: ChatMessage = {
      id: makeId('user'),
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 35000);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          language: chatLanguage,
          history: historyForApi,
          products,
          promptConfig,
          knowledgeDocs,
        }),
      });

      const rawBody = await res.text();
      let data: {
        mode?: 'gemini' | 'demo';
        reply?: unknown;
        matchedProductIds?: unknown;
        comparisonProductIds?: unknown;
        followUpSuggestions?: unknown;
        error?: unknown;
      } = {};

      if (rawBody) {
        try {
          data = JSON.parse(rawBody);
        } catch {
          throw new Error(
            res.ok
              ? 'Received an unexpected response format from Chartbot.'
              : `Chartbot service returned an error (HTTP ${res.status}). Please try again.`
          );
        }
      }

      if (!res.ok) {
        const errMessage =
          typeof data.error === 'string' && data.error.trim()
            ? data.error
            : `Unable to reach Chartbot (HTTP ${res.status}).`;
        throw new Error(errMessage);
      }

      if (data.mode === 'demo') setGeminiConfigured(false);
      if (data.mode === 'gemini') setGeminiConfigured(true);

      const replyText =
        typeof data.reply === 'string'
          ? sanitizeChatMessageText(data.reply)
          : '';
      const matchedProductIds = Array.isArray(data.matchedProductIds)
        ? data.matchedProductIds.filter((id): id is string => typeof id === 'string')
        : [];
      const rawCompare = Array.isArray(data.comparisonProductIds)
        ? data.comparisonProductIds
            .filter((id): id is string => typeof id === 'string')
            .slice(0, 2)
        : [];
      const comparisonProductIds: [string, string] | [] =
        rawCompare.length === 2 ? [rawCompare[0], rawCompare[1]] : [];
      const followUpSuggestions = Array.isArray(data.followUpSuggestions)
        ? data.followUpSuggestions.filter((s): s is string => typeof s === 'string')
        : [];

      const aiMsg: ChatMessage = {
        id: makeId('assistant'),
        role: 'assistant',
        text: replyText || 'Sorry, I could not generate a response.',
        timestamp: Date.now(),
        mode: data.mode,
        matchedProductIds,
        comparisonProductIds,
        followUpSuggestions,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      const errText = isTimeout
        ? 'Chartbot took too long to respond. Please retry your message.'
        : err instanceof Error
        ? err.message
        : 'Network error connecting to Chartbot Shopping Assistant.';
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('err'),
          role: 'assistant',
          text: errText,
          timestamp: Date.now(),
          isError: true,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setChatLoading(false);
    }
  };

  const handleOpenChatWithPrompt = (prompt?: string) => {
    setChatOpen(true);
    if (prompt) sendChatMessage(prompt);
  };

  const scrollToCatalogue = () => {
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setOriginFilter('all');
    setMinPrice('');
    setMaxPrice('');
    setAvailabilityFilter('All');
    setMinRating('0');
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedCategory !== 'All' ||
    selectedBrand !== 'All' ||
    originFilter !== 'all' ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    availabilityFilter !== 'All' ||
    minRating !== '0';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Slim Dismissible Promo Strip */}
      {promoVisible && (
        <div className="border-b border-blue-900 bg-blue-950 px-4 py-2 text-xs text-slate-100 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <p className="truncate">
              <strong className="font-semibold text-orange-400">Bharat Gadgets:</strong>{' '}
              Discover Indian Brands · Compare Gadgets · Shop Smart · Pan-India demo delivery free above ₹999
            </p>
            <button
              type="button"
              onClick={() => setPromoVisible(false)}
              aria-label="Dismiss announcement"
              className="shrink-0 text-slate-300 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <Header
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        ordersCount={orders.length}
        isDark={isDark}
        user={user}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenCart={() => {
          setCartStep('cart');
          setCartOpen(true);
        }}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenChat={() => setChatOpen(true)}
      />

      <main>
        <HeroSection
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={scrollToCatalogue}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            scrollToCatalogue();
          }}
          onSelectProduct={(prod) => setSelectedProduct(prod)}
          onOpenChat={handleOpenChatWithPrompt}
          categories={defaultCatalogue.categories}
          products={products}
        />

        {/* Indian-Origin Brands Directory Section */}
        <section
          id="indian-brands"
          className="border-b border-slate-200 bg-slate-50 py-12 dark:border-slate-800 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wide text-orange-600 dark:text-orange-400">
                  Origin: India
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-blue-950 dark:text-white">
                  Indian-Origin Electronics Brands
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                  Click any Indian brand to view valid catalogue listings. Brands without
                  current entries can be populated via the Admin Catalogue Editor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOriginFilter('indian');
                  setSelectedBrand('All');
                  scrollToCatalogue();
                }}
                className="text-sm font-semibold text-blue-950 hover:text-orange-600 whitespace-nowrap shrink-0 dark:text-orange-400"
              >
                Filter all Indian brands →
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {defaultCatalogue.indianBrands.map((brand) => {
                const count = products.filter(
                  (p) => p.brand.toLowerCase() === brand.name.toLowerCase()
                ).length;
                return (
                  <button
                    key={brand.name}
                    type="button"
                    onClick={() => {
                      setOriginFilter('indian');
                      setSelectedBrand(count > 0 ? brand.name : 'All');
                      setSelectedCategory('All');
                      if (count === 0) setSearchQuery(brand.name);
                      scrollToCatalogue();
                    }}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-orange-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-orange-500"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-blue-950 dark:text-white">
                          {brand.name}
                        </span>
                        <span className="font-mono text-[11px] font-medium text-orange-600 tabular-nums dark:text-orange-400">
                          {count > 0 ? `${count} listed` : '0 listed'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {brand.categories.join(' · ')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Trending Gadgets / Best Deals / New Arrivals Shelf */}
        <section className="border-b border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wide text-orange-600 dark:text-orange-400">
                  Curated Collections
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-blue-950 dark:text-white">
                  {shelfTab === 'trending'
                    ? 'Trending Gadgets'
                    : shelfTab === 'deals'
                    ? 'Best Deals'
                    : 'New Arrivals'}
                </h2>
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900">
                {(
                  [
                    ['trending', 'Trending Gadgets'],
                    ['deals', 'Best Deals'],
                    ['new', 'New Arrivals'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setShelfTab(key)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      shelfTab === key
                        ? 'bg-blue-950 text-white dark:bg-orange-600'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {shelfProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isCompared={compareIds.includes(product.id)}
                  isWishlisted={wishlist.includes(product.id)}
                  justAdded={justAddedId === product.id}
                  onViewDetails={setSelectedProduct}
                  onAddToCart={handleAddToCart}
                  onOrderNow={handleOrderNow}
                  onToggleCompare={handleToggleCompare}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Full Search, 10 Categories & Advanced Filter Catalogue */}
        <section id="catalogue" className="py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wide text-orange-600 dark:text-orange-400">
                  Full Demonstration Catalogue
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl dark:text-white">
                  Search & filter across 10 categories
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <Settings2 className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <span>Admin Catalogue Editor</span>
              </button>
            </div>

            {/* 10 Category Tabs */}
            <div className="mt-6 flex flex-wrap gap-1.5 border-t border-slate-200 pt-4 dark:border-slate-800">
              {(['All', ...defaultCatalogue.categories] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-blue-950 text-white dark:bg-orange-600'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Advanced Multi-Filter Toolbar */}
            <div className="mt-4 grid grid-cols-2 gap-3 border-b border-slate-200 pb-5 sm:grid-cols-3 lg:grid-cols-7 dark:border-slate-800">
              <select
                aria-label="Filter by brand origin"
                value={originFilter}
                onChange={(e) => setOriginFilter(e.target.value as BrandOrigin | 'all')}
                className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="all">Origin: All Brands</option>
                <option value="indian">Indian Brands Only</option>
                <option value="international">International Only</option>
              </select>

              <select
                aria-label="Filter by brand"
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="All">Brand: All</option>
                {availableBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={0}
                placeholder="Min ₹"
                aria-label="Minimum price in rupees"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              />

              <input
                type="number"
                min={0}
                placeholder="Max ₹"
                aria-label="Maximum price in rupees"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              />

              <select
                aria-label="Filter by availability"
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(e.target.value as ProductAvailability | 'All')
                }
                className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="All">Availability: All</option>
                <option value="In Stock">In Stock</option>
                <option value="Limited Stock">Limited Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>

              <select
                aria-label="Filter by minimum rating"
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="0">Rating: Any</option>
                <option value="4.0">4.0★ & above</option>
                <option value="4.3">4.3★ & above</option>
                <option value="4.5">4.5★ & above</option>
              </select>

              <select
                aria-label="Sort gadgets"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="featured">Sort: Indian & Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Highest Rated</option>
              </select>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <p className="tabular-nums">
                Showing {filteredProducts.length} of {products.length} valid catalogue listings
                {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ''}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="font-semibold text-orange-600 hover:underline dark:text-orange-400"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  No matching gadgets found in the current catalogue
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Clear your filters, ask Chartbot for alternatives, or add a listing via Admin Catalogue Editor.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex h-10 items-center rounded-lg border border-slate-300 px-4 text-sm font-medium dark:border-slate-700"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenChatWithPrompt(
                        searchQuery
                          ? `Help me find gadgets matching ${searchQuery}`
                          : 'Show me affordable Indian brand gadgets'
                      )
                    }
                    className="inline-flex h-10 items-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700"
                  >
                    Ask Chartbot
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isCompared={compareIds.includes(product.id)}
                    isWishlisted={wishlist.includes(product.id)}
                    justAdded={justAddedId === product.id}
                    onViewDetails={setSelectedProduct}
                    onAddToCart={handleAddToCart}
                    onOrderNow={handleOrderNow}
                    onToggleCompare={handleToggleCompare}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Dedicated International Brands Available in India Section */}
        <section
          id="international-brands"
          className="border-t border-slate-200 bg-slate-50 py-14 dark:border-slate-800 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wide text-blue-900 dark:text-blue-400">
                  Global Manufacturers Sold in India
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl dark:text-white">
                  International Brands Available in India
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                  These brands operate and sell across India but originate outside India
                  (South Korea, USA, China, and Taiwan). Bharat Gadgets labels them
                  separately from Indian-origin brands.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOriginFilter('international');
                  setSelectedBrand('All');
                  scrollToCatalogue();
                }}
                className="text-sm font-semibold text-blue-950 hover:text-orange-600 whitespace-nowrap shrink-0 dark:text-blue-400"
              >
                Filter international listings →
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {defaultCatalogue.internationalBrands.map((brand) => {
                const count = products.filter(
                  (p) => p.brand.toLowerCase() === brand.name.toLowerCase()
                ).length;
                return (
                  <button
                    key={brand.name}
                    type="button"
                    onClick={() => {
                      setOriginFilter('international');
                      setSelectedBrand(count > 0 ? brand.name : 'All');
                      setSelectedCategory('All');
                      if (count === 0) setSearchQuery(brand.name);
                      scrollToCatalogue();
                    }}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-blue-900 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {brand.name}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                        {brand.country}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {count > 0 ? `${count} demo listing(s)` : 'Directory entry'}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {internationalProducts.slice(0, 6).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isCompared={compareIds.includes(product.id)}
                  isWishlisted={wishlist.includes(product.id)}
                  justAdded={justAddedId === product.id}
                  onViewDetails={setSelectedProduct}
                  onAddToCart={handleAddToCart}
                  onOrderNow={handleOrderNow}
                  onToggleCompare={handleToggleCompare}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          </div>
        </section>

        <ComparisonSection
          products={products}
          selectedIds={compareIds}
          onSelectId={(slot, id) =>
            setCompareIds((prev) =>
              slot === 0 ? [id, prev[1]] : [prev[0], id]
            )
          }
          onAddToCart={handleAddToCart}
          onAskAiCompare={(a, b) =>
            handleOpenChatWithPrompt(`Compare ${a.name} and ${b.name}`)
          }
        />

        <SupportSection
          policies={defaultCatalogue.policies}
          testQuestions={defaultCatalogue.testQuestions}
          onRunTestPrompt={(prompt) => handleOpenChatWithPrompt(prompt)}
        />
      </main>

      <Footer
        contact={defaultCatalogue.contact}
        storeNotice={defaultCatalogue.storeNotice}
      />

      <ProductDetailModal
        product={selectedProduct}
        isCompared={selectedProduct ? compareIds.includes(selectedProduct.id) : false}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        justAdded={selectedProduct ? justAddedId === selectedProduct.id : false}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onOrderNow={handleOrderNow}
        onToggleCompare={handleToggleCompare}
        onToggleWishlist={handleToggleWishlist}
        onAskAi={(prompt) => handleOpenChatWithPrompt(prompt)}
      />

      <CartDrawer
        isOpen={cartOpen}
        step={cartStep}
        items={cart}
        products={products}
        user={user}
        lastPlacedOrder={lastPlacedOrder}
        onStepChange={setCartStep}
        onClose={() => {
          setCartOpen(false);
          setCartStep('cart');
        }}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onPlaceOrder={handlePlaceOrder}
        onOpenOrders={() => setOrdersOpen(true)}
      />

      <OrdersModal
        isOpen={ordersOpen}
        orders={orders}
        defaultEmail={user?.email}
        onClose={() => setOrdersOpen(false)}
        onCancelOrder={handleCancelOrder}
        onLookupOrder={handleLookupOrder}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        wishlistIds={wishlist}
        products={products}
        onClose={() => setWishlistOpen(false)}
        onRemoveWishlist={(id) => setWishlist((prev) => prev.filter((x) => x !== id))}
        onAddToCart={handleAddToCart}
        onViewProduct={(prod) => setSelectedProduct(prod)}
      />

      <AuthModal
        isOpen={authOpen}
        user={user}
        onClose={() => setAuthOpen(false)}
        onLogin={setUser}
        onLogout={() => setUser(null)}
      />

      <AdminCatalogueModal
        isOpen={adminOpen}
        products={products}
        categories={defaultCatalogue.categories}
        onClose={() => setAdminOpen(false)}
        onSaveProduct={handleSaveAdminProduct}
        onDeleteProduct={handleDeleteAdminProduct}
        onResetDefault={() => setProducts(defaultCatalogue.products)}
      />

      <ChatbotWidget
        isOpen={chatOpen}
        onToggleOpen={setChatOpen}
        messages={messages}
        isLoading={chatLoading}
        language={chatLanguage}
        onLanguageChange={(lang) => {
          setChatLanguage(lang);
          if (messages.length === 1 && messages[0].role === 'assistant') {
            setMessages([createWelcomeMessage(lang)]);
          }
        }}
        geminiConfigured={geminiConfigured}
        products={products}
        wishlistIds={wishlist}
        promptConfig={promptConfig}
        onChangePromptConfig={setPromptConfig}
        knowledgeDocs={knowledgeDocs}
        onUploadKnowledgeDoc={handleUploadKnowledgeDoc}
        onRemoveKnowledgeDoc={handleRemoveKnowledgeDoc}
        onSendMessage={sendChatMessage}
        onClearChat={() => setMessages([createWelcomeMessage(chatLanguage)])}
        onViewProduct={(prod) => setSelectedProduct(prod)}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
        onSetComparisonPair={handleSetComparisonPair}
      />
    </div>
  );
}
