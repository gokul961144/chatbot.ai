import {
  ArrowLeftRight,
  Bot,
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  Heart,
  Languages,
  Loader2,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import type {
  ChatLanguage,
  ChatMessage,
  KnowledgeDocument,
  Product,
  PromptConfig,
  PromptPresetId,
} from '../types/shop.ts';
import {
  PROMPT_PRESETS,
  formatInr,
  sanitizeChatMessageText,
} from '../utils/shopLogic.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface ChatbotWidgetProps {
  isOpen: boolean;
  onToggleOpen: (open: boolean) => void;
  messages: ChatMessage[];
  isLoading: boolean;
  language: ChatLanguage;
  onLanguageChange: (lang: ChatLanguage) => void;
  geminiConfigured: boolean | null;
  products: Product[];
  wishlistIds: string[];
  promptConfig: PromptConfig;
  onChangePromptConfig: (next: PromptConfig) => void;
  knowledgeDocs: KnowledgeDocument[];
  onUploadKnowledgeDoc: (file: File) => Promise<void>;
  onRemoveKnowledgeDoc: (docId: string) => void;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onSetComparisonPair: (ids: [string, string]) => void;
}

const STARTER_SUGGESTIONS_EN = [
  'Which Indian-origin brands do you have?',
  'Recommend an Indian brand laptop under ₹25,000',
  'Is Samsung or Apple an Indian brand?',
  'Show me all gadgets under ₹2,000',
  'What is your delivery and 7-day return policy?',
];

const STARTER_SUGGESTIONS_KN = [
  'ಭಾರತೀಯ ಮೂಲದ ಬ್ರ್ಯಾಂಡ್ ಸ್ಮಾರ್ಟ್‌ವಾಚ್ ತೋರಿಸಿ',
  '₹25,000 ಒಳಗಿನ ಭಾರತೀಯ ಲ್ಯಾಪ್‌ಟಾಪ್ ಶಿಫಾರಸು ಮಾಡಿ',
  'ನಿಮ್ಮ ವಿತರಣಾ ಮತ್ತು ವಾಪಸಾತಿ ನೀತಿ ಏನು?',
];

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-blue-950 dark:bg-slate-800 dark:text-orange-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (
      token.startsWith('*') &&
      token.endsWith('*') &&
      !token.startsWith('**') &&
      token.length > 2
    ) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function renderFormattedText(rawText: string): ReactNode {
  const cleaned = sanitizeChatMessageText(rawText);
  if (!cleaned) return null;

  const lines = cleaned.split('\n');
  const blocks: ReactNode[] = [];
  let listItems: Array<{ ordered: boolean; marker?: string; text: string }> = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    blocks.push(
      isOrdered ? (
        <ol key={`${keyPrefix}-ol`} className="my-1.5 space-y-1 pl-4 list-decimal">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInlineFormatting(item.text)}
            </li>
          ))}
        </ol>
      ) : (
        <ul key={`${keyPrefix}-ul`} className="my-1.5 space-y-1">
          {listItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2 leading-relaxed">
              <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
              <span className="min-w-0 flex-1">{renderInlineFormatting(item.text)}</span>
            </li>
          ))}
        </ul>
      )
    );
    listItems = [];
  };

  lines.forEach((rawLine, lineIdx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`gap-${lineIdx}`);
      return;
    }

    const bulletMatch = line.match(/^(?:[-*•])\s+(.+)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) {
        flushList(`switch-${lineIdx}`);
      }
      listItems.push({ ordered: false, text: bulletMatch[1] });
      return;
    }

    const orderedMatch = line.match(/^(\d+)[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) {
        flushList(`switch-${lineIdx}`);
      }
      listItems.push({ ordered: true, marker: orderedMatch[1], text: orderedMatch[2] });
      return;
    }

    flushList(`line-${lineIdx}`);

    const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <p key={`h-${lineIdx}`} className="font-display mt-2 mb-1 text-xs font-bold tracking-wide uppercase opacity-90">
          {renderInlineFormatting(headingMatch[1])}
        </p>
      );
      return;
    }

    blocks.push(
      <p key={`p-${lineIdx}`} className={blocks.length > 0 ? 'mt-1.5 leading-relaxed' : 'leading-relaxed'}>
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList('end');
  return <div className="space-y-0.5">{blocks}</div>;
}

export function ChatbotWidget({
  isOpen,
  onToggleOpen,
  messages,
  isLoading,
  language,
  onLanguageChange,
  geminiConfigured,
  products,
  wishlistIds,
  promptConfig,
  onChangePromptConfig,
  knowledgeDocs,
  onUploadKnowledgeDoc,
  onRemoveKnowledgeDoc,
  onSendMessage,
  onClearChat,
  onViewProduct,
  onAddToCart,
  onToggleWishlist,
  onSetComparisonPair,
}: ChatbotWidgetProps) {
  const [input, setInput] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<'none' | 'prompt' | 'docs'>('none');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const lastSpokenIdRef = useRef<string | null>(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggleOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onToggleOpen]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      if (ttsSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [ttsSupported]);

  const speakText = (text: string) => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    const cleaned = sanitizeChatMessageText(text).replace(/[*`#]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (!autoSpeak || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.role === 'assistant' && last.id !== lastSpokenIdRef.current) {
      lastSpokenIdRef.current = last.id;
      speakText(last.text);
    }
  }, [messages, autoSpeak]);

  const handleToggleMic = () => {
    if (!speechSupported) {
      setVoiceNote('Voice input is not supported in this browser.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    setVoiceNote(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (transcript.trim()) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
      setVoiceNote('Could not capture voice audio. Check microphone permission.');
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    onSendMessage(trimmed);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setDocError(null);
    setIsUploadingDoc(true);
    try {
      await onUploadKnowledgeDoc(file);
    } catch (err) {
      setDocError(
        err instanceof Error ? err.message : 'Unable to upload knowledge document.'
      );
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const activePreset = PROMPT_PRESETS[promptConfig.presetId] ?? PROMPT_PRESETS.advisor;

  const latestAssistant = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');
  const activeSuggestions = Array.from(
    new Set(
      latestAssistant?.followUpSuggestions && latestAssistant.followUpSuggestions.length > 0
        ? latestAssistant.followUpSuggestions
        : language === 'kn'
        ? STARTER_SUGGESTIONS_KN
        : STARTER_SUGGESTIONS_EN
    )
  );

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => onToggleOpen(true)}
          aria-label="Open Chartbot Shopping Assistant"
          className="fixed right-5 bottom-5 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-orange-600 px-5 text-sm font-semibold text-white shadow-lg transition-transform duration-150 hover:scale-[1.02] hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
        >
          <Bot className="h-5 w-5" />
          <span>Chartbot</span>
        </button>
      )}

      {isOpen && (
        <section
          aria-label="Chartbot Shopping Assistant chat window"
          className="fixed right-0 bottom-0 z-50 flex h-[100dvh] w-full flex-col border border-slate-200 bg-white shadow-2xl sm:right-5 sm:bottom-5 sm:h-[640px] sm:max-h-[calc(100vh-2.5rem)] sm:w-[440px] sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-blue-950 px-4 py-3 text-white sm:rounded-t-2xl dark:border-slate-800 dark:bg-slate-950">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 shrink-0 text-orange-400" />
                <h2 className="font-display truncate text-sm font-bold text-white">
                  Chartbot Shopping Assistant
                </h2>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-300">
                {geminiConfigured === false
                  ? 'Demo Mode (Gemini API key not configured)'
                  : 'Powered by Gemini AI · Indian & International Catalogue'}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onLanguageChange(language === 'en' ? 'kn' : 'en')}
                title="Switch between English and Kannada"
                aria-label="Toggle language between English and Kannada"
                className="inline-flex h-8 items-center gap-1 rounded-md border border-blue-800 bg-blue-900/60 px-2 text-xs font-medium text-white hover:bg-blue-900 dark:border-slate-700 dark:bg-slate-800"
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{language === 'en' ? 'EN' : 'KN'}</span>
              </button>

              {ttsSupported && (
                <button
                  type="button"
                  onClick={() => {
                    if (autoSpeak) window.speechSynthesis.cancel();
                    setAutoSpeak((prev) => !prev);
                  }}
                  title={autoSpeak ? 'Mute automatic voice replies' : 'Auto-speak replies'}
                  aria-label="Toggle text-to-speech auto-read"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                    autoSpeak
                      ? 'border-orange-500 bg-orange-600 text-white'
                      : 'border-blue-800 bg-blue-900/60 text-slate-200 hover:bg-blue-900 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>
              )}

              <button
                type="button"
                onClick={onClearChat}
                title="Clear chat history"
                aria-label="Clear chat history"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-blue-800 bg-blue-900/60 text-slate-200 hover:bg-blue-900 dark:border-slate-700 dark:bg-slate-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onToggleOpen(false)}
                aria-label="Close chat window"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-blue-800 bg-blue-900/60 text-slate-200 hover:bg-blue-900 dark:border-slate-700 dark:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Prompt Customization & Knowledge Document Toolbar */}
          <div className="border-b border-slate-200 bg-slate-100/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActivePanel((prev) => (prev === 'prompt' ? 'none' : 'prompt'))
                }
                aria-expanded={activePanel === 'prompt'}
                className={`inline-flex h-7 min-w-0 flex-1 items-center justify-between gap-1.5 rounded-md border px-2.5 text-[11px] font-semibold transition-colors ${
                  activePanel === 'prompt'
                    ? 'border-blue-900 bg-blue-950 text-white dark:border-orange-500 dark:bg-orange-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Prompt: {activePreset.label}</span>
                </span>
                {activePanel === 'prompt' ? (
                  <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setActivePanel((prev) => (prev === 'docs' ? 'none' : 'docs'))
                }
                aria-expanded={activePanel === 'docs'}
                className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-semibold transition-colors ${
                  activePanel === 'docs'
                    ? 'border-blue-900 bg-blue-950 text-white dark:border-orange-500 dark:bg-orange-600'
                    : knowledgeDocs.length > 0
                    ? 'border-orange-500 bg-orange-50 text-orange-700 dark:border-orange-500/70 dark:bg-orange-950/50 dark:text-orange-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <span>
                  PDF / Docs{knowledgeDocs.length > 0 ? ` (${knowledgeDocs.length})` : ''}
                </span>
                {activePanel === 'docs' ? (
                  <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                )}
              </button>
            </div>

            {activePanel === 'prompt' && (
              <div className="mt-2 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-bold text-blue-950 dark:text-white">
                    Prompt Design & Customization
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onChangePromptConfig({ presetId: 'advisor', customInstructions: '' })
                    }
                    className="text-[11px] font-semibold text-orange-600 hover:underline dark:text-orange-400"
                  >
                    Reset Default
                  </button>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {(Object.keys(PROMPT_PRESETS) as PromptPresetId[]).map((presetKey) => {
                    const preset = PROMPT_PRESETS[presetKey];
                    const selected = promptConfig.presetId === presetKey;
                    return (
                      <button
                        key={presetKey}
                        type="button"
                        onClick={() =>
                          onChangePromptConfig({
                            ...promptConfig,
                            presetId: presetKey,
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                          selected
                            ? 'border-orange-500 bg-orange-50 text-blue-950 dark:bg-orange-950/40 dark:text-orange-200'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        <span className="block truncate text-[11px] font-semibold">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {activePreset.description}
                </p>

                <label className="mt-2 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Custom Instructions (optional)
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={promptConfig.customInstructions}
                    onChange={(e) =>
                      onChangePromptConfig({
                        ...promptConfig,
                        customInstructions: e.target.value,
                      })
                    }
                    placeholder="e.g., Prioritise Indian-origin brands, highlight warranty duration, and reply in 3 concise bullet points."
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </label>
              </div>
            )}

            {activePanel === 'docs' && (
              <div className="mt-2 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-display font-bold text-blue-950 dark:text-white">
                      Upload PDF or Knowledge Document
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      PDF (up to 4 MB), TXT, MD, CSV, or JSON (max 5 docs).
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,.md,.csv,.json,application/pdf,text/plain,text/markdown,text/csv,application/json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploadingDoc || knowledgeDocs.length >= 5}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-orange-600 px-3 text-[11px] font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
                  >
                    {isUploadingDoc ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Reading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload File</span>
                      </>
                    )}
                  </button>
                </div>

                {docError && (
                  <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
                    {docError}
                  </p>
                )}

                {knowledgeDocs.length === 0 ? (
                  <p className="mt-2 rounded-lg border border-dashed border-slate-200 px-3 py-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    No knowledge document attached yet. Upload a product brochure, spec sheet, or store FAQ to ask Chartbot questions about it.
                  </p>
                ) : (
                  <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto pr-0.5">
                    {knowledgeDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-semibold text-slate-900 dark:text-white">
                            {doc.fileName}{' '}
                            <span className="font-mono font-normal text-slate-500">
                              ({Math.max(1, Math.round(doc.sizeBytes / 1024))} KB)
                            </span>
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-400">
                            {doc.summary}
                          </p>
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => {
                              setActivePanel('none');
                              onSendMessage(
                                `Summarize the key points from uploaded document ${doc.fileName}`
                              );
                            }}
                            className="mt-1 text-[11px] font-semibold text-blue-950 hover:text-orange-600 disabled:opacity-50 dark:text-orange-400"
                          >
                            Ask Chartbot to summarize →
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveKnowledgeDoc(doc.id)}
                          aria-label={`Remove ${doc.fileName}`}
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-200 hover:text-red-600 dark:hover:bg-slate-800"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-4 dark:bg-slate-950/60"
          >
            {messages.map((msg, msgIndex) => {
              const isUser = msg.role === 'user';
              const combinedIds = Array.from(
                new Set([
                  ...(msg.matchedProductIds ?? []),
                  ...(msg.comparisonProductIds ?? []),
                ])
              );
              const matchedProducts = combinedIds
                .map((id) => products.find((p) => p.id === id))
                .filter((p): p is Product => Boolean(p));

              const previousUserPrompt =
                msg.isError && msgIndex > 0
                  ? [...messages.slice(0, msgIndex)]
                      .reverse()
                      .find((m) => m.role === 'user')?.text
                  : undefined;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'rounded-br-sm bg-blue-950 text-white dark:bg-orange-600'
                        : msg.isError
                        ? 'rounded-bl-sm border border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200'
                        : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <div>{renderFormattedText(msg.text)}</div>

                    {msg.isError && previousUserPrompt && (
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => onSendMessage(previousUserPrompt)}
                        className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-md border border-red-300 bg-white px-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 dark:border-red-700 dark:bg-red-950 dark:text-red-200"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Retry</span>
                      </button>
                    )}

                    {!isUser && !msg.isError && (
                      <div className="mt-2 flex items-center justify-between gap-3 border-t border-slate-100 pt-1.5 text-[11px] text-slate-400 dark:border-slate-800">
                        <span>
                          {msg.mode === 'demo' ? 'Demo Response' : 'Chartbot'}
                        </span>
                        {ttsSupported && (
                          <button
                            type="button"
                            onClick={() => speakText(msg.text)}
                            className="inline-flex items-center gap-1 text-slate-500 hover:text-orange-600 dark:text-slate-400 dark:hover:text-orange-400"
                          >
                            <Volume2 className="h-3 w-3" />
                            <span>Listen</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {!isUser &&
                    (matchedProducts.length > 0 ||
                      (msg.comparisonProductIds &&
                        msg.comparisonProductIds.length === 2)) && (
                      <div className="mt-2 w-full max-w-[92%] space-y-2">
                        {matchedProducts.map((prod) => {
                          const wishlisted = wishlistIds.includes(prod.id);
                          return (
                            <div
                              key={prod.id}
                              className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                            >
                              <ProductVisual
                                product={prod}
                                className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 dark:border-slate-700"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                                  {prod.name}
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                  <span className="font-mono font-semibold text-blue-950 tabular-nums dark:text-white">
                                    {formatInr(prod.priceInr)}
                                  </span>{' '}
                                  ·{' '}
                                  {prod.brandOrigin === 'indian'
                                    ? 'Indian Brand'
                                    : `Intl (${prod.brandCountry})`}
                                </p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => onToggleWishlist(prod)}
                                  aria-label={`Save ${prod.name} to wishlist`}
                                  className={`inline-flex h-8 w-8 items-center justify-center rounded-md border ${
                                    wishlisted
                                      ? 'border-orange-500 bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400'
                                      : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onViewProduct(prod)}
                                  aria-label={`View ${prod.name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={prod.availability === 'Out of Stock'}
                                  onClick={() => onAddToCart(prod)}
                                  aria-label={`Add ${prod.name} to cart`}
                                  className="inline-flex h-8 items-center gap-1 rounded-md bg-blue-950 px-2.5 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-700"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Add</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {msg.comparisonProductIds &&
                          msg.comparisonProductIds.length === 2 && (
                            <button
                              type="button"
                              onClick={() =>
                                onSetComparisonPair(
                                  msg.comparisonProductIds as [string, string]
                                )
                              }
                              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-blue-900 bg-blue-50 px-3 text-xs font-semibold text-blue-950 hover:bg-blue-100 dark:border-orange-500 dark:bg-orange-950/40 dark:text-orange-300"
                            >
                              <ArrowLeftRight className="h-3.5 w-3.5" />
                              <span>Open Full Side-by-Side Comparison</span>
                            </button>
                          )}
                      </div>
                    )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                </div>
              </div>
            )}
          </div>

          {/* Suggestions & Input */}
          <div className="border-t border-slate-200 bg-white px-3 pt-2.5 pb-2.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {activeSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSendMessage(suggestion)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-orange-500 hover:text-orange-600 whitespace-nowrap shrink-0 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            {voiceNote && (
              <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-400">
                {voiceNote}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMic}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  isListening
                    ? 'border-red-500 bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  language === 'kn'
                    ? 'ಭಾರತೀಯ ಬ್ರ್ಯಾಂಡ್, ಬೆಲೆ ಅಥವಾ ಹೋಲಿಕೆ ಕೇಳಿ...'
                    : 'Ask about Indian brands, budget ₹, specs, or deals...'
                }
                aria-label="Message Chartbot Shopping Assistant"
                className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  );
}
