export type ProductCategory =
  | 'Smartphones'
  | 'Laptops'
  | 'Smartwatches'
  | 'Earphones'
  | 'Headphones'
  | 'Tablets'
  | 'Bluetooth Speakers'
  | 'Power Banks'
  | 'Chargers'
  | 'Electronics Accessories';

export type BrandOrigin = 'indian' | 'international';

export type ProductAvailability = 'In Stock' | 'Limited Stock' | 'Out of Stock';

export type AudienceTag = 'students' | 'professionals' | 'general';

export interface BrandDirectoryEntry {
  name: string;
  origin: BrandOrigin;
  country: string;
  categories: ProductCategory[];
  summary: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  brandOrigin: BrandOrigin;
  brandCountry: string;
  category: ProductCategory;
  image?: string;
  visualVariant: string;
  accentColor: string;
  priceInr: number;
  originalPriceInr?: number;
  discountPercent?: number;
  ram: string;
  storage: string;
  batteryCapacity: string;
  displayInfo: string;
  specifications: Record<string, string>;
  description: string;
  features: string[];
  pros: string[];
  cons: string[];
  warranty: string;
  availability: ProductAvailability;
  rating?: number;
  isDemoData: boolean;
  trending: boolean;
  bestDeal: boolean;
  newArrival: boolean;
  recommendedFor: AudienceTag[];
}

export interface StorePolicy {
  id: string;
  title: string;
  titleKn: string;
  summary: string;
  summaryKn: string;
  details: string[];
}

export interface TestQuestionItem {
  id: string;
  category?: string;
  topic: string;
  prompt: string;
  sampleAnswer?: string;
}

export interface CatalogueData {
  storeNotice: string;
  categories: ProductCategory[];
  indianBrands: BrandDirectoryEntry[];
  internationalBrands: BrandDirectoryEntry[];
  products: Product[];
  policies: StorePolicy[];
  contact: {
    storeName: string;
    email: string;
    phone: string;
    hours: string;
    address: string;
  };
  testQuestions: TestQuestionItem[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface DemoUser {
  name: string;
  email: string;
  phone?: string;
}

export type ChatLanguage = 'en' | 'kn';

export type PromptPresetId = 'advisor' | 'technical' | 'budget' | 'custom';

export interface PromptConfig {
  presetId: PromptPresetId;
  customInstructions: string;
}

export interface KnowledgeDocument {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  summary: string;
  extractedText: string;
  uploadedAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  mode?: 'gemini' | 'demo';
  matchedProductIds?: string[];
  comparisonProductIds?: [string, string] | [];
  followUpSuggestions?: string[];
  isError?: boolean;
}

export type PaymentMethod =
  | 'Cash on Delivery (COD)'
  | 'UPI (Pay via UPI ID)'
  | 'Net Banking';

export type OrderStatus = 'Confirmed' | 'Cancelled';

export interface OrderCustomerInfo {
  fullName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface OrderLineItem {
  productId: string;
  name: string;
  brand: string;
  brandOrigin: BrandOrigin;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
}

export interface Order {
  id: string;
  items: OrderLineItem[];
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  paymentMethod: PaymentMethod;
  upiId?: string;
  customer: OrderCustomerInfo;
  status: OrderStatus;
  placedAt: number;
  estimatedDelivery: string;
  cancelledAt?: number;
  cancellationReason?: string;
}
