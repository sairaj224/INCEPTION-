import React, { useState } from 'react';
import {
  Sparkles,
  Cpu,
  ArrowRight,
  ShoppingCart,
  Plus,
  Minus,
  Radio,
  Gauge,
  Monitor,
  BatteryCharging,
  Cog,
  ShieldCheck,
  Zap,
  Lock,
  Terminal,
  Compass,
  Calculator,
} from 'lucide-react';
import { Product, Project, CartItem } from '../types';
import { OptimizedImage } from './OptimizedImage';
import { sendLocalAiMessage, LocalAiChatResponse, LocalAiStatus } from '../lib/localAiApi';

interface StorefrontHeroProps {
  products: Product[];
  projects: Project[];
  ownedProductIds: Set<string>;
  localAiStatus: LocalAiStatus | null;
  cartItems?: CartItem[];
  onUpdateCartQuantity?: (productId: string, newQty: number) => void;
  onOpenLocalAi: (initialPrompt?: string) => void;
  onOpenFinder: () => void;
  onNavigateMarketplace: (category?: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onSelectProduct: (product: Product) => void;
  onSelectProject: (project: Project) => void;
}

const CATEGORIES = [
  { name: 'Microcontrollers', label: 'MCUs & Boards', icon: Cpu, accent: 'text-amber-500 bg-amber-500/10 border-amber-500/25' },
  { name: 'Sensors', label: 'Sensors', icon: Radio, accent: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25' },
  { name: 'Actuators', label: 'Motors & Relays', icon: Cog, accent: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/25' },
  { name: 'Displays', label: 'OLED & LCD', icon: Monitor, accent: 'text-violet-500 bg-violet-500/10 border-violet-500/25' },
  { name: 'Power & Accessories', label: 'Power & Wiring', icon: BatteryCharging, accent: 'text-rose-500 bg-rose-500/10 border-rose-500/25' },
];

const QUICK_ASKS = [
  'Best Wi-Fi board under ₹400',
  'LED resistor 9V red 20mA',
  'Voltage divider 5V to 3.3V',
];

export const StorefrontHero: React.FC<StorefrontHeroProps> = ({
  products,
  projects,
  ownedProductIds,
  localAiStatus,
  cartItems = [],
  onUpdateCartQuantity,
  onOpenLocalAi,
  onOpenFinder,
  onNavigateMarketplace,
  onAddToCart,
  onSelectProduct,
  onSelectProject,
}) => {
  const [quickPrompt, setQuickPrompt] = useState('');
  const [quickResult, setQuickResult] = useState<LocalAiChatResponse | null>(null);
  const [isRunningQuick, setIsRunningQuick] = useState(false);

  const getCartQty = (productId: string) =>
    cartItems.find((ci) => ci.product.id === productId)?.quantity || 0;

  const inStockCount = products.filter((p) => p.inStock).length;
  const minPrice = products.length > 0 ? Math.min(...products.map((p) => p.price)) : 0;
  const featuredProducts = [...products]
    .sort((a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular)))
    .slice(0, 4);

  const runQuickAsk = async (promptText?: string) => {
    const query = (promptText ?? quickPrompt).trim();
    if (!query || isRunningQuick) return;
    setQuickPrompt(query);
    setIsRunningQuick(true);
    try {
      const res = await sendLocalAiMessage({
        message: query,
        products,
        projects,
        ownedProductIds,
        enginePreference: 'auto',
      });
      setQuickResult(res);
    } catch {
      onOpenLocalAi(query);
    } finally {
      setIsRunningQuick(false);
    }
  };

  const handleFeaturedAdd = (prod: Product) => {
    onAddToCart(prod, 1);
  };

  const ollamaOnline = Boolean(localAiStatus?.ollama.available);

  return (
    <div className="space-y-8">
      {/* Split Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#0d1016] pcb-grid-bg hero-spotlight shadow-sm dark:shadow-2xl">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 lg:p-10 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-mono text-[11px] font-semibold uppercase tracking-wider">
                <Zap className="w-3 h-3" />
                <span>Next-Gen Electronics Store</span>
              </span>
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-soft-pulse" />
                <span>{ollamaOnline ? `Inception AI: Connected` : 'Inception AI: Ready Offline'}</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-zinc-900 dark:text-white">
              Precision parts.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-400 to-emerald-400">
                Built-in Inception AI.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
              Source bench-tested microcontrollers, sensors, and modular project kits. Calculate resistors, check 3.3V/5V safety, and deduct parts you already own — privately, right on your machine.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={() => onNavigateMarketplace('All')}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-semibold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer shadow-md"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Shop Components</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onOpenLocalAi()}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer shadow-md"
              >
                <Cpu className="w-4 h-4" />
                <span>Open Inception AI</span>
              </button>

              <button
                onClick={onOpenFinder}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-white/80 hover:bg-white dark:bg-zinc-900/90 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 font-medium text-xs sm:text-sm transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Project Finder</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>100% Bench-Tested</span>
              </span>
              <span className="inline-flex items-center space-x-1.5">
                <Lock className="w-3.5 h-3.5 text-cyan-500" />
                <span>Private Hardware AI</span>
              </span>
            </div>
          </div>

          {/* Right Column: Live Local AI Quick-Ask Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl bg-white/95 dark:bg-[#090b10]/95 border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden backdrop-blur">
              {/* Terminal Top Bar */}
              <div className="px-3.5 py-2.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/70">
                <div className="flex items-center space-x-2 text-[11px] font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                  <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                  <span>inception-ai://quick-ask</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                  {ollamaOnline ? 'Ollama + RAG' : '0ms Cloud • Offline'}
                </span>
              </div>

              <div className="p-3.5 space-y-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runQuickAsk();
                  }}
                  className="flex items-center space-x-2"
                >
                  <input
                    type="text"
                    value={quickPrompt}
                    onChange={(e) => setQuickPrompt(e.target.value)}
                    placeholder="Try: LED resistor 9V red 20mA…"
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={isRunningQuick || !quickPrompt.trim()}
                    className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-mono font-semibold shrink-0 cursor-pointer transition-colors"
                  >
                    {isRunningQuick ? '…' : 'Ask'}
                  </button>
                </form>

                {/* Preset Quick Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_ASKS.map((q) => (
                    <button
                      key={q}
                      onClick={() => runQuickAsk(q)}
                      className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-900 hover:bg-emerald-500/10 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/40 text-[10px] font-mono text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Live Result Preview */}
                {quickResult ? (
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                    {quickResult.calculations ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono text-cyan-600 dark:text-cyan-400 font-semibold uppercase">
                          <span className="flex items-center space-x-1">
                            <Calculator className="w-3 h-3" />
                            <span>{quickResult.calculations.title}</span>
                          </span>
                          <span className="text-zinc-500 normal-case">{quickResult.latencyMs}ms</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {quickResult.calculations.metrics.map((m, i) => (
                            <div key={i} className="px-2 py-1.5 rounded bg-white dark:bg-[#0b0d12] border border-zinc-200 dark:border-zinc-800">
                              <div className="text-[9px] font-mono text-zinc-500">{m.label}</div>
                              <div className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{m.value}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : quickResult.matchedProducts.length > 0 ? (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold uppercase flex items-center justify-between">
                          <span>Top Local Matches</span>
                          <span className="text-zinc-500 normal-case">{quickResult.latencyMs}ms</span>
                        </div>
                        {quickResult.matchedProducts.slice(0, 3).map((mp) => {
                          const full = products.find((p) => p.id === mp.id);
                          return (
                            <button
                              key={mp.id}
                              onClick={() => full && onSelectProduct(full)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-white dark:bg-[#0b0d12] border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 text-left cursor-pointer"
                            >
                              <span className="text-[11px] font-medium text-zinc-900 dark:text-zinc-100 truncate pr-2">{mp.name}</span>
                              <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 shrink-0 tabular-nums">₹{mp.price}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : quickResult.matchedProjects.length > 0 ? (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-semibold uppercase">
                          Recommended Blueprints
                        </div>
                        {quickResult.matchedProjects.slice(0, 2).map((mj) => {
                          const full = projects.find((p) => p.id === mj.id);
                          return (
                            <button
                              key={mj.id}
                              onClick={() => full && onSelectProject(full)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-white dark:bg-[#0b0d12] border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 text-left cursor-pointer"
                            >
                              <span className="text-[11px] font-medium text-zinc-900 dark:text-zinc-100 truncate pr-2">{mj.title}</span>
                              <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0 tabular-nums">₹{mj.estimatedBudget}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-300 line-clamp-3 leading-relaxed">
                        {quickResult.answer.replace(/\*\*/g, '')}
                      </p>
                    )}

                    <button
                      onClick={() => onOpenLocalAi()}
                      className="w-full pt-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      <span>Continue in Inception AI</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-dashed border-zinc-300 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    Runs locally with zero API keys. Ask for <span className="font-mono text-zinc-800 dark:text-zinc-200">parts under ₹300</span>,{' '}
                    <span className="font-mono text-zinc-800 dark:text-zinc-200">resistor math</span>, or{' '}
                    <span className="font-mono text-zinc-800 dark:text-zinc-200">ESP32 vs Uno</span>.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Store Telemetry Bar */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 dark:divide-zinc-800/80 border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-[#090b10]/70 backdrop-blur">
          <div className="px-5 py-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Catalog SKUs</div>
            <div className="text-lg font-bold font-mono text-zinc-900 dark:text-white tabular-nums">{products.length}</div>
          </div>
          <div className="px-5 py-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Ready to Ship</div>
            <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">{inStockCount} in stock</div>
          </div>
          <div className="px-5 py-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Project Kits</div>
            <div className="text-lg font-bold font-mono text-zinc-900 dark:text-white tabular-nums">{projects.length} blueprints</div>
          </div>
          <div className="px-5 py-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Parts Starting At</div>
            <div className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400 tabular-nums">₹{minPrice}</div>
          </div>
        </div>
      </section>

      {/* Category Quick-Jump Row */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
            <Gauge className="w-4 h-4 text-amber-500" />
            <span>Shop by Category</span>
          </h2>
          <button
            onClick={() => onNavigateMarketplace('All')}
            className="text-xs font-mono text-amber-600 dark:text-amber-400 hover:underline flex items-center space-x-1 cursor-pointer"
          >
            <span>View all</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <button
                key={cat.name}
                onClick={() => onNavigateMarketplace(cat.name)}
                className="group flex items-center space-x-3 p-3.5 rounded-xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 hover:border-amber-500/50 dark:hover:border-amber-500/40 transition-all text-left cursor-pointer tactile-surface"
              >
                <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${cat.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 truncate">
                    {cat.label}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500 tabular-nums">{count} items</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured In-Stock Components Shelf */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
              Popular Lab Essentials
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Top-picked modules used in campus builds & IoT prototypes
            </p>
          </div>
          <button
            onClick={() => onNavigateMarketplace('All')}
            className="text-xs font-mono text-amber-600 dark:text-amber-400 hover:underline flex items-center space-x-1 cursor-pointer"
          >
            <span>Full Store</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredProducts.map((p) => {
            const cartQty = getCartQty(p.id);
            return (
              <div
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className="group rounded-xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 hover:border-amber-500/50 transition-all overflow-hidden flex flex-col cursor-pointer tactile-surface"
              >
                <div className="relative h-32 bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  <OptimizedImage
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur text-[10px] font-mono text-zinc-100 border border-white/10">
                    {p.category}
                  </span>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 line-clamp-1">
                      {p.name}
                    </h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                      {p.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800" onClick={(e) => e.stopPropagation()}>
                    <span className="text-sm font-mono font-bold text-zinc-900 dark:text-white tabular-nums">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                    {cartQty > 0 && onUpdateCartQuantity ? (
                      <div className="inline-flex items-center rounded-md bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 font-mono text-[11px] font-bold overflow-hidden shadow-xs">
                        <button
                          type="button"
                          onClick={() => onUpdateCartQuantity(p.id, cartQty - 1)}
                          aria-label={`Decrease quantity of ${p.name}`}
                          className="px-2 py-1.5 hover:bg-zinc-700 dark:hover:bg-amber-300 transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          aria-label={`Quantity for ${p.name}`}
                          key={`${p.id}-${cartQty}`}
                          defaultValue={cartQty}
                          onFocus={(e) => e.currentTarget.select()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') e.currentTarget.blur();
                            if (e.key === 'Escape') {
                              e.currentTarget.value = String(cartQty);
                              e.currentTarget.blur();
                            }
                          }}
                          onBlur={(e) => {
                            const raw = e.currentTarget.value.trim();
                            const parsed = parseInt(raw, 10);
                            if (raw === '' || Number.isNaN(parsed) || parsed < 0) {
                              e.currentTarget.value = String(cartQty);
                              return;
                            }
                            if (parsed !== cartQty) {
                              onUpdateCartQuantity(p.id, parsed);
                            }
                          }}
                          className="w-9 bg-transparent text-center font-mono font-bold text-[11px] tabular-nums focus:outline-none focus:bg-white/15 dark:focus:bg-zinc-950/15 py-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateCartQuantity(p.id, cartQty + 1)}
                          aria-label={`Increase quantity of ${p.name}`}
                          className="px-2 py-1.5 hover:bg-zinc-700 dark:hover:bg-amber-300 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleFeaturedAdd(p)}
                        disabled={!p.inStock}
                        className="px-2.5 py-1.5 rounded-md text-[11px] font-mono font-semibold flex items-center space-x-1 transition-all cursor-pointer bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 disabled:opacity-40"
                      >
                        <ShoppingCart className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
