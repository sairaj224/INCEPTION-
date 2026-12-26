import React, { useState, useEffect } from 'react';
import { Product, CartItem } from '../types';
import { Search, ShoppingCart, Plus, Minus, Edit3, Settings2, Heart, ArrowRight, ArrowUpDown, Cpu } from 'lucide-react';
import { ComponentExplainerModal } from './ComponentExplainerModal';
import { OptimizedImage } from './OptimizedImage';
import { ImageChangeModal } from './ImageChangeModal';

interface MarketplaceViewProps {
  products: Product[];
  cartItems?: CartItem[];
  onUpdateCartQuantity?: (productId: string, newQty: number) => void;
  onAddToCart: (product: Product) => void;
  userRole?: 'student' | 'owner';
  onOpenAdminModal?: () => void;
  onUpdateProductPrice?: (productId: string, newPrice: number) => void;
  onUpdateProduct?: (product: Product) => void;
  watchlistProductIds?: Set<string>;
  onToggleWatchlistProduct?: (productId: string) => void;
  onSelectProduct?: (product: Product) => void;
  initialCategory?: string;
  onOpenLocalAi?: (prompt?: string) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  products,
  cartItems = [],
  onUpdateCartQuantity,
  onAddToCart,
  userRole = 'student',
  onOpenAdminModal,
  onUpdateProductPrice,
  onUpdateProduct,
  watchlistProductIds = new Set(),
  onToggleWatchlistProduct,
  onSelectProduct,
  initialCategory = 'All',
  onOpenLocalAi,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'stock'>('featured');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [selectedProductForGuide, setSelectedProductForGuide] = useState<Product | null>(null);

  const getCartQty = (productId: string) =>
    cartItems.find((ci) => ci.product.id === productId)?.quantity || 0;

  // Sync external category jumps from Hero
  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  // Image Customization State
  const [targetImageProduct, setTargetImageProduct] = useState<Product | null>(null);

  // Inline Price Editing State
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<number>(0);

  const categories = ['All', 'Microcontrollers', 'Sensors', 'Actuators', 'Displays', 'Power & Accessories'];

  const filteredProducts = products
    .filter((p) => {
      const query = (searchQuery || '').toLowerCase();
      const matchesSearch =
        (p.name || '').toLowerCase().includes(query) ||
        (p.description || '').toLowerCase().includes(query) ||
        (p.category || '').toLowerCase().includes(query);
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesStock = !inStockOnly || p.inStock;
      return matchesSearch && matchesCat && matchesStock;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'stock') return Number(b.inStock) - Number(a.inStock) || a.price - b.price;
      return Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular));
    });

  const handleAdd = (product: Product) => {
    onAddToCart(product);
  };

  const handleSaveInlinePrice = (productId: string) => {
    if (onUpdateProductPrice && tempPrice >= 0) {
      onUpdateProductPrice(productId, tempPrice);
    }
    setEditingPriceId(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 pcb-grid-bg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 tactile-surface">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            <span className="text-amber-500 font-bold">STORE</span>
            <span>//</span>
            <span className="tabular-nums">{filteredProducts.length} Components</span>
            {userRole === 'owner' && (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-400 text-zinc-950 rounded uppercase">
                Owner Mode
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
            Electronics Component Catalog
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
            {userRole === 'owner'
              ? 'Operating as Campus Store Owner: Direct price override, stock level tuning, and SKU management enabled.'
              : 'Directly sourced modules verified for lab benches. Includes specs, pinouts, voltage ratings, and instant Inception AI comparison.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenLocalAi && (
            <button
              onClick={() => onOpenLocalAi(searchQuery ? `Compare or recommend parts for: ${searchQuery}` : 'Best Wi-Fi board under ₹400')}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Ask Inception AI</span>
            </button>
          )}
          {userRole === 'owner' && onOpenAdminModal && (
            <button
              onClick={onOpenAdminModal}
              className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-mono text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Catalog Manager</span>
            </button>
          )}
        </div>
      </div>

      {/* Search, Sort & Filter Strip */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search ESP32, Servo, OLED, MQ-2…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 rounded-lg font-mono text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setInStockOnly((v) => !v)}
              className={`px-3 py-2 rounded-lg border font-mono text-[11px] transition-all cursor-pointer ${
                inStockOnly
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-semibold'
                  : 'bg-white dark:bg-[#10131a] border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              In stock only
            </button>

            <div className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800">
              <ArrowUpDown className="w-3 h-3 text-zinc-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-mono text-[11px] text-zinc-700 dark:text-zinc-200 focus:outline-none cursor-pointer"
              >
                <option value="featured" className="dark:bg-zinc-900">Featured</option>
                <option value="price-asc" className="dark:bg-zinc-900">Price: Low → High</option>
                <option value="price-desc" className="dark:bg-zinc-900">Price: High → Low</option>
                <option value="stock" className="dark:bg-zinc-900">In Stock First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer text-[11px] border ${
                selectedCategory === cat
                  ? 'bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 border-zinc-900 dark:border-amber-400 font-semibold shadow-sm'
                  : 'bg-white dark:bg-[#10131a] border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-amber-500/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {filteredProducts.length === 0 ? (
        <div className="p-12 rounded-xl bg-white dark:bg-[#10131a] border border-dashed border-zinc-300 dark:border-zinc-800 text-center space-y-3">
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            No matching components found
          </p>
          <p className="text-xs text-zinc-500">
            Try clearing filters or ask Inception AI to suggest an equivalent part.
          </p>
          {onOpenLocalAi && (
            <button
              onClick={() => onOpenLocalAi(searchQuery || 'Suggest affordable alternatives')}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-mono text-xs font-semibold cursor-pointer"
            >
              Ask Inception AI for Alternatives
            </button>
          )}
        </div>
      ) : (
        /* Component Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredProducts.map((p) => {
            const cartQty = getCartQty(p.id);
            const isEditingPrice = editingPriceId === p.id;

            return (
              <div
                key={p.id}
                className="bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 hover:border-amber-500/50 dark:hover:border-amber-400/40 rounded-xl p-3.5 flex flex-col justify-between space-y-3 transition-all duration-200 group relative cursor-pointer tactile-surface hover:-translate-y-0.5 hover:shadow-lg"
                onClick={() => onSelectProduct && onSelectProduct(p)}
              >
                <div className="space-y-3">
                  {/* Image Viewport */}
                  <div className="relative h-36 w-full rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80">
                    <OptimizedImage
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Bookmark Button */}
                    {onToggleWatchlistProduct && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchlistProduct(p.id);
                        }}
                        className={`absolute top-2 right-2 p-1.5 rounded-md transition-all z-10 border cursor-pointer backdrop-blur ${
                          watchlistProductIds.has(p.id)
                            ? 'bg-amber-400 text-zinc-950 border-amber-300'
                            : 'bg-black/60 text-zinc-200 hover:text-white border-white/15'
                        }`}
                        title={watchlistProductIds.has(p.id) ? 'Remove from Watchlist' : 'Add to Watchlist'}
                      >
                        <Heart className={`w-3 h-3 ${watchlistProductIds.has(p.id) ? 'fill-zinc-950' : ''}`} />
                      </button>
                    )}

                    {!p.inStock && (
                      <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[9px] font-mono uppercase font-bold rounded bg-rose-950/85 text-rose-200 border border-rose-500/40">
                        Out of Stock
                      </span>
                    )}
                    {p.inStock && p.isPopular && (
                      <span className="absolute bottom-2 left-2 px-1.5 py-0.5 text-[9px] font-mono uppercase font-bold rounded bg-amber-400/95 text-zinc-950">
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      <span>{p.category}</span>
                      <span>·</span>
                      <span className="tabular-nums">{p.id.slice(0, 10)}</span>
                    </div>

                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-sm group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1 tracking-tight">
                      {p.name}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>

                {/* Price & Cart Actions Strip */}
                <div className="space-y-2.5 pt-2 border-t border-zinc-200 dark:border-zinc-800/80" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between font-mono">
                    {userRole === 'owner' && isEditingPrice ? (
                      <div className="flex items-center space-x-1">
                        <span className="text-xs text-zinc-400">₹</span>
                        <input
                          type="number"
                          min="0"
                          value={tempPrice}
                          onChange={(e) => setTempPrice(Number(e.target.value))}
                          className="w-16 px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded font-mono font-bold text-zinc-900 dark:text-zinc-100 text-xs focus:outline-none"
                          autoFocus
                        />
                        <button
                          onClick={() => handleSaveInlinePrice(p.id)}
                          className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[10px]"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1.5">
                        <span className="text-base font-bold text-zinc-900 dark:text-white tabular-nums">
                          ₹{p.price.toLocaleString('en-IN')}
                        </span>
                        {userRole === 'owner' && (
                          <button
                            onClick={() => {
                              setEditingPriceId(p.id);
                              setTempPrice(p.price);
                            }}
                            className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-[10px] font-mono flex items-center space-x-1 cursor-pointer"
                            title="Edit price directly"
                          >
                            <Edit3 className="w-2.5 h-2.5 text-amber-500" />
                            <span>Edit</span>
                          </button>
                        )}
                      </div>
                    )}

                    <button
                      onClick={() => (onSelectProduct ? onSelectProduct(p) : setSelectedProductForGuide(p))}
                      className="text-[11px] text-zinc-500 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center space-x-0.5 font-mono cursor-pointer"
                    >
                      <span>Specs</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  {cartQty > 0 && onUpdateCartQuantity ? (
                    <div className="w-full py-1 px-1.5 rounded-lg bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 font-mono font-bold text-xs flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onUpdateCartQuantity(p.id, cartQty - 1)}
                        aria-label={`Decrease quantity of ${p.name}`}
                        className="w-8 h-7 rounded-md flex items-center justify-center hover:bg-zinc-700 dark:hover:bg-amber-300 transition-colors cursor-pointer shrink-0"
                      >
                        <Minus className="w-3.5 h-3.5" />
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
                        className="w-14 bg-transparent text-center font-mono font-bold text-xs tabular-nums focus:outline-none focus:bg-white/15 dark:focus:bg-zinc-950/15 rounded px-1 py-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateCartQuantity(p.id, cartQty + 1)}
                        aria-label={`Increase quantity of ${p.name}`}
                        className="w-8 h-7 rounded-md flex items-center justify-center hover:bg-zinc-700 dark:hover:bg-amber-300 transition-colors cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAdd(p)}
                      disabled={!p.inStock}
                      className={`w-full py-2 px-3 rounded-lg font-mono font-semibold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                        !p.inStock
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-600 border border-zinc-200 dark:border-zinc-800 cursor-not-allowed'
                          : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 active:scale-[0.98]'
                      }`}
                    >
                      {!p.inStock ? (
                        <span>Out of Stock</span>
                      ) : (
                        <>
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ComponentExplainerModal
        product={selectedProductForGuide}
        onClose={() => setSelectedProductForGuide(null)}
      />

      {/* Image Change Modal */}
      {targetImageProduct && onUpdateProduct && (
        <ImageChangeModal
          isOpen={!!targetImageProduct}
          onClose={() => setTargetImageProduct(null)}
          title={`Update Component Photo: ${targetImageProduct.name}`}
          currentImageUrl={targetImageProduct.image}
          onSaveImage={(newUrl) => {
            onUpdateProduct({ ...targetImageProduct, image: newUrl });
            setTargetImageProduct(null);
          }}
        />
      )}
    </div>
  );
};
