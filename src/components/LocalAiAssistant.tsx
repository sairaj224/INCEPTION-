import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Cpu,
  Zap,
  ShieldAlert,
  ShoppingCart,
  ArrowRight,
  Trash2,
  RefreshCw,
  Settings2,
  Calculator,
  Check,
  Terminal,
  Lock,
  Sparkles,
} from 'lucide-react';
import { Product, Project } from '../types';
import {
  fetchLocalAiStatus,
  sendLocalAiMessage,
  LocalAiStatus,
  LocalAiChatResponse,
} from '../lib/localAiApi';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  meta?: LocalAiChatResponse;
}

interface LocalAiAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  projects: Project[];
  ownedProductIds: Set<string>;
  onAddToCart: (product: Product, quantity?: number) => void;
  onSelectProduct: (product: Product) => void;
  onSelectProject: (project: Project) => void;
  initialPrompt?: string | null;
  onClearInitialPrompt?: () => void;
  onStatusChange?: (status: LocalAiStatus | null) => void;
}

const STORAGE_KEY = 'inception_local_ai_history_v1';

const QUICK_PROMPTS = [
  'Best Wi-Fi board under ₹400',
  'LED resistor 9V red 20mA',
  'Voltage divider 5V to 3.3V',
  'Compare ESP32 vs Arduino Uno',
  'What can I build under ₹700?',
  'LM7805 heat 12V to 5V 0.5A',
];

function renderFormattedText(text: string): React.ReactNode[] {
  // Simple safe inline renderer for **bold**, `code`, and _italic_
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g).filter(Boolean);
    return (
      <p key={lineIdx} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={idx} className="font-semibold text-zinc-900 dark:text-zinc-100">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={idx}
                className="px-1.5 py-0.5 mx-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-amber-700 dark:text-amber-300 font-mono text-[11px]"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
            return (
              <em key={idx} className="italic text-zinc-500 dark:text-zinc-400">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </p>
    );
  });
}

export const LocalAiAssistant: React.FC<LocalAiAssistantProps> = ({
  isOpen,
  onClose,
  products,
  projects,
  ownedProductIds,
  onAddToCart,
  onSelectProduct,
  onSelectProject,
  initialPrompt,
  onClearInitialPrompt,
  onStatusChange,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        content:
          '**Welcome to Inception AI** — fast, private hardware assistance with zero cloud API keys required.\n\nAsk me to **find parts by budget**, **calculate LED resistors or voltage dividers**, **compare boards**, or **check 3.3V / 5V wiring safety**. Connect **Ollama** anytime for full generative chat.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<LocalAiStatus | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [enginePreference, setEnginePreference] = useState<'auto' | 'local' | 'ollama'>('auto');
  const [ollamaUrl, setOllamaUrl] = useState('http://127.0.0.1:11434');
  const [ollamaModel, setOllamaModel] = useState('');
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const probeStatus = async (urlOverride?: string) => {
    try {
      const s = await fetchLocalAiStatus(urlOverride ?? ollamaUrl);
      setStatus(s);
      if (onStatusChange) onStatusChange(s);
      if (!ollamaModel && s.ollama.recommendedModel) {
        setOllamaModel(s.ollama.recommendedModel);
      }
    } catch {
      setStatus(null);
      if (onStatusChange) onStatusChange(null);
    }
  };

  useEffect(() => {
    probeStatus();
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // ignore storage quota
    }
  }, [messages]);

  const handleSend = async (rawPrompt?: string) => {
    const text = (rawPrompt ?? input).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!rawPrompt) setInput('');
    setIsLoading(true);

    try {
      const historyPayload = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await sendLocalAiMessage({
        message: text,
        products,
        projects,
        ownedProductIds,
        enginePreference,
        ollamaUrl,
        ollamaModel: ollamaModel || undefined,
        history: historyPayload,
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        meta: res,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: `Could not reach the local backend endpoint: ${err?.message || 'Unknown error'}. Make sure the dev server is running.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialPrompt) {
      handleSend(initialPrompt);
      onClearInitialPrompt?.();
    }
  }, [isOpen, initialPrompt]);

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content:
          '**Chat cleared.** Ready for your next local component search, project budget query, or circuit calculation.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleQuickAdd = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    onAddToCart(prod, 1);
    setAddedProductId(productId);
    setTimeout(() => setAddedProductId(null), 1400);
  };

  if (!isOpen) return null;

  const isOllamaActive = Boolean(status?.ollama.available && enginePreference !== 'local');

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Workbench Drawer */}
      <aside className="relative z-10 w-full max-w-lg h-full flex flex-col bg-white dark:bg-[#0b0d12] border-l border-zinc-200 dark:border-zinc-800 shadow-2xl">
        {/* Top Bar */}
        <div className="px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/90 dark:bg-[#0f1219]/90 backdrop-blur">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Cpu className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                  Inception AI Assistant
                </h2>
                <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-soft-pulse" />
                  <span>{isOllamaActive ? 'Ollama' : 'Offline Ready'}</span>
                </span>
              </div>
              <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 flex items-center space-x-1 truncate">
                <Lock className="w-3 h-3 shrink-0" />
                <span>
                  {isOllamaActive
                    ? `Local LLM: ${ollamaModel || status?.ollama.recommendedModel}`
                    : 'Private on-device engine • No API key'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setShowSettings((v) => !v)}
              className={`p-2 rounded-md border text-xs transition-colors cursor-pointer ${
                showSettings
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                  : 'border-transparent hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
              }`}
              title="Inception AI & Ollama Settings"
            >
              <Settings2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleClear}
              className="p-2 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors cursor-pointer"
              title="Clear chat history"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors cursor-pointer"
              aria-label="Close Inception AI"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Engine Settings Drawer */}
        {showSettings && (
          <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#10141d] space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono uppercase tracking-wider text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                Inference Backend
              </span>
              <button
                onClick={() => probeStatus(ollamaUrl)}
                className="inline-flex items-center space-x-1 text-[11px] font-mono text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Re-probe Ollama</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
              {(['auto', 'local', 'ollama'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setEnginePreference(mode)}
                  className={`py-1.5 rounded-md border uppercase tracking-wider transition-all cursor-pointer ${
                    enginePreference === mode
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-900 dark:border-zinc-100 font-semibold'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-600'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 block">
                Local Ollama URL (localhost only)
              </label>
              <input
                type="text"
                value={ollamaUrl}
                onChange={(e) => setOllamaUrl(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 font-mono text-[11px] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {status?.ollama.available ? (
              <div className="space-y-1">
                <label className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 block">
                  Ollama Detected ({status.ollama.models.length} models)
                </label>
                <select
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 font-mono text-[11px] text-zinc-900 dark:text-zinc-100"
                >
                  {status.ollama.models.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="p-2.5 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <strong className="text-zinc-800 dark:text-zinc-200">Optional Local LLM:</strong>{' '}
                Run <code className="text-amber-600 dark:text-amber-400">ollama run qwen2.5:3b</code>{' '}
                to enable full generative answers with live store RAG. Until then, the built-in{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">Local Engine</strong>{' '}
                handles catalog search, calculators & safety checks offline.
              </div>
            )}
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-xl px-3.5 py-2.5 text-xs space-y-1.5 ${
                  msg.role === 'user'
                    ? 'bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 font-medium rounded-br-sm'
                    : 'bg-zinc-100 dark:bg-[#131720] border border-zinc-200 dark:border-zinc-800/90 text-zinc-700 dark:text-zinc-300 rounded-bl-sm'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="leading-relaxed">{msg.content}</p>
                ) : (
                  <div className="space-y-1">{renderFormattedText(msg.content)}</div>
                )}

                {/* Structured Calculator Card */}
                {msg.meta?.calculations && (
                  <div className="mt-2.5 p-2.5 rounded-lg bg-white dark:bg-[#0b0d12] border border-cyan-500/30 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400 font-semibold">
                      <span className="flex items-center space-x-1">
                        <Calculator className="w-3 h-3" />
                        <span>{msg.meta.calculations.title}</span>
                      </span>
                      <span className="text-zinc-500 normal-case">{msg.meta.calculations.formula}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {msg.meta.calculations.metrics.map((m, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded bg-zinc-50 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800"
                        >
                          <div className="text-[10px] text-zinc-500 font-mono">{m.label}</div>
                          <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100 font-mono tabular-nums">
                            {m.value}
                          </div>
                          {m.hint && <div className="text-[9px] text-zinc-500 leading-tight mt-0.5">{m.hint}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safety Warnings */}
                {msg.meta?.safetyWarnings && msg.meta.safetyWarnings.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {msg.meta.safetyWarnings.map((w, i) => (
                      <div
                        key={i}
                        className="flex items-start space-x-2 p-2 rounded-md bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-200"
                      >
                        <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Matched Products with 1-Click Add */}
                {msg.meta?.matchedProducts && msg.meta.matchedProducts.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-semibold">
                      Store Matches
                    </div>
                    {msg.meta.matchedProducts.map((mp) => {
                      const full = products.find((p) => p.id === mp.id);
                      const isAdded = addedProductId === mp.id;
                      return (
                        <div
                          key={mp.id}
                          className="flex items-center justify-between gap-2 p-2 rounded-md bg-white dark:bg-[#0b0d12] border border-zinc-200 dark:border-zinc-800"
                        >
                          <button
                            onClick={() => {
                              if (full) {
                                onSelectProduct(full);
                                onClose();
                              }
                            }}
                            className="text-left min-w-0 flex-1 group cursor-pointer"
                          >
                            <div className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 truncate">
                              {mp.name}
                            </div>
                            <div className="text-[10px] font-mono text-zinc-500 tabular-nums">
                              ₹{mp.price} · {mp.inStock ? 'In stock' : 'Out of stock'}
                            </div>
                          </button>
                          <button
                            onClick={() => handleQuickAdd(mp.id)}
                            disabled={!mp.inStock}
                            className={`px-2 py-1 rounded text-[10px] font-mono font-semibold flex items-center space-x-1 shrink-0 cursor-pointer transition-colors ${
                              isAdded
                                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/40'
                                : 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-40'
                            }`}
                          >
                            {isAdded ? <Check className="w-3 h-3" /> : <ShoppingCart className="w-3 h-3" />}
                            <span>{isAdded ? 'Added' : 'Add'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Matched Projects */}
                {msg.meta?.matchedProjects && msg.meta.matchedProjects.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-semibold">
                      Project Blueprints
                    </div>
                    {msg.meta.matchedProjects.map((mj) => {
                      const full = projects.find((p) => p.id === mj.id);
                      return (
                        <button
                          key={mj.id}
                          onClick={() => {
                            if (full) {
                              onSelectProject(full);
                              onClose();
                            }
                          }}
                          className="w-full flex items-center justify-between gap-2 p-2 rounded-md bg-white dark:bg-[#0b0d12] border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 transition-colors text-left cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <div className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 truncate">
                              {mj.title}
                            </div>
                            <div className="text-[10px] font-mono text-zinc-500 tabular-nums">
                              ₹{mj.estimatedBudget} · {mj.difficulty} · {mj.estimatedHours}h
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Follow-up suggestions */}
                {msg.meta?.followUpSuggestions && msg.meta.followUpSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {msg.meta.followUpSuggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => handleSend(s)}
                        className="px-2 py-0.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-[10px] font-mono text-zinc-600 dark:text-zinc-300 hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Meta Footer */}
              <div className="mt-1 px-1 flex items-center space-x-2 text-[10px] font-mono text-zinc-400">
                <span>{msg.timestamp}</span>
                {msg.meta && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center space-x-1">
                      {msg.meta.engine === 'ollama' ? (
                        <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                      ) : (
                        <Zap className="w-2.5 h-2.5 text-emerald-400" />
                      )}
                      <span>{msg.meta.engineLabel}</span>
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">{msg.meta.latencyMs}ms</span>
                  </>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center space-x-2 text-xs font-mono text-zinc-500 px-1">
              <Terminal className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              <span>Running local inference…</span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Prompt Chips */}
        <div className="px-4 py-2 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center gap-1.5 overflow-x-auto bg-zinc-50/70 dark:bg-[#0d1017]">
          {QUICK_PROMPTS.map((chip) => (
            <button
              key={chip}
              onClick={() => handleSend(chip)}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono text-zinc-600 dark:text-zinc-300 hover:border-emerald-500/60 hover:text-emerald-600 dark:hover:text-emerald-300 whitespace-nowrap transition-colors cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0b0d12] flex items-center space-x-2"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about parts, budgets, LED resistor, voltage divider…"
            className="flex-1 px-3 py-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Run</span>
          </button>
        </form>
      </aside>
    </div>
  );
};
