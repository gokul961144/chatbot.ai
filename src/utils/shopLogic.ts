import type {
  CatalogueData,
  ChatLanguage,
  ChatMessage,
  KnowledgeDocument,
  Product,
  PromptConfig,
  PromptPresetId,
} from '../types/shop.ts';

export const PROMPT_PRESETS: Record<
  PromptPresetId,
  { label: string; description: string; instruction: string }
> = {
  advisor: {
    label: 'Friendly Shopping Advisor',
    description: 'Balanced Indian English guidance covering value, warranty, and brand origin.',
    instruction:
      'Be warm, polite, and practical like an Indian electronics store advisor. Highlight value-for-money, brand origin, and warranty clearly.',
  },
  technical: {
    label: 'Concise Tech Expert',
    description: 'Spec-first breakdown covering RAM, storage, battery, display, and ports.',
    instruction:
      'Lead with exact technical specifications (RAM, storage, battery capacity/wattage, display panel, ports) and objective pros/cons in crisp bullet points.',
  },
  budget: {
    label: 'Budget & Value Hunter',
    description: 'Prioritizes lowest INR prices, discounts, and top-value Indian-origin gadgets.',
    instruction:
      'Prioritize the most affordable options in INR (₹), highlight discount percentages, and recommend high-value Indian-origin alternatives first.',
  },
  custom: {
    label: 'Custom Instructions',
    description: 'Tailor Chartbot’s tone, formatting, or shopping rules in your own words.',
    instruction: '',
  },
};

export const WELCOME_MESSAGE_EN = `Namaste! Welcome to **Chartbot Shopping Assistant** for Bharat Gadgets.

I can assist you across **6 core services**:
- **Product Search:** Find gadgets by name, brand, or category.
- **Recommendations:** Pick gadgets by INR (₹) budget or use case (students, professionals, travel, fitness).
- **Product Details:** Check RAM, storage, battery, display, warranty & stock.
- **Side-by-Side Comparisons:** Compare any two gadgets with pros & cons.
- **Brand Origin Clarity:** Distinguish Indian-origin brands from International brands.
- **Orders & Store Support:** Checkout, delivery timelines, 7-day returns & cancellation.

What gadget are you looking for today?`;

export const WELCOME_MESSAGE_KN = `ನಮಸ್ಕಾರ! **Chartbot ಶಾಪಿಂಗ್ ಸಹಾಯಕಕ್ಕೆ** ಸ್ವಾಗತ (Bharat Gadgets).

ನಾನು ನಿಮಗೆ **6 ಪ್ರಮುಖ ಸೇವೆಗಳಲ್ಲಿ** ಸಹಾಯ ಮಾಡಬಲ್ಲೆ:
- **ಉತ್ಪನ್ನ ಹುಡುಕಾಟ:** ಹೆಸರು, ಬ್ರ್ಯಾಂಡ್ ಅಥವಾ ವರ್ಗದ ಮೂಲಕ ಗ್ಯಾಜೆಟ್ ಹುಡುಕಿ.
- **ಶಿಫಾರಸುಗಳು:** ₹ ಬಜೆಟ್ ಅಥವಾ ಅಗತ್ಯಕ್ಕೆ ತಕ್ಕ ಸಲಹೆ ಪಡೆಯಿರಿ.
- **ಉತ್ಪನ್ನ ವಿವರಗಳು:** RAM, ಸ್ಟೋರೇಜ್, ಬ್ಯಾಟರಿ ಮತ್ತು ವಾರಂಟಿ ಪರಿಶೀಲಿಸಿ.
- **ಹೋಲಿಕೆ:** ಎರಡು ಗ್ಯಾಜೆಟ್‌ಗಳನ್ನು ಪಕ್ಕಪಕ್ಕದಲ್ಲಿ ಹೋಲಿಸಿ.
- **ಬ್ರ್ಯಾಂಡ್ ಮೂಲ:** ಭಾರತೀಯ ಮತ್ತು ಅಂತರರಾಷ್ಟ್ರೀಯ ಬ್ರ್ಯಾಂಡ್‌ಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಯಿರಿ.
- **ಆರ್ಡರ್ ಮತ್ತು ಬೆಂಬಲ:** ವಿತರಣೆ, 7-ದಿನಗಳ ವಾಪಸಾತಿ ಮತ್ತು ರದ್ದತಿ ಮಾಹಿತಿ.

ಇಂದು ನೀವು ಯಾವ ಗ್ಯಾಜೆಟ್ ಹುಡುಕುತ್ತಿದ್ದೀರಿ?`;

export const FALLBACK_MESSAGE_EN =
  "Sorry, I couldn't understand your question. Please ask me about Indian brands, gadgets, prices in ₹, product comparisons, or store support.";

export const FALLBACK_MESSAGE_KN =
  'ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಭಾರತೀಯ ಬ್ರ್ಯಾಂಡ್‌ಗಳು, ಗ್ಯಾಜೆಟ್‌ಗಳು, ₹ ಬೆಲೆಗಳು, ಹೋಲಿಕೆಗಳು ಅಥವಾ ಸ್ಟೋರ್ ಬೆಂಬಲದ ಬಗ್ಗೆ ಕೇಳಿ.';

export const CLOSING_MESSAGE_EN =
  'Thank you for shopping with Bharat Gadgets and Chartbot Shopping Assistant. Have a wonderful day!';

export const CLOSING_MESSAGE_KN =
  'Bharat Gadgets ಜೊತೆ ಶಾಪಿಂಗ್ ಮಾಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ದಿನ ಶುಭವಾಗಿರಲಿ!';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildComparisonSummary(a: Product, b: Product): string {
  const diff = Math.abs(a.priceInr - b.priceInr);
  const cheaper = a.priceInr <= b.priceInr ? a : b;
  const pricier = a.priceInr <= b.priceInr ? b : a;
  const originA = a.brandOrigin === 'indian' ? 'Indian brand' : `International brand (${a.brandCountry})`;
  const originB = b.brandOrigin === 'indian' ? 'Indian brand' : `International brand (${b.brandCountry})`;

  if (diff === 0) {
    return `${a.name} (${originA}) and ${b.name} (${originB}) are both listed at ${formatInr(a.priceInr)}. Pick ${a.name} for ${a.pros[0]?.toLowerCase() ?? 'its strengths'}, or ${b.name} for ${b.pros[0]?.toLowerCase() ?? 'its strengths'}.`;
  }

  return `${cheaper.name} (${cheaper.brandOrigin === 'indian' ? 'Indian brand' : cheaper.brandCountry}) saves you ${formatInr(diff)} compared to ${pricier.name} (${pricier.brandOrigin === 'indian' ? 'Indian brand' : pricier.brandCountry}). Choose ${cheaper.name} if budget and ${cheaper.pros[0]?.toLowerCase() ?? 'value'} matter most, or ${pricier.name} for ${pricier.pros[0]?.toLowerCase() ?? 'higher specifications'}.`;
}

export function sanitizeChatMessageText(rawText: string): string {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return '';

  // Guard against accidental raw JSON payload leaking into message text
  if (normalized.startsWith('{') && normalized.includes('"reply"')) {
    try {
      const parsed = JSON.parse(normalized) as { reply?: unknown };
      if (typeof parsed.reply === 'string' && parsed.reply.trim()) {
        return parsed.reply.replace(/\\n/g, '\n').trim();
      }
    } catch {
      const match = normalized.match(
        /"reply"\s*:\s*"([\s\S]*?)"(?=\s*,\s*"(?:matchedProductIds|comparisonProductIds|followUpSuggestions)"|\s*\})/i
      );
      if (match?.[1]) {
        return match[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').trim();
      }
    }
  }

  return normalized.replace(/\\n/g, '\n');
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s₹]/g, ' ').replace(/\s+/g, ' ').trim();
}

const SEARCH_STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'what', 'who', 'where', 'when', 'why', 'how',
  'are', 'was', 'were', 'this', 'that', 'these', 'those', 'your', 'you', 'can', 'could',
  'does', 'did', 'have', 'has', 'had', 'will', 'would', 'should', 'about', 'into',
  'show', 'tell', 'give', 'find', 'get', 'any', 'all', 'tomorrow', 'today', 'yesterday',
]);

function findMatchingProducts(query: string, products: Product[]): Product[] {
  const q = normalize(query);
  const tokens = q
    .split(' ')
    .filter((t) => (t.length >= 3 || t === 'hp' || t === '5g' || t === '4g' || t === 'pd') && !SEARCH_STOP_WORDS.has(t));

  if (tokens.length === 0) return [];

  const matched = products
    .map((p) => {
      let score = 0;
      const haystack = normalize(
        `${p.id} ${p.name} ${p.brand} ${p.brandOrigin} ${p.brandCountry} ${p.category} ${p.ram} ${p.storage} ${p.batteryCapacity} ${p.displayInfo} ${p.description} ${Object.values(p.specifications).join(' ')}`
      );
      if (normalize(p.name).includes(q) && q.length > 3) score += 12;
      if (normalize(p.id) === q) score += 15;
      for (const token of tokens) {
        if (normalize(p.name).includes(token)) score += 4;
        if (normalize(p.brand).includes(token)) score += 4;
        if (normalize(p.category).includes(token)) score += 3;
        if (haystack.includes(token)) score += 1;
      }
      return { product: p, score };
    })
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score);

  if (matched.length === 0) return [];
  const topScore = matched[0].score;
  const threshold = topScore >= 4 ? 3 : 3;
  return matched
    .filter((item) => item.score >= threshold)
    .map((item) => item.product);
}

function parseAmountToken(numStr: string, hasK: boolean): number {
  const num = Number(numStr);
  if (!Number.isFinite(num)) return 0;
  return hasK ? Math.round(num * 1000) : Math.round(num);
}

function extractBudgetLimit(query: string): number | null {
  const cleaned = query.replace(/,/g, '');
  const kMatch = cleaned.match(
    /(?:under|below|within|less than|max|budget|upto|up to|around|for)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(k)\b/i
  );
  if (kMatch) return parseAmountToken(kMatch[1], true);

  const match = cleaned.match(
    /(?:under|below|within|less than|max|budget|upto|up to|around)\s*(?:rs\.?|inr|₹)?\s*(\d{3,6})\b/i
  );
  if (match) return parseAmountToken(match[1], false);

  const rupKMatch = cleaned.match(/(?:₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)\s*(k)\b/i);
  if (rupKMatch) return parseAmountToken(rupKMatch[1], true);

  const rupMatch = cleaned.match(/(?:₹|rs\.?|inr)\s*(\d{3,6})\b/i);
  if (rupMatch && /(under|below|budget|within|cheap|afford|less|around|for|gift|buy)/i.test(cleaned)) {
    return parseAmountToken(rupMatch[1], false);
  }
  return null;
}

function detectCategory(query: string): Product['category'] | null {
  const q = query.toLowerCase();
  if (/\b(smartphones?|mobiles?|phones?|iphone|samsung|redmi|xiaomi|oppo|vivo|oneplus)\b/.test(q)) return 'Smartphones';
  if (/\b(laptops?|notebooks?|macbook|primebook|thinbook|computebook|pavilion|dell|hp|lenovo|asus|acer|rdp)\b/.test(q)) return 'Laptops';
  if (/\b(smartwatch|smartwatches|watch|watches|fire-boltt|fastrack|colorfit)\b/.test(q)) return 'Smartwatches';
  if (/\b(earphones?|earbuds?|tws|airdopes|duopods|boult)\b/.test(q)) return 'Earphones';
  if (/\b(headphones?|headsets?|over-ear|on-ear|anc)\b/.test(q)) return 'Headphones';
  if (/\b(tablets?|slidetab|tab|iball)\b/.test(q)) return 'Tablets';
  if (/\b(speakers?|bluetooth speaker|roam|mivi)\b/.test(q)) return 'Bluetooth Speakers';
  if (/\b(power\s*banks?|ambrane|urbn|20000mah|10000mah)\b/.test(q)) return 'Power Banks';
  if (/\b(chargers?|adapters?|gan|portronics|65w)\b/.test(q)) return 'Chargers';
  if (/\b(accessories|accessory|usb-c hub|hub|syska|zebronics)\b/.test(q)) return 'Electronics Accessories';
  return null;
}

export interface DemoReplyResult {
  reply: string;
  matchedProductIds: string[];
  comparisonProductIds: [string, string] | [];
  followUpSuggestions: string[];
}

function searchKnowledgeDocuments(
  query: string,
  docs: Pick<KnowledgeDocument, 'fileName' | 'extractedText' | 'summary'>[]
): { docName: string; answer: string } | null {
  if (!docs || docs.length === 0) return null;
  const q = normalize(query);
  const tokens = q
    .split(' ')
    .filter((t) => t.length >= 3 && !/^(the|and|for|with|from|what|how|does|that|this|show|tell|about)$/.test(t));

  const asksAboutDoc =
    /\b(pdf|document|doc|file|uploaded|attachment|brochure|manual|guide|notes|summary)\b/i.test(query);

  let best: { docName: string; snippet: string; score: number } | null = null;
  for (const doc of docs) {
    const rawText = (doc.extractedText || doc.summary || '').trim();
    if (!rawText) continue;
    const lowerDoc = rawText.toLowerCase();
    const lines = rawText
      .split(/\n+/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (asksAboutDoc && tokens.length <= 2) {
      const preview = doc.summary || lines.slice(0, 4).join('\n');
      return { docName: doc.fileName, answer: preview };
    }

    let docScore = 0;
    for (const token of tokens) {
      if (lowerDoc.includes(token)) docScore += 2;
      if (doc.fileName.toLowerCase().includes(token)) docScore += 3;
    }

    if (docScore > 0 || asksAboutDoc) {
      const scoredLines = lines
        .map((line) => {
          const lineLow = line.toLowerCase();
          let s = 0;
          for (const t of tokens) {
            if (lineLow.includes(t)) s += 2;
          }
          return { line, s };
        })
        .sort((a, b) => b.s - a.s);

      const topLines = scoredLines
        .filter((x) => x.s > 0)
        .slice(0, 4)
        .map((x) => x.line);
      const snippet =
        topLines.length > 0
          ? topLines.join('\n')
          : doc.summary || lines.slice(0, 3).join('\n');

      if (!best || docScore > best.score) {
        best = { docName: doc.fileName, snippet, score: docScore };
      }
    }
  }

  if (!best) return null;
  if (best.score < 2 && !asksAboutDoc) return null;
  return { docName: best.docName, answer: best.snippet };
}

export function generateDemoAssistantReply(
  userMessage: string,
  language: ChatLanguage,
  _history: Pick<ChatMessage, 'role' | 'text'>[],
  catalogue: CatalogueData,
  knowledgeDocs: Pick<KnowledgeDocument, 'fileName' | 'extractedText' | 'summary'>[] = [],
  promptConfig?: PromptConfig
): DemoReplyResult {
  const q = userMessage.trim();
  const lower = q.toLowerCase();
  const isKn = language === 'kn' || /kannada|ಕನ್ನಡ/.test(lower);
  const products = catalogue.products;
  const presetId = promptConfig?.presetId ?? 'advisor';

  // 1. Sensitive info refusal
  if (/(otp|password|upi\s*pin|cvv|credit card|debit card|bank account)/.test(lower)) {
    return {
      reply: isKn
        ? 'ಭದ್ರತಾ ಕಾರಣಗಳಿಗಾಗಿ Chartbot ಪಾಸ್‌ವರ್ಡ್, OTP, UPI PIN ಅಥವಾ ಕಾರ್ಡ್ ವಿವರಗಳನ್ನು ಎಂದಿಗೂ ಕೇಳುವುದಿಲ್ಲ.'
        : 'For your safety, Chartbot Shopping Assistant never asks for or processes OTPs, passwords, UPI PINs, or bank card details. Please ask me about gadgets, Indian brands, prices, comparisons, or store policies.',
      matchedProductIds: [],
      comparisonProductIds: [],
      followUpSuggestions: [
        'Show me Indian brand smartwatches',
        'Show me all gadgets under ₹2,000',
        'What is your delivery and return policy?',
      ],
    };
  }

  // 2. Closing
  if (/(^|\b)(bye|goodbye|thank you|thanks|see you|ಧನ್ಯವಾದ|ವಿದಾಯ)(\b|$)/i.test(lower) && lower.length < 45) {
    return {
      reply: isKn ? CLOSING_MESSAGE_KN : CLOSING_MESSAGE_EN,
      matchedProductIds: [],
      comparisonProductIds: [],
      followUpSuggestions: ['Browse Indian Brands', 'View Best Deals'],
    };
  }

  // 3. Greeting / Capabilities
  if (/^(hi|hello|hey|namaste|namaskara|good morning|good evening|who are you|what can you do|help me|ನಮಸ್ಕಾರ)/i.test(lower)) {
    return {
      reply: isKn ? WELCOME_MESSAGE_KN : WELCOME_MESSAGE_EN,
      matchedProductIds: [],
      comparisonProductIds: [],
      followUpSuggestions: [
        'Which Indian-origin brands do you have?',
        'Recommend an Indian brand laptop under ₹25,000',
        'Show me all gadgets under ₹2,000',
      ],
    };
  }

  // 4. Brand Origin clarification (crucial accuracy requirement!)
  if (/(is .*(indian brand|from india)|origin of|foreign brand|international brand|indian.*brands|list.*brands)/.test(lower)) {
    return {
      reply: isKn
        ? 'ಸ್ಪಷ್ಟ ಮಾಹಿತಿ: Samsung (ದಕ್ಷಿಣ ಕೊರಿಯಾ), Apple (USA), Xiaomi/Redmi, OnePlus, OPPO, vivo (ಚೀನಾ), HP, Dell (USA), Lenovo (ಚೀನಾ), ASUS ಮತ್ತು Acer (ತೈವಾನ್) ಭಾರತದಲ್ಲಿ ಲಭ್ಯವಿರುವ ಅಂತರರಾಷ್ಟ್ರೀಯ ಬ್ರ್ಯಾಂಡ್‌ಗಳಾಗಿವೆ. Primebook, Micromax, iBall, RDP, boAt, Noise, Fire-Boltt, Fastrack, Boult, Mivi, Zebronics, Portronics, Ambrane, Syska ಮತ್ತು URBN ಭಾರತೀಯ ಮೂಲದ ಬ್ರ್ಯಾಂಡ್‌ಗಳಾಗಿವೆ.'
        : 'Important brand origin distinction:\n- **Indian-Origin Brands:** Primebook, Micromax, iBall, RDP, boAt, Noise, Fire-Boltt, Fastrack, Boult, Mivi, Zebronics, Portronics, Ambrane, Syska, and URBN.\n- **International Brands Available in India (not Indian-origin):** Samsung (South Korea), Apple (USA), Xiaomi/Redmi, OnePlus, OPPO, vivo (China), HP & Dell (USA), Lenovo (China), ASUS & Acer (Taiwan).\n\nBharat Gadgets always labels international brands clearly so you know each brand’s true origin.',
      matchedProductIds: products.filter((p) => p.brandOrigin === 'indian').slice(0, 3).map((p) => p.id),
      comparisonProductIds: [],
      followUpSuggestions: [
        'Show me Indian-origin laptops',
        'Show me international smartphones sold in India',
      ],
    };
  }

  // 5. General Store Overview / Categories / Contact / Payments
  if (/(what do you sell|all categories|list categories|what gadgets|catalog|storefront|browse)/.test(lower)) {
    return {
      reply: `Bharat Gadgets lists demonstration products across **${catalogue.categories.length} categories**:\n- ${catalogue.categories.join(', ')}\n\nYou can filter by Indian-origin vs International brands, INR budget, rating, or stock status. Here are a few popular picks to start:`,
      matchedProductIds: products.filter((p) => p.trending).slice(0, 3).map((p) => p.id),
      comparisonProductIds: [],
      followUpSuggestions: [
        'Show me Best Deals',
        'Show me Indian brand smartwatches',
        'Show me all gadgets under ₹2,000',
      ],
    };
  }

  if (/(contact|customer care|support number|phone|email|address|hours|where are you|store location)/.test(lower)) {
    const c = catalogue.contact;
    return {
      reply: `**${c.storeName} — Customer Support**\n- **Email:** ${c.email}\n- **Phone:** ${c.phone}\n- **Hours:** ${c.hours}\n- **Address:** ${c.address}`,
      matchedProductIds: [],
      comparisonProductIds: [],
      followUpSuggestions: [
        'What is your delivery timeline?',
        'What is your 7-day return policy?',
      ],
    };
  }

  if (/(payment|cod|cash on delivery|upi|emi|pay|checkout|place order|order now|free delivery|shipping fee)/.test(lower) && !/(otp|pin|cvv|password)/.test(lower)) {
    return {
      reply: `**Order Placement & Delivery Info**\n- **How to Place an Order:** Click **Order** on any gadget card (or **Add to Cart** -> **Proceed to Checkout**), enter your Indian shipping address & 6-digit PIN code, and submit.\n- **Payment Options:** Cash on Delivery (COD), UPI (Pay via UPI ID), or Net Banking — we never ask for card numbers, UPI PINs, or passwords.\n- **Shipping Fee:** Free Pan-India delivery on orders above **₹999** (₹79 flat fee below ₹999). You can track or cancel confirmed orders anytime in **My Orders**.`,
      matchedProductIds: [],
      comparisonProductIds: [],
      followUpSuggestions: [
        'Show me gadgets under ₹2,000',
        'What is your 7-day return policy?',
      ],
    };
  }

  // 5b. Uploaded Knowledge Document query (when explicitly referencing uploaded doc or asking to summarize)
  if (
    knowledgeDocs.length > 0 &&
    /\b(pdf|document|doc|file|uploaded|attachment|brochure|manual|guide|summary|summarize|summarise)\b/i.test(lower)
  ) {
    const docHit = searchKnowledgeDocuments(q, knowledgeDocs);
    if (docHit) {
      return {
        reply: `**From uploaded document (${docHit.docName}):**\n${docHit.answer}`,
        matchedProductIds: [],
        comparisonProductIds: [],
        followUpSuggestions: ['Summarize key points from the document', 'Browse Indian Brands'],
      };
    }
  }

  // 5c. Detailed Product Specifications & Warranty lookup
  if (/(spec|specification|details|features|ram|storage|display|processor|full info)/i.test(lower)) {
    const matched = findMatchingProducts(q, products);
    if (matched.length > 0) {
      const top = matched[0];
      const specLines = Object.entries(top.specifications)
        .slice(0, 4)
        .map(([k, v]) => `- **${k}:** ${v}`)
        .join('\n');
      return {
        reply: `**${top.name}** (${top.brand} · ${
          top.brandOrigin === 'indian' ? 'Indian Brand' : `International - ${top.brandCountry}`
        })\n- **Price:** ${formatInr(top.priceInr)} · **Availability:** ${top.availability}\n- **RAM / Storage:** ${top.ram} / ${top.storage}\n- **Display:** ${top.displayInfo}\n- **Battery / Power:** ${top.batteryCapacity}\n- **Warranty:** ${top.warranty}\n${specLines}`,
        matchedProductIds: [top.id],
        comparisonProductIds: [],
        followUpSuggestions: [
          `Show similar ${top.category.toLowerCase()}`,
          'What is your 7-day return policy?',
        ],
      };
    }
  }

  // 6. Support Policies
  if (/(return|refund|exchange|ವಾಪಸಾತಿ)/.test(lower)) {
    const policy = catalogue.policies.find((p) => p.id === 'returns')!;
    return {
      reply: isKn ? `${policy.titleKn}: ${policy.summaryKn}` : `**${policy.title}**\n${policy.summary}\n- ${policy.details.join('\n- ')}`,
      matchedProductIds: [],
      comparisonProductIds: [],
      followUpSuggestions: ['What is the delivery timeline?', 'How do I cancel an order?'],
    };
  }

  if (/(delivery|shipping|ship|arrive|dispatch|ವಿತರಣಾ)/.test(lower)) {
    const policy = catalogue.policies.find((p) => p.id === 'delivery')!;
    return {
      reply: isKn ? `${policy.titleKn}: ${policy.summaryKn}` : `**${policy.title}**\n${policy.summary}\n- ${policy.details.join('\n- ')}`,
      matchedProductIds: [],
      comparisonProductIds: [],
      followUpSuggestions: ['What is your 7-day return policy?', 'Show me gadgets under ₹2,000'],
    };
  }

  if (/(cancel|cancellation|ರದ್ದತಿ)/.test(lower) && !/noise\s*cancel/.test(lower)) {
    const policy = catalogue.policies.find((p) => p.id === 'cancellation')!;
    return {
      reply: isKn ? `${policy.titleKn}: ${policy.summaryKn}` : `**${policy.title}**\n${policy.summary}\n- ${policy.details.join('\n- ')}`,
      matchedProductIds: [],
      comparisonProductIds: [],
      followUpSuggestions: ['What is your delivery timeline?'],
    };
  }

  if (/(warranty|guarantee|ವಾರಂಟಿ)/.test(lower)) {
    const matched = findMatchingProducts(q, products);
    if (matched.length > 0 && !/policy|general|all/.test(lower)) {
      const top = matched[0];
      return {
        reply: `**${top.name}** (${top.brand} · ${top.brandOrigin === 'indian' ? 'Indian Brand' : `International Brand - ${top.brandCountry}`}) carries **${top.warranty}** (${top.availability}).`,
        matchedProductIds: [top.id],
        comparisonProductIds: [],
        followUpSuggestions: ['What is your 7-day return policy?'],
      };
    }
    const policy = catalogue.policies.find((p) => p.id === 'warranty')!;
    return {
      reply: isKn ? `${policy.titleKn}: ${policy.summaryKn}` : `**${policy.title}**\n${policy.summary}\n- ${policy.details.join('\n- ')}`,
      matchedProductIds: [],
      comparisonProductIds: [],
      followUpSuggestions: ['Show me Indian brand smartwatches'],
    };
  }

  // 7. Comparison
  if (/(compare|comparison|vs|versus|difference between|ಹೋಲಿಕೆ)/.test(lower)) {
    const mentioned: Product[] = [];
    for (const p of products) {
      const shortName = p.name.replace(/\(.*?\)/g, '').trim().toLowerCase();
      const firstTwo = shortName.split(' ').slice(0, 2).join(' ');
      if (lower.includes(shortName) || lower.includes(p.id.toLowerCase()) || (firstTwo.length >= 6 && lower.includes(firstTwo))) {
        mentioned.push(p);
      }
    }
    if (mentioned.length < 2) {
      const cat = mentioned[0]?.category ?? detectCategory(q);
      const pool = cat ? products.filter((p) => p.category === cat) : findMatchingProducts(q, products);
      for (const c of pool) {
        if (!mentioned.some((m) => m.id === c.id)) mentioned.push(c);
        if (mentioned.length === 2) break;
      }
    }
    if (mentioned.length < 2) {
      for (const fallbackProd of products) {
        if (!mentioned.some((m) => m.id === fallbackProd.id)) mentioned.push(fallbackProd);
        if (mentioned.length === 2) break;
      }
    }
    if (mentioned.length >= 2) {
      const [a, b] = [mentioned[0], mentioned[1]];
      return {
        reply: `**Comparison: ${a.name} vs ${b.name}**\n- **${a.name}** (${a.brandOrigin === 'indian' ? 'Indian Brand' : a.brandCountry}): **${formatInr(a.priceInr)}** · RAM/Storage: ${a.ram}, ${a.storage} · Battery: ${a.batteryCapacity}\n- **${b.name}** (${b.brandOrigin === 'indian' ? 'Indian Brand' : b.brandCountry}): **${formatInr(b.priceInr)}** · RAM/Storage: ${b.ram}, ${b.storage} · Battery: ${b.batteryCapacity}\n\n**Summary:** ${buildComparisonSummary(a, b)}`,
        matchedProductIds: [a.id, b.id],
        comparisonProductIds: [a.id, b.id],
        followUpSuggestions: ['Show me cheaper alternatives', 'What is your return policy?'],
      };
    }
  }

  // 8. Curated collections (Trending, Best Deals, New Arrivals, Top Rated)
  if (/(best deal|deals|discount|offer|sale|trending|popular|new arrival|latest|top rated)/.test(lower)) {
    const wantsIndianOnly = /\b(indian|india|bharat)\b/.test(lower) && !/international/.test(lower);
    let pool = products.slice();
    if (wantsIndianOnly) pool = pool.filter((p) => p.brandOrigin === 'indian');
    if (/(deal|discount|offer|sale)/.test(lower)) pool = pool.filter((p) => p.bestDeal || p.discountPercent);
    else if (/(new arrival|latest)/.test(lower)) pool = pool.filter((p) => p.newArrival);
    else if (/top rated/.test(lower)) pool = [...pool].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    else pool = pool.filter((p) => p.trending);

    if (pool.length === 0) pool = products.slice(0, 4);
    const top = pool.slice(0, 4);
    const listText = top
      .map(
        (p) =>
          `- **${p.name}** (${p.brand} · ${p.brandOrigin === 'indian' ? 'Indian Brand' : p.brandCountry}) — **${formatInr(p.priceInr)}**${p.discountPercent ? ` (${p.discountPercent}% off)` : ''}`
      )
      .join('\n');

    return {
      reply: `Here are matching curated listings from our demonstration catalogue:\n${listText}`,
      matchedProductIds: top.map((p) => p.id),
      comparisonProductIds: [],
      followUpSuggestions:
        top.length >= 2
          ? [`Compare ${top[0].name} and ${top[1].name}`, 'Show me all gadgets under ₹2,000']
          : ['Which Indian-origin brands do you have?'],
    };
  }

  // 9. Indian Brands filter + Budget filter + General Use-Cases (travel, gifting, fitness, office, music)
  const wantsIndian = /\b(indian|india|bharat|swadeshi|local)\b/.test(lower) && !/international/.test(lower);
  const budget = extractBudgetLimit(q);
  const catFilter = detectCategory(q);
  const hasUseCase =
    /(cheapest|affordable|budget|recommend|suggest|best|student|professional|gift|gifting|travel|fitness|workout|gym|sports|office|work from home|wfh|music|gaming|value)/.test(
      lower
    );

  if (budget !== null || wantsIndian || hasUseCase) {
    let pool = products.slice();
    if (wantsIndian) pool = pool.filter((p) => p.brandOrigin === 'indian');
    if (catFilter) pool = pool.filter((p) => p.category === catFilter);
    if (budget !== null) pool = pool.filter((p) => p.priceInr <= budget);

    if (/(student|study|college)/.test(lower)) {
      const studentPicks = pool.filter((p) => p.recommendedFor.includes('students'));
      if (studentPicks.length > 0) pool = studentPicks;
    } else if (/(office|work from home|wfh|professional)/.test(lower)) {
      const proPicks = pool.filter((p) => p.recommendedFor.includes('professionals'));
      if (proPicks.length > 0) pool = proPicks;
    } else if (/(fitness|workout|gym|sports)/.test(lower) && !catFilter) {
      const fitnessPicks = pool.filter(
        (p) => p.category === 'Smartwatches' || p.category === 'Earphones'
      );
      if (fitnessPicks.length > 0) pool = fitnessPicks;
    } else if (/(travel)/.test(lower) && !catFilter) {
      const travelPicks = pool.filter(
        (p) =>
          p.category === 'Power Banks' ||
          p.category === 'Chargers' ||
          p.category === 'Bluetooth Speakers' ||
          p.category === 'Headphones'
      );
      if (travelPicks.length > 0) pool = travelPicks;
    } else if (/(gift|gifting)/.test(lower) && !catFilter) {
      const giftPicks = pool.filter(
        (p) => p.priceInr <= (budget ?? 3500)
      );
      if (giftPicks.length > 0) pool = giftPicks;
    } else if (/(music|audio)/.test(lower) && !catFilter) {
      const audioPicks = pool.filter(
        (p) =>
          p.category === 'Earphones' ||
          p.category === 'Headphones' ||
          p.category === 'Bluetooth Speakers'
      );
      if (audioPicks.length > 0) pool = audioPicks;
    }

    if (presetId === 'budget') {
      pool.sort(
        (a, b) =>
          a.priceInr - b.priceInr ||
          Number(b.brandOrigin === 'indian') - Number(a.brandOrigin === 'indian')
      );
    } else {
      pool.sort((a, b) => a.priceInr - b.priceInr);
    }
    if (pool.length === 0) {
      return {
        reply: `No demonstration listings matched${wantsIndian ? ' from Indian-origin brands' : ''}${catFilter ? ` in ${catFilter}` : ''}${budget ? ` within ${formatInr(budget)}` : ''}. You can add new entries anytime via the Admin Catalogue Editor, or try widening your budget.`,
        matchedProductIds: [],
        comparisonProductIds: [],
        followUpSuggestions: ['Show me all gadgets under ₹5,000', 'Show me Indian brand smartwatches'],
      };
    }

    const top = pool.slice(0, 4);
    const listText = top
      .map((p) => {
        const originLabel =
          p.brandOrigin === 'indian' ? 'Indian Brand' : `International - ${p.brandCountry}`;
        if (presetId === 'technical') {
          return `- **${p.name}** (${p.brand} · ${originLabel}) — **${formatInr(p.priceInr)}** | RAM/Storage: ${p.ram} / ${p.storage} | Display: ${p.displayInfo} | Battery: ${p.batteryCapacity}`;
        }
        if (presetId === 'budget' && p.discountPercent) {
          return `- **${p.name}** (${p.brand} · ${originLabel}) — **${formatInr(p.priceInr)}** (${p.discountPercent}% off · ${p.warranty})`;
        }
        return `- **${p.name}** (${p.brand} · ${originLabel}) — **${formatInr(p.priceInr)}**`;
      })
      .join('\n');

    return {
      reply: isKn
        ? `ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಸರಿಹೊಂದುವ ಮಾದರಿ ಗ್ಯಾಜೆಟ್‌ಗಳು:\n${listText}`
        : `Here are the matching demonstration listings${wantsIndian ? ' from **Indian-origin brands**' : ''}${budget ? ` under **${formatInr(budget)}**` : ''}:\n${listText}`,
      matchedProductIds: top.map((p) => p.id),
      comparisonProductIds: [],
      followUpSuggestions:
        top.length >= 2
          ? [`Compare ${top[0].name} and ${top[1].name}`, 'What is your delivery timeline?']
          : ['Show all Indian brand gadgets'],
    };
  }

  // 10. General product search
  const matched = findMatchingProducts(q, products);
  if (matched.length > 0) {
    const top = matched.slice(0, 4);
    return {
      reply: `I found ${top.length} matching demonstration ${top.length === 1 ? 'listing' : 'listings'}:\n${top
        .map((p) => `- **${p.name}** (${p.brand} · ${p.brandOrigin === 'indian' ? 'Indian Brand' : p.brandCountry}) — **${formatInr(p.priceInr)}**`)
        .join('\n')}`,
      matchedProductIds: top.map((p) => p.id),
      comparisonProductIds: [],
      followUpSuggestions:
        top.length >= 2
          ? [`Compare ${top[0].name} and ${top[1].name}`]
          : ['What is your return policy?'],
    };
  }

  if (catFilter) {
    const catPool = products.filter((p) => p.category === catFilter);
    return {
      reply: `Here are valid demonstration entries in **${catFilter}**:\n${catPool
        .map((p) => `- **${p.name}** (${p.brand}) — **${formatInr(p.priceInr)}**`)
        .join('\n')}`,
      matchedProductIds: catPool.slice(0, 4).map((p) => p.id),
      comparisonProductIds: [],
      followUpSuggestions: ['Show me Indian brands only'],
    };
  }

  if (knowledgeDocs.length > 0) {
    const docHit = searchKnowledgeDocuments(q, knowledgeDocs);
    if (docHit) {
      return {
        reply: `**From uploaded document (${docHit.docName}):**\n${docHit.answer}`,
        matchedProductIds: [],
        comparisonProductIds: [],
        followUpSuggestions: ['Show me Indian brand smartwatches', 'What is your return policy?'],
      };
    }
  }

  return {
    reply: isKn ? FALLBACK_MESSAGE_KN : FALLBACK_MESSAGE_EN,
    matchedProductIds: [],
    comparisonProductIds: [],
    followUpSuggestions: [
      'Which Indian-origin brands do you have?',
      'Recommend an Indian brand laptop under ₹25,000',
      'Show me all gadgets under ₹2,000',
    ],
  };
}
