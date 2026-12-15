import { BookOpen, PlayCircle, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { StorePolicy, TestQuestionItem } from '../types/shop.ts';

interface SupportSectionProps {
  policies: StorePolicy[];
  testQuestions: TestQuestionItem[];
  onRunTestPrompt: (prompt: string) => void;
}

export function SupportSection({
  policies,
  testQuestions,
  onRunTestPrompt,
}: SupportSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(
        testQuestions
          .map((q) => q.category?.trim())
          .filter((c): c is string => Boolean(c))
      )
    );
    return ['All', ...unique];
  }, [testQuestions]);

  const filteredQuestions = useMemo(() => {
    if (selectedCategory === 'All') return testQuestions;
    return testQuestions.filter((q) => q.category === selectedCategory);
  }, [selectedCategory, testQuestions]);

  return (
    <section
      id="support"
      className="border-t border-slate-200 bg-slate-50 py-14 dark:border-slate-800 dark:bg-slate-900/50"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-orange-600 dark:text-orange-400">
            Customer Support & Store Policies
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl dark:text-white">
            Pan-India delivery, returns & warranty policies
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Demonstration store policies referenced by Chartbot Shopping Assistant
            for Indian customers.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {policies.map((policy) => (
            <div
              key={policy.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-2 text-blue-950 dark:text-orange-400">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  {policy.title}
                </h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {policy.summary}
              </p>
              <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                {policy.details.map((detail) => (
                  <li key={detail}>• {detail}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 16 Interactive Sample Questions & Expected Answers */}
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-orange-600 dark:text-orange-400">
                <BookOpen className="h-4 w-4" />
                <span>Chartbot Test Suite · {testQuestions.length} Sample Q&amp;As</span>
              </div>
              <h3 className="font-display mt-1 text-lg font-bold text-blue-950 dark:text-white">
                Sample Questions &amp; Expected Answers for Testing
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Review each sample question and expected answer across all service categories, or click{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">Test in Chartbot</span>{' '}
                to verify live AI responses.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-100 pb-4 dark:border-slate-800">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-blue-950 text-white dark:bg-orange-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-4">
            {filteredQuestions.map((item) => {
              const indexNum = testQuestions.findIndex((t) => t.id === item.id) + 1;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold tracking-wide text-orange-600 uppercase dark:text-orange-400">
                        {item.category || 'General'}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-slate-400 tabular-nums">
                        Q{String(indexNum).padStart(2, '0')}
                      </span>
                    </div>
                    <h4 className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                      {item.topic}
                    </h4>
                    <p className="mt-1.5 text-xs font-medium text-blue-950 dark:text-slate-200">
                      “{item.prompt}”
                    </p>
                    {item.sampleAnswer && (
                      <div className="mt-2.5 border-t border-slate-200/80 pt-2 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Sample Answer:{' '}
                        </span>
                        {item.sampleAnswer}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRunTestPrompt(item.prompt)}
                    className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-blue-950 transition-colors hover:border-orange-500 hover:bg-orange-50/60 hover:text-orange-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-orange-500 dark:hover:text-orange-400"
                  >
                    <PlayCircle className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                    <span>Test in Chartbot</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
