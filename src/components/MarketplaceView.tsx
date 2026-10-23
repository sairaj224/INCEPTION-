import React, { useState } from 'react';
import { Product } from '../types';
import { Search, ShoppingCart, Check, Filter, Edit3, Settings2, ShieldAlert, Heart, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { ComponentExplainerModal } from './ComponentExplainerModal';
import { OptimizedImage } from './OptimizedImage';
import { ImageChangeModal } from './ImageChangeModal';

interface MarketplaceViewProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  userRole?: 'student' | 'owner';
  onOpenAdminModal?: () => void;
  onUpdateProductPrice?: (productId: string, newPrice: number) => void;
  onUpdateProduct?: (product: Product) => void;
  watchlistProductIds?: Set<string>;
  onToggleWatchlistProduct?: (productId: string) => void;
  onSelectProduct?: (product: Product) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  products,
  onAddToCart,
  userRole = 'student',
  onOpenAdminModal,
  onUpdateProductPrice,
  onUpdateProduct,
  watchlistProductIds = new Set(),
  onToggleWatchlistProduct,
  onSelectProduct,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProductForGuide, setSelectedProductForGuide] = useState<Product | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  // Image Customization State
  const [targetImageProduct, setTargetImageProduct] = useState<Product | null>(null);

  // Inline Price Editing State
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<number>(0);

  const categories = ['All', 'Microcontrollers', 'Sensors', 'Actuators', 'Displays', 'Power & Accessories'];

  const filteredProducts = products.filter((p) => {
    const query = (searchQuery || '').toLowerCase();
    const matchesSearch = (p.name || '').toLowerCase().includes(query) || (p.description || '').toLowerCase().includes(query);
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleAdd = (product: Product) => {
    onAddToCart(product);
    setAddedIds((prev) => new Set(prev).add(product.id));
    setTimeout(() => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 1500);
  };

  const handleSaveInlinePrice = (productId: string) => {
    if (onUpdateProductPrice && tempPrice >= 0) {
      onUpdateProductPrice(productId, tempPrice);
    }
    setEditingPriceId(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Editorial Header Section */}
      <div className="p-6 rounded-lg bg-[#121212] border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-neutral-100 tactile-surface">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 font-mono text-xs uppercase tracking-widest text-neutral-400">
            <span className="text-amber-400">02</span>
            <span className="text-neutral-600">//</span>
            <span>Campus Hardware Component Inventory</span>
            {userRole === 'owner' && (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-400 text-neutral-950 rounded-xs uppercase">
                Owner Mode
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-100 tracking-tight">
            Verified Electronics & Prototyping Modules
          </h2>
          <p className="text-xs text-neutral-400 max-w-2xl leading-relaxed">
            {userRole === 'owner'
              ? 'Operating as Campus Store Owner: Direct price override, stock level tuning, and SKU management enabled.'
              : 'Directly sourced components verified for university lab benches. Includes pinout diagrams, datasheets, and voltage ratings.'}
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {userRole === 'owner' && onOpenAdminModal && (
            <button
              onClick={onOpenAdminModal}
              className="px-3.5 py-2 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 font-mono text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Catalog Manager</span>
            </button>
          )}

          <div className="hidden sm:flex items-center space-x-2 text-xs text-neutral-300 font-mono bg-[#0a0a0a] px-3 py-2 rounded-sm border border-neutral-800">
            <span className="text-amber-400">●</span>
            <span>Hardware Bench Compatible</span>
          </div>
        </div>
      </div>

      {/* Query & Category Strip */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Filter components (e.g. ESP32, Servo, OLED)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#121212] border border-neutral-800 rounded-sm font-mono text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-neutral-600 transition-colors"
          />
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 font-mono text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-sm whitespace-nowrap transition-all cursor-pointer uppercase tracking-wider text-[11px] ${
                selectedCategory === cat
                  ? 'bg-neutral-800 text-neutral-100 font-semibold border border-neutral-700 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]'
                  : 'text-neutral-400 hover:text-neutral-200 hover:bg-[#121212]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Component Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
        {filteredProducts.map((p) => {
          const isAdded = addedIds.has(p.id);
          const isEditingPrice = editingPriceId === p.id;

          return (
            <div
              key={p.id}
              className="bg-[#121212] border border-neutral-800 hover:border-neutral-700 rounded-lg p-3.5 flex flex-col justify-between space-y-3 transition-all group relative cursor-pointer shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
              onClick={() => onSelectProduct && onSelectProduct(p)}
            >
              <div className="space-y-3">
                {/* Image Viewport */}
                <div className="relative h-36 w-full rounded-sm overflow-hidden bg-neutral-900 border border-neutral-800/80">
                  <OptimizedImage
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 group-hover:scale-102 transition-all duration-300"
                  />

                  {/* Bookmark Button */}
                  {onToggleWatchlistProduct && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWatchlistProduct(p.id);
                      }}
                      className={`absolute top-2 right-2 p-1.5 rounded-sm transition-all z-10 border ${
                        watchlistProductIds.has(p.id)
                          ? 'bg-amber-400 text-neutral-950 border-amber-300'
                          : 'bg-[#0a0a0a]/80 text-neutral-400 hover:text-neutral-100 border-neutral-800'
                      }`}
                      title={watchlistProductIds.has(p.id) ? 'Remove from Watchlist' : 'Add to Watchlist'}
                    >
                      <Heart className={`w-3 h-3 ${watchlistProductIds.has(p.id) ? 'fill-neutral-950' : ''}`} />
                    </button>
                  )}

                  {!p.inStock && (
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[9px] font-mono uppercase font-bold rounded-xs bg-rose-950/80 text-rose-300 border border-rose-800">
                      Out of Stock
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                    <span>{p.category}</span>
                    <span className="text-neutral-600">·</span>
                    <span className="tabular-nums">SKU: {p.id.slice(0, 8)}</span>
                  </div>

                  <h3 className="font-bold text-neutral-100 text-sm group-hover:text-amber-400 transition-colors line-clamp-1 tracking-tight">
                    {p.name}
                  </h3>
                  <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </div>

              {/* Price & Cart Actions Strip */}
              <div className="space-y-2.5 pt-2 border-t border-neutral-800/80" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between font-mono">
                  {/* Price display or inline owner price edit */}
                  {userRole === 'owner' && isEditingPrice ? (
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-neutral-400">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={tempPrice}
                        onChange={(e) => setTempPrice(Number(e.target.value))}
                        className="w-16 px-1.5 py-0.5 bg-[#0a0a0a] border border-neutral-700 rounded-xs font-mono font-bold text-neutral-100 text-xs focus:outline-none"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveInlinePrice(p.id)}
                        className="px-2 py-0.5 bg-emerald-600 text-white rounded-xs text-[10px]"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1.5">
                      <span className="text-base font-bold text-neutral-100 tabular-nums">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      {userRole === 'owner' && (
                        <button
                          onClick={() => {
                            setEditingPriceId(p.id);
                            setTempPrice(p.price);
                          }}
                          className="px-1.5 py-0.5 rounded-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] font-mono flex items-center space-x-1"
                          title="Edit price directly"
                        >
                          <Edit3 className="w-2.5 h-2.5 text-amber-400" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    onClick={() => onSelectProduct ? onSelectProduct(p) : setSelectedProductForGuide(p)}
                    className="text-[11px] text-neutral-400 hover:text-amber-400 transition-colors flex items-center space-x-0.5 font-mono"
                  >
                    <span>Specs</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <button
                  onClick={() => handleAdd(p)}
                  disabled={!p.inStock}
                  className={`w-full py-2 px-3 rounded-sm font-mono font-medium text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                    !p.inStock
                      ? 'bg-neutral-900 text-neutral-600 border border-neutral-800 cursor-not-allowed'
                      : isAdded
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-neutral-100 hover:bg-white text-neutral-950 font-semibold active:scale-98'
                  }`}
                >
                  {!p.inStock ? (
                    <span>Out of Stock</span>
                  ) : isAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Added to Lab Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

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
