import React, { useState, useEffect } from 'react';
import { CartItem, UserProfile, PlacedOrder, Coupon } from '../types';
import { X, Trash2, CheckCircle2, ArrowRight, Sparkles, Loader2, CreditCard, User, Phone, MapPin, Building, GraduationCap, Banknote, ShieldCheck, Plus, Minus, Tag, HelpCircle, Ban, Mail, Package } from 'lucide-react';
import { saveUserToFirestore, subscribeToStoreConfigDoc } from '../lib/firebase';

interface CartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  userProfile: UserProfile;
  onPlaceOrder: (order: PlacedOrder) => void;
  onPlaceOrders?: (orders: PlacedOrder[]) => void;
  onUpdateQuantity?: (productId: string, newQty: number) => void;
  onOpenSupport?: (orderId?: string, itemName?: string) => void;
  onCancelOrder?: (orderId: string, reason?: string) => void;
  onOpenBuyerLogin?: (msg?: string) => void;
  onUpdateProfile?: (profile: UserProfile) => void;
  onTrackOrder?: (orderId: string) => void;
}

export const CartCheckoutModal: React.FC<CartCheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  onRemoveItem,
  onClearCart,
  userProfile,
  onPlaceOrder,
  onPlaceOrders,
  onUpdateQuantity,
  onOpenSupport,
  onCancelOrder,
  onOpenBuyerLogin,
  onUpdateProfile,
  onTrackOrder,
}) => {
  const isGuest = !userProfile?.isLoggedIn;
  const [step, setStep] = useState<'cart' | 'contact' | 'payment' | 'confirmation'>('cart');
  const [addPrintedKit, setAddPrintedKit] = useState<boolean>(true);
  const [paymentMethod] = useState<string>('Cash on Delivery (COD)');
  const [processing, setProcessing] = useState<boolean>(false);
  const [orderId, setOrderId] = useState<string>('');
  const [placedItems, setPlacedItems] = useState<CartItem[]>([]);
  const [placedOrderSnapshot, setPlacedOrderSnapshot] = useState<PlacedOrder | null>(null);
  const [placedOrdersList, setPlacedOrdersList] = useState<PlacedOrder[]>([]);
  const [isCancelled, setIsCancelled] = useState<boolean>(false);

  // Reset modal flow whenever reopened fresh with items
  React.useEffect(() => {
    if (isOpen && step === 'confirmation' && cartItems.length > 0) {
      setStep('cart');
      setIsCancelled(false);
      setPlacedOrderSnapshot(null);
      setPlacedOrdersList([]);
    }
  }, [isOpen, cartItems.length]);

  const handleCloseModal = () => {
    if (step === 'confirmation') {
      setStep('cart');
      setIsCancelled(false);
      setPlacedOrderSnapshot(null);
    }
    onClose();
  };

  // Live Coupons from Admin (Firestore store_config/coupons)
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>(() => {
    try {
      const saved = localStorage.getItem('inception_admin_coupons');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    if (!isOpen) return;
    const unsub = subscribeToStoreConfigDoc<Coupon>('coupons', (items) => {
      if (Array.isArray(items)) setAvailableCoupons(items);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [isOpen]);

  // Promo Code State
  const [couponInput, setCouponInput] = useState<string>('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; type: 'flat' | 'fixed' | 'percent' | 'freekit' } | null>(null);
  const [couponError, setCouponError] = useState<string>('');
  const [contactError, setContactError] = useState<string>('');

  // Contact & Address Details
  const [buyerName, setBuyerName] = useState<string>(userProfile?.name && userProfile.name !== 'Guest Visitor' ? userProfile.name : '');
  const [buyerEmail, setBuyerEmail] = useState<string>(userProfile?.email || '');
  const [buyerPhone, setBuyerPhone] = useState<string>(userProfile?.phone || '');
  const [alternatePhone, setAlternatePhone] = useState<string>(userProfile?.alternatePhone || '');
  const [collegeName, setCollegeName] = useState<string>(userProfile?.collegeName || '');
  const [department, setDepartment] = useState<string>(userProfile?.department || '');
  const [yearOrRollNo, setYearOrRollNo] = useState<string>(userProfile?.yearOrRollNo || '');
  const [hostelAddress, setHostelAddress] = useState<string>(userProfile?.hostelAddress || '');
  const [city, setCity] = useState<string>(userProfile?.city || '');
  const [stateName, setStateName] = useState<string>(userProfile?.state || '');
  const [pinCode, setPinCode] = useState<string>(userProfile?.pinCode || '');
  const [landmark, setLandmark] = useState<string>(userProfile?.landmark || '');
  const [selectedSavedAddrId, setSelectedSavedAddrId] = useState<string | null>(null);
  const [saveAddressToBook, setSaveAddressToBook] = useState<boolean>(false);
  const [newSavedAddrLabel, setNewSavedAddrLabel] = useState<string>('');

  // Keep state synchronized when user profile changes
  React.useEffect(() => {
    if (userProfile?.isLoggedIn) {
      if (userProfile.name && userProfile.name !== 'Guest Visitor') setBuyerName(userProfile.name);
      if (userProfile.email) setBuyerEmail(userProfile.email);
      if (userProfile.phone) setBuyerPhone(userProfile.phone);
      if (userProfile.alternatePhone) setAlternatePhone(userProfile.alternatePhone);
      if (userProfile.collegeName) setCollegeName(userProfile.collegeName);
      if (userProfile.department) setDepartment(userProfile.department);
      if (userProfile.yearOrRollNo) setYearOrRollNo(userProfile.yearOrRollNo);
      if (userProfile.hostelAddress) setHostelAddress(userProfile.hostelAddress);
      if (userProfile.city) setCity(userProfile.city);
      if (userProfile.state) setStateName(userProfile.state);
      if (userProfile.pinCode) setPinCode(userProfile.pinCode);
      if (userProfile.landmark) setLandmark(userProfile.landmark);
    }
  }, [userProfile]);

  if (!isOpen) return null;

  const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const rawSubtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const kitFee = addPrintedKit ? 99 : 0;
  const studentDiscount = 0;

  // Compute coupon discount
  let couponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'flat' || appliedCoupon.type === 'fixed') couponDiscount = appliedCoupon.discount;
    else if (appliedCoupon.type === 'percent') couponDiscount = Math.round(rawSubtotal * (appliedCoupon.discount / 100));
    else if (appliedCoupon.type === 'freekit') couponDiscount = kitFee;
  }

  const grandTotal = Math.max(0, rawSubtotal + kitFee - studentDiscount - couponDiscount);

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    const match = availableCoupons.find((c) => c.code.toUpperCase() === code);
    if (!match) {
      setCouponError('Invalid or unavailable coupon code.');
      return;
    }
    if (!match.isActive) {
      setCouponError(`Coupon ${code} is currently inactive.`);
      return;
    }
    if (match.expiryDate) {
      const exp = new Date(`${match.expiryDate}T23:59:59`);
      if (!Number.isNaN(exp.getTime()) && exp < new Date()) {
        setCouponError(`Coupon ${code} has expired.`);
        return;
      }
    }
    if (match.maxUses > 0 && match.timesUsed >= match.maxUses) {
      setCouponError(`Coupon ${code} has reached its usage limit.`);
      return;
    }
    if (match.minOrderValue > 0 && rawSubtotal < match.minOrderValue) {
      setCouponError(`Add ₹${match.minOrderValue - rawSubtotal} more to use ${code} (min order ₹${match.minOrderValue}).`);
      return;
    }

    setAppliedCoupon({
      code: match.code.toUpperCase(),
      discount: match.discountValue,
      type: match.discountType === 'percent' ? 'percent' : 'fixed',
    });
  };

  const handlePay = async () => {
    const missing: string[] = [];
    if (!buyerName.trim()) missing.push('full name');
    if (!buyerPhone.trim()) missing.push('phone number');
    if (!buyerEmail.trim()) missing.push('email address');
    if (!hostelAddress.trim()) missing.push('delivery address');
    if (!city.trim()) missing.push('city');
    if (!stateName.trim()) missing.push('state');
    if (!pinCode.trim()) missing.push('PIN / postal code');
    if (!landmark.trim()) missing.push('landmark');
    if (missing.length > 0) {
      setContactError(`Please fill all required fields: ${missing.join(', ')}.`);
      setStep('contact');
      return;
    }
    setContactError('');
    setProcessing(true);

    const groupOrderId = 'INCP-' + Math.floor(100000 + Math.random() * 900000);
    const nowIso = new Date().toISOString();
    const totalDiscount = studentDiscount + couponDiscount;
    const totalBase = Math.max(1, rawSubtotal);
    const buyerInfo: PlacedOrder['buyer'] = {
      name: buyerName.trim(),
      email: buyerEmail.trim().toLowerCase(),
      phone: buyerPhone.trim(),
      ...(alternatePhone.trim() ? { alternatePhone: alternatePhone.trim() } : {}),
      collegeName: collegeName.trim(),
      department: department.trim(),
      yearOrRollNo: yearOrRollNo.trim(),
      hostelAddress: hostelAddress.trim(),
      ...(city.trim() ? { city: city.trim() } : {}),
      ...(stateName.trim() ? { state: stateName.trim() } : {}),
      ...(pinCode.trim() ? { pinCode: pinCode.trim() } : {}),
      ...(landmark.trim() ? { landmark: landmark.trim() } : {}),
    };

    // Create ONE separate order per distinct product so each item can be tracked,
    // cancelled, returned, or reported individually without bundling.
    let allocatedKit = 0;
    let allocatedDiscount = 0;
    const newOrders: PlacedOrder[] = cartItems.map((ci, idx) => {
      const isLast = idx === cartItems.length - 1;
      const itemSubtotal = ci.product.price * ci.quantity;
      const itemKitFee = isLast
        ? Math.max(0, kitFee - allocatedKit)
        : Math.round((kitFee * itemSubtotal) / totalBase);
      const itemDiscount = isLast
        ? Math.max(0, totalDiscount - allocatedDiscount)
        : Math.round((totalDiscount * itemSubtotal) / totalBase);
      allocatedKit += itemKitFee;
      allocatedDiscount += itemDiscount;

      const itemOrderId = cartItems.length === 1 ? groupOrderId : `${groupOrderId}-${idx + 1}`;
      return {
        orderId: itemOrderId,
        ...(cartItems.length > 1 ? { groupOrderId } : {}),
        userId: userProfile?.id || `usr-${buyerEmail.trim().replace(/[^a-zA-Z0-9]/g, '_')}`,
        userEmail: buyerEmail.trim().toLowerCase(),
        createdAt: nowIso,
        updatedAt: nowIso,
        buyer: buyerInfo,
        items: [
          {
            productId: ci.product.id,
            productName: ci.product.name,
            price: ci.product.price,
            quantity: ci.quantity,
            image: ci.product.image,
          },
        ],
        subtotal: itemSubtotal,
        kitFee: itemKitFee,
        discount: itemDiscount,
        ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
        grandTotal: Math.max(0, itemSubtotal + itemKitFee - itemDiscount),
        paymentMethod,
        status: 'Pending Confirmation',
      };
    });

    const newOrderId = newOrders[0]?.orderId || groupOrderId;
    const newOrder = newOrders[0];

    const existingAddresses = userProfile?.savedAddresses || [];
    let nextSavedAddresses = existingAddresses;
    if (saveAddressToBook && newSavedAddrLabel.trim()) {
      const newEntry = {
        id: 'addr-' + Date.now(),
        label: newSavedAddrLabel.trim(),
        address: hostelAddress.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pinCode: pinCode.trim(),
        landmark: landmark.trim(),
        phone: buyerPhone.trim(),
        isDefault: existingAddresses.length === 0,
      };
      nextSavedAddresses = [...existingAddresses, newEntry];
    }

    const updatedProfileSnapshot: UserProfile | null = userProfile?.isLoggedIn
      ? {
          ...userProfile,
          name: buyerName.trim() || userProfile.name,
          email: buyerEmail.trim().toLowerCase() || userProfile.email,
          phone: buyerPhone.trim() || userProfile.phone,
          alternatePhone: alternatePhone.trim() || userProfile.alternatePhone,
          collegeName: collegeName.trim() || userProfile.collegeName,
          department: department.trim() || userProfile.department,
          yearOrRollNo: yearOrRollNo.trim() || userProfile.yearOrRollNo,
          hostelAddress: hostelAddress.trim() || userProfile.hostelAddress,
          city: city.trim() || userProfile.city,
          state: stateName.trim() || userProfile.state,
          pinCode: pinCode.trim() || userProfile.pinCode,
          landmark: landmark.trim() || userProfile.landmark,
          savedAddresses: nextSavedAddresses,
        }
      : null;

    setTimeout(async () => {
      try {
        if (updatedProfileSnapshot) {
          if (onUpdateProfile) {
            onUpdateProfile(updatedProfileSnapshot);
          } else {
            await saveUserToFirestore(updatedProfileSnapshot);
          }
        }
      } catch (err) {
        console.warn('User profile cloud save error:', err);
      }

      setProcessing(false);
      setOrderId(newOrderId);
      setPlacedOrderSnapshot(newOrder);
      setPlacedOrdersList(newOrders);
      setIsCancelled(false);
      if (onPlaceOrders) {
        onPlaceOrders(newOrders);
      } else {
        newOrders.forEach((o) => onPlaceOrder(o));
      }
      setPlacedItems([...cartItems]);
      setStep('confirmation');
      onClearCart();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm overflow-hidden">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto text-zinc-800 dark:text-zinc-200 flex flex-col">
        
        {/* Flipkart / Amazon Style Header */}
        <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0e1118] text-zinc-900 dark:text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                {step === 'cart'
                  ? `My Shopping Cart (${totalCount} ${totalCount === 1 ? 'Item' : 'Items'})`
                  : step === 'contact'
                  ? 'Delivery & Campus Address'
                  : step === 'payment'
                  ? 'Cash on Delivery Handoff'
                  : 'Order Placed & Notified'}
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                {step === 'cart'
                  ? 'Verified hardware components & campus store pickup'
                  : step === 'contact'
                  ? 'Store owner will call/WhatsApp for component delivery'
                  : step === 'payment'
                  ? 'Pay cash when components arrive at your hostel/lab'
                  : 'College store owner notified with your details'}
              </p>
            </div>
          </div>

          <button
            onClick={handleCloseModal}
            className="p-1.5 sm:p-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#141821] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Bar */}
        {step !== 'confirmation' && (
          <div className="flex-shrink-0 bg-zinc-100 dark:bg-[#141821] border-b border-zinc-200 dark:border-zinc-800 px-4 py-2 flex items-center justify-around text-xs font-bold text-zinc-600 dark:text-zinc-400">
            <span className={`flex items-center space-x-1 ${step === 'cart' ? 'text-amber-600 dark:text-amber-400 font-extrabold' : ''}`}>
              <span className="w-5 h-5 rounded-full bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 flex items-center justify-center text-[10px]">1</span>
              <span>Cart & Items</span>
            </span>
            <span>&gt;</span>
            <span className={`flex items-center space-x-1 ${step === 'contact' ? 'text-amber-600 dark:text-amber-400 font-extrabold' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 'contact' || step === 'payment' ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950' : 'bg-slate-300 text-zinc-700 dark:text-zinc-300'}`}>2</span>
              <span>Campus Address</span>
            </span>
            <span>&gt;</span>
            <span className={`flex items-center space-x-1 ${step === 'payment' ? 'text-amber-600 dark:text-amber-400 font-extrabold' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 'payment' ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950' : 'bg-slate-300 text-zinc-700 dark:text-zinc-300'}`}>3</span>
              <span>COD Payment</span>
            </span>
          </div>
        )}

        {/* STEP 1: CART (Amazon/Flipkart Split View with Scrollable List) */}
        {step === 'cart' && (
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0">
            {cartItems.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-zinc-100 dark:bg-[#141821] flex items-center justify-center text-zinc-500 dark:text-zinc-400">
                  <CreditCard className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">Your Shopping Cart is Empty</h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-xs max-w-sm mx-auto">
                  Explore engineering projects or browse marketplace components to build your custom hardware kit.
                </p>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold text-xs rounded-xl shadow-md transition-all"
                >
                  Browse Hardware Store
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left 2 Cols: Scrollable Cart Items */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider">
                      Selected Components ({totalCount})
                    </span>
                    <button
                      onClick={onClearCart}
                      className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear All</span>
                    </button>
                  </div>

                  {/* Scrollable Container with max-height so 10+ items fit easily! */}
                  <div className="space-y-3 max-h-[52vh] sm:max-h-[55vh] overflow-y-auto pr-2 custom-scrollbar">
                    {cartItems.map((item) => (
                      <div
                        key={item.product.id}
                        className="p-3.5 bg-zinc-50 dark:bg-[#121620] hover:bg-zinc-100 dark:hover:bg-[#141821] border border-zinc-200 dark:border-zinc-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all"
                      >
                        <div className="flex items-start space-x-3 min-w-0 flex-1">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-14 h-14 rounded-xl object-cover border border-zinc-200 dark:border-zinc-800 flex-shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0 space-y-1">
                            <h4 className="font-bold text-zinc-900 dark:text-white text-xs sm:text-sm truncate">
                              {item.product.name}
                            </h4>
                            <div className="flex items-center space-x-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                              <span className="px-2 py-0.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-md font-medium">
                                {item.product.category}
                              </span>
                              <span className="text-emerald-700 font-bold">In Stock at Campus Store</span>
                            </div>
                            <div className="text-xs font-bold text-zinc-900 dark:text-white">
                              ₹{item.product.price} <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-normal">/ unit</span>
                            </div>
                          </div>
                        </div>

                        {/* Quantity Adjusters & Item Subtotal */}
                        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-200 dark:border-zinc-800">
                          {/* Quantity +/- Buttons */}
                          <div className="flex items-center space-x-1 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl p-1 shadow-sm">
                            <button
                              type="button"
                              onClick={() => {
                                if (onUpdateQuantity) {
                                  onUpdateQuantity(item.product.id, item.quantity - 1);
                                } else {
                                  if (item.quantity > 1) item.quantity--;
                                }
                              }}
                              className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-[#141821] hover:bg-zinc-200 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 font-bold text-xs transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center font-bold text-xs text-zinc-900 dark:text-white">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => {
                                if (onUpdateQuantity) {
                                  onUpdateQuantity(item.product.id, item.quantity + 1);
                                } else {
                                  item.quantity++;
                                }
                              }}
                              className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-[#141821] hover:bg-zinc-200 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 font-bold text-xs transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-right">
                            <div className="font-mono font-extrabold text-amber-600 dark:text-amber-400 text-sm">
                              ₹{item.product.price * item.quantity}
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.product.id)}
                              className="text-[10px] text-rose-500 hover:text-rose-700 font-bold underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>

                  {/* Pre-packaged Build Kit Upgrade */}
                  <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="kitUpgrade"
                      checked={addPrintedKit}
                      onChange={(e) => setAddPrintedKit(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded text-amber-600 dark:text-amber-400 bg-white dark:bg-[#0e1118] border-zinc-200 dark:border-zinc-800"
                    />
                    <label htmlFor="kitUpgrade" className="text-xs text-zinc-700 dark:text-zinc-300 space-y-0.5 cursor-pointer">
                      <span className="font-bold text-zinc-900 dark:text-white block">
                        Include "Build in Progress" Physical Circuit Layout Kit (+₹99)
                      </span>
                      <span className="text-zinc-600 dark:text-zinc-400 block text-[11px] leading-snug">
                        Includes printed circuit wiring diagram, breadboard placement sticker + QR code linked to step-by-step video!
                      </span>
                    </label>
                  </div>

                </div>

                {/* Right 1 Col: Flipkart / Amazon Style "PRICE DETAILS" Card */}
                <div className="space-y-4 bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 h-fit shadow-sm">
                  <h3 className="font-extrabold text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800 pb-2">
                    PRICE DETAILS
                  </h3>

                  {/* Promo Code Input */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Apply Coupon / Promo Code</span>
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter promo code"
                        className="flex-1 px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs uppercase font-mono text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-3 py-1.5 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>

                    {appliedCoupon && (
                      <div className="p-2 bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 rounded-lg flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300 font-bold">
                        <span>✓ Coupon {appliedCoupon.code} Applied</span>
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponInput('');
                          }}
                          className="text-[10px] text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}

                    {couponError && (
                      <p className="text-[10px] text-rose-600 font-medium">{couponError}</p>
                    )}
                  </div>

                  <div className="space-y-2.5 text-xs border-t border-zinc-200 dark:border-zinc-800 pt-3">
                    <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                      <span>Price ({totalCount} items)</span>
                      <span className="font-mono font-bold text-zinc-900 dark:text-white">₹{rawSubtotal}</span>
                    </div>

                    {addPrintedKit && (
                      <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                        <span>Printed Enclosure Layout Kit</span>
                        <span className="font-mono font-bold text-zinc-900 dark:text-white">₹99</span>
                      </div>
                    )}

                    {appliedCoupon && (
                      <div className="flex justify-between text-emerald-700 font-bold">
                        <span>Coupon Savings ({appliedCoupon.code})</span>
                        <span className="font-mono">-₹{couponDiscount}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                      <span>Campus Delivery / Handoff</span>
                      <span className="text-emerald-700 font-bold">FREE (College Store)</span>
                    </div>

                    <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 flex justify-between items-center text-sm font-extrabold text-zinc-900 dark:text-white">
                      <span>Total Amount Payable:</span>
                      <span className="font-mono text-base text-amber-600 dark:text-amber-400">₹{grandTotal}</span>
                    </div>
                  </div>

                  {(studentDiscount > 0 || couponDiscount > 0) && (
                    <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] text-center">
                      🎉 You save ₹{studentDiscount + couponDiscount} on this order!
                    </div>
                  )}

                  {!userProfile.isLoggedIn ? (
                    <div className="space-y-2 pt-1">
                      <div className="p-2.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl text-zinc-700 dark:text-zinc-300 text-[11px] space-y-1">
                        <span className="font-bold text-zinc-900 dark:text-white block flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>Buyer Login Recommended</span>
                        </span>
                        <p className="text-zinc-600 dark:text-zinc-400 leading-tight">
                          Log in to get direct campus hostel delivery & save your orders.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (onOpenBuyerLogin) {
                            onOpenBuyerLogin("Please log in or create a student buyer account to complete your hardware order.");
                          } else {
                            setStep('contact');
                          }
                        }}
                        className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-extrabold text-xs rounded-xl flex items-center justify-center space-x-2 shadow-md transition-all active:scale-95"
                      >
                        <User className="w-4 h-4" />
                        <span>LOG IN / SIGN UP TO BUY</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setStep('contact')}
                        className="w-full py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-[11px] rounded-xl transition-colors"
                      >
                        Continue as Guest Checkout
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStep('contact')}
                      className="w-full py-3.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-extrabold text-xs rounded-xl flex items-center justify-center space-x-2 shadow-md transition-all active:scale-95"
                    >
                      <span>PLACE ORDER / ENTER ADDRESS</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

              </div>
            )}
          </div>
        )}

        {/* STEP 2: BUYER CONTACT INFO */}
        {step === 'contact' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const missing: string[] = [];
              if (!buyerName.trim()) missing.push('full name');
              if (!buyerPhone.trim()) missing.push('phone number');
              if (!buyerEmail.trim()) missing.push('email address');
              if (!hostelAddress.trim()) missing.push('delivery address');
              if (!city.trim()) missing.push('city');
              if (!stateName.trim()) missing.push('state');
              if (!pinCode.trim()) missing.push('PIN / postal code');
              if (!landmark.trim()) missing.push('landmark');
              if (saveAddressToBook && !newSavedAddrLabel.trim()) missing.push('address label');
              if (missing.length > 0) {
                setContactError(`Please fill all required fields: ${missing.join(', ')}.`);
                return;
              }
              setContactError('');
              setStep('payment');
            }}
            className="p-4 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1 min-h-0"
          >
            {contactError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl text-rose-700 font-semibold text-xs">
                {contactError}
              </div>
            )}
            <div className="p-3.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl text-zinc-700 dark:text-zinc-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <span className="font-bold text-zinc-900 dark:text-white block text-xs">Confirm Buyer Contact Info</span>
                <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                  {isGuest
                    ? 'Guest Checkout Mode: Your details will be saved for this order only.'
                    : 'Your college store owner will receive these details for hostel/lab component handoff.'}
                </p>
              </div>
              <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${isGuest ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30' : 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'}`}>
                {isGuest ? '👤 Guest Checkout' : '✓ Logged-in Profile'}
              </span>
            </div>

            {/* Saved Addresses Picker (Multiple Addresses) */}
            {userProfile?.savedAddresses && userProfile.savedAddresses.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Select Delivery Address ({userProfile.savedAddresses.length} saved)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSavedAddrId(null);
                      setHostelAddress('');
                      setCity('');
                      setStateName('');
                      setPinCode('');
                      setLandmark('');
                      setSaveAddressToBook(true);
                    }}
                    className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Use a new address</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {userProfile.savedAddresses.map((saved) => {
                    const isSelected = selectedSavedAddrId === saved.id;
                    return (
                      <button
                        key={saved.id}
                        type="button"
                        onClick={() => {
                          setSelectedSavedAddrId(saved.id);
                          setSaveAddressToBook(false);
                          setHostelAddress(saved.address);
                          setCity(saved.city || '');
                          setStateName(saved.state || '');
                          setPinCode(saved.pinCode || '');
                          setLandmark(saved.landmark || '');
                          if (saved.phone) setBuyerPhone(saved.phone);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-500/40'
                            : 'bg-zinc-50 dark:bg-[#141821] border-zinc-200 dark:border-zinc-800 hover:border-amber-500/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-zinc-900 dark:text-white text-xs truncate">
                            {saved.label}
                          </span>
                          {saved.isDefault && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[9px] font-bold uppercase shrink-0">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400 line-clamp-2 mt-0.5">
                          {saved.address}
                          {saved.city ? `, ${saved.city}` : ''}
                          {saved.pinCode ? ` - ${saved.pinCode}` : ''}
                        </p>
                        {saved.phone && (
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                            Phone: {saved.phone}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Full Name *</span>
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                  <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Primary Phone (Call/WhatsApp) *</span>
                </label>
                <input
                  type="tel"
                  required
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="Enter your phone number"
                  className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200 font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                  <Phone className="w-3.5 h-3.5 text-amber-600" />
                  <span>Alternative Phone Number (Optional)</span>
                </label>
                <input
                  type="tel"
                  value={alternatePhone}
                  onChange={(e) => setAlternatePhone(e.target.value)}
                  placeholder="Enter alternate phone number"
                  className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200 font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                  <Mail className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Email Address *</span>
                </label>
                <input
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Enter your Gmail address"
                  className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                  <Building className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>College Name</span>
                </label>
                <input
                  type="text"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  placeholder="Enter your college / university"
                  className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                  <GraduationCap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Department & Year / Roll No (Optional)</span>
                </label>
                <input
                  type="text"
                  value={yearOrRollNo}
                  onChange={(e) => setYearOrRollNo(e.target.value)}
                  placeholder="Enter department or year (optional)"
                  className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Delivery Address *</span>
              </label>
              <input
                type="text"
                required
                value={hostelAddress}
                onChange={(e) => setHostelAddress(e.target.value)}
                placeholder="Enter the address"
                className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter city"
                  className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Enter state"
                  className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">PIN / Postal Code *</label>
                <input
                  type="text"
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="Enter PIN code"
                  className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Landmark / Delivery Instructions *</label>
              <input
                type="text"
                required
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Enter landmark / delivery instructions"
                className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
              />
            </div>

            {userProfile?.isLoggedIn && (
              <div className="p-3 bg-zinc-50 dark:bg-[#141821] border border-zinc-200 dark:border-zinc-800 rounded-xl flex flex-col sm:flex-row sm:items-center gap-2.5">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-800 dark:text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveAddressToBook}
                    onChange={(e) => setSaveAddressToBook(e.target.checked)}
                    className="rounded border-zinc-400"
                  />
                  <span>Save this address to My Addresses</span>
                </label>
                {saveAddressToBook && (
                  <input
                    type="text"
                    required
                    value={newSavedAddrLabel}
                    onChange={(e) => setNewSavedAddrLabel(e.target.value)}
                    placeholder="Label * (e.g. Home, Office, Hostel)"
                    className="flex-1 px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                  />
                )}
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold rounded-lg"
              >
                Back to Cart
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold rounded-xl shadow-md flex items-center space-x-1.5"
              >
                <span>Proceed to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: PAYMENT METHOD */}
        {step === 'payment' && (
          <div className="p-4 sm:p-6 space-y-5 text-xs overflow-y-auto flex-1 min-h-0">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl space-y-2 text-zinc-800 dark:text-zinc-200">
              <div className="flex items-center space-x-2 font-bold text-emerald-800 dark:text-emerald-300 dark:text-emerald-200 text-sm">
                <Banknote className="w-5 h-5 text-emerald-600" />
                <span>Cash on Delivery (COD) / Campus Store Handoff</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-[11px]">
                No upfront payment required! Your college store owner packs the exact requested components and hands them over to you at your campus hostel or hardware lab.
              </p>
            </div>

            {/* Total Summary Box */}
            <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-2">
              <div className="font-bold text-zinc-900 dark:text-white text-xs">Final Order Amount:</div>
              <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                <span>Components + Layout Kit</span>
                <span className="font-mono">₹{rawSubtotal + kitFee}</span>
              </div>
              {appliedCoupon && couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Coupon Discount ({appliedCoupon.code})</span>
                  <span className="font-mono">-₹{couponDiscount}</span>
                </div>
              )}
              <div className="flex justify-between font-extrabold text-sm text-zinc-900 dark:text-white border-t border-zinc-200 dark:border-zinc-800 pt-2">
                <span>Total Cash Due on Delivery:</span>
                <span className="font-mono text-amber-600 dark:text-amber-400 text-base">₹{grandTotal}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setStep('contact')}
                className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold rounded-lg"
              >
                Back to Address
              </button>

              <button
                onClick={handlePay}
                disabled={processing}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-md flex items-center space-x-2 transition-all"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Notifying Store Owner...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {cartItems.length > 1
                        ? `Confirm & Place ${cartItems.length} Separate Orders (₹${grandTotal})`
                        : `Confirm & Place Order (₹${grandTotal})`}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: CONFIRMATION & PLACED ORDER RECAP */}
        {step === 'confirmation' && (
          <div className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0 text-left">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 flex items-center justify-center border border-emerald-200 dark:border-emerald-500/30 shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white">
                {isCancelled
                  ? 'Order Cancelled Successfully'
                  : placedOrdersList.length > 1
                  ? `${placedOrdersList.length} Separate Orders Placed!`
                  : 'COD Order Placed & Owner Notified!'}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {placedOrdersList.length > 1 ? (
                  <>
                    Each product has its own Order ID so you can track, return, or report issues individually •{' '}
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">Cash on Delivery</span>
                  </>
                ) : (
                  <>
                    Order ID: <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">{orderId}</span> •{' '}
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">Cash on Delivery</span>
                  </>
                )}
              </p>
            </div>

            {/* Placed Order Items Breakdown */}
            <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                <span className="font-bold text-xs text-zinc-800 dark:text-zinc-200 uppercase tracking-wider">
                  📦 {placedOrdersList.length > 1 ? `Individual Orders (${placedOrdersList.length})` : `Ordered Components (${placedItems.length} ${placedItems.length === 1 ? 'item' : 'items'})`}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">Order Total</span>
              </div>

              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 max-h-56 overflow-y-auto pr-1">
                {placedOrdersList.length > 0 ? (
                  placedOrdersList.map((ord) => {
                    const item = ord.items[0];
                    return (
                      <div key={ord.orderId} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="flex items-center space-x-3 min-w-0">
                          {item?.image && (
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="w-10 h-10 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800 flex-shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">{item?.productName}</p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 flex flex-wrap items-center gap-x-2">
                              <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">{ord.orderId}</span>
                              <span>• {item?.quantity} × ₹{item?.price}</span>
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-zinc-900 dark:text-white font-mono shrink-0">
                          ₹{ord.grandTotal}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 italic py-2">Components logged with store owner.</p>
                )}
              </div>

              {/* Amount Summary across placed orders */}
              <div className="border-t border-zinc-200 dark:border-zinc-800 pt-2.5 space-y-1 text-xs">
                {placedOrdersList.length > 0 && (
                  <>
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                      <span>Subtotal</span>
                      <span className="font-mono">₹{placedOrdersList.reduce((s, o) => s + o.subtotal, 0)}</span>
                    </div>
                    {placedOrdersList.reduce((s, o) => s + o.kitFee, 0) > 0 && (
                      <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                        <span>Lab Guide & Printed Kit</span>
                        <span className="font-mono">₹{placedOrdersList.reduce((s, o) => s + o.kitFee, 0)}</span>
                      </div>
                    )}
                    {placedOrdersList.reduce((s, o) => s + o.discount, 0) > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                        <span>Discount{placedOrdersList[0]?.couponCode ? ` (${placedOrdersList[0].couponCode})` : ''}</span>
                        <span className="font-mono">-₹{placedOrdersList.reduce((s, o) => s + o.discount, 0)}</span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex justify-between font-bold text-sm text-zinc-900 dark:text-white pt-1">
                  <span>Total Amount Due:</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400">
                    ₹{placedOrdersList.reduce((s, o) => s + o.grandTotal, 0) || placedOrderSnapshot?.grandTotal || 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Handoff Details */}
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-zinc-700 dark:text-zinc-300 space-y-1.5">
              <div className="flex items-center space-x-2 text-emerald-800 dark:text-emerald-300 font-bold">
                <Banknote className="w-4 h-4 text-emerald-600" />
                <span>Cash on Delivery & Handoff Info</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-[11px]">
                Your college store owner has received your contact details (<span className="font-bold text-zinc-900 dark:text-white">{buyerPhone}</span>) and campus address (<span className="font-bold text-zinc-900 dark:text-white">{hostelAddress}</span>).
              </p>
            </div>

            {/* Direct Action Bar on Confirmation Screen */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
              {onTrackOrder && (
                <button
                  onClick={() => {
                    const id = orderId;
                    handleCloseModal();
                    onTrackOrder(id);
                  }}
                  className="w-full sm:flex-1 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs flex items-center justify-center space-x-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Package className="w-4 h-4" />
                  <span>Track My Order</span>
                </button>
              )}

              {onOpenSupport && (
                <button
                  onClick={() => onOpenSupport(orderId)}
                  className="w-full sm:flex-1 py-2.5 rounded-xl bg-zinc-100 dark:bg-[#141821] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold text-xs flex items-center justify-center space-x-1.5 border border-zinc-200 dark:border-zinc-800 transition-all cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Contact Support</span>
                </button>
              )}

              {!isCancelled && onCancelOrder && (
                <button
                  onClick={() => {
                    if (window.confirm(`Are you sure you want to cancel order ${orderId}?`)) {
                      onCancelOrder(orderId, 'Cancelled by student from order placement confirmation');
                      setIsCancelled(true);
                    }
                  }}
                  className="w-full sm:flex-1 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/15 text-rose-700 font-bold text-xs flex items-center justify-center space-x-1.5 border border-rose-200 dark:border-rose-500/30 transition-all cursor-pointer"
                >
                  <Ban className="w-4 h-4 text-rose-600" />
                  <span>Cancel Order</span>
                </button>
              )}
            </div>

            <button
              onClick={handleCloseModal}
              className="w-full py-3 rounded-xl bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-[#141821] text-zinc-900 dark:text-white font-bold text-xs shadow-sm transition-all"
            >
              Back to Inception Hardware Workspace
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
