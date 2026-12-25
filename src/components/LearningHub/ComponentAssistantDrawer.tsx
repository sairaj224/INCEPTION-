import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Send,
  Loader2,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Cpu,
  ArrowRight,
} from 'lucide-react';
import { ComponentAIQueryResponse, VerifiedComponent } from '../../types';

interface ComponentAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuestion?: string;
  activeComponentContext?: VerifiedComponent | null;
  onSelectComponentByName?: (nameOrPart: string) => void;
}

export const ComponentAssistantDrawer: React.FC<ComponentAssistantDrawerProps> = ({
  isOpen,
  onClose,
  initialQuestion = '',
  activeComponentContext = null,
  onSelectComponentByName,
}) => {
  const [question, setQuestion] = useState(initialQuestion);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ComponentAIQueryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sampleQuestions = [
    'How does the LM358 work?',
    'Difference between ESP32 and ESP8266?',
    'How do I connect a DHT22 to Arduino?',
    'Best sensor for soil moisture?',
    'Explain L298N motor driver pinout.',
    'IoT project parts under ₹1,000.',
    'Why is my circuit overheating?',
    'Compare LM7805 vs LM2596.',
  ];

  const handleSubmit = async (queryText?: string) => {
    const q = (queryText || question).trim();
    if (!q) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/component-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          componentContext: activeComponentContext
            ? `${activeComponentContext.name} (${activeComponentContext.partNumber})`
            : undefined,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data = await res.json();
      setResponse(data);
    } catch (err: any) {
      console.error('Failed to query component assistant:', err);
      setError('Unable to fetch technical response right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-[#0b0d12] border-l border-zinc-200 dark:border-zinc-800 h-full flex flex-col shadow-2xl text-zinc-900 dark:text-zinc-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-4 py-3.5 bg-zinc-50/90 dark:bg-[#0f1219]/90 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white truncate">
                  Component AI Engineer
                </h3>
                <span className="text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                  Datasheet Grounded
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                Verified specifications, wiring advice &amp; source citations
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Component AI Engineer"
            className="p-2 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Context Banner */}
        {activeComponentContext && (
          <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/25 flex items-center space-x-2 text-xs font-mono text-amber-800 dark:text-amber-300 shrink-0">
            <Cpu className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              Inspecting:{' '}
              <strong className="text-zinc-900 dark:text-white">
                {activeComponentContext.name}
              </strong>{' '}
              ({activeComponentContext.partNumber})
            </span>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5 text-xs">
          {/* Quick Questions */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold flex items-center space-x-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
              <span>Quick Technical Questions</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuestion(q);
                    handleSubmit(q);
                  }}
                  className="p-2.5 text-left rounded-lg bg-zinc-50 dark:bg-[#131720] hover:border-amber-500/50 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white font-mono text-[11px] leading-tight transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="p-6 rounded-xl bg-zinc-50 dark:bg-[#131720] border border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center space-y-2 text-center">
              <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
              <div className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
                Retrieving datasheet parameters…
              </div>
              <p className="text-[11px] text-zinc-500">
                Checking recommended operating conditions vs. absolute max ratings
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Answer */}
          {response && !loading && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#131720] border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified Technical Guidance</span>
                  </span>
                </div>

                <div className="text-zinc-700 dark:text-zinc-200 leading-relaxed whitespace-pre-line text-xs sm:text-[13px]">
                  {response.answer}
                </div>
              </div>

              {response.verifiedSpecs && Object.keys(response.verifiedSpecs).length > 0 && (
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#131720] border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400 flex items-center space-x-1.5">
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Verified Parameter Summary</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 font-mono text-xs">
                    {Object.entries(response.verifiedSpecs).map(([key, val], idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 bg-white dark:bg-[#090b10] rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2"
                      >
                        <span className="text-zinc-500 dark:text-zinc-400">{key}</span>
                        <strong className="text-zinc-900 dark:text-white text-right">{val}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {response.operatingConditionsVsAbsoluteMax && (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2 text-xs">
                  <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-300 flex items-center space-x-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Safe Operation vs. Absolute Maximum</span>
                  </div>
                  <div className="space-y-1.5 text-zinc-700 dark:text-zinc-200">
                    <p>
                      <strong className="text-emerald-600 dark:text-emerald-400 font-mono">
                        Recommended:{' '}
                      </strong>
                      {response.operatingConditionsVsAbsoluteMax.recommended}
                    </p>
                    <p>
                      <strong className="text-rose-600 dark:text-rose-400 font-mono">
                        Absolute Max:{' '}
                      </strong>
                      {response.operatingConditionsVsAbsoluteMax.absoluteMax}
                    </p>
                  </div>
                </div>
              )}

              {response.safetyWarning && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-800 dark:text-rose-200 flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                  <div>
                    <strong className="font-mono text-[10px] uppercase block">Safety Warning</strong>
                    <span>{response.safetyWarning}</span>
                  </div>
                </div>
              )}

              {response.referencedComponents && response.referencedComponents.length > 0 && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#131720] border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                    Referenced Components
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {response.referencedComponents.map((part, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSelectComponentByName && onSelectComponentByName(part)}
                        className="px-2.5 py-1 rounded-md bg-white dark:bg-[#090b10] hover:border-amber-500/50 border border-zinc-200 dark:border-zinc-700 text-amber-700 dark:text-amber-300 font-mono text-[11px] flex items-center space-x-1 cursor-pointer transition-colors"
                      >
                        <span>{part}</span>
                        <ArrowRight className="w-3 h-3 text-zinc-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {response.sourceCitations && response.sourceCitations.length > 0 && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#131720] border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider font-semibold text-zinc-500">
                    Source Citations
                  </div>
                  <div className="space-y-1.5">
                    {response.sourceCitations.map((src, idx) => (
                      <a
                        key={idx}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-lg bg-white dark:bg-[#090b10] hover:border-amber-500/40 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
                      >
                        <span className="truncate pr-2 font-mono text-[11px]">{src.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Footer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0b0d12] flex items-center space-x-2 shrink-0"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about pins, op-amps, wiring, budgets…"
            className="flex-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-amber-500 rounded-lg px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 disabled:opacity-40 text-white dark:text-zinc-950 font-mono text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
