import React, { useState, useEffect } from 'react';
import { UserProfile, PlacedOrder } from '../types';
import {
  X,
  User,
  Phone,
  Mail,
  Building,
  GraduationCap,
  MapPin,
  CheckCircle2,
  ShoppingBag,
  LogOut,
  Ban,
  HelpCircle,
  AlertTriangle,
  Heart,
  Package,
  Clock,
  CheckCheck,
  Truck,
  History,
  Layers,
  RotateCcw,
  CalendarClock,
  FileText,
  ShoppingCart,
} from 'lucide-react';
import { formatDeliveryEta, openPrintableInvoice } from '../lib/orderUtils';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'profile' | 'orders' | 'auth';
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  studentOrders: PlacedOrder[];
  userRole: 'student' | 'owner';
  setUserRole: (role: 'student' | 'owner') => void;
  onOpenAdminInventory: () => void;
  onCancelOrder?: (orderId: string, reason?: string) => void;
  onReorder?: (order: PlacedOrder) => void;
  onOpenSupport?: (orderId?: string) => void;
  onOpenWatchlist?: () => void;
}

type OrderViewBucket = 'current' | 'past' | 'all';

const CURRENT_STATUSES = new Set(['Pending Confirmation', 'Confirmed', 'Dispatched']);
const PAST_STATUSES = new Set(['Completed', 'Cancelled']);

const TRACKING_STEPS = [
  { label: 'Placed', statusKey: 'Pending Confirmation', icon: ShoppingBag },
  { label: 'Confirmed', statusKey: 'Confirmed', icon: CheckCircle2 },
  { label: 'Dispatched', statusKey: 'Dispatched', icon: Truck },
  { label: 'Delivered', statusKey: 'Completed', icon: CheckCheck },
] as const;

const STATUS_DESCRIPTIONS: Record<string, string> = {
  'Pending Confirmation': 'Order received. Waiting for store confirmation.',
  Confirmed: 'Verified by store and being packed for handoff.',
  Dispatched: 'Out for delivery / ready for pickup at campus.',
  Completed: 'Delivered successfully. Thanks for ordering!',
  Cancelled: 'This order was cancelled.',
};

const formatOrderDate = (value?: string) => {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getStatusBadgeClasses = (status: string) => {
  switch (status) {
    case 'Pending Confirmation':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    case 'Confirmed':
      return 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30';
    case 'Dispatched':
      return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30';
    case 'Completed':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    default:
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
  }
};

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'profile',
  userProfile,
  onUpdateProfile,
  studentOrders = [],
  userRole,
  onCancelOrder,
  onReorder,
  onOpenSupport,
  onOpenWatchlist,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'auth'>(
    initialTab === 'auth' ? 'profile' : initialTab
  );

  // Order Tracking View State
  const [orderBucket, setOrderBucket] = useState<OrderViewBucket>('current');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');

  // Cancellation State
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [selectedCancelReason, setSelectedCancelReason] = useState<string>(
    'Ordered wrong component / duplicate'
  );
  const [customCancelReason, setCustomCancelReason] = useState<string>('');

  // Profile Editable State (no demo/prefilled placeholder values)
  const [authName, setAuthName] = useState<string>(userProfile.name || '');
  const [authEmail, setAuthEmail] = useState<string>(userProfile.email || '');
  const [authPhone, setAuthPhone] = useState<string>(userProfile.phone || '');
  const [collegeName, setCollegeName] = useState<string>(userProfile.collegeName || '');
  const [department, setDepartment] = useState<string>(userProfile.department || '');
  const [yearOrRollNo, setYearOrRollNo] = useState<string>(userProfile.yearOrRollNo || '');
  const [hostelAddress, setHostelAddress] = useState<string>(userProfile.hostelAddress || '');
  const [profileSavedToast, setProfileSavedToast] = useState<boolean>(false);

  // Saved Addresses State
  const [savedAddressesList, setSavedAddressesList] = useState<
    { id: string; label: string; address: string }[]
  >(userProfile.savedAddresses || []);
  const [newAddrLabel, setNewAddrLabel] = useState<string>('');
  const [newAddrText, setNewAddrText] = useState<string>('');

  // Return/Refund Request State
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState<string>(
    'Defective or non-functional pin header'
  );
  const [returnNotes, setReturnNotes] = useState<string>('');
  const [returnSuccess, setReturnSuccess] = useState<boolean>(false);

  // Partition orders into Current vs Past vs All
  const currentOrders = studentOrders.filter((o) => CURRENT_STATUSES.has(o.status));
  const pastOrders = studentOrders.filter((o) => PAST_STATUSES.has(o.status));

  // Sync active tab when modal opens or initialTab changes
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab === 'auth' ? 'profile' : initialTab);
      setOrderStatusFilter('All');
      setOrderBucket(currentOrders.length > 0 ? 'current' : 'all');
      setProfileSavedToast(false);
    }
  }, [isOpen, initialTab]);

  // Sync profile fields when userProfile updates
  useEffect(() => {
    if (userProfile) {
      setAuthName(userProfile.name || '');
      setAuthEmail(userProfile.email || '');
      setAuthPhone(userProfile.phone || '');
      setCollegeName(userProfile.collegeName || '');
      setDepartment(userProfile.department || '');
      setYearOrRollNo(userProfile.yearOrRollNo || '');
      setHostelAddress(userProfile.hostelAddress || '');
      setSavedAddressesList(userProfile.savedAddresses || []);
    }
  }, [userProfile]);

  if (!isOpen) return null;

  const handleAddAddress = () => {
    if (!newAddrLabel.trim() || !newAddrText.trim()) return;
    const newEntry = {
      id: 'addr-' + Date.now(),
      label: newAddrLabel.trim(),
      address: newAddrText.trim(),
    };
    const updated = [...savedAddressesList, newEntry];
    setSavedAddressesList(updated);
    setNewAddrLabel('');
    setNewAddrText('');
    onUpdateProfile({
      ...userProfile,
      savedAddresses: updated,
    });
  };

  const handleRemoveAddress = (id: string) => {
    const updated = savedAddressesList.filter((a) => a.id !== id);
    setSavedAddressesList(updated);
    onUpdateProfile({
      ...userProfile,
      savedAddresses: updated,
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...userProfile,
      name: authName.trim() || userProfile.name,
      email: authEmail.trim() || userProfile.email,
      phone: authPhone.trim() || userProfile.phone,
      collegeName: collegeName.trim(),
      department: department.trim(),
      yearOrRollNo: yearOrRollNo.trim(),
      hostelAddress: hostelAddress.trim(),
      savedAddresses: savedAddressesList,
      isLoggedIn: true,
    });
    setProfileSavedToast(true);
    setTimeout(() => setProfileSavedToast(false), 3000);
  };

  const handleLogout = () => {
    onUpdateProfile({
      ...userProfile,
      isLoggedIn: false,
    });
    onClose();
  };

  const bucketOrders =
    orderBucket === 'current'
      ? currentOrders
      : orderBucket === 'past'
      ? pastOrders
      : studentOrders;

  const filteredOrders = bucketOrders.filter(
    (ord) => orderStatusFilter === 'All' || ord.status === orderStatusFilter
  );

  const subStatusOptions =
    orderBucket === 'current'
      ? ['All', 'Pending Confirmation', 'Confirmed', 'Dispatched']
      : orderBucket === 'past'
      ? ['All', 'Completed', 'Cancelled']
      : ['All', 'Pending Confirmation', 'Confirmed', 'Dispatched', 'Completed', 'Cancelled'];

  const renderOrderCard = (ord: PlacedOrder) => {
    const canCancel =
      ord.status === 'Pending Confirmation' || ord.status === 'Confirmed';
    const isCancelling = cancellingOrderId === ord.orderId;
    const isActive = CURRENT_STATUSES.has(ord.status);
    const statusMap = [
      'Pending Confirmation',
      'Confirmed',
      'Dispatched',
      'Completed',
    ];
    const currentIdx = statusMap.indexOf(ord.status);
    const progressPercent =
      ord.status === 'Pending Confirmation'
        ? '12%'
        : ord.status === 'Confirmed'
        ? '42%'
        : ord.status === 'Dispatched'
        ? '72%'
        : '100%';

    return (
      <div
        key={ord.orderId}
        className={`p-4 rounded-2xl border space-y-3.5 transition-colors ${
          isActive
            ? 'bg-zinc-50 dark:bg-[#131722] border-amber-500/35 dark:border-amber-400/25 shadow-sm'
            : 'bg-zinc-50/70 dark:bg-[#10131b] border-zinc-200 dark:border-zinc-800'
        }`}
      >
        {/* Top Row: Order ID, Date, Status */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div className="space-y-0.5">
            <div className="flex items-center flex-wrap gap-2">
              <span className="font-mono font-bold text-zinc-900 dark:text-white text-sm">
                {ord.orderId}
              </span>
              {isActive && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-mono font-semibold uppercase tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Live
                </span>
              )}
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Placed on {formatOrderDate(ord.createdAt)}
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap ${getStatusBadgeClasses(
              ord.status
            )}`}
          >
            {ord.status === 'Completed' ? 'Delivered' : ord.status}
          </span>
        </div>

        {/* Estimated Delivery Banner (when scheduled by seller) */}
        {ord.status !== 'Cancelled' &&
          (ord.estimatedDeliveryDate || ord.estimatedDeliveryTime || ord.estimatedDelivery) && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-2.5 text-xs">
              <CalendarClock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold text-emerald-800 dark:text-emerald-300">
                  {ord.status === 'Completed' ? 'Delivered' : 'Expected Delivery'}:{' '}
                  {formatDeliveryEta(
                    ord.estimatedDeliveryDate,
                    ord.estimatedDeliveryTime,
                    ord.estimatedDelivery
                  )}
                </div>
                {ord.trackingNote && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300/90">
                    {ord.trackingNote}
                  </p>
                )}
              </div>
            </div>
          )}

        {/* Live Tracking Timeline for Non-Cancelled Orders */}
        {ord.status !== 'Cancelled' ? (
          <div className="p-3.5 bg-white dark:bg-[#0b0e14] border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Order Tracking
              </span>
              <span className="text-[11px] text-zinc-600 dark:text-zinc-300 text-right">
                {STATUS_DESCRIPTIONS[ord.status] || ''}
              </span>
            </div>

            <div className="relative flex items-center justify-between">
              {/* Connecting line */}
              <div className="absolute top-3.5 left-5 right-5 h-0.5 bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-full bg-amber-500 dark:bg-amber-400 transition-all duration-500"
                  style={{ width: progressPercent }}
                />
              </div>

              {TRACKING_STEPS.map((stStep, sIdx) => {
                const stepPassed = currentIdx >= sIdx;
                const isCurrent = currentIdx === sIdx;
                const StepIcon = stStep.icon;
                return (
                  <div
                    key={stStep.label}
                    className="relative z-10 flex flex-col items-center"
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                        isCurrent
                          ? 'bg-amber-400 text-zinc-950 border-amber-400 ring-4 ring-amber-400/20'
                          : stepPassed
                          ? 'bg-emerald-500 text-white border-emerald-500'
                          : 'bg-white dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500 border-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      <StepIcon className="w-3.5 h-3.5" />
                    </div>
                    <span
                      className={`mt-1.5 text-[10px] whitespace-nowrap ${
                        isCurrent
                          ? 'text-amber-700 dark:text-amber-300 font-bold'
                          : stepPassed
                          ? 'text-zinc-800 dark:text-zinc-200 font-semibold'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      {stStep.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {ord.statusHistory && ord.statusHistory.length > 0 && (
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1 text-[10px]">
                {ord.statusHistory.map((ev, hIdx) => (
                  <div key={hIdx} className="flex items-center justify-between gap-2 text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                      {ev.status === 'Completed' ? 'Delivered' : ev.status}
                      {ev.note ? ` — ${ev.note}` : ''}
                    </span>
                    <span className="font-mono shrink-0">{formatOrderDate(ev.timestamp)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-3 bg-rose-500/10 border border-rose-500/25 rounded-xl text-rose-700 dark:text-rose-300 text-[11px] flex items-start gap-2">
            <Ban className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Order Cancelled</span>
              {ord.cancellationReason && (
                <span>
                  Reason
                  {ord.cancelledBy
                    ? ` (${ord.cancelledBy === 'student' ? 'by you' : 'by store'})`
                    : ''}
                  : {ord.cancellationReason}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Items Breakdown */}
        <div className="bg-white dark:bg-[#0b0e14] border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 space-y-2">
          <div className="text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Items ({ord.items.length})
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {ord.items.map((it, idx) => (
              <div
                key={idx}
                className="py-2 flex items-center justify-between gap-3 text-zinc-800 dark:text-zinc-200 text-xs"
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  {it.image && (
                    <img
                      src={it.image}
                      alt={it.productName}
                      className="w-9 h-9 object-cover rounded-lg border border-zinc-200 dark:border-zinc-700 flex-shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div className="min-w-0">
                    <span className="font-semibold block truncate">
                      {it.productName}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                      Qty: {it.quantity} × ₹{it.price}
                    </span>
                  </div>
                </div>
                <span className="font-mono font-bold text-zinc-900 dark:text-white shrink-0">
                  ₹{it.price * it.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery & Cost Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
          <div className="p-2.5 bg-white dark:bg-[#0b0e14] border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-0.5 text-zinc-600 dark:text-zinc-400">
            <div className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-500" />
              <span>Delivery Details</span>
            </div>
            <div className="truncate">
              {ord.buyer?.hostelAddress || '—'}
              {ord.buyer?.city ? `, ${ord.buyer.city}` : ''}
              {ord.buyer?.pinCode ? ` - ${ord.buyer.pinCode}` : ''}
            </div>
            {ord.buyer?.phone && <div>Phone: {ord.buyer.phone}</div>}
          </div>

          <div className="p-2.5 bg-white dark:bg-[#0b0e14] border border-zinc-200 dark:border-zinc-800 rounded-xl flex flex-col justify-between gap-1">
            <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
              <span>Payment</span>
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                {ord.paymentMethod}
              </span>
            </div>
            {ord.discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount{ord.couponCode ? ` (${ord.couponCode})` : ''}</span>
                <span className="font-mono font-semibold">-₹{ord.discount}</span>
              </div>
            )}
            <div className="flex justify-between items-center font-bold text-zinc-900 dark:text-white pt-1 border-t border-zinc-100 dark:border-zinc-800">
              <span>Total</span>
              <span className="font-mono text-amber-600 dark:text-amber-400 text-sm">
                ₹{ord.grandTotal}
              </span>
            </div>
          </div>
        </div>

        {/* Store Owner Note */}
        {ord.ownerNotes && (
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/25 rounded-xl text-amber-800 dark:text-amber-200 text-[11px]">
            <strong>Store Note:</strong> {ord.ownerNotes}
          </div>
        )}

        {/* Order Actions */}
        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {onOpenSupport && (
              <button
                type="button"
                onClick={() => onOpenSupport(ord.orderId)}
                className="px-3 py-1.5 bg-zinc-200/80 hover:bg-zinc-300/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-semibold rounded-lg text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Need Help</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => openPrintableInvoice(ord)}
              className="px-3 py-1.5 bg-zinc-200/80 hover:bg-zinc-300/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-semibold rounded-lg text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>Invoice</span>
            </button>
            {onReorder && (ord.status === 'Completed' || ord.status === 'Cancelled') && (
              <button
                type="button"
                onClick={() => onReorder(ord)}
                className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-semibold rounded-lg text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Buy Again</span>
              </button>
            )}
          </div>

          {ord.status === 'Completed' && (
            <button
              type="button"
              onClick={() => {
                setReturnOrderId(ord.orderId);
                setReturnSuccess(false);
              }}
              className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-semibold border border-amber-500/30 rounded-lg text-xs flex items-center space-x-1.5 transition-colors cursor-pointer ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Request Return / Replacement</span>
            </button>
          )}

          {canCancel && onCancelOrder && (
            <button
              type="button"
              onClick={() =>
                setCancellingOrderId(isCancelling ? null : ord.orderId)
              }
              className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 font-semibold border border-rose-500/30 rounded-lg text-xs flex items-center space-x-1.5 transition-colors cursor-pointer ml-auto"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Cancel Order</span>
            </button>
          )}
        </div>

        {/* Inline Cancellation Form */}
        {isCancelling && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/25 rounded-xl space-y-3 text-xs">
            <div className="font-semibold text-rose-800 dark:text-rose-200 flex items-center space-x-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              <span>Cancel order {ord.orderId}?</span>
            </div>

            <select
              value={selectedCancelReason}
              onChange={(e) => setSelectedCancelReason(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
            >
              <option value="Ordered wrong component / duplicate">
                Ordered wrong component / duplicate
              </option>
              <option value="Project scope or requirements changed">
                Project scope or requirements changed
              </option>
              <option value="Found component locally">
                Found component locally
              </option>
              <option value="Delivery time too long">
                Delivery time too long
              </option>
              <option value="Other">Other reason...</option>
            </select>

            {selectedCancelReason === 'Other' && (
              <input
                type="text"
                placeholder="Type your cancellation reason..."
                value={customCancelReason}
                onChange={(e) => setCustomCancelReason(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
              />
            )}

            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setCancellingOrderId(null)}
                className="px-3 py-1.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold rounded-lg text-xs cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={() => {
                  const finalReason =
                    selectedCancelReason === 'Other'
                      ? customCancelReason || 'Other reason'
                      : selectedCancelReason;
                  if (onCancelOrder) {
                    onCancelOrder(ord.orderId, finalReason);
                  }
                  setCancellingOrderId(null);
                }}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-lg text-xs cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-sm overflow-hidden">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto text-zinc-900 dark:text-zinc-100 flex flex-col">
        {/* Modal Header */}
        <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#111520]">
          <div className="flex items-center space-x-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 font-bold text-sm ${
                userRole === 'owner'
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30'
                  : 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 border-transparent'
              }`}
            >
              {(userProfile.name || userProfile.email || '')
                .trim()
                .charAt(0)
                .toUpperCase() || <User className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white truncate">
                  {userProfile.isLoggedIn
                    ? userProfile.name || userProfile.email?.split('@')[0] || 'My Account'
                    : 'My Account'}
                </h2>
                {userRole === 'owner' && (
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full uppercase tracking-wider bg-amber-500 text-zinc-950">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {userProfile.email || 'Manage your profile, saved addresses, and order tracking'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex-shrink-0 flex border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#0b0e14] px-4 sm:px-6 pt-2 space-x-1 sm:space-x-2 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'orders'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Orders & Tracking</span>
            {currentOrders.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-mono font-bold tabular-nums">
                {currentOrders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'profile'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile & Addresses</span>
          </button>

          {onOpenWatchlist && (
            <button
              onClick={() => {
                onClose();
                onOpenWatchlist();
              }}
              className="pb-2.5 px-3 border-b-2 border-transparent text-zinc-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 font-semibold transition-all flex items-center space-x-1.5 whitespace-nowrap ml-auto cursor-pointer"
            >
              <Heart className="w-4 h-4 text-rose-500" />
              <span>Saved Items</span>
            </button>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-5 text-xs">
          {/* ORDERS & TRACKING TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {/* Summary Tiles (Current / Past / All) */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setOrderBucket('current');
                    setOrderStatusFilter('All');
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    orderBucket === 'current'
                      ? 'bg-amber-500/15 border-amber-500/50 text-zinc-900 dark:text-white'
                      : 'bg-zinc-50 dark:bg-[#131722] border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 mb-1">
                    <Clock className="w-4 h-4" />
                    <span className="font-mono text-base font-bold tabular-nums">
                      {currentOrders.length}
                    </span>
                  </div>
                  <div className="font-semibold text-[11px] sm:text-xs">
                    Current Orders
                  </div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 hidden sm:block">
                    Active & in progress
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOrderBucket('past');
                    setOrderStatusFilter('All');
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    orderBucket === 'past'
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-zinc-900 dark:text-white'
                      : 'bg-zinc-50 dark:bg-[#131722] border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-1">
                    <History className="w-4 h-4" />
                    <span className="font-mono text-base font-bold tabular-nums">
                      {pastOrders.length}
                    </span>
                  </div>
                  <div className="font-semibold text-[11px] sm:text-xs">
                    Past Orders
                  </div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 hidden sm:block">
                    Delivered & cancelled
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOrderBucket('all');
                    setOrderStatusFilter('All');
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    orderBucket === 'all'
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 border-transparent'
                      : 'bg-zinc-50 dark:bg-[#131722] border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between mb-1 ${
                      orderBucket === 'all'
                        ? 'text-amber-400 dark:text-amber-600'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span className="font-mono text-base font-bold tabular-nums">
                      {studentOrders.length}
                    </span>
                  </div>
                  <div className="font-semibold text-[11px] sm:text-xs">
                    All Orders
                  </div>
                  <div
                    className={`text-[10px] hidden sm:block ${
                      orderBucket === 'all'
                        ? 'text-zinc-300 dark:text-zinc-600'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    Full order history
                  </div>
                </button>
              </div>

              {/* Sub-status Filter Chips */}
              {bucketOrders.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {subStatusOptions.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-2.5 py-1 rounded-lg font-medium text-[11px] border transition-colors whitespace-nowrap cursor-pointer ${
                        orderStatusFilter === st
                          ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 border-transparent'
                          : 'bg-white dark:bg-[#131722] text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {st === 'All'
                        ? `All (${bucketOrders.length})`
                        : st === 'Completed'
                        ? 'Delivered'
                        : st}
                    </button>
                  ))}
                </div>
              )}

              {/* Orders List / Empty States */}
              {filteredOrders.length === 0 ? (
                <div className="text-center py-12 px-4 space-y-2.5 bg-zinc-50 dark:bg-[#131722] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                  <Package className="w-9 h-9 text-zinc-400 mx-auto" />
                  <p className="text-zinc-800 dark:text-zinc-200 font-semibold text-sm">
                    {orderBucket === 'current'
                      ? 'No active orders right now'
                      : orderBucket === 'past'
                      ? 'No past orders yet'
                      : 'No orders found'}
                  </p>
                  <p className="text-zinc-500 dark:text-zinc-400 text-xs max-w-sm mx-auto">
                    {orderBucket === 'current' && pastOrders.length > 0
                      ? `You have ${pastOrders.length} past order${
                          pastOrders.length > 1 ? 's' : ''
                        } in your history.`
                      : 'Orders you place in the store will appear here with live status tracking.'}
                  </p>
                  {orderBucket === 'current' && pastOrders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setOrderBucket('past');
                        setOrderStatusFilter('All');
                      }}
                      className="mt-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      View Past Orders
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map(renderOrderCard)}
                </div>
              )}
            </div>
          )}

          {/* PROFILE & ADDRESSES TAB */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="p-3.5 bg-zinc-50 dark:bg-[#131722] border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-semibold text-zinc-900 dark:text-white block text-xs">
                    Account Status
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400 text-[11px] truncate block">
                    {userProfile.isLoggedIn
                      ? `Signed in as ${userProfile.email || userProfile.name}`
                      : 'Not signed in yet'}
                  </span>
                </div>
                {userProfile.isLoggedIn && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/25 font-semibold rounded-lg flex items-center space-x-1.5 shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>

              {profileSavedToast && (
                <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Profile saved successfully.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                    <User className="w-3.5 h-3.5 text-amber-500" />
                    <span>Full Name *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                    <Mail className="w-3.5 h-3.5 text-amber-500" />
                    <span>Email Address *</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                    <Phone className="w-3.5 h-3.5 text-amber-500" />
                    <span>Phone / WhatsApp Number *</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value)}
                    placeholder="Enter phone number"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                    <Building className="w-3.5 h-3.5 text-amber-500" />
                    <span>College / Organization</span>
                  </label>
                  <input
                    type="text"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                    <GraduationCap className="w-3.5 h-3.5 text-amber-500" />
                    <span>Department</span>
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                    <User className="w-3.5 h-3.5 text-amber-500" />
                    <span>Year / Roll Number</span>
                  </label>
                  <input
                    type="text"
                    value={yearOrRollNo}
                    onChange={(e) => setYearOrRollNo(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  <span>Default Delivery Address</span>
                </label>
                <input
                  type="text"
                  value={hostelAddress}
                  onChange={(e) => setHostelAddress(e.target.value)}
                  placeholder="Enter your delivery address"
                  className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Saved Addresses Manager */}
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                <h4 className="font-semibold text-zinc-900 dark:text-white text-xs flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-500" />
                  <span>Saved Addresses ({savedAddressesList.length})</span>
                </h4>

                {savedAddressesList.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {savedAddressesList.map((addr) => (
                      <div
                        key={addr.id}
                        className="p-3 bg-zinc-50 dark:bg-[#131722] border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-start justify-between gap-2"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <span className="font-semibold text-zinc-900 dark:text-white block text-xs truncate">
                            {addr.label}
                          </span>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2">
                            {addr.address}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAddress(addr.id)}
                          className="p-1 text-zinc-400 hover:text-rose-500 text-xs font-bold cursor-pointer"
                          aria-label="Remove address"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-3 bg-zinc-50 dark:bg-[#131722] border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-2">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 block text-[11px]">
                    Add New Saved Address
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Label (e.g. Home, Lab, Hostel)"
                      value={newAddrLabel}
                      onChange={(e) => setNewAddrLabel(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    />
                    <input
                      type="text"
                      placeholder="Full address"
                      value={newAddrText}
                      onChange={(e) => setNewAddrText(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddAddress}
                    className="px-3 py-1.5 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    + Add Address
                  </button>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-semibold rounded-lg shadow-sm flex items-center space-x-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 p-3 sm:p-4 bg-zinc-50 dark:bg-[#0b0e14] border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-semibold text-xs rounded-lg cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>

      {/* Return / Refund Request Modal Overlay */}
      {returnOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-5 space-y-4 text-zinc-900 dark:text-zinc-100">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-sm flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-amber-500" />
                <span>Request Return / Replacement</span>
              </h3>
              <button
                type="button"
                onClick={() => setReturnOrderId(null)}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {returnSuccess ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2 text-center text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-8 h-8 mx-auto" />
                <h4 className="font-bold text-sm">Return Request Submitted</h4>
                <p className="text-xs">
                  Our store team has received your request for {returnOrderId} and will contact you shortly.
                </p>
                <button
                  onClick={() => setReturnOrderId(null)}
                  className="mt-2 px-4 py-2 bg-emerald-600 text-white font-semibold text-xs rounded-lg cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setReturnSuccess(true);
                }}
                className="space-y-3 text-xs"
              >
                <div className="p-2.5 bg-zinc-50 dark:bg-[#131722] border border-zinc-200 dark:border-zinc-800 rounded-xl">
                  <span className="font-mono font-bold block">
                    Order ID: {returnOrderId}
                  </span>
                </div>

                <div>
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                    Reason for Return / Replacement *
                  </label>
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="Defective or non-functional pin header">
                      Defective or non-functional pin header
                    </option>
                    <option value="Received wrong value / specification">
                      Received wrong value / specification
                    </option>
                    <option value="Damaged during delivery">
                      Damaged during delivery
                    </option>
                    <option value="Not compatible with project">
                      Not compatible with project
                    </option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                    Additional Details
                  </label>
                  <textarea
                    rows={3}
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                    placeholder="Describe the issue..."
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReturnOrderId(null)}
                    className="px-3 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 font-semibold rounded-lg cursor-pointer"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
