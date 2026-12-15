import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CatalogueData,
  ChatLanguage,
  KnowledgeDocument,
  Order,
  OrderCustomerInfo,
  OrderLineItem,
  PaymentMethod,
  Product,
  PromptConfig,
  PromptPresetId,
} from './src/types/shop.ts';
import {
  CLOSING_MESSAGE_EN,
  FALLBACK_MESSAGE_EN,
  PROMPT_PRESETS,
  generateDemoAssistantReply,
} from './src/utils/shopLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cataloguePath = path.resolve(__dirname, 'src/data/products.json');
const defaultCatalogue: CatalogueData = JSON.parse(fs.readFileSync(cataloguePath, 'utf-8'));

const ordersDir = path.resolve(__dirname, 'data');
const ordersFilePath = path.resolve(ordersDir, 'orders.json');
if (!ordersFilePath.startsWith(ordersDir + path.sep)) {
  throw new Error('Invalid order storage path configuration.');
}

let orderWriteChain: Promise<void> = Promise.resolve();
function withOrderLock<T>(task: () => Promise<T>): Promise<T> {
  const run = orderWriteChain.then(task, task);
  orderWriteChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function readStoredOrders(): Order[] {
  try {
    if (!fs.existsSync(ordersFilePath)) return [];
    const raw = fs.readFileSync(ordersFilePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

function writeStoredOrders(orders: Order[]): void {
  fs.mkdirSync(ordersDir, { recursive: true });
  const tmpPath = path.resolve(ordersDir, `orders.${process.pid}.tmp.json`);
  if (!tmpPath.startsWith(ordersDir + path.sep)) {
    throw new Error('Invalid temporary order path.');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(orders, null, 2), 'utf-8');
  fs.renameSync(tmpPath, ordersFilePath);
}

const VALID_PAYMENT_METHODS: ReadonlySet<PaymentMethod> = new Set([
  'Cash on Delivery (COD)',
  'UPI (Pay via UPI ID)',
  'Net Banking',
]);

const METRO_CITIES = new Set([
  'bengaluru',
  'bangalore',
  'mumbai',
  'delhi',
  'new delhi',
  'hyderabad',
  'chennai',
  'pune',
  'kolkata',
]);

function sanitizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

function hasConfiguredGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

let cachedAiClient: GoogleGenAI | null = null;
let cachedAiKey: string | undefined;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!cachedAiClient || cachedAiKey !== apiKey) {
    cachedAiKey = apiKey;
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAiClient;
}

const VALID_PRESET_IDS: ReadonlySet<PromptPresetId> = new Set([
  'advisor',
  'technical',
  'budget',
  'custom',
]);

function sanitizePromptConfig(raw: unknown): PromptConfig {
  if (!raw || typeof raw !== 'object') {
    return { presetId: 'advisor', customInstructions: '' };
  }
  const candidate = raw as { presetId?: unknown; customInstructions?: unknown };
  const presetId: PromptPresetId = VALID_PRESET_IDS.has(
    candidate.presetId as PromptPresetId
  )
    ? (candidate.presetId as PromptPresetId)
    : 'advisor';
  const customInstructions =
    typeof candidate.customInstructions === 'string'
      ? candidate.customInstructions
          .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ')
          .trim()
          .slice(0, 500)
      : '';
  return { presetId, customInstructions };
}

function sanitizeKnowledgeDocs(
  raw: unknown
): Array<Pick<KnowledgeDocument, 'id' | 'fileName' | 'mimeType' | 'summary' | 'extractedText'>> {
  if (!Array.isArray(raw)) return [];
  const docs: Array<
    Pick<KnowledgeDocument, 'id' | 'fileName' | 'mimeType' | 'summary' | 'extractedText'>
  > = [];
  let totalChars = 0;

  for (const item of raw) {
    if (docs.length >= 5 || totalChars >= 18000) break;
    if (!item || typeof item !== 'object') continue;
    const d = item as Partial<KnowledgeDocument>;
    const fileName =
      typeof d.fileName === 'string' ? path.basename(d.fileName).trim().slice(0, 120) : '';
    const extractedText =
      typeof d.extractedText === 'string'
        ? d.extractedText.replace(/\u0000/g, '').trim().slice(0, 6000)
        : '';
    const summary =
      typeof d.summary === 'string'
        ? d.summary.replace(/\u0000/g, '').trim().slice(0, 800)
        : '';
    if (!fileName || (!extractedText && !summary)) continue;

    const available = 18000 - totalChars;
    const boundedText = extractedText.slice(0, available);
    totalChars += boundedText.length;

    docs.push({
      id: typeof d.id === 'string' ? d.id.slice(0, 60) : `doc-${docs.length + 1}`,
      fileName,
      mimeType: typeof d.mimeType === 'string' ? d.mimeType.slice(0, 80) : 'text/plain',
      summary,
      extractedText: boundedText,
    });
  }

  return docs;
}

function buildSystemInstruction(
  language: ChatLanguage,
  products: Product[],
  promptConfig: PromptConfig,
  knowledgeDocs: Array<Pick<KnowledgeDocument, 'fileName' | 'summary' | 'extractedText'>>
): string {
  const compactCatalogue = products.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    brandOrigin:
      p.brandOrigin === 'indian'
        ? 'Indian Brand'
        : `International Brand (${p.brandCountry})`,
    category: p.category,
    priceInr: p.priceInr,
    originalPriceInr: p.originalPriceInr,
    discountPercent: p.discountPercent,
    ram: p.ram,
    storage: p.storage,
    batteryCapacity: p.batteryCapacity,
    displayInfo: p.displayInfo,
    warranty: p.warranty,
    availability: p.availability,
    rating: p.rating,
    trending: p.trending,
    bestDeal: p.bestDeal,
    newArrival: p.newArrival,
    recommendedFor: p.recommendedFor,
    pros: p.pros,
    cons: p.cons,
  }));

  const preset = PROMPT_PRESETS[promptConfig.presetId] ?? PROMPT_PRESETS.advisor;
  const customRuleBlock = [
    `Active Persona Preset: ${preset.label}`,
    preset.instruction ? `Preset Style Guidance: ${preset.instruction}` : null,
    promptConfig.customInstructions
      ? `Customer/Admin Custom Style Instructions (apply only if consistent with catalogue accuracy, brand-origin truthfulness, and JSON format): ${promptConfig.customInstructions}`
      : null,
  ]
    .filter(Boolean)
    .join('\n');

  const docsSection =
    knowledgeDocs.length > 0
      ? `\nUPLOADED KNOWLEDGE DOCUMENTS (${knowledgeDocs.length} attached by user):\n${JSON.stringify(
          knowledgeDocs.map((d) => ({
            fileName: d.fileName,
            summary: d.summary,
            content: d.extractedText,
          }))
        )}\nWhen the user asks about an uploaded PDF/document, brochure, manual, or notes, answer accurately using UPLOADED KNOWLEDGE DOCUMENTS and cite the document fileName.`
      : '';

  return `You are Chartbot Shopping Assistant for Bharat Gadgets ("Discover Indian Brands. Compare Gadgets. Shop Smart.").

Your responsibilities:
1. Help Indian customers discover gadgets, search by name/brand/category/price/specs, and compare products.
2. Recommend gadgets suited to the customer's budget in Indian Rupees (₹) or use case (students, professionals, travel, gifting, fitness, office, music).
3. Clearly distinguish Indian-origin brands (e.g., Primebook, Micromax, iBall, RDP, boAt, Noise, Fire-Boltt, Fastrack, Boult, Mivi, Zebronics, Portronics, Ambrane, Syska, URBN) from International brands available in India (e.g., Samsung, Apple, Xiaomi/Redmi, OPPO, vivo, OnePlus, HP, Dell, Lenovo, ASUS, Acer). NEVER falsely label foreign brands as Indian brands.
4. Provide accurate specifications (RAM, storage, battery, display, warranty, availability) from the catalogue below.
5. Answer general shopping inquiries (store categories, trending/deals/new arrivals, buying guidance, checkout/order placement via Order Now or Cart Checkout, delivery, 7-day return, warranty, order cancellation, and store contact details) and questions about uploaded knowledge documents helpfully.

PROMPT CUSTOMIZATION & RESPONSE STYLE:
${customRuleBlock}

STRICT RULES:
- Use Indian English${language === 'kn' ? ', and respond in clear natural Kannada (ಕನ್ನಡ) because the customer selected Kannada mode' : '. Support Kannada (ಕನ್ನಡ) whenever requested by the customer'}.
- Keep replies well-structured using short paragraphs, "- " bullet lists, and **bold** product names/prices. Keep replies concise (around 60–180 words unless comparing two products).
- Strictly verify numeric priceInr <= customer budget before recommending or including any product ID in matchedProductIds.
- Recommend ONLY products with valid entries in CATALOGUE. Do NOT invent specifications, current market prices, discounts, or customer reviews.
- Explain clearly that customers can place real orders directly using the Order button or Cart Checkout (supporting Cash on Delivery, UPI ID, and Net Banking), and track or cancel orders inside My Orders.
- Do NOT request passwords, OTPs, UPI PINs, or card numbers, and never claim in chat text that Chartbot itself processed a payment or placed an order on the user's behalf.
- For broad or general shopping questions (e.g. "what do you sell?", "best gift under ₹3000", "best deals", "travel gadgets", "how to pick a power bank or charger") or questions referencing uploaded documents, give a helpful answer grounded in our categories, policies, uploaded documents, and valid catalogue items instead of refusing.
- ONLY if a query is completely unrelated to electronics shopping, store support, or uploaded knowledge documents (e.g., math homework, politics, medical advice), respond politely with: "${FALLBACK_MESSAGE_EN}" (or Kannada equivalent).
- If the customer says goodbye/thanks to end the chat, include: "${CLOSING_MESSAGE_EN}" (or Kannada equivalent).

CATEGORIES: ${JSON.stringify(defaultCatalogue.categories)}
POLICIES: ${JSON.stringify(defaultCatalogue.policies)}
CONTACT: ${JSON.stringify(defaultCatalogue.contact)}
CATALOGUE (INR ₹): ${JSON.stringify(compactCatalogue)}${docsSection}

Output ONLY valid JSON matching the schema with:
- "reply": helpful response text
- "matchedProductIds": up to 4 matching product IDs from CATALOGUE (empty array if none)
- "comparisonProductIds": exactly 2 distinct product IDs ONLY if comparing two gadgets (otherwise empty array)
- "followUpSuggestions": 2-3 short follow-up questions.`;
}

function buildConversationContents(
  history: Array<{ role: 'user' | 'assistant'; text: string }>,
  currentMessage: string
) {
  const turns: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  for (const item of history) {
    const text = item.text.trim();
    if (!text) continue;
    const role = item.role === 'assistant' ? ('model' as const) : ('user' as const);
    if (turns.length === 0 && role === 'model') continue;

    const prev = turns[turns.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text = `${prev.parts[0].text}\n${text}`;
    } else {
      turns.push({ role, parts: [{ text }] });
    }
  }

  const last = turns[turns.length - 1];
  if (last && last.role === 'user') {
    if (last.parts[0].text !== currentMessage) {
      last.parts[0].text = `${last.parts[0].text}\n${currentMessage}`;
    }
  } else {
    turns.push({ role: 'user', parts: [{ text: currentMessage }] });
  }

  return turns;
}

interface ParsedChatPayload {
  reply?: string;
  matchedProductIds?: string[];
  comparisonProductIds?: string[];
  followUpSuggestions?: string[];
}

function tryJsonParse(candidate: string): ParsedChatPayload | null {
  try {
    const parsed = JSON.parse(candidate) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as ParsedChatPayload;
    }
  } catch {
    // try fixing trailing commas before } or ]
    try {
      const noTrailingCommas = candidate.replace(/,\s*([}\]])/g, '$1');
      const parsed = JSON.parse(noTrailingCommas) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as ParsedChatPayload;
      }
    } catch {
      return null;
    }
  }
  return null;
}

function extractStringArrayField(text: string, fieldName: string): string[] {
  const regex = new RegExp(`"${fieldName}"\\s*:\\s*\\[([^\\]]*)\\]`, 'i');
  const match = text.match(regex);
  if (!match) return [];
  const items: string[] = [];
  const itemRegex = /"([^"\\]*(?:\\.[^"\\]*)*)"/g;
  let m: RegExpExecArray | null;
  while ((m = itemRegex.exec(match[1])) !== null) {
    items.push(m[1].replace(/\\"/g, '"'));
  }
  return items;
}

function parseGeminiJson(rawText: string): ParsedChatPayload {
  const trimmed = rawText.trim();
  if (!trimmed) return {};

  // 1. Strip markdown code fences if present
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const unfenced = (fenceMatch ? fenceMatch[1] : trimmed)
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const direct = tryJsonParse(unfenced);
  if (direct) return direct;

  // 2. Extract outermost JSON object in case prose surrounds the JSON
  const firstBrace = unfenced.indexOf('{');
  const lastBrace = unfenced.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const sliced = unfenced.slice(firstBrace, lastBrace + 1);
    const extracted = tryJsonParse(sliced);
    if (extracted) return extracted;
  }

  // 3. Salvage fields if JSON was truncated or had unescaped line breaks
  const replyMatch = unfenced.match(
    /"reply"\s*:\s*"([\s\S]*?)"(?=\s*,\s*"(?:matchedProductIds|comparisonProductIds|followUpSuggestions)"|\s*\})/i
  );
  if (replyMatch?.[1]) {
    const unescapedReply = replyMatch[1]
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
      .trim();
    return {
      reply: unescapedReply,
      matchedProductIds: extractStringArrayField(unfenced, 'matchedProductIds'),
      comparisonProductIds: extractStringArrayField(unfenced, 'comparisonProductIds'),
      followUpSuggestions: extractStringArrayField(unfenced, 'followUpSuggestions'),
    };
  }

  // 4. Last resort: strip accidental raw JSON braces if plain text was returned
  const cleanPlainText = unfenced
    .replace(/^\{[\s\S]*?"reply"\s*:\s*"?/i, '')
    .replace(/"?\s*\}$/, '')
    .replace(/\\n/g, '\n')
    .trim();

  return {
    reply: cleanPlainText || unfenced,
    matchedProductIds: [],
    comparisonProductIds: [],
    followUpSuggestions: [],
  };
}

async function generateChatWithModelFallback(
  ai: GoogleGenAI,
  contents: ReturnType<typeof buildConversationContents>,
  systemInstruction: string
): Promise<ParsedChatPayload> {
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      reply: { type: Type.STRING },
      matchedProductIds: { type: Type.ARRAY, items: { type: Type.STRING } },
      comparisonProductIds: { type: Type.ARRAY, items: { type: Type.STRING } },
      followUpSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: [
      'reply',
      'matchedProductIds',
      'comparisonProductIds',
      'followUpSuggestions',
    ],
    propertyOrdering: [
      'reply',
      'matchedProductIds',
      'comparisonProductIds',
      'followUpSuggestions',
    ],
  };

  const attempts: Array<{ model: string; useLowThinking: boolean; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayMs: 0 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayMs: 500 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayMs: 1200 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayMs: 2200 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((r) => setTimeout(r, attempt.delayMs));
    }
    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents,
        config: {
          systemInstruction,
          ...(attempt.useLowThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
      const parsed = parseGeminiJson(response.text ?? '');
      if (typeof parsed.reply === 'string' && parsed.reply.trim().length > 0) {
        return parsed;
      }
      lastError = new Error('Model returned an empty chat response.');
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (status === 400 || status === 401 || status === 403) {
        throw err;
      }
    }
  }
  throw lastError;
}

function normalizeProductIds(
  rawIds: unknown,
  idMap: Map<string, string>,
  limit: number
): string[] {
  if (!Array.isArray(rawIds)) return [];
  const resolved: string[] = [];
  const seen = new Set<string>();
  for (const entry of rawIds) {
    if (typeof entry !== 'string') continue;
    const canonical = idMap.get(entry.trim().toUpperCase());
    if (canonical && !seen.has(canonical)) {
      seen.add(canonical);
      resolved.push(canonical);
      if (resolved.length >= limit) break;
    }
  }
  return resolved;
}

async function extractPdfWithGemini(
  ai: GoogleGenAI,
  base64Data: string,
  fileName: string
): Promise<{ summary: string; extractedText: string }> {
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING },
      extractedText: { type: Type.STRING },
    },
    required: ['summary', 'extractedText'],
    propertyOrdering: ['summary', 'extractedText'],
  };

  const promptText = `Extract readable text and key facts from the attached PDF document ("${fileName}") so a shopping assistant can answer customer questions from it.
Return ONLY valid JSON with:
- "summary": a concise 2-3 sentence overview of what this document covers.
- "extractedText": faithful extracted text, bullet points, specs, prices, or policy details from the document (up to 14,000 characters). Do not invent facts not present in the PDF.`;

  const attempts: Array<{ model: string; useLowThinking: boolean; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayMs: 0 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayMs: 600 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((r) => setTimeout(r, attempt.delayMs));
    }
    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: 'application/pdf',
                  data: base64Data,
                },
              },
              { text: promptText },
            ],
          },
        ],
        config: {
          ...(attempt.useLowThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          responseMimeType: 'application/json',
          responseSchema,
        },
      });

      const raw = (response.text ?? '').trim();
      const cleaned = raw
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned) as {
        summary?: unknown;
        extractedText?: unknown;
      };
      const summary = typeof parsed.summary === 'string' ? parsed.summary.trim() : '';
      const extractedText =
        typeof parsed.extractedText === 'string' ? parsed.extractedText.trim() : '';
      if (extractedText || summary) {
        return {
          summary: (summary || extractedText.slice(0, 260)).slice(0, 700),
          extractedText: (extractedText || summary).slice(0, 14000),
        };
      }
      lastError = new Error('Model returned empty content for the PDF.');
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (status === 400 || status === 401 || status === 403) {
        throw err;
      }
    }
  }
  throw lastError;
}

const ALLOWED_TEXT_EXTS = new Set(['.txt', '.md', '.csv', '.json']);

async function startServer() {
  const app = express();

  app.post('/api/knowledge/extract', express.json({ limit: '8mb' }), async (req, res) => {
    const body = req.body as {
      fileName?: unknown;
      mimeType?: unknown;
      contentBase64?: unknown;
    };

    const rawName = typeof body.fileName === 'string' ? path.basename(body.fileName).trim() : '';
    const fileName = rawName.replace(/[^\w.\-()\s]/g, '_').slice(0, 120);
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const contentBase64Raw =
      typeof body.contentBase64 === 'string' ? body.contentBase64.trim() : '';

    if (!fileName) {
      res.status(400).json({ error: 'A valid document file name is required.' });
      return;
    }

    const ext = path.extname(fileName).toLowerCase();
    const isPdf = ext === '.pdf' || mimeType === 'application/pdf';
    const isText =
      ALLOWED_TEXT_EXTS.has(ext) ||
      mimeType.startsWith('text/') ||
      mimeType === 'application/json';

    if (!isPdf && !isText) {
      res.status(400).json({
        error: 'Unsupported file type. Please upload a PDF, TXT, MD, CSV, or JSON document.',
      });
      return;
    }

    if (!contentBase64Raw) {
      res.status(400).json({ error: 'Uploaded file content is empty.' });
      return;
    }

    const cleanBase64 = contentBase64Raw.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');
    if (!/^[A-Za-z0-9+/=]+$/.test(cleanBase64)) {
      res.status(400).json({ error: 'Invalid base64 document payload.' });
      return;
    }

    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0) {
      res.status(400).json({ error: 'Uploaded file appears to be empty.' });
      return;
    }

    if (isPdf) {
      if (buffer.length > 4 * 1024 * 1024) {
        res.status(400).json({ error: 'PDF files must be 4 MB or smaller.' });
        return;
      }
      const headerSlice = buffer.subarray(0, 1024).toString('latin1');
      if (!headerSlice.includes('%PDF-')) {
        res.status(400).json({ error: 'Invalid PDF file signature.' });
        return;
      }
      if (!hasConfiguredGeminiKey()) {
        res.status(503).json({
          error:
            'Gemini API key is required to read PDF documents. Configure GEMINI_API_KEY or upload a .txt/.md/.csv/.json file.',
        });
        return;
      }

      try {
        const ai = getAiClient();
        const extracted = await extractPdfWithGemini(ai, cleanBase64, fileName);
        const doc: KnowledgeDocument = {
          id: `doc-${crypto.randomBytes(4).toString('hex')}`,
          fileName,
          mimeType: 'application/pdf',
          sizeBytes: buffer.length,
          summary: extracted.summary,
          extractedText: extracted.extractedText,
          uploadedAt: Date.now(),
        };
        res.status(201).json({ document: doc });
        return;
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status || 502;
        const msg = err instanceof Error ? err.message : 'PDF extraction failed.';
        if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
          res.status(status).json({
            error: 'Gemini API authentication failed while reading the PDF.',
          });
          return;
        }
        if (status === 429 || /RESOURCE_EXHAUSTED/i.test(msg)) {
          res.status(429).json({
            error: 'Gemini API rate limit reached while extracting PDF. Please retry shortly.',
          });
          return;
        }
        res.status(502).json({
          error: 'Could not extract readable text from this PDF right now. Please retry.',
        });
        return;
      }
    }

    if (buffer.length > 300 * 1024) {
      res.status(400).json({ error: 'Text knowledge documents must be 300 KB or smaller.' });
      return;
    }

    const decoded = buffer
      .toString('utf-8')
      .replace(/\u0000/g, '')
      .replace(/\r\n/g, '\n')
      .trim();

    if (!decoded) {
      res.status(400).json({ error: 'Text document contains no readable characters.' });
      return;
    }

    const extractedText = decoded.slice(0, 14000);
    const lines = extractedText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const summary = lines.slice(0, 3).join(' · ').slice(0, 260);

    const doc: KnowledgeDocument = {
      id: `doc-${crypto.randomBytes(4).toString('hex')}`,
      fileName,
      mimeType: mimeType || 'text/plain',
      sizeBytes: buffer.length,
      summary,
      extractedText,
      uploadedAt: Date.now(),
    };
    res.status(201).json({ document: doc });
  });

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: hasConfiguredGeminiKey(),
    });
  });

  app.get('/api/products', (_req, res) => {
    res.json(defaultCatalogue);
  });

  app.post('/api/chat', async (req, res) => {
    const body = req.body as {
      message?: unknown;
      language?: unknown;
      history?: Array<{ role?: string; text?: string }>;
      products?: Product[];
      promptConfig?: unknown;
      knowledgeDocs?: unknown;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const language: ChatLanguage = body.language === 'kn' ? 'kn' : 'en';
    const history = Array.isArray(body.history)
      ? body.history
          .filter(
            (h): h is { role: 'user' | 'assistant'; text: string } =>
              (h.role === 'user' || h.role === 'assistant') &&
              typeof h.text === 'string'
          )
          .slice(-10)
      : [];

    const activeProducts: Product[] =
      Array.isArray(body.products) &&
      body.products.length > 0 &&
      body.products.length <= 60
        ? body.products.filter(
            (p) =>
              p &&
              typeof p.id === 'string' &&
              typeof p.name === 'string' &&
              typeof p.priceInr === 'number'
          )
        : defaultCatalogue.products;

    const promptConfig = sanitizePromptConfig(body.promptConfig);
    const knowledgeDocs = sanitizeKnowledgeDocs(body.knowledgeDocs);

    if (!message) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    if (message.length > 1000) {
      res.status(400).json({
        error: 'Message is too long. Please keep it under 1000 characters.',
      });
      return;
    }

    if (!hasConfiguredGeminiKey()) {
      const demo = generateDemoAssistantReply(
        message,
        language,
        history,
        {
          ...defaultCatalogue,
          products: activeProducts,
        },
        knowledgeDocs,
        promptConfig
      );
      res.json({ mode: 'demo', ...demo });
      return;
    }

    try {
      const ai = getAiClient();
      const conversationContents = buildConversationContents(history, message);
      const parsed = await generateChatWithModelFallback(
        ai,
        conversationContents,
        buildSystemInstruction(language, activeProducts, promptConfig, knowledgeDocs)
      );

      const idMap = new Map<string, string>(
        activeProducts.map((p) => [p.id.trim().toUpperCase(), p.id])
      );

      const rawCompare = normalizeProductIds(parsed.comparisonProductIds, idMap, 2);
      const comparisonProductIds: [string, string] | [] =
        rawCompare.length === 2 ? [rawCompare[0], rawCompare[1]] : [];

      const rawMatched = normalizeProductIds(parsed.matchedProductIds, idMap, 4);
      const matchedProductIds = Array.from(
        new Set([...rawMatched, ...comparisonProductIds])
      ).slice(0, 4);

      const replyText = (parsed.reply ?? '').replace(/\\n/g, '\n').trim();
      const followUpSuggestions = Array.isArray(parsed.followUpSuggestions)
        ? Array.from(
            new Set(
              parsed.followUpSuggestions
                .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
                .map((s) => s.trim())
            )
          ).slice(0, 3)
        : [];

      // If Gemini responded with the generic fallback on a valid shopping/store/doc query,
      // enrich with the deterministic general shopping inquiry handler.
      const isGenericFallback =
        !replyText ||
        replyText === FALLBACK_MESSAGE_EN ||
        replyText.startsWith("Sorry, I couldn't understand");
      if (isGenericFallback) {
        const generalAssist = generateDemoAssistantReply(
          message,
          language,
          history,
          {
            ...defaultCatalogue,
            products: activeProducts,
          },
          knowledgeDocs,
          promptConfig
        );
        if (generalAssist.matchedProductIds.length > 0 || generalAssist.reply !== FALLBACK_MESSAGE_EN) {
          res.json({
            mode: 'gemini',
            reply: generalAssist.reply,
            matchedProductIds: generalAssist.matchedProductIds,
            comparisonProductIds: generalAssist.comparisonProductIds,
            followUpSuggestions: generalAssist.followUpSuggestions,
          });
          return;
        }
      }

      res.json({
        mode: 'gemini',
        reply: replyText || FALLBACK_MESSAGE_EN,
        matchedProductIds,
        comparisonProductIds,
        followUpSuggestions,
      });
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status || 500;
      const errMsg = err instanceof Error ? err.message : 'Unexpected Gemini API error.';

      if (
        status === 400 ||
        status === 403 ||
        /API_KEY_INVALID|PERMISSION_DENIED/i.test(errMsg)
      ) {
        res.status(status).json({
          error:
            'Gemini API authentication failed. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(errMsg)) {
        res.status(429).json({
          error:
            'Gemini API rate limit or quota reached. Please wait a moment and try again.',
        });
        return;
      }
      if (status === 503 || /UNAVAILABLE|high demand/i.test(errMsg)) {
        res.status(503).json({
          error:
            'Chartbot is temporarily busy due to high demand. Please retry in a few seconds.',
        });
        return;
      }

      res.status(502).json({
        error: 'Unable to reach Chartbot Shopping Assistant right now. Please try again.',
      });
    }
  });

  app.post('/api/orders', async (req, res) => {
    const body = req.body as {
      items?: unknown;
      customer?: Partial<OrderCustomerInfo>;
      paymentMethod?: unknown;
      upiId?: unknown;
    };

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 25) {
      res.status(400).json({ error: 'Please include between 1 and 25 items to place an order.' });
      return;
    }

    const customerRaw = body.customer ?? {};
    const fullName = typeof customerRaw.fullName === 'string' ? customerRaw.fullName.trim() : '';
    const email = typeof customerRaw.email === 'string' ? customerRaw.email.trim().toLowerCase() : '';
    const phone = sanitizePhone(typeof customerRaw.phone === 'string' ? customerRaw.phone : '');
    const addressLine =
      typeof customerRaw.addressLine === 'string' ? customerRaw.addressLine.trim() : '';
    const city = typeof customerRaw.city === 'string' ? customerRaw.city.trim() : '';
    const state = typeof customerRaw.state === 'string' ? customerRaw.state.trim() : '';
    const pinCode =
      typeof customerRaw.pinCode === 'string' ? customerRaw.pinCode.replace(/\D/g, '') : '';

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Please enter a valid recipient full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      res.status(400).json({ error: 'Please enter a valid email address for order confirmation.' });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
      return;
    }
    if (addressLine.length < 5 || addressLine.length > 220) {
      res.status(400).json({ error: 'Please enter a complete street/house delivery address.' });
      return;
    }
    if (city.length < 2 || city.length > 60 || state.length < 2 || state.length > 60) {
      res.status(400).json({ error: 'Please enter a valid delivery city and state.' });
      return;
    }
    if (!/^[1-9]\d{5}$/.test(pinCode)) {
      res.status(400).json({ error: 'Please enter a valid 6-digit Indian PIN code.' });
      return;
    }

    const paymentMethod = body.paymentMethod as PaymentMethod;
    if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
      res.status(400).json({ error: 'Please select a valid payment method.' });
      return;
    }

    let upiId: string | undefined;
    if (paymentMethod === 'UPI (Pay via UPI ID)') {
      const rawUpi = typeof body.upiId === 'string' ? body.upiId.trim() : '';
      if (!/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/.test(rawUpi)) {
        res.status(400).json({ error: 'Please enter a valid UPI ID (for example, name@okicici).' });
        return;
      }
      upiId = rawUpi;
    }

    const catalogById = new Map(defaultCatalogue.products.map((p) => [p.id, p]));
    const resolvedItems: OrderLineItem[] = [];

    for (const rawEntry of body.items) {
      if (!rawEntry || typeof rawEntry !== 'object') {
        res.status(400).json({ error: 'Invalid cart item entry.' });
        return;
      }
      const entry = rawEntry as {
        productId?: unknown;
        quantity?: unknown;
        name?: unknown;
        brand?: unknown;
        brandOrigin?: unknown;
        priceInr?: unknown;
      };
      const productId = typeof entry.productId === 'string' ? entry.productId.trim() : '';
      const qty = typeof entry.quantity === 'number' ? Math.trunc(entry.quantity) : 0;
      if (!productId || qty < 1 || qty > 10) {
        res.status(400).json({ error: 'Each item must have a valid product ID and quantity (1–10).' });
        return;
      }

      const catalogProd = catalogById.get(productId);
      if (catalogProd) {
        if (catalogProd.availability === 'Out of Stock') {
          res.status(400).json({ error: `${catalogProd.name} is currently out of stock.` });
          return;
        }
        resolvedItems.push({
          productId: catalogProd.id,
          name: catalogProd.name,
          brand: catalogProd.brand,
          brandOrigin: catalogProd.brandOrigin,
          unitPriceInr: catalogProd.priceInr,
          quantity: qty,
          lineTotalInr: catalogProd.priceInr * qty,
        });
      } else if (productId.startsWith('BG-CUSTOM-')) {
        const customPrice = typeof entry.priceInr === 'number' ? Math.round(entry.priceInr) : 0;
        const customName = typeof entry.name === 'string' ? entry.name.trim().slice(0, 120) : '';
        const customBrand = typeof entry.brand === 'string' ? entry.brand.trim().slice(0, 60) : '';
        if (!customName || !customBrand || customPrice < 1 || customPrice > 1000000) {
          res.status(400).json({ error: 'Invalid custom catalogue item details.' });
          return;
        }
        resolvedItems.push({
          productId,
          name: customName,
          brand: customBrand,
          brandOrigin: entry.brandOrigin === 'international' ? 'international' : 'indian',
          unitPriceInr: customPrice,
          quantity: qty,
          lineTotalInr: customPrice * qty,
        });
      } else {
        res.status(400).json({ error: `Product ${productId} was not found in the catalogue.` });
        return;
      }
    }

    const subtotalInr = resolvedItems.reduce((sum, item) => sum + item.lineTotalInr, 0);
    const shippingInr = subtotalInr >= 999 ? 0 : 79;
    const totalInr = subtotalInr + shippingInr;
    const isMetro = METRO_CITIES.has(city.toLowerCase());
    const estimatedDelivery = isMetro
      ? '1–2 business days (Metro Express)'
      : '2–5 business days (Pan-India Standard)';

    const year = new Date().getFullYear();
    const orderId = `BG-ORD-${year}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const newOrder: Order = {
      id: orderId,
      items: resolvedItems,
      subtotalInr,
      shippingInr,
      totalInr,
      paymentMethod,
      ...(upiId ? { upiId } : {}),
      customer: {
        fullName,
        email,
        phone,
        addressLine,
        city,
        state,
        pinCode,
      },
      status: 'Confirmed',
      placedAt: Date.now(),
      estimatedDelivery,
    };

    try {
      await withOrderLock(async () => {
        const existing = readStoredOrders();
        writeStoredOrders([newOrder, ...existing].slice(0, 500));
      });
      res.status(201).json({ order: newOrder });
    } catch {
      res.status(500).json({ error: 'Unable to save order right now. Please try again.' });
    }
  });

  app.post('/api/orders/lookup', async (req, res) => {
    const body = req.body as {
      orderId?: unknown;
      email?: unknown;
      entries?: Array<{ id?: unknown; email?: unknown }>;
    };

    const allOrders = readStoredOrders();

    if (typeof body.orderId === 'string' && typeof body.email === 'string') {
      const targetId = body.orderId.trim().toUpperCase();
      const targetEmail = body.email.trim().toLowerCase();
      if (!/^BG-ORD-\d{4}-[A-F0-9]{6}$/.test(targetId)) {
        res.status(400).json({ error: 'Invalid order ID format (expected BG-ORD-YYYY-XXXXXX).' });
        return;
      }
      const match = allOrders.find(
        (o) => o.id === targetId && o.customer.email.toLowerCase() === targetEmail
      );
      if (!match) {
        res.status(404).json({ error: 'No matching order found for that Order ID and email.' });
        return;
      }
      res.json({ orders: [match] });
      return;
    }

    if (Array.isArray(body.entries)) {
      const queries = body.entries
        .filter(
          (e): e is { id: string; email: string } =>
            Boolean(e) && typeof e.id === 'string' && typeof e.email === 'string'
        )
        .slice(0, 25);

      const matched = allOrders.filter((order) =>
        queries.some(
          (q) =>
            order.id === q.id.trim().toUpperCase() &&
            order.customer.email.toLowerCase() === q.email.trim().toLowerCase()
        )
      );
      res.json({ orders: matched });
      return;
    }

    res.status(400).json({ error: 'Please provide an Order ID and customer email.' });
  });

  app.patch('/api/orders/:id/cancel', async (req, res) => {
    const orderId = typeof req.params.id === 'string' ? req.params.id.trim().toUpperCase() : '';
    const body = req.body as { email?: unknown; reason?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const reason =
      typeof body.reason === 'string' && body.reason.trim()
        ? body.reason.trim().slice(0, 160)
        : 'Cancelled by customer';

    if (!/^BG-ORD-\d{4}-[A-F0-9]{6}$/.test(orderId)) {
      res.status(400).json({ error: 'Invalid order ID format.' });
      return;
    }
    if (!email) {
      res.status(400).json({ error: 'Customer email is required to cancel an order.' });
      return;
    }

    try {
      let updatedOrder: Order | null = null;
      let notFound = false;
      let forbidden = false;

      await withOrderLock(async () => {
        const existing = readStoredOrders();
        const idx = existing.findIndex((o) => o.id === orderId);
        if (idx === -1) {
          notFound = true;
          return;
        }
        const target = existing[idx];
        if (target.customer.email.toLowerCase() !== email) {
          forbidden = true;
          return;
        }
        if (target.status === 'Cancelled') {
          updatedOrder = target;
          return;
        }
        updatedOrder = {
          ...target,
          status: 'Cancelled',
          cancelledAt: Date.now(),
          cancellationReason: reason,
        };
        existing[idx] = updatedOrder;
        writeStoredOrders(existing);
      });

      if (notFound) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      if (forbidden) {
        res.status(403).json({ error: 'Email does not match the order owner.' });
        return;
      }
      res.json({ order: updatedOrder });
    } catch {
      res.status(500).json({ error: 'Unable to cancel order right now. Please try again.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bharat Gadgets server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
