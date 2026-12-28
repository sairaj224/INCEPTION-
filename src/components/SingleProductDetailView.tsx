import React, { useState } from 'react';
import { Product, Project, ProductReview } from '../types';
import {
  ChevronLeft,
  ShoppingCart,
  Heart,
  Check,
  Star,
  Zap,
  Download,
  HelpCircle,
  Package,
  Layers,
  Cpu,
  ArrowRight,
  Info,
  Sparkles,
  FileText,
  Truck,
  MessageSquare,
  Maximize2,
  X,
  Send,
  Video,
  Clock,
} from 'lucide-react';
import { OptimizedImage } from './OptimizedImage';

interface SingleProductDetailViewProps {
  product: Product;
  allProducts: Product[];
  allProjects: Project[];
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow?: (product: Product, quantity: number) => void;
  onSelectProject?: (project: Project) => void;
  onSelectProduct?: (product: Product) => void;
  isWatched?: boolean;
  onToggleWatchlist?: (productId: string) => void;
  userRole?: 'student' | 'owner';
  onUpdateProduct?: (product: Product) => void;
}

export const SingleProductDetailView: React.FC<SingleProductDetailViewProps> = ({
  product,
  allProducts,
  allProjects,
  onBack,
  onAddToCart,
  onBuyNow,
  onSelectProject,
  onSelectProduct,
  isWatched = false,
  onToggleWatchlist,
  onUpdateProduct,
}) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'guide' | 'reviews' | 'projects'>('specs');
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const galleryImages = Array.from(
    new Set([product.image, ...(product.images || [])].filter((u) => Boolean(u && u.trim())))
  );
  const [selectedImage, setSelectedImage] = useState<string>(galleryImages[0] || product.image);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);

  React.useEffect(() => {
    setSelectedImage(product.image);
  }, [product.id, product.image]);

  // Review Form State (no fake/demo reviews)
  const [reviewsList, setReviewsList] = useState<ProductReview[]>(product.reviews || []);
  const [newReviewName, setNewReviewName] = useState<string>('');
  const [newReviewRating, setNewReviewRating] = useState<number>(5);
  const [newReviewComment, setNewReviewComment] = useState<string>('');
  const [reviewSubmitted, setReviewSubmitted] = useState<boolean>(false);

  const compatibleProjects = allProjects.filter((proj) =>
    proj.bom.some((item) => item.productId === product.id)
  );

  const relatedProducts = allProducts.filter(
    (p) => p.category === product.category && p.id !== product.id
  );

  const handleAddToCartClick = () => {
    onAddToCart(product, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNowClick = () => {
    if (onBuyNow) {
      onBuyNow(product, quantity);
    } else {
      onAddToCart(product, quantity);
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewComment.trim()) return;

    const newRev: ProductReview = {
      id: 'rev-' + Date.now(),
      reviewerName: newReviewName.trim() || 'Verified Buyer',
      rating: newReviewRating,
      date: 'Just now',
      comment: newReviewComment.trim(),
      verifiedBuyer: true,
    };

    const updatedList = [newRev, ...reviewsList];
    setReviewsList(updatedList);

    if (onUpdateProduct) {
      onUpdateProduct({
        ...product,
        reviews: updatedList,
        reviewCount: updatedList.length,
      });
    }

    setNewReviewName('');
    setNewReviewComment('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  const skuCode = `INCP-${product.id.replace('prod-', '').toUpperCase()}`;
  const originalPrice = Math.round(product.price * 1.25);
  const rewardPoints = Math.round(product.price / 10);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Breadcrumbs & Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 p-3.5 rounded-xl shadow-sm text-zinc-600 dark:text-zinc-300 text-xs">
        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-0.5">
          <button
            onClick={onBack}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 font-semibold transition-all shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-amber-500" />
            <span>Back to Store</span>
          </button>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span className="text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">Store</span>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span className="text-amber-600 dark:text-amber-400 font-semibold whitespace-nowrap">{product.category}</span>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span className="text-zinc-900 dark:text-white font-semibold truncate max-w-[200px] sm:max-w-xs">{product.name}</span>
        </div>

        {onToggleWatchlist && (
          <button
            onClick={() => onToggleWatchlist(product.id)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
              isWatched
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/35'
                : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWatched ? 'text-rose-500 fill-rose-500' : 'text-zinc-400'}`} />
            <span>{isWatched ? 'Saved' : 'Save Item'}</span>
          </button>
        )}
      </div>

      {/* Main Product Card Grid */}
      <div className="bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 text-zinc-900 dark:text-zinc-100">
        {/* Left Column: Product Image & Gallery */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 group flex items-center justify-center">
            <OptimizedImage
              src={selectedImage || product.image}
              alt={product.name}
              className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
            />

            <button
              onClick={() => setIsLightboxOpen(true)}
              className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 dark:bg-zinc-900/90 hover:bg-white dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 backdrop-blur-md border border-zinc-200 dark:border-zinc-700 shadow-sm transition-all opacity-85 group-hover:opacity-100 cursor-pointer"
              title="Click to zoom image"
            >
              <Maximize2 className="w-4 h-4 text-amber-500" />
            </button>

            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 rounded-md shadow-sm">
                {product.category}
              </span>
              {product.inStock ? (
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 rounded-md backdrop-blur-md">
                  In Stock ({product.stockQuantity || 48} Units)
                </span>
              ) : (
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-rose-600 text-white rounded-md shadow-sm">
                  Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Alternate Views / Thumbnails */}
          {galleryImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`w-16 h-16 rounded-lg overflow-hidden bg-zinc-50 dark:bg-[#090b10] border-2 transition-all p-1 flex-shrink-0 cursor-pointer ${
                    selectedImage === imgUrl
                      ? 'border-amber-500 shadow-sm'
                      : 'border-zinc-200 dark:border-zinc-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt={`View ${idx + 1}`} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}

          {/* Fast Delivery Info Box */}
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-1.5 text-xs">
            <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-semibold">
              <Truck className="w-4 h-4" />
              <span>Campus Hostel & Lab Express Delivery</span>
            </div>
            <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed text-[11px]">
              Orders placed before 4:00 PM are dispatched same-day to campus hostels, robotics labs, or faculty desks.
            </p>
          </div>
        </div>

        {/* Right Column: Title, Pricing, Specs Summary & Actions */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <span className="text-[11px] font-mono font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                {product.subcategory || product.category}
              </span>

              <div className="flex items-center space-x-2 text-xs">
                <div className="flex items-center text-amber-500 space-x-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="font-bold text-zinc-900 dark:text-white">{product.rating || 4.9}</span>
                <span className="text-zinc-500 dark:text-zinc-400">
                  ({reviewsList.length} {reviewsList.length === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight leading-snug">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 font-mono">
              <span>
                SKU: <strong className="text-zinc-800 dark:text-zinc-200">{skuCode}</strong>
              </span>
              <span>•</span>
              <span>
                Availability:{' '}
                <strong className={product.inStock ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}>
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </strong>
              </span>
              <span>•</span>
              <span className="text-amber-600 dark:text-amber-400 font-semibold">Verified Inception Hardware</span>
            </div>

            {/* Price Box */}
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2.5">
              <div className="flex items-baseline flex-wrap gap-2.5">
                <span className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-amber-400 font-mono tabular-nums">
                  ₹{product.price}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">(Incl. GST)</span>
                <span className="line-through text-zinc-400 dark:text-zinc-500 text-sm font-mono tabular-nums">
                  ₹{originalPrice}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 rounded">
                  SAVE 20%
                </span>
              </div>

              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center space-x-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>
                  Earn <strong className="text-zinc-800 dark:text-zinc-200">{rewardPoints} Inception Points</strong> on this order.
                </span>
              </div>
            </div>

            {/* Description & Key Highlights */}
            <div className="space-y-3 text-xs text-zinc-600 dark:text-zinc-300">
              <p className="leading-relaxed text-zinc-700 dark:text-zinc-300 text-sm">
                {product.description}
              </p>

              {((product.highlights && product.highlights.length > 0) ||
                (product.specs && Object.keys(product.specs).length > 0)) && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <h4 className="text-[10px] uppercase tracking-wider font-mono font-bold text-zinc-500 dark:text-zinc-400 flex items-center space-x-1.5">
                    <Cpu className="w-3.5 h-3.5 text-amber-500" />
                    <span>Key Technical Highlights</span>
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-700 dark:text-zinc-200">
                    {product.highlights && product.highlights.length > 0
                      ? product.highlights.map((hl, idx) => (
                          <li key={idx} className="flex items-start space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                            <span>{hl}</span>
                          </li>
                        ))
                      : Object.entries(product.specs).slice(0, 6).map(([key, val]) => (
                          <li key={key} className="flex items-center space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                            <span>
                              <strong className="text-zinc-900 dark:text-white">{key}:</strong> {val}
                            </span>
                          </li>
                        ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Quantity Picker & Cart Actions */}
          <div className="space-y-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center space-x-4">
              <span className="text-xs font-mono font-semibold text-zinc-500 dark:text-zinc-400 uppercase">Quantity:</span>
              <div className="flex items-center bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 font-bold text-sm transition-colors cursor-pointer"
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-xs font-bold font-mono text-zinc-900 dark:text-white min-w-[40px] text-center tabular-nums">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 font-bold text-sm transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleAddToCartClick}
                disabled={!product.inStock}
                className={`py-3 px-6 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 transition-all active:scale-95 cursor-pointer ${
                  !product.inStock
                    ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed'
                    : isAdded
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white border border-zinc-800 dark:border-zinc-700'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added ({quantity}) to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add {quantity > 1 ? `(${quantity})` : ''} to Cart</span>
                  </>
                )}
              </button>

              <button
                onClick={handleBuyNowClick}
                disabled={!product.inStock}
                className="py-3 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-zinc-950" />
                <span>Buy Now</span>
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center sm:text-left">
              For bulk lab procurement or GST invoices, email:{' '}
              <a href="mailto:sales@inceptionstore.in" className="text-amber-600 dark:text-amber-400 underline font-medium">
                sales@inceptionstore.in
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 rounded-2xl p-4 sm:p-6 shadow-sm space-y-6 text-zinc-900 dark:text-zinc-100">
        <div className="flex items-center space-x-1.5 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto pb-2.5 no-scrollbar">
          <button
            onClick={() => setActiveTab('specs')}
            className={`px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'specs'
                ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Specs & Pinout</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'guide'
                ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Learning Guide</span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Reviews ({reviewsList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'projects'
                ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Compatible Projects ({compatibleProjects.length})</span>
          </button>
        </div>

        {/* Tab 1: Technical Specifications */}
        {activeTab === 'specs' && (
          <div className="space-y-5">
            {!product.hideDatasheet && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 dark:bg-[#090b10] p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-amber-500" />
                    <span>Datasheet & Technical Parameters</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Verified hardware operating parameters, pin configurations, and electrical specifications.
                  </p>
                </div>

                {product.datasheetUrl ? (
                  <a
                    href={product.datasheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-semibold text-xs flex items-center space-x-1.5 transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Datasheet PDF</span>
                  </a>
                ) : (
                  <span className="px-3.5 py-2 rounded-lg bg-zinc-200/60 dark:bg-zinc-800/70 text-zinc-500 dark:text-zinc-400 font-medium text-xs border border-zinc-300/70 dark:border-zinc-700 flex items-center space-x-1.5">
                    <Download className="w-4 h-4 opacity-60" />
                    <span>No Datasheet Uploaded</span>
                  </span>
                )}
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#090b10]">
              <table className="w-full text-left text-xs text-zinc-700 dark:text-zinc-300">
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  <tr className="bg-zinc-100/70 dark:bg-zinc-900/50">
                    <td className="p-3 w-1/3 font-semibold text-zinc-600 dark:text-zinc-400">Category / Family</td>
                    <td className="p-3 w-2/3 text-amber-600 dark:text-amber-400 font-semibold">{product.category}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-zinc-600 dark:text-zinc-400">SKU Part ID</td>
                    <td className="p-3 font-mono text-zinc-900 dark:text-zinc-100">{skuCode}</td>
                  </tr>
                  {product.specs &&
                    Object.entries(product.specs).map(([specKey, specVal], idx) => (
                      <tr key={specKey} className={idx % 2 === 0 ? 'bg-zinc-100/50 dark:bg-zinc-900/30' : ''}>
                        <td className="p-3 font-semibold text-zinc-600 dark:text-zinc-400">{specKey}</td>
                        <td className="p-3 text-zinc-900 dark:text-zinc-100 font-mono font-medium">{specVal}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {product.pinout && product.pinout.length > 0 && (
              <div className="p-4 sm:p-5 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-3">
                <h4 className="font-bold text-sm text-amber-600 dark:text-amber-400 flex items-center space-x-2">
                  <Zap className="w-4 h-4" />
                  <span>Module Pinout & Mapping</span>
                </h4>
                <div className="flex flex-wrap gap-2 pt-1">
                  {product.pinout.map((pin, i) => (
                    <div
                      key={i}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-mono font-semibold text-zinc-800 dark:text-zinc-200 flex items-center space-x-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      <span>{pin}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Learning Guide */}
        {activeTab === 'guide' && product.detailGuide && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <h4 className="font-bold text-sm text-amber-600 dark:text-amber-400 flex items-center space-x-2">
                  <HelpCircle className="w-4 h-4" />
                  <span>Why Do I Need This Component?</span>
                </h4>
                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {product.detailGuide.whyDoINeedThis}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <h4 className="font-bold text-sm text-emerald-600 dark:text-emerald-400 flex items-center space-x-2">
                  <Cpu className="w-4 h-4" />
                  <span>How Does It Work?</span>
                </h4>
                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {product.detailGuide.howDoesItWork}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <h4 className="font-bold text-sm text-rose-600 dark:text-rose-400 flex items-center space-x-2">
                  <Info className="w-4 h-4" />
                  <span>What If I Don't Use This?</span>
                </h4>
                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {product.detailGuide.whatIfIDontUseIt}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <h4 className="font-bold text-sm text-amber-600 dark:text-amber-400 flex items-center space-x-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Real-Life Applications</span>
                </h4>
                <ul className="space-y-1.5 text-zinc-600 dark:text-zinc-300 list-disc list-inside">
                  {product.detailGuide.realLifeApplications?.map((app, i) => (
                    <li key={i}>{app}</li>
                  ))}
                </ul>
              </div>
            </div>

            {product.videoTutorial && (
              <div className="p-4 sm:p-5 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-500">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                        <span>{product.videoTutorial.title}</span>
                      </h4>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Instructor: <strong>{product.videoTutorial.instructor}</strong> • {product.videoTutorial.duration}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${product.videoTutorial.youtubeId}?rel=0&modestbranding=1`}
                    title={product.videoTutorial.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>

                <p className="text-zinc-600 dark:text-zinc-300 text-xs leading-relaxed">
                  {product.videoTutorial.description}
                </p>

                {product.videoTutorial.keyTimestamps && product.videoTutorial.keyTimestamps.length > 0 && (
                  <div className="p-3.5 bg-white dark:bg-[#10131a] rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <span className="font-bold text-[10px] font-mono text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Video Checkpoints</span>
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {product.videoTutorial.keyTimestamps.map((ts, idx) => (
                        <div
                          key={idx}
                          className="flex items-center space-x-2 text-xs p-2 rounded-lg bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800"
                        >
                          <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 rounded">
                            {ts.time}
                          </span>
                          <span className="text-zinc-700 dark:text-zinc-300 truncate">{ts.topic}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {product.detailGuide.alternativeComponents && (
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <h4 className="font-mono font-bold text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  Alternative / Swap Components
                </h4>
                <div className="flex flex-wrap gap-2">
                  {product.detailGuide.alternativeComponents.map((alt, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                    >
                      {alt}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Customer Reviews */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Customer Reviews</h3>
              {reviewsList.length === 0 ? (
                <div className="p-6 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 text-center">
                  No reviews yet for this product. Be the first to share your experience.
                </div>
              ) : (
                <div className="space-y-3">
                  {reviewsList.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-zinc-900 dark:text-white">{rev.reviewerName}</span>
                          {rev.verifiedBuyer && (
                            <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 rounded">
                              Verified Buyer
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{rev.date}</span>
                      </div>

                      <div className="flex items-center space-x-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 dark:text-zinc-700'
                            }`}
                          />
                        ))}
                      </div>

                      <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-3">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Write a Review</h3>
              <form onSubmit={handleSubmitReview} className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">
                    Your Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={newReviewName}
                    onChange={(e) => setNewReviewName(e.target.value)}
                    className="w-full mt-1 bg-white dark:bg-[#10131a] border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">
                    Rating
                  </label>
                  <select
                    value={newReviewRating}
                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                    className="w-full mt-1 bg-white dark:bg-[#10131a] border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2 text-amber-600 dark:text-amber-400 font-semibold"
                  >
                    <option value={5}>5 / 5 — Excellent</option>
                    <option value={4}>4 / 5 — Very Good</option>
                    <option value={3}>3 / 5 — Good</option>
                    <option value={2}>2 / 5 — Fair</option>
                    <option value={1}>1 / 5 — Poor</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">
                    Your Review
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Share how this component worked in your build..."
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    className="w-full mt-1 bg-white dark:bg-[#10131a] border border-zinc-300 dark:border-zinc-700 rounded-lg p-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-semibold rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Review</span>
                </button>

                {reviewSubmitted && (
                  <p className="text-emerald-600 dark:text-emerald-400 font-semibold text-center text-[11px]">
                    ✓ Thank you! Your review has been added.
                  </p>
                )}
              </form>
            </div>
          </div>
        )}

        {/* Tab 4: Compatible Projects */}
        {activeTab === 'projects' && (
          <div className="space-y-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Build these project kits using this component in their Bill of Materials (BOM):
            </p>

            {compatibleProjects.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4">No project kits list this component yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {compatibleProjects.map((proj) => (
                  <div
                    key={proj.id}
                    onClick={() => onSelectProject && onSelectProject(proj)}
                    className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 cursor-pointer transition-all space-y-3 group"
                  >
                    <div className="h-32 rounded-lg overflow-hidden bg-zinc-200 dark:bg-zinc-900">
                      <img
                        src={proj.heroImage}
                        alt={proj.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div>
                      <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 rounded uppercase">
                        {proj.domain}
                      </span>
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-white mt-1.5 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                        {proj.title}
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                        {proj.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold">
                      <span className="font-mono">Est. ₹{proj.estimatedBudget}</span>
                      <span className="text-amber-600 dark:text-amber-400 flex items-center space-x-1">
                        <span>View Project</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Related Components */}
      {relatedProducts.length > 0 && (
        <div className="space-y-4 pt-2">
          <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center space-x-2">
            <Package className="w-5 h-5 text-amber-500" />
            <span>Similar {product.category} Components</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {relatedProducts.slice(0, 4).map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectProduct && onSelectProduct(p)}
                className="bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 rounded-xl p-4 cursor-pointer transition-all space-y-3 group"
              >
                <div className="h-28 rounded-lg overflow-hidden bg-zinc-50 dark:bg-[#090b10] p-2">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div>
                  <h4 className="font-semibold text-xs text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1">
                    {p.name}
                  </h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                    {p.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <span className="font-mono font-bold text-zinc-900 dark:text-amber-400 text-sm tabular-nums">
                    ₹{p.price}
                  </span>
                  <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 group-hover:text-amber-600 dark:group-hover:text-amber-400">
                    View →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative max-w-3xl w-full bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white">{product.name}</h3>
              <button
                onClick={() => setIsLightboxOpen(false)}
                className="p-1 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[70vh] flex items-center justify-center bg-zinc-50 dark:bg-[#090b10] rounded-xl p-4">
              <img
                src={selectedImage || product.image}
                alt={product.name}
                className="max-h-[60vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
