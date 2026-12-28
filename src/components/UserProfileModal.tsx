import React, { useState, useEffect } from 'react';
import { UserProfile, PlacedOrder, SavedAddress } from '../types';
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
  CheckCheck,
  Truck,
  RotateCcw,
  CalendarClock,
  FileText,
  ShoppingCart,
  Search,
  ChevronDown,
  Plus,
  Pencil,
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
  onRequestReturn?: (
    orderId: string,
    reason: string,
    notes?: string,
    itemMeta?: { productId: string; productName: string; quantity: number }
  ) => Promise<{ ok: boolean; error?: string }> | void;
  onUpdateOrderAddress?: (
    orderId: string,
    addressPatch: Partial<PlacedOrder['buyer']>
  ) => Promise<{ ok: boolean; error?: string }> | void;
  onReorder?: (order: PlacedOrder) => void;
  onOpenSupport?: (orderId?: string, itemName?: string) => void;
  onOpenWatchlist?: () => void;
}

type OrderViewTab = 'orders' | 'buy_again' | 'not_shipped' | 'past';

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
  Dispatched: 'Out for delivery / ready for pickup.',
  Completed: 'Delivered successfully. Thanks for ordering!',
  Cancelled: 'This order was cancelled.',
};

const formatOrderDateLong = (value?: string) => {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const formatOrderDateTime = (value?: string) => {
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

const getReturnBadgeClasses = (status: string) => {
  switch (status) {
    case 'Approved':
    case 'Refunded / Replaced':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    case 'Rejected':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
    default:
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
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
  onRequestReturn,
  onUpdateOrderAddress,
  onReorder,
  onOpenSupport,
  onOpenWatchlist,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'auth'>(
    initialTab === 'auth' ? 'profile' : initialTab
  );

  // Amazon-style Orders Dashboard State
  const [orderTab, setOrderTab] = useState<OrderViewTab>('orders');
  const [orderSearchInput, setOrderSearchInput] = useState<string>('');
  const [orderSearchQuery, setOrderSearchQuery] = useState<string>('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [shipToPopoverOrderId, setShipToPopoverOrderId] = useState<string | null>(null);
  const [expandedTrackingIds, setExpandedTrackingIds] = useState<Record<string, boolean>>({});

  // Inline Change Address State (for Pending Confirmation orders)
  const [editingAddressOrderId, setEditingAddressOrderId] = useState<string | null>(null);
  const [editAddrStreet, setEditAddrStreet] = useState<string>('');
  const [editAddrCity, setEditAddrCity] = useState<string>('');
  const [editAddrState, setEditAddrState] = useState<string>('');
  const [editAddrPin, setEditAddrPin] = useState<string>('');
  const [editAddrLandmark, setEditAddrLandmark] = useState<string>('');
  const [editAddrPhone, setEditAddrPhone] = useState<string>('');
  const [saveNewAddrLabel, setSaveNewAddrLabel] = useState<string>('');
  const [alsoSaveToAddressBook, setAlsoSaveToAddressBook] = useState<boolean>(false);
  const [addrSaving, setAddrSaving] = useState<boolean>(false);
  const [addrFeedback, setAddrFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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
  const [savedAddressesList, setSavedAddressesList] = useState<SavedAddress[]>(
    userProfile.savedAddresses || []
  );
  const [newAddrLabel, setNewAddrLabel] = useState<string>('');
  const [newAddrText, setNewAddrText] = useState<string>('');
  const [newAddrCity, setNewAddrCity] = useState<string>('');
  const [newAddrState, setNewAddrState] = useState<string>('');
  const [newAddrPin, setNewAddrPin] = useState<string>('');
  const [newAddrLandmark, setNewAddrLandmark] = useState<string>('');
  const [newAddrPhone, setNewAddrPhone] = useState<string>('');
  const [newAddrError, setNewAddrError] = useState<string>('');
  const [editingSavedAddrId, setEditingSavedAddrId] = useState<string | null>(null);
  const [editSavedDraft, setEditSavedDraft] = useState<{
    label: string;
    address: string;
    landmark: string;
    city: string;
    state: string;
    pinCode: string;
    phone: string;
  }>({ label: '', address: '', landmark: '', city: '', state: '', pinCode: '', phone: '' });
  const [editSavedError, setEditSavedError] = useState<string>('');

  // Return/Refund Request State
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnTargetItem, setReturnTargetItem] = useState<{
    productId: string;
    productName: string;
    quantity: number;
  } | null>(null);
  const [returnReason, setReturnReason] = useState<string>(
    'Defective or non-functional pin header'
  );
  const [returnNotes, setReturnNotes] = useState<string>('');
  const [returnSubmitting, setReturnSubmitting] = useState<boolean>(false);
  const [returnError, setReturnError] = useState<string>('');
  const [returnSuccess, setReturnSuccess] = useState<boolean>(false);

  // Partition orders
  const notShippedOrders = studentOrders.filter((o) => CURRENT_STATUSES.has(o.status));
  const pastOrders = studentOrders.filter((o) => PAST_STATUSES.has(o.status));
  const buyAgainOrders = studentOrders.filter((o) => o.status === 'Completed');

  // Sync active tab when modal opens or initialTab changes
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab === 'auth' ? 'profile' : initialTab);
      setOrderStatusFilter('All');
      setOrderTab('orders');
      setOrderSearchInput('');
      setOrderSearchQuery('');
      setShipToPopoverOrderId(null);
      setEditingAddressOrderId(null);
      setAddrFeedback(null);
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
    const missing: string[] = [];
    if (!newAddrLabel.trim()) missing.push('label');
    if (!newAddrText.trim()) missing.push('delivery address');
    if (!newAddrLandmark.trim()) missing.push('landmark');
    if (!newAddrCity.trim()) missing.push('city');
    if (!newAddrState.trim()) missing.push('state');
    if (!newAddrPin.trim()) missing.push('PIN code');
    if (!newAddrPhone.trim()) missing.push('contact phone');
    if (missing.length > 0) {
      setNewAddrError(`Please fill all address fields: ${missing.join(', ')}.`);
      return;
    }
    setNewAddrError('');
    const newEntry: SavedAddress = {
      id: 'addr-' + Date.now(),
      label: newAddrLabel.trim(),
      address: newAddrText.trim(),
      landmark: newAddrLandmark.trim(),
      city: newAddrCity.trim(),
      state: newAddrState.trim(),
      pinCode: newAddrPin.trim(),
      phone: newAddrPhone.trim(),
      isDefault: savedAddressesList.length === 0,
    };
    const updated = [...savedAddressesList, newEntry];
    setSavedAddressesList(updated);
    setNewAddrLabel('');
    setNewAddrText('');
    setNewAddrCity('');
    setNewAddrState('');
    setNewAddrPin('');
    setNewAddrLandmark('');
    setNewAddrPhone('');
    onUpdateProfile({
      ...userProfile,
      hostelAddress: newEntry.isDefault ? newEntry.address : userProfile.hostelAddress,
      city: newEntry.isDefault ? newEntry.city : userProfile.city,
      state: newEntry.isDefault ? newEntry.state : userProfile.state,
      pinCode: newEntry.isDefault ? newEntry.pinCode : userProfile.pinCode,
      landmark: newEntry.isDefault ? newEntry.landmark : userProfile.landmark,
      savedAddresses: updated,
    });
  };

  const handleSetDefaultAddress = (addr: SavedAddress) => {
    const updated = savedAddressesList.map((a) => ({
      ...a,
      isDefault: a.id === addr.id,
    }));
    setSavedAddressesList(updated);
    setHostelAddress(addr.address);
    onUpdateProfile({
      ...userProfile,
      hostelAddress: addr.address,
      ...(addr.city ? { city: addr.city } : {}),
      ...(addr.state ? { state: addr.state } : {}),
      ...(addr.pinCode ? { pinCode: addr.pinCode } : {}),
      ...(addr.landmark ? { landmark: addr.landmark } : {}),
      ...(addr.phone ? { phone: addr.phone } : {}),
      savedAddresses: updated,
    });
  };

  const handleRemoveAddress = (id: string) => {
    const updated = savedAddressesList.filter((a) => a.id !== id);
    setSavedAddressesList(updated);
    if (editingSavedAddrId === id) setEditingSavedAddrId(null);
    onUpdateProfile({
      ...userProfile,
      savedAddresses: updated,
    });
  };

  const handleStartEditSavedAddress = (addr: SavedAddress) => {
    setEditingSavedAddrId(addr.id);
    setEditSavedError('');
    setEditSavedDraft({
      label: addr.label || '',
      address: addr.address || '',
      landmark: addr.landmark || '',
      city: addr.city || '',
      state: addr.state || '',
      pinCode: addr.pinCode || '',
      phone: addr.phone || '',
    });
  };

  const handleSaveEditedSavedAddress = (id: string) => {
    const missing: string[] = [];
    if (!editSavedDraft.label.trim()) missing.push('label');
    if (!editSavedDraft.phone.trim()) missing.push('contact phone');
    if (!editSavedDraft.address.trim()) missing.push('delivery address');
    if (!editSavedDraft.landmark.trim()) missing.push('landmark');
    if (!editSavedDraft.city.trim()) missing.push('city');
    if (!editSavedDraft.state.trim()) missing.push('state');
    if (!editSavedDraft.pinCode.trim()) missing.push('PIN code');
    if (missing.length > 0) {
      setEditSavedError(`Please fill all address fields: ${missing.join(', ')}.`);
      return;
    }
    setEditSavedError('');
    const updated = savedAddressesList.map((a) =>
      a.id === id
        ? {
            ...a,
            label: editSavedDraft.label.trim(),
            address: editSavedDraft.address.trim(),
            landmark: editSavedDraft.landmark.trim(),
            city: editSavedDraft.city.trim(),
            state: editSavedDraft.state.trim(),
            pinCode: editSavedDraft.pinCode.trim(),
            phone: editSavedDraft.phone.trim(),
          }
        : a
    );
    setSavedAddressesList(updated);
    setEditingSavedAddrId(null);
    const editedDefault = updated.find((a) => a.id === id && a.isDefault);
    onUpdateProfile({
      ...userProfile,
      ...(editedDefault
        ? {
            hostelAddress: editedDefault.address,
            city: editedDefault.city,
            state: editedDefault.state,
            pinCode: editedDefault.pinCode,
            landmark: editedDefault.landmark,
          }
        : {}),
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

  const openChangeAddressEditor = (ord: PlacedOrder) => {
    if (editingAddressOrderId === ord.orderId) {
      setEditingAddressOrderId(null);
      setAddrFeedback(null);
      return;
    }
    setEditingAddressOrderId(ord.orderId);
    setEditAddrStreet(ord.buyer?.hostelAddress || '');
    setEditAddrCity(ord.buyer?.city || '');
    setEditAddrState(ord.buyer?.state || '');
    setEditAddrPin(ord.buyer?.pinCode || '');
    setEditAddrLandmark(ord.buyer?.landmark || '');
    setEditAddrPhone(ord.buyer?.phone || '');
    setAlsoSaveToAddressBook(false);
    setSaveNewAddrLabel('');
    setAddrFeedback(null);
  };

  const handleConfirmAddressChange = async (ord: PlacedOrder) => {
    const missing: string[] = [];
    if (!editAddrStreet.trim()) missing.push('delivery address');
    if (!editAddrLandmark.trim()) missing.push('landmark');
    if (!editAddrPhone.trim()) missing.push('contact phone');
    if (!editAddrCity.trim()) missing.push('city');
    if (!editAddrState.trim()) missing.push('state');
    if (!editAddrPin.trim()) missing.push('PIN code');
    if (alsoSaveToAddressBook && !saveNewAddrLabel.trim()) missing.push('address label');
    if (missing.length > 0) {
      setAddrFeedback({
        type: 'err',
        text: `Please fill all required address fields: ${missing.join(', ')}.`,
      });
      return;
    }
    setAddrSaving(true);
    setAddrFeedback(null);

    try {
      const addressPatch: Partial<PlacedOrder['buyer']> = {
        hostelAddress: editAddrStreet.trim(),
        city: editAddrCity.trim(),
        state: editAddrState.trim(),
        pinCode: editAddrPin.trim(),
        landmark: editAddrLandmark.trim(),
        phone: editAddrPhone.trim(),
      };

      let saveOk = true;
      let saveErr = '';
      if (onUpdateOrderAddress) {
        const res = await onUpdateOrderAddress(ord.orderId, addressPatch);
        if (res && res.ok === false) {
          saveOk = false;
          saveErr = res.error || 'Could not update address in cloud database.';
        }
      }

      if (alsoSaveToAddressBook && saveNewAddrLabel.trim()) {
        const newEntry: SavedAddress = {
          id: 'addr-' + Date.now(),
          label: saveNewAddrLabel.trim(),
          address: editAddrStreet.trim(),
          landmark: editAddrLandmark.trim(),
          city: editAddrCity.trim(),
          state: editAddrState.trim(),
          pinCode: editAddrPin.trim(),
          phone: editAddrPhone.trim(),
        };
        const updatedList = [...savedAddressesList, newEntry];
        setSavedAddressesList(updatedList);
        onUpdateProfile({
          ...userProfile,
          savedAddresses: updatedList,
        });
      }

      if (saveOk) {
        setAddrFeedback({ type: 'ok', text: 'Delivery address updated for this order.' });
        setTimeout(() => {
          setEditingAddressOrderId(null);
          setAddrFeedback(null);
        }, 1200);
      } else {
        setAddrFeedback({ type: 'err', text: saveErr });
      }
    } finally {
      setAddrSaving(false);
    }
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrderId) return;
    setReturnSubmitting(true);
    setReturnError('');
    try {
      if (onRequestReturn) {
        const res = await onRequestReturn(
          returnOrderId,
          returnReason,
          returnNotes,
          returnTargetItem || undefined
        );
        if (res && res.ok === false) {
          setReturnError(res.error || 'Saved locally, but failed to sync to store database. Please try again.');
          return;
        }
      }
      setReturnSuccess(true);
    } catch (err: any) {
      setReturnError(err?.message || 'Failed to submit return request.');
    } finally {
      setReturnSubmitting(false);
    }
  };

  const toggleTrackPackage = (orderId: string) => {
    setExpandedTrackingIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  // Filtered Orders for current tab + search + status dropdown
  const tabBaseOrders =
    orderTab === 'not_shipped'
      ? notShippedOrders
      : orderTab === 'buy_again'
      ? buyAgainOrders
      : orderTab === 'past'
      ? pastOrders
      : studentOrders;

  const normalizedQuery = orderSearchQuery.trim().toLowerCase();
  const filteredOrders = tabBaseOrders.filter((ord) => {
    if (orderStatusFilter !== 'All' && ord.status !== orderStatusFilter) return false;
    if (!normalizedQuery) return true;
    return (
      (ord.orderId || '').toLowerCase().includes(normalizedQuery) ||
      (ord.buyer?.name || '').toLowerCase().includes(normalizedQuery) ||
      (ord.buyer?.hostelAddress || '').toLowerCase().includes(normalizedQuery) ||
      ord.items.some((it) => (it.productName || '').toLowerCase().includes(normalizedQuery))
    );
  });

  const renderOrderHeadline = (ord: PlacedOrder) => {
    const eta = formatDeliveryEta(
      ord.estimatedDeliveryDate,
      ord.estimatedDeliveryTime,
      ord.estimatedDelivery
    );
    if (ord.status === 'Cancelled') {
      return (
        <div className="text-base font-bold text-rose-600 dark:text-rose-400">
          Cancelled
        </div>
      );
    }
    if (ord.status === 'Completed') {
      return (
        <div className="text-base font-bold text-emerald-700 dark:text-emerald-400">
          {eta ? `Delivered ${eta}` : 'Delivered'}
        </div>
      );
    }
    if (eta) {
      return (
        <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
          <CalendarClock className="w-4 h-4 shrink-0" />
          <span>Arriving {eta}</span>
        </div>
      );
    }
    if (ord.status === 'Dispatched') {
      return (
        <div className="text-base font-bold text-emerald-700 dark:text-emerald-400">
          Out for delivery
        </div>
      );
    }
    if (ord.status === 'Confirmed') {
      return (
        <div className="text-base font-bold text-blue-700 dark:text-blue-400">
          Confirmed — Preparing dispatch
        </div>
      );
    }
    return (
      <div className="text-base font-bold text-amber-700 dark:text-amber-400">
        Pending Confirmation
      </div>
    );
  };

  const renderOrderCard = (
    ord: PlacedOrder,
    singleItem?: PlacedOrder['items'][number],
    itemIndex: number = 0,
    totalItemsInOrder: number = 1
  ) => {
    const isMultiItemLegacy = totalItemsInOrder > 1 && Boolean(singleItem);
    const cardKey = isMultiItemLegacy
      ? `${ord.orderId}-${singleItem!.productId || itemIndex}`
      : ord.orderId;
    const displayedItems = singleItem ? [singleItem] : ord.items;
    const cardTotal = isMultiItemLegacy
      ? singleItem!.price * singleItem!.quantity
      : ord.grandTotal;
    const activeReturnReq =
      isMultiItemLegacy && singleItem
        ? ord.returnRequests?.[singleItem.productId]
        : ord.returnRequest || (singleItem ? ord.returnRequests?.[singleItem.productId] : undefined);
    const isPending = ord.status === 'Pending Confirmation';
    const canCancel = isPending || ord.status === 'Confirmed';
    const isCancelling = cancellingOrderId === cardKey;
    const isShipToOpen = shipToPopoverOrderId === cardKey;
    const isTrackingOpen = !!expandedTrackingIds[cardKey];
    const isEditingAddr = editingAddressOrderId === ord.orderId;
    const statusMap = ['Pending Confirmation', 'Confirmed', 'Dispatched', 'Completed'];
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
        key={cardKey}
        className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111520] overflow-visible shadow-sm"
      >
        {/* Amazon-style Meta Header Strip */}
        <div className="bg-zinc-100/90 dark:bg-[#171c29] border-b border-zinc-200 dark:border-zinc-800 px-4 py-3 rounded-t-xl flex flex-wrap items-start justify-between gap-x-6 gap-y-2 text-[11px] text-zinc-600 dark:text-zinc-400">
          <div className="flex flex-wrap items-start gap-x-6 gap-y-2">
            <div>
              <div className="uppercase tracking-wider text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                Order Placed
              </div>
              <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                {formatOrderDateLong(ord.createdAt)}
              </div>
            </div>

            <div>
              <div className="uppercase tracking-wider text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                {isMultiItemLegacy ? 'Item Total' : 'Total'}
              </div>
              <div className="text-xs font-semibold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5">
                ₹{Number(cardTotal || 0).toFixed(2)}
              </div>
            </div>

            {/* SHIP TO Popover (matching Amazon screenshot) */}
            <div className="relative">
              <div className="uppercase tracking-wider text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                Ship To
              </div>
              <button
                type="button"
                onClick={() =>
                  setShipToPopoverOrderId(isShipToOpen ? null : cardKey)
                }
                className="mt-0.5 text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span className="truncate max-w-[160px]">
                  {ord.buyer?.name || 'Recipient'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              </button>

              {isShipToOpen && (
                <div className="absolute left-0 top-full mt-2 z-30 w-64 bg-white dark:bg-[#0e1118] border border-zinc-300 dark:border-zinc-700 rounded-xl shadow-2xl p-3.5 text-xs text-zinc-800 dark:text-zinc-200">
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {ord.buyer?.name || 'Recipient'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShipToPopoverOrderId(null)}
                      className="p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
                      aria-label="Close address popover"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-0.5 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                    <div>{ord.buyer?.hostelAddress || 'No address saved'}</div>
                    {ord.buyer?.landmark && <div>Landmark: {ord.buyer.landmark}</div>}
                    {(ord.buyer?.city || ord.buyer?.state || ord.buyer?.pinCode) && (
                      <div>
                        {[ord.buyer?.city, ord.buyer?.state]
                          .filter(Boolean)
                          .join(', ')}
                        {ord.buyer?.pinCode ? ` - ${ord.buyer.pinCode}` : ''}
                      </div>
                    )}
                    <div>India</div>
                    {ord.buyer?.phone && (
                      <div className="pt-1 font-medium text-zinc-800 dark:text-zinc-200">
                        Phone: {ord.buyer.phone}
                      </div>
                    )}
                  </div>
                  {isPending && (
                    <button
                      type="button"
                      onClick={() => {
                        setShipToPopoverOrderId(null);
                        openChangeAddressEditor(ord);
                      }}
                      className="mt-2.5 w-full px-2.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-semibold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Change address</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="uppercase tracking-wider text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
              Order # <span className="font-mono text-zinc-800 dark:text-zinc-200">{ord.orderId}</span>
              {isMultiItemLegacy && (
                <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                  Item {itemIndex + 1} of {totalItemsInOrder}
                </span>
              )}
            </div>
            <div className="flex items-center sm:justify-end gap-2 mt-0.5 text-xs">
              <button
                type="button"
                onClick={() => toggleTrackPackage(cardKey)}
                className="text-amber-700 dark:text-amber-400 hover:underline font-medium cursor-pointer"
              >
                {isTrackingOpen ? 'Hide order details' : 'View order details'}
              </button>
              <span className="text-zinc-300 dark:text-zinc-700">|</span>
              <button
                type="button"
                onClick={() => openPrintableInvoice(ord)}
                className="text-amber-700 dark:text-amber-400 hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span>Invoice</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Card Body */}
        <div className="p-4 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {/* Left: Delivery Headline + Items */}
            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {renderOrderHeadline(ord)}
                {activeReturnReq && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getReturnBadgeClasses(
                      activeReturnReq.status
                    )}`}
                  >
                    Return: {activeReturnReq.status}
                  </span>
                )}
              </div>

              {ord.trackingNote && ord.status !== 'Cancelled' && (
                <p className="text-xs text-zinc-600 dark:text-zinc-400 -mt-1.5">
                  {ord.trackingNote}
                </p>
              )}

              {ord.status === 'Cancelled' && ord.cancellationReason && (
                <div className="p-2.5 bg-rose-500/10 border border-rose-500/25 rounded-lg text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
                  <Ban className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Reason
                    {ord.cancelledBy
                      ? ` (${ord.cancelledBy === 'student' ? 'by you' : 'by store'})`
                      : ''}
                    : {ord.cancellationReason}
                  </span>
                </div>
              )}

              {activeReturnReq && (
                <div className="p-2.5 bg-zinc-50 dark:bg-[#0b0e14] border border-zinc-200 dark:border-zinc-800 rounded-lg text-[11px] space-y-0.5 text-zinc-600 dark:text-zinc-300">
                  <div className="font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
                    <span>Return / Replacement Request — {activeReturnReq.status}</span>
                  </div>
                  <div>Reason: {activeReturnReq.reason}</div>
                  {activeReturnReq.notes && <div>Note: {activeReturnReq.notes}</div>}
                  <div className="text-[10px] text-zinc-500">
                    Requested {formatOrderDateTime(activeReturnReq.requestedAt)}
                  </div>
                </div>
              )}

              {/* Item Rows */}
              <div className="space-y-3">
                {displayedItems.map((it, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    {it.image ? (
                      <img
                        src={it.image}
                        alt={it.productName}
                        className="w-16 h-16 object-cover rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center shrink-0">
                        <Package className="w-6 h-6 text-zinc-400" />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
                        {it.productName}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Qty: {it.quantity} • ₹{it.price} each
                        {ord.paymentMethod ? ` • ${ord.paymentMethod}` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Amazon-style Stacked Action Buttons */}
            <div className="flex flex-col gap-2 sm:w-52 shrink-0">
              {ord.status !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={() => toggleTrackPackage(cardKey)}
                  className="w-full py-2 px-4 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-xs shadow-sm transition-colors cursor-pointer text-center"
                >
                  {isTrackingOpen ? 'Hide tracking' : 'Track package'}
                </button>
              )}

              {isPending && (
                <button
                  type="button"
                  onClick={() => openChangeAddressEditor(ord)}
                  className="w-full py-1.5 px-4 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0b0e14] hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium text-xs transition-colors cursor-pointer text-center"
                >
                  {isEditingAddr ? 'Close address editor' : 'Change address'}
                </button>
              )}

              {ord.status === 'Completed' && !activeReturnReq && (
                <button
                  type="button"
                  onClick={() => {
                    const targetIt = singleItem || ord.items[0];
                    setReturnOrderId(ord.orderId);
                    setReturnTargetItem(
                      targetIt
                        ? {
                            productId: targetIt.productId,
                            productName: targetIt.productName,
                            quantity: targetIt.quantity,
                          }
                        : null
                    );
                    setReturnNotes('');
                    setReturnError('');
                    setReturnSuccess(false);
                  }}
                  className="w-full py-1.5 px-4 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0b0e14] hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium text-xs transition-colors cursor-pointer text-center"
                >
                  Return or replace item
                </button>
              )}

              {onReorder && (ord.status === 'Completed' || ord.status === 'Cancelled') && (
                <button
                  type="button"
                  onClick={() =>
                    onReorder(singleItem ? { ...ord, items: [singleItem] } : ord)
                  }
                  className="w-full py-1.5 px-4 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0b0e14] hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-amber-500" />
                  <span>Buy it again</span>
                </button>
              )}

              {canCancel && onCancelOrder && (
                <button
                  type="button"
                  onClick={() => setCancellingOrderId(isCancelling ? null : cardKey)}
                  className="w-full py-1.5 px-4 rounded-full border border-rose-300 dark:border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/15 text-rose-700 dark:text-rose-300 font-medium text-xs transition-colors cursor-pointer text-center"
                >
                  Cancel order
                </button>
              )}

              {onOpenSupport && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenSupport(ord.orderId, (singleItem || ord.items[0])?.productName)
                  }
                  className="w-full py-1.5 px-4 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0b0e14] hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Report an issue</span>
                </button>
              )}
            </div>
          </div>

          {/* Inline Track Package Panel */}
          {isTrackingOpen && ord.status !== 'Cancelled' && (
            <div className="p-4 bg-zinc-50 dark:bg-[#0b0e14] border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  Package Tracking
                </span>
                <span className="text-[11px] text-zinc-600 dark:text-zinc-300">
                  {STATUS_DESCRIPTIONS[ord.status] || ''}
                </span>
              </div>

              <div className="relative flex items-center justify-between">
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
                <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800 space-y-1 text-[11px]">
                  {ord.statusHistory.map((ev, hIdx) => (
                    <div
                      key={hIdx}
                      className="flex items-center justify-between gap-2 text-zinc-500 dark:text-zinc-400"
                    >
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {ev.status === 'Completed' ? 'Delivered' : ev.status}
                        {ev.note ? ` — ${ev.note}` : ''}
                      </span>
                      <span className="font-mono shrink-0 text-[10px]">
                        {formatOrderDateTime(ev.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {ord.ownerNotes && (
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/25 rounded-lg text-amber-800 dark:text-amber-200 text-[11px]">
                  <strong>Store Note:</strong> {ord.ownerNotes}
                </div>
              )}
            </div>
          )}

          {/* Inline Change Address Panel (Pending Confirmation only) */}
          {isEditingAddr && isPending && (
            <div className="p-4 bg-amber-500/5 border border-amber-500/35 rounded-xl space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div className="font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-500" />
                  <span>Change Delivery Address (Order #{ord.orderId})</span>
                </div>
                <span className="text-[10px] font-medium text-amber-700 dark:text-amber-300">
                  Available while Pending Confirmation
                </span>
              </div>

              {savedAddressesList.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                    Quick select from saved addresses:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {savedAddressesList.map((sa) => (
                      <button
                        key={sa.id}
                        type="button"
                        onClick={() => {
                          setEditAddrStreet(sa.address);
                          setEditAddrCity(sa.city || '');
                          setEditAddrState(sa.state || '');
                          setEditAddrPin(sa.pinCode || '');
                          setEditAddrLandmark(sa.landmark || '');
                          if (sa.phone) setEditAddrPhone(sa.phone);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#090b10] hover:border-amber-500 text-left text-[11px] cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            {sa.label}
                          </span>
                          {sa.isDefault && (
                            <span className="px-1 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[9px] font-bold uppercase">
                              Default
                            </span>
                          )}
                        </div>
                        <span className="text-zinc-500 dark:text-zinc-400 line-clamp-1 max-w-[220px] block">
                          {sa.address}
                          {sa.city ? `, ${sa.city}` : ''}
                          {sa.pinCode ? ` - ${sa.pinCode}` : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Delivery Address *
                  </label>
                  <input
                    type="text"
                    value={editAddrStreet}
                    onChange={(e) => setEditAddrStreet(e.target.value)}
                    placeholder="Enter the address"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Landmark *
                  </label>
                  <input
                    type="text"
                    required
                    value={editAddrLandmark}
                    onChange={(e) => setEditAddrLandmark(e.target.value)}
                    placeholder="Enter landmark"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={editAddrPhone}
                    onChange={(e) => setEditAddrPhone(e.target.value)}
                    placeholder="Enter phone number"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={editAddrCity}
                    onChange={(e) => setEditAddrCity(e.target.value)}
                    placeholder="Enter city"
                    className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      value={editAddrState}
                      onChange={(e) => setEditAddrState(e.target.value)}
                      placeholder="Enter state"
                      className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={editAddrPin}
                      onChange={(e) => setEditAddrPin(e.target.value)}
                      placeholder="Enter PIN"
                      className="w-full px-3 py-2 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                </div>
              </div>

              {/* Optional save to address book */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={alsoSaveToAddressBook}
                    onChange={(e) => setAlsoSaveToAddressBook(e.target.checked)}
                    className="rounded border-zinc-400"
                  />
                  <span>Also save to My Addresses</span>
                </label>
                {alsoSaveToAddressBook && (
                  <input
                    type="text"
                    value={saveNewAddrLabel}
                    onChange={(e) => setSaveNewAddrLabel(e.target.value)}
                    placeholder="Label (e.g. Home, Lab)"
                    className="px-2.5 py-1 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-[11px] text-zinc-900 dark:text-zinc-100"
                  />
                )}
              </div>

              {addrFeedback && (
                <div
                  className={`p-2 rounded-lg text-[11px] font-medium ${
                    addrFeedback.type === 'ok'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {addrFeedback.text}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddressOrderId(null);
                    setAddrFeedback(null);
                  }}
                  className="px-3 py-1.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold rounded-lg text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={addrSaving}
                  onClick={() => handleConfirmAddressChange(ord)}
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold rounded-lg text-xs cursor-pointer disabled:opacity-60"
                >
                  {addrSaving ? 'Updating...' : 'Update Address'}
                </button>
              </div>
            </div>
          )}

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
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-sm overflow-hidden">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto text-zinc-900 dark:text-zinc-100 flex flex-col">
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

        {/* Top Account Navigation */}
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
            <span>Your Orders</span>
            {notShippedOrders.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-mono font-bold tabular-nums">
                {notShippedOrders.length}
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
            <MapPin className="w-4 h-4" />
            <span>Profile & Addresses</span>
            {savedAddressesList.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[10px] font-mono font-bold tabular-nums">
                {savedAddressesList.length}
              </span>
            )}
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
          {/* AMAZON-STYLE YOUR ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {/* Breadcrumb + Heading + Search Row */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mb-0.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Your Account
                    </button>
                    <span className="mx-1">›</span>
                    <span className="font-medium text-zinc-700 dark:text-zinc-200">
                      Your Orders
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
                    Your Orders
                  </h3>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setOrderSearchQuery(orderSearchInput);
                  }}
                  className="flex items-center gap-2 w-full md:w-auto"
                >
                  <div className="relative flex-1 md:w-64">
                    <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderSearchInput}
                      onChange={(e) => {
                        setOrderSearchInput(e.target.value);
                        if (!e.target.value.trim()) setOrderSearchQuery('');
                      }}
                      placeholder="Search all orders"
                      className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-semibold text-xs whitespace-nowrap cursor-pointer"
                  >
                    Search Orders
                  </button>
                </form>
              </div>

              {/* Amazon-style Underline Tabs */}
              <div className="flex items-center gap-5 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto text-xs">
                {[
                  { id: 'orders', label: 'Orders', count: studentOrders.length },
                  { id: 'buy_again', label: 'Buy Again', count: buyAgainOrders.length },
                  { id: 'not_shipped', label: 'Not Yet Shipped', count: notShippedOrders.length },
                  { id: 'past', label: 'Past Orders', count: pastOrders.length },
                ].map((t) => {
                  const isActive = orderTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setOrderTab(t.id as OrderViewTab);
                        setOrderStatusFilter('All');
                      }}
                      className={`pb-2.5 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? 'border-amber-500 text-zinc-900 dark:text-white font-bold'
                          : 'border-transparent text-amber-700 dark:text-amber-400/90 hover:text-zinc-900 dark:hover:text-white font-medium'
                      }`}
                    >
                      {t.label}
                      {t.count > 0 && (
                        <span className="ml-1 text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                          ({t.count})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Count + Status Filter Line */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                <div>
                  <span className="font-bold text-zinc-900 dark:text-white">
                    {filteredOrders.length}{' '}
                    {filteredOrders.length === 1 ? 'order' : 'orders'}
                  </span>{' '}
                  {normalizedQuery ? `matching "${orderSearchQuery}"` : 'placed'}
                </div>

                {tabBaseOrders.length > 0 && (
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="px-2.5 py-1 bg-zinc-100 dark:bg-[#171c29] border border-zinc-300 dark:border-zinc-700 rounded-lg text-[11px] font-medium text-zinc-800 dark:text-zinc-200 cursor-pointer"
                  >
                    <option value="All">All statuses</option>
                    <option value="Pending Confirmation">Pending Confirmation</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="Completed">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                )}
              </div>

              {/* Orders List */}
              {filteredOrders.length === 0 ? (
                <div className="text-center py-12 px-4 space-y-2.5 bg-zinc-50 dark:bg-[#131722] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                  <Package className="w-9 h-9 text-zinc-400 mx-auto" />
                  <p className="text-zinc-800 dark:text-zinc-200 font-semibold text-sm">
                    {normalizedQuery
                      ? 'No orders match your search'
                      : orderTab === 'not_shipped'
                      ? 'All caught up — no pending orders'
                      : orderTab === 'buy_again'
                      ? 'No delivered orders to reorder yet'
                      : orderTab === 'past'
                      ? 'No past orders yet'
                      : 'No orders placed yet'}
                  </p>
                  <p className="text-zinc-500 dark:text-zinc-400 text-xs max-w-sm mx-auto">
                    {normalizedQuery
                      ? 'Try searching with a different order ID or component name.'
                      : 'Orders you place in the store will appear here with live tracking, invoices, address edits, and returns.'}
                  </p>
                  {normalizedQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setOrderSearchInput('');
                        setOrderSearchQuery('');
                      }}
                      className="mt-2 px-4 py-1.5 bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 font-semibold text-xs rounded-full cursor-pointer"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.flatMap((ord) =>
                    ord.items && ord.items.length > 1
                      ? ord.items.map((it, idx) => renderOrderCard(ord, it, idx, ord.items.length))
                      : [renderOrderCard(ord, ord.items?.[0], 0, 1)]
                  )}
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
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
                  Updates your account address in real time. To change the address on an existing order (while Pending Confirmation), use <strong>Change address</strong> in <strong>Your Orders</strong>.
                </p>
              </div>

              {/* Saved Addresses Manager */}
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                <h4 className="font-semibold text-zinc-900 dark:text-white text-xs flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-500" />
                  <span>Saved Addresses ({savedAddressesList.length})</span>
                </h4>

                {savedAddressesList.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {savedAddressesList.map((addr) => {
                      const isEditingThis = editingSavedAddrId === addr.id;
                      if (isEditingThis) {
                        return (
                          <div
                            key={addr.id}
                            className="sm:col-span-2 p-3.5 rounded-xl border border-amber-500/50 bg-amber-500/5 space-y-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-zinc-900 dark:text-white">
                                Edit Saved Address
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingSavedAddrId(null)}
                                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                            {editSavedError && (
                              <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-[11px] font-medium">
                                {editSavedError}
                              </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <input
                                type="text"
                                placeholder="Label *"
                                value={editSavedDraft.label}
                                onChange={(e) => setEditSavedDraft((d) => ({ ...d, label: e.target.value }))}
                                className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                              />
                              <input
                                type="tel"
                                placeholder="Contact phone *"
                                value={editSavedDraft.phone}
                                onChange={(e) => setEditSavedDraft((d) => ({ ...d, phone: e.target.value }))}
                                className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                              />
                              <input
                                type="text"
                                placeholder="Delivery address *"
                                value={editSavedDraft.address}
                                onChange={(e) => setEditSavedDraft((d) => ({ ...d, address: e.target.value }))}
                                className="sm:col-span-2 px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                              />
                              <input
                                type="text"
                                placeholder="Landmark *"
                                value={editSavedDraft.landmark}
                                onChange={(e) => setEditSavedDraft((d) => ({ ...d, landmark: e.target.value }))}
                                className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                              />
                              <input
                                type="text"
                                placeholder="City *"
                                value={editSavedDraft.city}
                                onChange={(e) => setEditSavedDraft((d) => ({ ...d, city: e.target.value }))}
                                className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                              />
                              <input
                                type="text"
                                placeholder="State *"
                                value={editSavedDraft.state}
                                onChange={(e) => setEditSavedDraft((d) => ({ ...d, state: e.target.value }))}
                                className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                              />
                              <input
                                type="text"
                                placeholder="PIN code *"
                                value={editSavedDraft.pinCode}
                                onChange={(e) => setEditSavedDraft((d) => ({ ...d, pinCode: e.target.value }))}
                                className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                              />
                            </div>
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingSavedAddrId(null)}
                                className="px-3 py-1.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold rounded-lg text-xs cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEditedSavedAddress(addr.id)}
                                className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold rounded-lg text-xs cursor-pointer"
                              >
                                Save Changes
                              </button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={addr.id}
                          className={`p-3 rounded-xl border flex flex-col justify-between gap-2 ${
                            addr.isDefault
                              ? 'bg-amber-500/5 border-amber-500/40'
                              : 'bg-zinc-50 dark:bg-[#131722] border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-zinc-900 dark:text-white text-xs truncate">
                                  {addr.label}
                                </span>
                                {addr.isDefault && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[9px] font-bold uppercase">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 break-words">
                                {addr.address}
                                {addr.landmark ? `, ${addr.landmark}` : ''}
                                {addr.city ? `, ${addr.city}` : ''}
                                {addr.state ? `, ${addr.state}` : ''}
                                {addr.pinCode ? ` - ${addr.pinCode}` : ''}
                              </p>
                              {addr.phone && (
                                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                  Phone: {addr.phone}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveAddress(addr.id)}
                              className="p-1 text-zinc-400 hover:text-rose-500 text-xs font-bold cursor-pointer shrink-0"
                              aria-label="Remove address"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="flex items-center gap-3 pt-1">
                            <button
                              type="button"
                              onClick={() => handleStartEditSavedAddress(addr)}
                              className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            {!addr.isDefault && (
                              <button
                                type="button"
                                onClick={() => handleSetDefaultAddress(addr)}
                                className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                              >
                                Set as default
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="p-3 bg-zinc-50 dark:bg-[#131722] border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-2.5">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 block text-[11px]">
                    Add New Saved Address (all fields required)
                  </span>
                  {newAddrError && (
                    <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-[11px] font-medium">
                      {newAddrError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Label * (e.g. Home, Lab, Office)"
                      value={newAddrLabel}
                      onChange={(e) => setNewAddrLabel(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    />
                    <input
                      type="tel"
                      placeholder="Contact phone *"
                      value={newAddrPhone}
                      onChange={(e) => setNewAddrPhone(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    />
                    <input
                      type="text"
                      placeholder="Enter the address *"
                      value={newAddrText}
                      onChange={(e) => setNewAddrText(e.target.value)}
                      className="sm:col-span-2 px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    />
                    <input
                      type="text"
                      placeholder="Landmark *"
                      value={newAddrLandmark}
                      onChange={(e) => setNewAddrLandmark(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    />
                    <input
                      type="text"
                      placeholder="City *"
                      value={newAddrCity}
                      onChange={(e) => setNewAddrCity(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    />
                    <input
                      type="text"
                      placeholder="State *"
                      value={newAddrState}
                      onChange={(e) => setNewAddrState(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    />
                    <input
                      type="text"
                      placeholder="PIN / Postal code *"
                      value={newAddrPin}
                      onChange={(e) => setNewAddrPin(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-[#090b10] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddAddress}
                    className="px-3 py-1.5 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-semibold rounded-lg text-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Address</span>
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
                  Your request for <span className="font-mono font-semibold">{returnOrderId}</span> has been sent to the Store Admin dashboard. You will receive a notification once it is reviewed.
                </p>
                <button
                  onClick={() => setReturnOrderId(null)}
                  className="mt-2 px-4 py-2 bg-emerald-600 text-white font-semibold text-xs rounded-lg cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReturn} className="space-y-3 text-xs">
                <div className="p-2.5 bg-zinc-50 dark:bg-[#131722] border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-0.5">
                  <span className="font-mono font-bold block">
                    Order ID: {returnOrderId}
                  </span>
                  {returnTargetItem && (
                    <span className="text-[11px] text-zinc-600 dark:text-zinc-300 block">
                      Product: <strong>{returnTargetItem.productName}</strong> (Qty: {returnTargetItem.quantity})
                    </span>
                  )}
                </div>

                {returnError && (
                  <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-700 dark:text-rose-300 text-[11px]">
                    {returnError}
                  </div>
                )}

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
                    disabled={returnSubmitting}
                    className="px-4 py-2 bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 font-semibold rounded-lg cursor-pointer disabled:opacity-60"
                  >
                    {returnSubmitting ? 'Submitting...' : 'Submit Request'}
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
