import React, { useState, useEffect } from 'react';
import { validateAndProcessFileUpload } from '../lib/fileUpload';
import { subscribeToStoreConfigDoc, saveStoreConfigDoc, uploadDatasheetToStorage } from '../lib/firebase';
import { formatDeliveryEta, openPrintableInvoice, exportOrdersToCsv } from '../lib/orderUtils';
import { ImageChangeModal } from './ImageChangeModal';
import { AdminProjectEditorModal } from './AdminProjectEditorModal';
import {
  Product,
  Project,
  PlacedOrder,
  OrderStatus,
  Coupon,
  PromoBanner,
  AdminReview,
  CategoryData,
  ReturnRequest,
  UserProfile,
  SavedAddress,
  AppNotification,
} from '../types';
import {
  X,
  Plus,
  Edit2,
  Check,
  Trash2,
  RotateCcw,
  Package,
  Tag,
  CheckCircle2,
  Phone,
  Mail,
  Building,
  MapPin,
  GraduationCap,
  Image,
  MessageSquare,
  ExternalLink,
  ShieldCheck,
  ShoppingBag,
  User,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Layers,
  Percent,
  Megaphone,
  Star,
  Users,
  Search,
  Filter,
  BarChart2,
  ArrowUpRight,
  RefreshCw,
  Sliders,
  CheckCircle,
  XCircle,
  Clock,
  ChevronRight,
  Send,
  HelpCircle,
  ShieldAlert,
  Sparkles,
  Upload,
  Bell,
  Download,
  FileText,
  CalendarClock
} from 'lucide-react';

interface AdminInventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onUpdateProduct: (updated: Product) => void;
  onAddProduct: (newProd: Product) => void;
  onDeleteProduct: (prodId: string) => void;
  onResetProducts: () => void;
  orders: PlacedOrder[];
  ordersSyncError?: string | null;
  isRefreshingOrders?: boolean;
  onRefreshOrders?: () => void;
  registeredUsers?: UserProfile[];
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus, notes?: string) => void;
  onUpdateOrderDeliveryEta?: (orderId: string, date: string, time: string, note?: string) => void;
  onUpdateReturnStatus?: (orderId: string, status: ReturnRequest['status'], notes?: string, itemProductId?: string) => void;
  onDeleteOrder: (orderId: string) => void;
  onAdminLogout?: () => void;
  projects?: Project[];
  onUpdateProject?: (updated: Project) => void;
  onAddProject?: (newProj: Project) => void;
  onDeleteProject?: (projId: string) => void;
  notifications?: AppNotification[];
  onSendNotification?: (notif: Omit<AppNotification, 'id' | 'createdAt'>) => Promise<{ ok: boolean; error?: string }>;
  onDeleteNotification?: (id: string) => Promise<boolean>;
}

// Initial Mock Coupons
const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'coup-1',
    code: 'INCEPTION20',
    discountType: 'percent',
    discountValue: 20,
    minOrderValue: 500,
    maxUses: 100,
    timesUsed: 34,
    expiryDate: '2026-12-31',
    isActive: true,
    description: 'Welcome 20% discount on first robotics or IoT hardware kit order.',
  },
  {
    id: 'coup-2',
    code: 'LAB100',
    discountType: 'fixed',
    discountValue: 100,
    minOrderValue: 800,
    maxUses: 50,
    timesUsed: 12,
    expiryDate: '2026-10-15',
    isActive: true,
    description: 'Flat ₹100 discount for college lab capstone projects.',
  },
  {
    id: 'coup-3',
    code: 'FREESHIP',
    discountType: 'fixed',
    discountValue: 50,
    minOrderValue: 300,
    maxUses: 200,
    timesUsed: 89,
    expiryDate: '2026-11-30',
    isActive: true,
    description: 'Hostel express delivery fee waiver.',
  },
];

// Initial Mock Promo Banners
const INITIAL_BANNERS: PromoBanner[] = [
  {
    id: 'ban-1',
    title: 'Semester Capstone Clearance Sale',
    subtitle: 'Get up to 25% discount on pre-bundled IoT & ESP32 Starter Kits with free lab guide.',
    ctaText: 'Explore Kits',
    ctaLink: 'projects',
    badgeText: 'Limited Stock Offer',
    bgGradient: 'from-blue-600 to-indigo-800',
    isActive: true,
  },
  {
    id: 'ban-2',
    title: 'Same-Day Campus Hostel Delivery',
    subtitle: 'Place your order before 2 PM and collect components directly from your Hostel Warden or Lab Assistant.',
    ctaText: 'Shop Store',
    ctaLink: 'marketplace',
    badgeText: 'Campus Express',
    bgGradient: 'from-emerald-600 to-teal-800',
    isActive: true,
  },
];

// Initial Categories & Subcategories
const INITIAL_CATEGORIES: CategoryData[] = [
  {
    id: 'cat-mcu',
    name: 'Microcontrollers',
    subcategories: ['Arduino', 'ESP32 / WiFi', 'Raspberry Pi', 'STM32 / ARM'],
    description: 'Development boards, SoC modules, and core processing units.',
  },
  {
    id: 'cat-sens',
    name: 'Sensors',
    subcategories: ['Environmental', 'Motion / Gyro', 'Optical / Camera', 'Biometric / Gas'],
    description: 'Transducers and sensing modules for physical data collection.',
  },
  {
    id: 'cat-act',
    name: 'Actuators',
    subcategories: ['DC Motors', 'Servo Motors', 'Stepper Motors', 'Relays & Switches'],
    description: 'Motion and power control outputs for electro-mechanical design.',
  },
  {
    id: 'cat-disp',
    name: 'Displays',
    subcategories: ['OLED Screens', 'LCD Displays', '7-Segment Displays', 'E-Paper'],
    description: 'Visual feedback units and graphical interface screens.',
  },
  {
    id: 'cat-pwr',
    name: 'Power & Accessories',
    subcategories: ['Batteries & BMS', 'Breadboards', 'Jumper Wires', 'Voltage Regulators'],
    description: 'Prototyping supplies, connectors, and power regulation.',
  },
];

// Initial Reviews for Moderation
const INITIAL_REVIEWS: AdminReview[] = [
  {
    id: 'rev-1',
    productId: 'prod-esp32',
    productName: 'ESP32 Wi-Fi + Bluetooth Dev Board',
    reviewerName: 'Rohan Sharma',
    reviewerCollege: 'Verified Buyer',
    rating: 5,
    date: '2026-08-01',
    comment: 'Authentic ESP-WROOM-32 board. Wifi signal strength is solid in hostel rooms. Flashed MicroPython effortlessly.',
    status: 'Approved',
  },
  {
    id: 'rev-2',
    productId: 'prod-dht11',
    productName: 'DHT11 Temperature & Humidity Sensor',
    reviewerName: 'Priya Verma',
    reviewerCollege: 'BITS Pilani - Computer Science',
    rating: 4,
    date: '2026-08-02',
    comment: 'Works as expected with Arduino Uno using DHTlib. Readings are accurate within ±2°C.',
    status: 'Approved',
  },
  {
    id: 'rev-3',
    productId: 'prod-breadboard',
    productName: 'Solderless Breadboard 830 Point',
    reviewerName: 'Aman Patel',
    reviewerCollege: 'NIT Trichy - Electrical Engineering',
    rating: 5,
    date: '2026-08-03',
    comment: 'Clips are tight and hold jumper wires firmly. Must-have for first-year lab work.',
    status: 'Pending',
  },
];

export const AdminInventoryModal: React.FC<AdminInventoryModalProps> = ({
  isOpen,
  onClose,
  products = [],
  onUpdateProduct,
  onAddProduct,
  onDeleteProduct,
  onResetProducts,
  orders = [],
  ordersSyncError = null,
  isRefreshingOrders = false,
  onRefreshOrders,
  registeredUsers = [],
  onUpdateOrderStatus,
  onUpdateOrderDeliveryEta,
  onUpdateReturnStatus,
  onDeleteOrder,
  onAdminLogout,
  projects = [],
  onUpdateProject,
  onAddProject,
  onDeleteProject,
  notifications = [],
  onSendNotification,
  onDeleteNotification,
}) => {
  // Navigation Active Tab
  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'inventory' | 'categories' | 'orders' | 'customers' | 'returns' | 'coupons' | 'banners' | 'reviews' | 'notifications' | 'project_ideas'
  >('overview');

  // Notifications composer state
  const [notifType, setNotifType] = useState<AppNotification['type']>('offer');
  const [notifTargetEmail, setNotifTargetEmail] = useState<string>('');
  const [notifTitle, setNotifTitle] = useState<string>('');
  const [notifMessage, setNotifMessage] = useState<string>('');
  const [notifCouponCode, setNotifCouponCode] = useState<string>('');
  const [notifSending, setNotifSending] = useState<boolean>(false);
  const [notifFeedback, setNotifFeedback] = useState<string>('');

  // Project Ideas Edit & Create State
  const [editorProjectModalTarget, setEditorProjectModalTarget] = useState<Project | null>(null);
  const [isCreatingProjectWithEditorModal, setIsCreatingProjectWithEditorModal] = useState<boolean>(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editProjTitle, setEditProjTitle] = useState<string>('');
  const [editProjSubtitle, setEditProjSubtitle] = useState<string>('');
  const [editProjDifficulty, setEditProjDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [editProjHours, setEditProjHours] = useState<number>(2.5);
  const [editProjBudget, setEditProjBudget] = useState<number>(850);
  const [editProjDomain, setEditProjDomain] = useState<string>('Sensors');
  const [editProjImage, setEditProjImage] = useState<string>('');
  const [editProjDesc, setEditProjDesc] = useState<string>('');
  const [editProjObjectives, setEditProjObjectives] = useState<string>('');

  // New Project Idea Modal State
  const [showAddProjectModal, setShowAddProjectModal] = useState<boolean>(false);
  const [newProjTitle, setNewProjTitle] = useState<string>('');
  const [newProjSubtitle, setNewProjSubtitle] = useState<string>('');
  const [newProjDifficulty, setNewProjDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [newProjHours, setNewProjHours] = useState<number>(3);
  const [newProjBudget, setNewProjBudget] = useState<number>(950);
  const [newProjDomain, setNewProjDomain] = useState<string>('Sensors');
  const [newProjImage, setNewProjImage] = useState<string>('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80');
  const [newProjDesc, setNewProjDesc] = useState<string>('');
  const [newProjObjectives, setNewProjObjectives] = useState<string>('Master circuit assembly, Understand sensor signal processing');

  // Coupons State
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    try {
      const saved = localStorage.getItem('inception_admin_coupons');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_COUPONS;
  });

  // Promo Banners State
  const [banners, setBanners] = useState<PromoBanner[]>(() => {
    try {
      const saved = localStorage.getItem('inception_admin_banners');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BANNERS;
  });

  // Category Structure State
  const [categories, setCategories] = useState<CategoryData[]>(() => {
    try {
      const saved = localStorage.getItem('inception_admin_categories');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_CATEGORIES;
  });

  // Reviews Moderation State
  const [reviews, setReviews] = useState<AdminReview[]>(() => {
    try {
      const saved = localStorage.getItem('inception_admin_reviews');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_REVIEWS;
  });

  // Track whether each store_config doc has loaded from Firestore (avoids overwriting remote data with defaults on mount)
  const couponsRemoteLoaded = React.useRef(false);
  const bannersRemoteLoaded = React.useRef(false);
  const categoriesRemoteLoaded = React.useRef(false);
  const reviewsRemoteLoaded = React.useRef(false);
  const skipNextCouponsWrite = React.useRef(false);
  const skipNextBannersWrite = React.useRef(false);
  const skipNextCategoriesWrite = React.useRef(false);
  const skipNextReviewsWrite = React.useRef(false);

  // Real-time sync for coupons, banners, categories & reviews from Firestore
  useEffect(() => {
    const unsubCoupons = subscribeToStoreConfigDoc<Coupon>('coupons', (items) => {
      skipNextCouponsWrite.current = true;
      couponsRemoteLoaded.current = true;
      setCoupons(items);
    });
    const unsubBanners = subscribeToStoreConfigDoc<PromoBanner>('banners', (items) => {
      skipNextBannersWrite.current = true;
      bannersRemoteLoaded.current = true;
      setBanners(items);
    });
    const unsubCategories = subscribeToStoreConfigDoc<CategoryData>('categories', (items) => {
      skipNextCategoriesWrite.current = true;
      categoriesRemoteLoaded.current = true;
      setCategories(items);
    });
    const unsubReviews = subscribeToStoreConfigDoc<AdminReview>('reviews', (items) => {
      skipNextReviewsWrite.current = true;
      reviewsRemoteLoaded.current = true;
      setReviews(items);
    });
    // Mark ready after initial snapshot window so first admin edit saves even if doc didn't exist yet
    const timer = setTimeout(() => {
      couponsRemoteLoaded.current = true;
      bannersRemoteLoaded.current = true;
      categoriesRemoteLoaded.current = true;
      reviewsRemoteLoaded.current = true;
    }, 1500);
    return () => {
      clearTimeout(timer);
      unsubCoupons();
      unsubBanners();
      unsubCategories();
      unsubReviews();
    };
  }, []);

  // Save changes to localStorage & Cloud Firestore
  useEffect(() => {
    try {
      localStorage.setItem('inception_admin_coupons', JSON.stringify(coupons));
    } catch (e) { console.error(e); }
    if (skipNextCouponsWrite.current) {
      skipNextCouponsWrite.current = false;
      return;
    }
    if (couponsRemoteLoaded.current) {
      saveStoreConfigDoc('coupons', coupons);
    }
  }, [coupons]);

  useEffect(() => {
    try {
      localStorage.setItem('inception_admin_banners', JSON.stringify(banners));
    } catch (e) { console.error(e); }
    if (skipNextBannersWrite.current) {
      skipNextBannersWrite.current = false;
      return;
    }
    if (bannersRemoteLoaded.current) {
      saveStoreConfigDoc('banners', banners);
    }
  }, [banners]);

  useEffect(() => {
    try {
      localStorage.setItem('inception_admin_categories', JSON.stringify(categories));
    } catch (e) { console.error(e); }
    if (skipNextCategoriesWrite.current) {
      skipNextCategoriesWrite.current = false;
      return;
    }
    if (categoriesRemoteLoaded.current) {
      saveStoreConfigDoc('categories', categories);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem('inception_admin_reviews', JSON.stringify(reviews));
    } catch (e) { console.error(e); }
    if (skipNextReviewsWrite.current) {
      skipNextReviewsWrite.current = false;
      return;
    }
    if (reviewsRemoteLoaded.current) {
      saveStoreConfigDoc('reviews', reviews);
    }
  }, [reviews]);

  // Product Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editName, setEditName] = useState<string>('');
  const [editDesc, setEditDesc] = useState<string>('');
  const [editImage, setEditImage] = useState<string>('');
  const [editExtraImages, setEditExtraImages] = useState<string[]>([]);
  const [editCategory, setEditCategory] = useState<string>('Sensors');
  const [editSubcategory, setEditSubcategory] = useState<string>('');
  const [editStock, setEditStock] = useState<boolean>(true);
  const [editStockQty, setEditStockQty] = useState<number>(10);
  const [editDatasheetUrl, setEditDatasheetUrl] = useState<string>('');
  const [editHideDatasheet, setEditHideDatasheet] = useState<boolean>(false);
  const [editHighlightsText, setEditHighlightsText] = useState<string>('');
  const [editSpecsList, setEditSpecsList] = useState<{ key: string; value: string }[]>([]);
  const [editPinoutText, setEditPinoutText] = useState<string>('');
  const [uploadingEditDatasheet, setUploadingEditDatasheet] = useState<boolean>(false);

  // Add Product Form Toggle & State
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Sensors');
  const [newSubcategory, setNewSubcategory] = useState<string>('');
  const [newPrice, setNewPrice] = useState<number>(150);
  const [newStockQty, setNewStockQty] = useState<number>(20);
  const [newDesc, setNewDesc] = useState<string>('');
  const [newImage, setNewImage] = useState<string>('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80');
  const [newExtraImages, setNewExtraImages] = useState<string[]>([]);
  const [newDatasheetUrl, setNewDatasheetUrl] = useState<string>('');
  const [newHideDatasheet, setNewHideDatasheet] = useState<boolean>(false);
  const [newHighlightsText, setNewHighlightsText] = useState<string>('');
  const [newSpecsList, setNewSpecsList] = useState<{ key: string; value: string }[]>([{ key: '', value: '' }]);
  const [newPinoutText, setNewPinoutText] = useState<string>('');
  const [uploadingNewDatasheet, setUploadingNewDatasheet] = useState<boolean>(false);

  // Search & Filters (orders search kept independent so product searches never hide orders)
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [orderSearchFilter, setOrderSearchFilter] = useState<string>('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out' | 'instock'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [reviewStatusFilter, setReviewStatusFilter] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');

  // New Category Form
  const [showAddCatModal, setShowAddCatModal] = useState<boolean>(false);
  const [newCatName, setNewCatName] = useState<string>('');
  const [newCatDesc, setNewCatDesc] = useState<string>('');
  const [newCatSubs, setNewCatSubs] = useState<string>('');

  // New Coupon Form
  const [showAddCouponModal, setShowAddCouponModal] = useState<boolean>(false);
  const [newCoupCode, setNewCoupCode] = useState<string>('');
  const [newCoupType, setNewCoupType] = useState<'percent' | 'fixed'>('percent');
  const [newCoupVal, setNewCoupVal] = useState<number>(15);
  const [newCoupMin, setNewCoupMin] = useState<number>(400);
  const [newCoupUses, setNewCoupUses] = useState<number>(50);
  const [newCoupExp, setNewCoupExp] = useState<string>('2026-12-31');

  // New Banner Form
  const [showAddBannerModal, setShowAddBannerModal] = useState<boolean>(false);
  const [newBanTitle, setNewBanTitle] = useState<string>('');
  const [newBanSubtitle, setNewBanSubtitle] = useState<string>('');
  const [newBanBadge, setNewBanBadge] = useState<string>('Special Offer');
  const [newBanGrad, setNewBanGrad] = useState<string>('from-blue-600 to-purple-800');

  // Order Delivery ETA Editor State
  const [editingEtaOrderId, setEditingEtaOrderId] = useState<string | null>(null);
  const [etaDate, setEtaDate] = useState<string>('');
  const [etaTime, setEtaTime] = useState<string>('');
  const [etaNote, setEtaNote] = useState<string>('');

  // Image Customizer Target State
  const [imageChangeTarget, setImageChangeTarget] = useState<{ title: string; currentUrl: string; onSave: (url: string) => void } | null>(null);

  if (!isOpen) return null;

  // Key Calculations for Analytics Dashboard
  const completedOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.grandTotal, 0);
  const totalOrdersCount = orders.length;
  const averageOrderValue = completedOrders.length > 0 ? Math.round(totalRevenue / completedOrders.length) : 0;
  
  // Unique Customers calculation (keyed by normalized email first so profile updates always merge)
  const customerMap = new Map<string, {
    name: string;
    email: string;
    phone: string;
    collegeName: string;
    department: string;
    hostelAddress: string;
    landmark: string;
    city: string;
    state: string;
    pinCode: string;
    savedAddresses: SavedAddress[];
    updatedAt?: string;
    totalOrders: number;
    totalSpent: number;
    lastOrderDate: string;
  }>();

  const normalizeCustomerKey = (email?: string, phone?: string, name?: string, fallback?: string) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (cleanEmail) return `email:${cleanEmail}`;
    const cleanPhone = (phone || '').replace(/\D/g, '');
    if (cleanPhone) return `phone:${cleanPhone}`;
    const cleanName = (name || '').trim().toLowerCase();
    if (cleanName) return `name:${cleanName}`;
    return fallback || 'unknown';
  };

  orders.forEach((o) => {
    const email = o.buyer?.email || o.userEmail || '';
    const key = normalizeCustomerKey(email, o.buyer?.phone, o.buyer?.name, o.orderId);
    const existing = customerMap.get(key);
    if (existing) {
      existing.totalOrders += 1;
      if (o.status !== 'Cancelled') existing.totalSpent += o.grandTotal || 0;
      if (new Date(o.createdAt) >= new Date(existing.lastOrderDate)) {
        existing.lastOrderDate = o.createdAt;
        if (o.buyer?.hostelAddress) existing.hostelAddress = o.buyer.hostelAddress;
        if (o.buyer?.landmark) existing.landmark = o.buyer.landmark;
        if (o.buyer?.city) existing.city = o.buyer.city;
        if (o.buyer?.state) existing.state = o.buyer.state;
        if (o.buyer?.pinCode) existing.pinCode = o.buyer.pinCode;
      }
    } else {
      customerMap.set(key, {
        name: o.buyer?.name || o.userEmail || 'Buyer',
        email,
        phone: o.buyer?.phone || '',
        collegeName: o.buyer?.collegeName || '',
        department: o.buyer?.department || '',
        hostelAddress: o.buyer?.hostelAddress || '',
        landmark: o.buyer?.landmark || '',
        city: o.buyer?.city || '',
        state: o.buyer?.state || '',
        pinCode: o.buyer?.pinCode || '',
        savedAddresses: [],
        totalOrders: 1,
        totalSpent: o.status !== 'Cancelled' ? (o.grandTotal || 0) : 0,
        lastOrderDate: o.createdAt || new Date().toISOString(),
      });
    }
  });

  // Merge latest registered user profiles from Firestore (always overwrites with live profile address/contact!)
  const sortedRegisteredUsers = [...registeredUsers].sort((a, b) =>
    (a.updatedAt || a.createdAt || '').localeCompare(b.updatedAt || b.createdAt || '')
  );

  sortedRegisteredUsers.forEach((u) => {
    const key = normalizeCustomerKey(u.email, u.phone, u.name, u.id);
    if (!key) return;
    const existing = customerMap.get(key);
    if (existing) {
      if (u.name) existing.name = u.name;
      if (u.email) existing.email = u.email;
      if (u.phone) existing.phone = u.phone;
      if (u.collegeName !== undefined && u.collegeName !== '') existing.collegeName = u.collegeName;
      if (u.department !== undefined && u.department !== '') existing.department = u.department;
      if (u.hostelAddress) existing.hostelAddress = u.hostelAddress;
      if (u.landmark !== undefined) existing.landmark = u.landmark || existing.landmark;
      if (u.city !== undefined) existing.city = u.city || existing.city;
      if (u.state !== undefined) existing.state = u.state || existing.state;
      if (u.pinCode !== undefined) existing.pinCode = u.pinCode || existing.pinCode;
      if (Array.isArray(u.savedAddresses) && u.savedAddresses.length > 0) {
        existing.savedAddresses = u.savedAddresses;
      }
      if (u.updatedAt) existing.updatedAt = u.updatedAt;
    } else {
      customerMap.set(key, {
        name: u.name || 'Buyer',
        email: u.email || '',
        phone: u.phone || '',
        collegeName: u.collegeName || '',
        department: u.department || '',
        hostelAddress: u.hostelAddress || '',
        landmark: u.landmark || '',
        city: u.city || '',
        state: u.state || '',
        pinCode: u.pinCode || '',
        savedAddresses: Array.isArray(u.savedAddresses) ? u.savedAddresses : [],
        updatedAt: u.updatedAt,
        totalOrders: 0,
        totalSpent: 0,
        lastOrderDate: u.updatedAt || u.createdAt || new Date().toISOString(),
      });
    }
  });

  const customersList = Array.from(customerMap.values());

  // Inventory Stock Calculations
  const lowStockProducts = products.filter((p) => p.inStock && ((p.stockQuantity ?? 10) <= 5));
  const outOfStockProducts = products.filter((p) => !p.inStock || (p.stockQuantity ?? 10) <= 0);

  // Flatten both single-item order.returnRequest and legacy multi-item order.returnRequests
  const returnTickets: { order: PlacedOrder; request: ReturnRequest; itemProductId?: string }[] = [];
  orders.forEach((ord) => {
    if (ord.returnRequest) {
      returnTickets.push({ order: ord, request: ord.returnRequest });
    }
    if (ord.returnRequests) {
      Object.entries(ord.returnRequests).forEach(([prodId, rawReq]) => {
        const req = rawReq as ReturnRequest;
        if (req && req.status) {
          returnTickets.push({ order: ord, request: req, itemProductId: prodId });
        }
      });
    }
  });
  returnTickets.sort((a, b) => (b.request.requestedAt || '').localeCompare(a.request.requestedAt || ''));
  const pendingReturnsCount = returnTickets.filter((t) => t.request.status === 'Pending Approval').length;

  // Helpers to convert spec rows <-> Record<string, string>
  const specRowsToRecord = (rows: { key: string; value: string }[]): Record<string, string> => {
    const out: Record<string, string> = {};
    rows.forEach(({ key, value }) => {
      const k = key.trim();
      const v = value.trim();
      if (k && v) out[k] = v;
    });
    return out;
  };

  // Handlers for Product Edit & Stock Adjustments
  const handleStartEdit = (product: Product) => {
    setEditingId(product.id);
    setEditPrice(product.price);
    setEditName(product.name);
    setEditDesc(product.description || '');
    setEditImage(product.image);
    setEditExtraImages((product.images || []).filter((u) => u && u !== product.image).slice(0, 2));
    setEditCategory(product.category);
    setEditSubcategory(product.subcategory || '');
    setEditStock(product.inStock);
    setEditStockQty(product.stockQuantity ?? 15);
    setEditDatasheetUrl(product.datasheetUrl || '');
    setEditHideDatasheet(Boolean(product.hideDatasheet));
    setEditHighlightsText((product.highlights || []).join('\n'));
    const existingSpecs = Object.entries(product.specs || {}).map(([key, value]) => ({ key, value }));
    setEditSpecsList(existingSpecs.length > 0 ? existingSpecs : [{ key: '', value: '' }]);
    setEditPinoutText((product.pinout || []).join(', '));
  };

  const handleSaveEdit = (product: Product) => {
    const updatedStockQty = editStockQty >= 0 ? editStockQty : 0;
    const cleanedSpecs = specRowsToRecord(editSpecsList);
    const cleanedHighlights = editHighlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const cleanedPinout = editPinoutText
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    const primaryImage = editImage.trim() || product.image;
    const cleanedExtraImages = editExtraImages.map((u) => u.trim()).filter((u) => u && u !== primaryImage).slice(0, 2);

    onUpdateProduct({
      ...product,
      name: editName.trim() || product.name,
      description: editDesc.trim() || product.description,
      price: editPrice >= 0 ? editPrice : product.price,
      image: primaryImage,
      images: cleanedExtraImages,
      category: editCategory,
      subcategory: editSubcategory.trim() || undefined,
      inStock: updatedStockQty > 0 ? editStock : false,
      stockQuantity: updatedStockQty,
      specs: cleanedSpecs,
      datasheetUrl: editHideDatasheet ? '' : editDatasheetUrl.trim(),
      hideDatasheet: editHideDatasheet,
      highlights: cleanedHighlights,
      pinout: cleanedPinout,
    });
    setEditingId(null);
  };

  const handleQuickAdjustStock = (product: Product, delta: number) => {
    const currentQty = product.stockQuantity ?? 15;
    const nextQty = Math.max(0, currentQty + delta);
    onUpdateProduct({
      ...product,
      stockQuantity: nextQty,
      inStock: nextQty > 0,
    });
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const cleanedSpecs = specRowsToRecord(newSpecsList);
    const cleanedHighlights = newHighlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const cleanedPinout = newPinoutText
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);

    const primaryNewImage = newImage.trim() || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80';
    const cleanedNewExtras = newExtraImages.map((u) => u.trim()).filter((u) => u && u !== primaryNewImage).slice(0, 2);

    const newProd: Product = {
      id: 'prod-custom-' + Date.now(),
      name: newName.trim(),
      category: newCategory,
      subcategory: newSubcategory.trim() || undefined,
      price: Number(newPrice) || 100,
      image: primaryNewImage,
      ...(cleanedNewExtras.length > 0 ? { images: cleanedNewExtras } : {}),
      description: newDesc.trim() || 'Electronics hardware component.',
      inStock: newStockQty > 0,
      stockQuantity: Number(newStockQty) || 10,
      isPopular: false,
      specs: cleanedSpecs,
      ...(newDatasheetUrl.trim() && !newHideDatasheet ? { datasheetUrl: newDatasheetUrl.trim() } : {}),
      ...(newHideDatasheet ? { hideDatasheet: true } : {}),
      ...(cleanedHighlights.length > 0 ? { highlights: cleanedHighlights } : {}),
      ...(cleanedPinout.length > 0 ? { pinout: cleanedPinout } : {}),
      detailGuide: {
        whyDoINeedThis: newDesc.trim() || 'Used in electronics and embedded hardware builds.',
        howDoesItWork: 'Operates according to the manufacturer datasheet parameters.',
        whatIfIDontUseIt: 'An equivalent component with matching voltage and pinout may be used.',
        realLifeApplications: ['Prototyping', 'Embedded systems'],
        alternativeComponents: [],
      },
    };

    onAddProduct(newProd);
    setNewName('');
    setNewSubcategory('');
    setNewDesc('');
    setNewPrice(150);
    setNewStockQty(20);
    setNewExtraImages([]);
    setNewDatasheetUrl('');
    setNewHideDatasheet(false);
    setNewHighlightsText('');
    setNewSpecsList([{ key: '', value: '' }]);
    setNewPinoutText('');
    setShowAddForm(false);
  };

  // Handlers for Project Idea Editing & Creation
  const handleStartEditProject = (proj: Project) => {
    setEditingProjectId(proj.id);
    setEditProjTitle(proj.title);
    setEditProjSubtitle(proj.subtitle);
    setEditProjDifficulty(proj.difficulty);
    setEditProjHours(proj.estimatedHours);
    setEditProjBudget(proj.estimatedBudget);
    setEditProjDomain(proj.domain);
    setEditProjImage(proj.heroImage);
    setEditProjDesc(proj.description);
    setEditProjObjectives((proj.learningObjectives || []).join(', '));
  };

  const handleSaveEditProject = (proj: Project) => {
    if (!onUpdateProject) return;
    const objectivesArray = editProjObjectives
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onUpdateProject({
      ...proj,
      title: editProjTitle.trim() || proj.title,
      subtitle: editProjSubtitle.trim() || proj.subtitle,
      difficulty: editProjDifficulty,
      estimatedHours: editProjHours > 0 ? editProjHours : proj.estimatedHours,
      estimatedBudget: editProjBudget >= 0 ? editProjBudget : proj.estimatedBudget,
      domain: editProjDomain as any,
      heroImage: editProjImage.trim() || proj.heroImage,
      description: editProjDesc.trim() || proj.description,
      learningObjectives: objectivesArray.length > 0 ? objectivesArray : proj.learningObjectives,
    });
    setEditingProjectId(null);
  };

  const handleCreateNewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjTitle.trim() || !onAddProject) return;

    const objectivesArray = newProjObjectives
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newProj: Project = {
      id: 'proj-custom-' + Date.now(),
      title: newProjTitle.trim(),
      subtitle: newProjSubtitle.trim() || newProjTitle.trim(),
      difficulty: newProjDifficulty,
      estimatedHours: Number(newProjHours) || 2.5,
      estimatedBudget: Number(newProjBudget) || 950,
      domain: newProjDomain as any,
      heroImage: newProjImage.trim() || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
      description: newProjDesc.trim() || 'Custom engineering project idea added by admin.',
      learningObjectives: objectivesArray.length > 0 ? objectivesArray : ['Master hardware integration', 'Understand system logic'],
      bom: [
        { productId: products[0]?.id || 'prod-esp32', quantity: 1 },
        { productId: products[1]?.id || 'prod-breadboard', quantity: 1 },
      ],
      quiz: projects[0]?.quiz || [],
      pinoutTable: projects[0]?.pinoutTable || [],
      codeSnippet: projects[0]?.codeSnippet || {
        language: 'cpp',
        filename: 'main.ino',
        code: '// Arduino / ESP32 Code\nvoid setup() {\n  Serial.begin(115200);\n}\nvoid loop() {\n  delay(1000);\n}',
        explanation: 'Starter firmware sketch provided for testing.',
      },
      simulationConfig: projects[0]?.simulationConfig || {
        inputs: [],
        outputs: [],
        initialLogs: ['System booted successfully.'],
        simulationCode: () => ({ outputsState: {}, logMessage: 'Running' }),
      },
      facultyApproved: true,
      instructorName: 'Faculty Administrator',
      eWasteScore: {
        reusablePercent: 90,
        recyclablePackaging: true,
        carbonFootprint: 'Low',
      },
    };

    onAddProject(newProj);
    setNewProjTitle('');
    setNewProjSubtitle('');
    setNewProjDesc('');
    setShowAddProjectModal(false);
  };

  // Add Category Handler
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const subsArray = newCatSubs
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newCat: CategoryData = {
      id: 'cat-' + Date.now(),
      name: newCatName.trim(),
      subcategories: subsArray.length > 0 ? subsArray : ['General'],
      description: newCatDesc.trim() || 'Custom component category.',
    };

    setCategories([...categories, newCat]);
    setNewCatName('');
    setNewCatDesc('');
    setNewCatSubs('');
    setShowAddCatModal(false);
  };

  // Add Coupon Handler
  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupCode.trim()) return;

    const newCoup: Coupon = {
      id: 'coup-' + Date.now(),
      code: newCoupCode.trim().toUpperCase(),
      discountType: newCoupType,
      discountValue: Number(newCoupVal) || 10,
      minOrderValue: Number(newCoupMin) || 0,
      maxUses: Number(newCoupUses) || 50,
      timesUsed: 0,
      expiryDate: newCoupExp || '2026-12-31',
      isActive: true,
      description: `Discount coupon ${newCoupCode.toUpperCase()}`,
    };

    setCoupons([...coupons, newCoup]);
    if (onSendNotification) {
      onSendNotification({
        title: `New Offer: ${newCoup.code}`,
        message: `Use code ${newCoup.code} for ${newCoup.discountType === 'percent' ? `${newCoup.discountValue}%` : `₹${newCoup.discountValue}`} OFF${newCoup.minOrderValue > 0 ? ` on orders above ₹${newCoup.minOrderValue}` : ''}.`,
        type: 'offer',
        couponCode: newCoup.code,
        sentBy: 'Store Admin',
      });
    }
    setNewCoupCode('');
    setShowAddCouponModal(false);
  };

  // Add Banner Handler
  const handleAddBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBanTitle.trim()) return;

    const newBan: PromoBanner = {
      id: 'ban-' + Date.now(),
      title: newBanTitle.trim(),
      subtitle: newBanSubtitle.trim() || 'Special campus promotion',
      ctaText: 'Explore Now',
      ctaLink: 'marketplace',
      badgeText: newBanBadge.trim() || 'Store Promo',
      bgGradient: newBanGrad,
      isActive: true,
    };

    setBanners([...banners, newBan]);
    setNewBanTitle('');
    setNewBanSubtitle('');
    setShowAddBannerModal(false);
  };

  // Return Request Actions
  const handleUpdateReturnStatus = (
    orderId: string,
    newReturnStatus: ReturnRequest['status'],
    notes?: string,
    itemProductId?: string
  ) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) return;
    const existingReq = itemProductId
      ? targetOrder.returnRequests?.[itemProductId]
      : targetOrder.returnRequest;
    if (!existingReq) return;

    const finalNotes = notes !== undefined ? notes : existingReq.notes;
    if (onUpdateReturnStatus) {
      onUpdateReturnStatus(orderId, newReturnStatus, finalNotes, itemProductId);
    } else {
      onUpdateOrderStatus(
        orderId,
        targetOrder.status,
        `[Return Request: ${newReturnStatus}] ${finalNotes || ''}`
      );
    }
  };

  // Filtered Lists
  const filteredProducts = products.filter((p) => {
    const q = (searchFilter || '').toLowerCase();
    const matchesSearch =
      (p.name || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.subcategory ? (p.subcategory || '').toLowerCase().includes(q) : false);

    if (!matchesSearch) return false;

    if (stockFilter === 'low') return p.inStock && (p.stockQuantity ?? 10) <= 5;
    if (stockFilter === 'out') return !p.inStock || (p.stockQuantity ?? 10) <= 0;
    if (stockFilter === 'instock') return p.inStock && (p.stockQuantity ?? 10) > 5;
    return true;
  });

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
    const q = (orderSearchFilter || '').trim().toLowerCase();
    if (!q) return true;
    return (
      (o.orderId || '').toLowerCase().includes(q) ||
      (o.buyer?.name || '').toLowerCase().includes(q) ||
      (o.buyer?.phone || '').toLowerCase().includes(q) ||
      (o.buyer?.collegeName || '').toLowerCase().includes(q) ||
      (o.buyer?.email || o.userEmail || '').toLowerCase().includes(q)
    );
  });

  const filteredReviews = reviews.filter((r) => {
    if (reviewStatusFilter !== 'All' && r.status !== reviewStatusFilter) return false;
    const q = (searchFilter || '').toLowerCase();
    if (!q) return true;
    return (
      (r.productName || '').toLowerCase().includes(q) ||
      (r.reviewerName || '').toLowerCase().includes(q) ||
      (r.comment || '').toLowerCase().includes(q)
    );
  });

  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending Confirmation').length;
  const stockAlertsCount = lowStockProducts.length + outOfStockProducts.length;

  const navGroups: {
    label: string;
    items: {
      id: typeof activeTab;
      label: string;
      icon: React.FC<{ className?: string }>;
      count?: number;
      badge?: number;
      badgeTone?: 'amber' | 'rose';
    }[];
  }[] = [
    {
      label: 'Overview',
      items: [{ id: 'overview', label: 'Dashboard', icon: BarChart2 }],
    },
    {
      label: 'Sales & Orders',
      items: [
        {
          id: 'orders',
          label: 'Orders',
          icon: ShoppingBag,
          count: orders.length,
          badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
          badgeTone: 'amber',
        },
        { id: 'customers', label: 'Customers', icon: Users, count: customersList.length },
        {
          id: 'returns',
          label: 'Returns & Refunds',
          icon: RotateCcw,
          count: returnTickets.length,
          badge: pendingReturnsCount > 0 ? pendingReturnsCount : undefined,
          badgeTone: 'rose',
        },
      ],
    },
    {
      label: 'Catalog & Stock',
      items: [
        { id: 'products', label: 'Products', icon: Package, count: products.length },
        {
          id: 'inventory',
          label: 'Inventory',
          icon: Sliders,
          badge: stockAlertsCount > 0 ? stockAlertsCount : undefined,
          badgeTone: 'amber',
        },
        { id: 'categories', label: 'Categories', icon: Layers, count: categories.length },
        { id: 'project_ideas', label: 'Project Ideas', icon: Sparkles, count: projects.length },
      ],
    },
    {
      label: 'Marketing',
      items: [
        { id: 'notifications', label: 'Notifications', icon: Bell, count: notifications.length },
        { id: 'coupons', label: 'Coupons', icon: Tag, count: coupons.length },
        { id: 'banners', label: 'Promo Banners', icon: Megaphone, count: banners.length },
        { id: 'reviews', label: 'Reviews', icon: Star, count: reviews.length },
      ],
    },
  ];

  const activeNavMeta: Record<typeof activeTab, { title: string; subtitle: string }> = {
    overview: { title: 'Dashboard Overview', subtitle: 'Sales metrics, pending orders, and low-stock alerts.' },
    orders: { title: 'Orders', subtitle: 'Confirm, dispatch, and track customer orders.' },
    customers: { title: 'Customers', subtitle: 'Registered buyers and order history.' },
    returns: { title: 'Returns & Refunds', subtitle: 'Manage return and replacement requests.' },
    products: { title: 'Catalog Products', subtitle: 'Add, edit, or update product pricing and specs.' },
    inventory: { title: 'Stock & Inventory', subtitle: 'Monitor stock levels and restock items.' },
    categories: { title: 'Categories', subtitle: 'Organize products into categories and subcategories.' },
    project_ideas: { title: 'Project Ideas', subtitle: 'Manage step-by-step project kits and BOMs.' },
    coupons: { title: 'Coupons', subtitle: 'Create and toggle checkout discount codes.' },
    banners: { title: 'Promo Banners', subtitle: 'Configure storefront promotional banners.' },
    reviews: { title: 'Reviews', subtitle: 'Moderate customer reviews and ratings.' },
    notifications: { title: 'Notifications', subtitle: 'Send order alerts, offer broadcasts, and announcements to users.' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-stretch p-0 bg-white dark:bg-[#0e1118] overflow-hidden animate-fadeIn">
      <div className="relative w-full h-full bg-white dark:bg-[#0e1118] overflow-hidden text-zinc-900 dark:text-zinc-100 flex">
        {/* Left Navigation Sidebar (Desktop) */}
        <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#090b10]">
          {/* Sidebar Brand */}
          <div className="px-4 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white truncate">Seller Console</h2>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">
                Inception Store
              </span>
            </div>
          </div>

          {/* Grouped Navigation */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {navGroups.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-2.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 font-semibold shadow-xs'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <span className="flex items-center space-x-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined ? (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold tabular-nums ${
                            isActive
                              ? 'bg-white/20 text-white dark:bg-zinc-950/20 dark:text-zinc-950'
                              : item.badgeTone === 'rose'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : item.count !== undefined ? (
                        <span
                          className={`text-[10px] font-mono tabular-nums ${
                            isActive ? 'text-white/75 dark:text-zinc-950/70' : 'text-zinc-400 dark:text-zinc-500'
                          }`}
                        >
                          {item.count}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Sidebar Footer Utility Actions */}
          <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset catalog products & prices to default starter items?')) {
                  onResetProducts();
                }
              }}
              className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white flex items-center space-x-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Catalog</span>
            </button>

            {onAdminLogout && (
              <button
                type="button"
                onClick={() => {
                  onAdminLogout();
                  onClose();
                }}
                className="w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center space-x-2 transition-colors cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Log Out Admin</span>
              </button>
            )}
          </div>
        </aside>

        {/* Right Main Content Column */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Clean Top Section Header */}
          <div className="flex-shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0e1118]">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="lg:hidden p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white tracking-tight truncate">
                  {activeNavMeta[activeTab].title}
                </h2>
                <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 truncate">
                  {activeNavMeta[activeTab].subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              {onAdminLogout && (
                <button
                  onClick={() => {
                    onAdminLogout();
                    onClose();
                  }}
                  className="lg:hidden px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                  title="Log Out of Admin Portal"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              )}

              <button
                onClick={onClose}
                className="px-2.5 py-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-colors text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                title="Close Seller Console"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Navigation Bar (< lg) */}
          <div className="lg:hidden flex-shrink-0 px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#090b10] flex items-center gap-2">
            <label htmlFor="admin-mobile-nav" className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 shrink-0">
              Section
            </label>
            <select
              id="admin-mobile-nav"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as typeof activeTab)}
              className="flex-1 px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
            >
              {navGroups.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                      {item.count !== undefined ? ` (${item.count})` : ''}
                      {item.badge !== undefined ? ` [${item.badge}]` : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Scrollable Dashboard Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* ==================== TAB 1: OVERVIEW DASHBOARD ==================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Executive Stat KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Revenue KPI */}
                <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center justify-between shadow-lg">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Total Sales Revenue</p>
                    <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">₹{totalRevenue.toLocaleString('en-IN')}</p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400/80 flex items-center font-medium">
                      <TrendingUp className="w-3.5 h-3.5 mr-1" />
                      <span>{completedOrders.length} completed sales</span>
                    </p>
                  </div>
                  <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl border border-emerald-500/20">
                    <DollarSign className="w-7 h-7" />
                  </div>
                </div>

                {/* Total Orders KPI */}
                <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center justify-between shadow-lg">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Total Orders Placed</p>
                    <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">{totalOrdersCount}</p>
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium flex items-center">
                      <ShoppingBag className="w-3.5 h-3.5 mr-1" />
                      <span>{orders.filter((o) => o.status === 'Pending Confirmation').length} pending approval</span>
                    </p>
                  </div>
                  <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-500/20">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                </div>

                {/* Average Order Value KPI */}
                <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center justify-between shadow-lg">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Avg Order Value (AOV)</p>
                    <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">₹{averageOrderValue.toLocaleString('en-IN')}</p>
                    <p className="text-[11px] text-amber-600 dark:text-amber-400/80 font-medium">Per completed transaction</p>
                  </div>
                  <div className="p-3 bg-cyan-500/10 text-amber-600 dark:text-amber-400 rounded-2xl border border-cyan-500/20">
                    <BarChart2 className="w-7 h-7" />
                  </div>
                </div>

                {/* Total Customers KPI */}
                <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center justify-between shadow-lg">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Total Campus Buyers</p>
                    <p className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">{customersList.length}</p>
                    <p className="text-[11px] text-purple-600 dark:text-purple-400/80 font-medium">Unique student accounts</p>
                  </div>
                  <div className="p-3 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-2xl border border-purple-500/20">
                    <Users className="w-7 h-7" />
                  </div>
                </div>
              </div>

              {/* Action Required Alert Banner */}
              {(lowStockProducts.length > 0 || outOfStockProducts.length > 0 || orders.filter((o) => o.status === 'Pending Confirmation').length > 0) && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-amber-200">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
                    <div className="text-xs space-y-0.5">
                      <p className="font-extrabold text-zinc-900 dark:text-white text-sm">Store Administrative Attention Needed</p>
                      <p>
                        You have <span className="font-bold text-amber-700 dark:text-amber-300">{orders.filter((o) => o.status === 'Pending Confirmation').length} pending orders</span> awaiting confirmation,{' '}
                        <span className="font-bold text-amber-700 dark:text-amber-300">{lowStockProducts.length} low-stock items</span>, and{' '}
                        <span className="font-bold text-rose-700 dark:text-rose-300">{outOfStockProducts.length} out-of-stock items</span>.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs rounded-xl transition-all"
                    >
                      Process Orders
                    </button>
                    <button
                      onClick={() => setActiveTab('inventory')}
                      className="px-3 py-1.5 bg-zinc-50 dark:bg-[#121620] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white font-bold text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 transition-all"
                    >
                      Restock Items
                    </button>
                  </div>
                </div>
              )}

              {/* Category Sales Breakdown & Store Performance Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Visual Category Distribution */}
                <div className="lg:col-span-2 bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                      <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>Catalog Distribution by Category</span>
                    </h3>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">{products.length} total items</span>
                  </div>

                  <div className="space-y-3 pt-2">
                    {categories.map((cat) => {
                      const count = products.filter((p) => p.category === cat.name).length;
                      const percent = Math.round((count / Math.max(1, products.length)) * 100);

                      return (
                        <div key={cat.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-zinc-800 dark:text-zinc-200">{cat.name}</span>
                            <span className="text-zinc-500 dark:text-zinc-400">{count} products ({percent}%)</span>
                          </div>
                          <div className="w-full bg-white dark:bg-[#0e1118] rounded-full h-2.5 overflow-hidden border border-zinc-200 dark:border-zinc-800">
                            <div
                              className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(5, percent)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Store Operations Widget */}
                <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                      <Sliders className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>Store Status Quick Control</span>
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Manage global settings, quick coupons, and active sales banners.
                    </p>
                  </div>

                  <div className="space-y-3 my-2 text-xs">
                    <div className="flex items-center justify-between p-2.5 bg-white dark:bg-[#0e1118] rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-600 dark:text-zinc-300 font-medium">Active Coupons:</span>
                      <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{coupons.filter((c) => c.isActive).length} active</span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-white dark:bg-[#0e1118] rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-600 dark:text-zinc-300 font-medium">Promo Banners:</span>
                      <span className="font-extrabold text-amber-600 dark:text-amber-400">{banners.filter((b) => b.isActive).length} live</span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-white dark:bg-[#0e1118] rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-600 dark:text-zinc-300 font-medium">Pending Reviews:</span>
                      <span className="font-extrabold text-amber-600 dark:text-amber-400">{reviews.filter((r) => r.status === 'Pending').length} pending</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center space-x-2">
                    <button
                      onClick={() => setActiveTab('coupons')}
                      className="flex-1 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold text-xs rounded-xl transition-all text-center"
                    >
                      Manage Coupons
                    </button>
                    <button
                      onClick={() => setActiveTab('banners')}
                      className="flex-1 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-xs rounded-xl transition-all text-center"
                    >
                      Edit Banners
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Orders Stream */}
              <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                    <ShoppingBag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Recent Student Order Activity</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs text-amber-600 dark:text-amber-400 hover:underline font-bold flex items-center space-x-1"
                  >
                    <span>View All Orders ({orders.length})</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 py-4 text-center">No student orders placed yet.</p>
                ) : (
                  <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {orders.slice(0, 4).map((order) => (
                      <div key={order.orderId} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-lg bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 font-mono font-bold text-amber-600 dark:text-amber-400">
                            #{order.orderId.slice(-6)}
                          </div>
                          <div>
                            <p className="font-bold text-zinc-900 dark:text-white">{order.buyer?.name || order.userEmail || 'Buyer'}</p>
                            <p className="text-zinc-500 dark:text-zinc-400 text-[11px]">{order.buyer?.collegeName || '—'} • {(order.items || []).length} items</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">₹{order.grandTotal}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              order.status === 'Completed'
                                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                : order.status === 'Cancelled'
                                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 2: PRODUCTS CATALOG MANAGEMENT ==================== */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 dark:bg-[#121620] p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-500 dark:text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search product name, category..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Add Product Form Modal / Section */}
              {showAddForm && (
                <form
                  onSubmit={handleCreateProduct}
                  className="p-5 bg-zinc-50 dark:bg-[#121620] border border-amber-500/30 rounded-2xl space-y-4 animate-fadeIn"
                >
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                    <Plus className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Create & Publish New Hardware Product</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Product Title *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. ESP32-S3 Camera Module"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Category</label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Subcategory (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. WiFi / BLE, Sensors"
                        value={newSubcategory}
                        onChange={(e) => setNewSubcategory(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Price (₹ INR) *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={newPrice}
                        onChange={(e) => setNewPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Initial Stock Quantity</label>
                      <input
                        type="number"
                        min="0"
                        value={newStockQty}
                        onChange={(e) => setNewStockQty(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Product Photo</label>
                      <div className="flex items-center space-x-2">
                        <img src={newImage} alt="Preview" className="w-9 h-9 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/5 shrink-0" />
                        <input
                          type="text"
                          value={newImage}
                          onChange={(e) => setNewImage(e.target.value)}
                          placeholder="Image URL"
                          className="flex-1 px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 text-xs"
                        />
                        <label className="px-3 py-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold rounded-xl border border-amber-500/30 cursor-pointer text-xs flex items-center space-x-1 shrink-0 transition-all">
                          <Image className="w-3.5 h-3.5" />
                          <span>Upload File</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const res = await validateAndProcessFileUpload(file);
                                if (res.success && res.dataUrl) setNewImage(res.dataUrl);
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold text-xs mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Enter component details, datasheet summary, or requirements..."
                      className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Additional Gallery Photos (2nd & 3rd Image) */}
                  <div className="text-xs space-y-2 p-3 rounded-xl bg-white dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-zinc-700 dark:text-zinc-300">
                        Additional Product Photos <span className="font-normal text-zinc-500">({1 + newExtraImages.length}/3 total)</span>
                      </label>
                      {newExtraImages.length < 2 && (
                        <button
                          type="button"
                          onClick={() => setNewExtraImages([...newExtraImages, ''])}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add Photo</span>
                        </button>
                      )}
                    </div>
                    {newExtraImages.length > 0 && (
                      <div className="space-y-2">
                        {newExtraImages.map((imgUrl, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            {imgUrl ? (
                              <img src={imgUrl} alt={`Extra ${idx + 2}`} className="w-8 h-8 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800 shrink-0" />
                            ) : (
                              <div className="w-8 h-8 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-zinc-400 shrink-0">
                                <Image className="w-3.5 h-3.5" />
                              </div>
                            )}
                            <input
                              type="text"
                              value={imgUrl}
                              onChange={(e) => {
                                const next = [...newExtraImages];
                                next[idx] = e.target.value;
                                setNewExtraImages(next);
                              }}
                              placeholder={`Photo ${idx + 2} URL or upload`}
                              className="flex-1 px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                            />
                            <label className="px-2.5 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold rounded-lg border border-amber-500/30 cursor-pointer flex items-center gap-1 shrink-0">
                              <Image className="w-3 h-3" />
                              <span>Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const res = await validateAndProcessFileUpload(file);
                                  if (res.success && res.dataUrl) {
                                    const next = [...newExtraImages];
                                    next[idx] = res.dataUrl;
                                    setNewExtraImages(next);
                                  }
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => setNewExtraImages(newExtraImages.filter((_, i) => i !== idx))}
                              className="p-1.5 text-zinc-400 hover:text-rose-500 cursor-pointer"
                              aria-label="Remove photo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Datasheet PDF URL / Upload / Delete */}
                  <div className="text-xs space-y-2 p-3 rounded-xl bg-white dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="font-bold text-zinc-700 dark:text-zinc-300">Datasheet PDF (URL or Upload)</label>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newHideDatasheet}
                            onChange={(e) => setNewHideDatasheet(e.target.checked)}
                            className="rounded accent-amber-500"
                          />
                          <span>No datasheet needed</span>
                        </label>
                        {(newDatasheetUrl || !newHideDatasheet) && (
                          <button
                            type="button"
                            onClick={() => {
                              setNewDatasheetUrl('');
                              setNewHideDatasheet(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete Datasheet</span>
                          </button>
                        )}
                      </div>
                    </div>
                    {!newHideDatasheet && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="url"
                          value={newDatasheetUrl}
                          onChange={(e) => setNewDatasheetUrl(e.target.value)}
                          placeholder="Paste PDF link (https://...) or upload a PDF file"
                          className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <label className="px-3 py-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold rounded-xl border border-amber-500/30 cursor-pointer flex items-center justify-center gap-1.5 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingNewDatasheet ? 'Uploading…' : 'Upload PDF'}</span>
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setUploadingNewDatasheet(true);
                              const res = await uploadDatasheetToStorage(file, newName || 'product');
                              setUploadingNewDatasheet(false);
                              if (res.ok && res.url) {
                                setNewDatasheetUrl(res.url);
                                setNewHideDatasheet(false);
                              } else {
                                alert(res.error || 'Could not upload PDF. You can paste a direct PDF link instead.');
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Key Technical Highlights */}
                  <div className="text-xs space-y-1">
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold">
                      Key Technical Highlights <span className="font-normal">(one bullet per line)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={newHighlightsText}
                      onChange={(e) => setNewHighlightsText(e.target.value)}
                      placeholder={'Dual-core 240MHz processor\nBuilt-in Wi-Fi & BLE 4.2\n3.3V logic operating voltage'}
                      className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>

                  {/* Dynamic Technical Specifications (Key -> Value) */}
                  <div className="text-xs space-y-2 p-3 rounded-xl bg-white dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-zinc-700 dark:text-zinc-300">Technical Specifications</label>
                      <button
                        type="button"
                        onClick={() => setNewSpecsList([...newSpecsList, { key: '', value: '' }])}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Spec</span>
                      </button>
                    </div>
                    <div className="space-y-2">
                      {newSpecsList.map((row, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Spec name (e.g. Operating Voltage)"
                            value={row.key}
                            onChange={(e) => {
                              const next = [...newSpecsList];
                              next[idx] = { ...next[idx], key: e.target.value };
                              setNewSpecsList(next);
                            }}
                            className="flex-1 px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                          />
                          <input
                            type="text"
                            placeholder="Value (e.g. 3.3V)"
                            value={row.value}
                            onChange={(e) => {
                              const next = [...newSpecsList];
                              next[idx] = { ...next[idx], value: e.target.value };
                              setNewSpecsList(next);
                            }}
                            className="flex-1 px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setNewSpecsList(newSpecsList.filter((_, i) => i !== idx))}
                            className="p-1.5 text-zinc-400 hover:text-rose-500 cursor-pointer"
                            aria-label="Remove spec"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pinout List */}
                  <div className="text-xs space-y-1">
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold">
                      Pinout Pins <span className="font-normal">(comma-separated, optional)</span>
                    </label>
                    <input
                      type="text"
                      value={newPinoutText}
                      onChange={(e) => setNewPinoutText(e.target.value)}
                      placeholder="3V3, GND, VIN (5V), GPIO34, GPIO35"
                      className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold text-xs rounded-xl hover:bg-zinc-300 dark:hover:bg-zinc-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 font-bold text-xs rounded-xl hover:bg-zinc-800 dark:hover:bg-amber-300 shadow-xs"
                    >
                      Save Product to Store
                    </button>
                  </div>
                </form>
              )}

              {/* Catalog Products List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProducts.map((p) => {
                  const isEditing = editingId === p.id;

                  return (
                    <div
                      key={p.id}
                      className={`bg-zinc-50 dark:bg-[#121620] border rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all ${
                        isEditing
                          ? 'md:col-span-2 border-amber-500/50 shadow-md'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      {isEditing ? (
                        /* Edit Mode Form */
                        <div className="space-y-3 text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Product Name</label>
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Subcategory</label>
                              <input
                                type="text"
                                value={editSubcategory}
                                onChange={(e) => setEditSubcategory(e.target.value)}
                                placeholder="Optional"
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Description</label>
                            <textarea
                              rows={2}
                              value={editDesc}
                              onChange={(e) => setEditDesc(e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-zinc-500 dark:text-zinc-400 font-bold">Price (₹)</label>
                              <input
                                type="number"
                                value={editPrice}
                                onChange={(e) => setEditPrice(Number(e.target.value))}
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white font-bold"
                              />
                            </div>

                            <div>
                              <label className="block text-zinc-500 dark:text-zinc-400 font-bold">Stock Qty</label>
                              <input
                                type="number"
                                value={editStockQty}
                                onChange={(e) => setEditStockQty(Number(e.target.value))}
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white font-bold"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-zinc-500 dark:text-zinc-400 font-bold">Category</label>
                              <select
                                value={editCategory}
                                onChange={(e) => setEditCategory(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                              >
                                {categories.map((c) => (
                                  <option key={c.id} value={c.name}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-zinc-500 dark:text-zinc-400 font-bold">In-Stock Toggle</label>
                              <select
                                value={editStock ? 'true' : 'false'}
                                onChange={(e) => setEditStock(e.target.value === 'true')}
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                              >
                                <option value="true">In Stock</option>
                                <option value="false">Out of Stock</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Product Photo</label>
                            <div className="flex items-center space-x-2">
                              <img src={editImage} alt="Preview" className="w-8 h-8 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/5 shrink-0" />
                              <input
                                type="text"
                                value={editImage}
                                onChange={(e) => setEditImage(e.target.value)}
                                placeholder="Photo URL or Upload"
                                className="flex-1 px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white font-bold text-xs"
                              />
                              <label className="px-2.5 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold rounded-lg border border-amber-500/40 cursor-pointer text-xs flex items-center space-x-1 shrink-0">
                                <Image className="w-3.5 h-3.5" />
                                <span>Upload</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const res = await validateAndProcessFileUpload(file);
                                      if (res.success && res.dataUrl) setEditImage(res.dataUrl);
                                    }
                                  }}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>

                          {/* Additional Gallery Photos (2nd & 3rd Image) */}
                          <div className="space-y-2 p-3 rounded-xl bg-white dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800">
                            <div className="flex items-center justify-between">
                              <label className="font-bold text-zinc-700 dark:text-zinc-300">
                                Additional Product Photos <span className="font-normal text-zinc-500">({1 + editExtraImages.length}/3 total)</span>
                              </label>
                              {editExtraImages.length < 2 && (
                                <button
                                  type="button"
                                  onClick={() => setEditExtraImages([...editExtraImages, ''])}
                                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Add Photo</span>
                                </button>
                              )}
                            </div>
                            {editExtraImages.length > 0 && (
                              <div className="space-y-2">
                                {editExtraImages.map((imgUrl, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    {imgUrl ? (
                                      <img src={imgUrl} alt={`Extra ${idx + 2}`} className="w-8 h-8 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800 shrink-0" />
                                    ) : (
                                      <div className="w-8 h-8 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-zinc-400 shrink-0">
                                        <Image className="w-3.5 h-3.5" />
                                      </div>
                                    )}
                                    <input
                                      type="text"
                                      value={imgUrl}
                                      onChange={(e) => {
                                        const next = [...editExtraImages];
                                        next[idx] = e.target.value;
                                        setEditExtraImages(next);
                                      }}
                                      placeholder={`Photo ${idx + 2} URL or upload`}
                                      className="flex-1 px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                                    />
                                    <label className="px-2.5 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold rounded-lg border border-amber-500/40 cursor-pointer flex items-center gap-1 shrink-0">
                                      <Image className="w-3 h-3" />
                                      <span>Upload</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          const res = await validateAndProcessFileUpload(file);
                                          if (res.success && res.dataUrl) {
                                            const next = [...editExtraImages];
                                            next[idx] = res.dataUrl;
                                            setEditExtraImages(next);
                                          }
                                        }}
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => setEditExtraImages(editExtraImages.filter((_, i) => i !== idx))}
                                      className="p-1.5 text-zinc-400 hover:text-rose-500 cursor-pointer"
                                      aria-label="Remove photo"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Datasheet PDF URL / Upload / Delete */}
                          <div className="space-y-2 p-3 rounded-xl bg-white dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="font-bold text-zinc-700 dark:text-zinc-300">Datasheet PDF (URL or Upload)</label>
                              <div className="flex items-center gap-2">
                                <label className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={editHideDatasheet}
                                    onChange={(e) => setEditHideDatasheet(e.target.checked)}
                                    className="rounded accent-amber-500"
                                  />
                                  <span>No datasheet needed</span>
                                </label>
                                {(editDatasheetUrl || !editHideDatasheet) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditDatasheetUrl('');
                                      setEditHideDatasheet(true);
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Delete Datasheet</span>
                                  </button>
                                )}
                              </div>
                            </div>
                            {!editHideDatasheet && (
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="url"
                                  value={editDatasheetUrl}
                                  onChange={(e) => setEditDatasheetUrl(e.target.value)}
                                  placeholder="Paste PDF link (https://...) or upload a PDF file"
                                  className="flex-1 px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                                />
                                <label className="px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold rounded-lg border border-amber-500/40 cursor-pointer flex items-center justify-center gap-1.5 shrink-0">
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>{uploadingEditDatasheet ? 'Uploading…' : 'Upload PDF'}</span>
                                  <input
                                    type="file"
                                    accept="application/pdf,.pdf"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      setUploadingEditDatasheet(true);
                                      const res = await uploadDatasheetToStorage(file, p.id);
                                      setUploadingEditDatasheet(false);
                                      if (res.ok && res.url) {
                                        setEditDatasheetUrl(res.url);
                                        setEditHideDatasheet(false);
                                      } else {
                                        alert(res.error || 'Could not upload PDF. You can paste a direct PDF link instead.');
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            )}
                          </div>

                          {/* Key Technical Highlights */}
                          <div className="space-y-1">
                            <label className="block text-zinc-500 dark:text-zinc-400 font-bold">
                              Key Technical Highlights <span className="font-normal">(one bullet per line)</span>
                            </label>
                            <textarea
                              rows={3}
                              value={editHighlightsText}
                              onChange={(e) => setEditHighlightsText(e.target.value)}
                              placeholder={'Leave blank to auto-use the first 6 specs below'}
                              className="w-full px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white font-mono"
                            />
                          </div>

                          {/* Dynamic Technical Specifications */}
                          <div className="space-y-2 p-3 rounded-xl bg-white dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800">
                            <div className="flex items-center justify-between">
                              <label className="font-bold text-zinc-700 dark:text-zinc-300">Technical Specifications</label>
                              <button
                                type="button"
                                onClick={() => setEditSpecsList([...editSpecsList, { key: '', value: '' }])}
                                className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Add Spec</span>
                              </button>
                            </div>
                            <div className="space-y-2">
                              {editSpecsList.map((row, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    placeholder="Spec name"
                                    value={row.key}
                                    onChange={(e) => {
                                      const next = [...editSpecsList];
                                      next[idx] = { ...next[idx], key: e.target.value };
                                      setEditSpecsList(next);
                                    }}
                                    className="flex-1 px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Value"
                                    value={row.value}
                                    onChange={(e) => {
                                      const next = [...editSpecsList];
                                      next[idx] = { ...next[idx], value: e.target.value };
                                      setEditSpecsList(next);
                                    }}
                                    className="flex-1 px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white font-mono"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setEditSpecsList(editSpecsList.filter((_, i) => i !== idx))}
                                    className="p-1.5 text-zinc-400 hover:text-rose-500 cursor-pointer"
                                    aria-label="Remove spec"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Pinout List */}
                          <div className="space-y-1">
                            <label className="block text-zinc-500 dark:text-zinc-400 font-bold">
                              Pinout Pins <span className="font-normal">(comma-separated)</span>
                            </label>
                            <input
                              type="text"
                              value={editPinoutText}
                              onChange={(e) => setEditPinoutText(e.target.value)}
                              placeholder="3V3, GND, VIN (5V), GPIO34"
                              className="w-full px-2.5 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white font-mono"
                            />
                          </div>

                          <div className="flex items-center justify-end space-x-2 pt-2">
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 font-bold rounded-lg"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveEdit(p)}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg"
                            >
                              Save Changes
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Standard Product Display */
                        <>
                          <div className="flex items-start space-x-3">
                            <div className="relative group/img shrink-0">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-16 h-16 object-cover rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/5"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setImageChangeTarget({
                                    title: `Change Photo for ${p.name}`,
                                    currentUrl: p.image,
                                    onSave: (newUrl) => onUpdateProduct({ ...p, image: newUrl }),
                                  });
                                }}
                                className="absolute inset-0 bg-zinc-100 dark:bg-[#090b10] opacity-0 group-hover/img:opacity-100 transition-opacity flex flex-col items-center justify-center text-amber-600 dark:text-amber-400 text-[10px] font-bold rounded-xl"
                                title="Change Component Photo"
                              >
                                <Image className="w-4 h-4 mb-0.5" />
                                <span>Change</span>
                              </button>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="px-2 py-0.5 text-[10px] font-bold bg-white dark:bg-[#0e1118] text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded">
                                  {p.category}
                                </span>
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-extrabold rounded ${
                                    p.inStock && (p.stockQuantity ?? 10) > 5
                                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                      : p.inStock
                                      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                                      : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                  }`}
                                >
                                  {p.inStock ? `${p.stockQuantity ?? 15} Units` : 'Out of Stock'}
                                </span>
                              </div>

                              <h4 className="font-bold text-sm text-zinc-900 dark:text-white line-clamp-1 mt-1">{p.name}</h4>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">{p.description}</p>

                              <div className="flex items-center justify-between mt-2">
                                <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">₹{p.price}</span>
                                {p.subcategory && (
                                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                                    {p.subcategory}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                            <div className="flex items-center space-x-1.5">
                              <button
                                onClick={() => handleStartEdit(p)}
                                className="px-2.5 py-1.5 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold rounded-lg transition-all flex items-center space-x-1"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                <span>Edit Specs</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setImageChangeTarget({
                                    title: `Change Photo: ${p.name}`,
                                    currentUrl: p.image,
                                    onSave: (newUrl) => onUpdateProduct({ ...p, image: newUrl }),
                                  });
                                }}
                                className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold rounded-lg transition-all flex items-center space-x-1"
                              >
                                <Image className="w-3.5 h-3.5" />
                                <span>Change Photo</span>
                              </button>
                            </div>

                            <button
                              onClick={() => {
                                if (window.confirm(`Delete product "${p.name}" permanently?`)) {
                                  onDeleteProduct(p.id);
                                }
                              }}
                              className="px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold rounded-lg transition-all flex items-center space-x-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: INVENTORY & STOCK MANAGEMENT ==================== */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              {/* Inventory Toolbar with Restock Filters and Add New Item Button */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 dark:bg-[#121620] p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center space-x-1 text-xs">
                  <button
                    onClick={() => setStockFilter('all')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      stockFilter === 'all' ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 shadow-xs' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    All Stock ({products.length})
                  </button>

                  <button
                    onClick={() => setStockFilter('low')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      stockFilter === 'low' ? 'bg-amber-500 text-zinc-950 shadow-xs' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    Low Stock (≤5) ({lowStockProducts.length})
                  </button>

                  <button
                    onClick={() => setStockFilter('out')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      stockFilter === 'out' ? 'bg-rose-600 text-white shadow-xs' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    Out of Stock (0) ({outOfStockProducts.length})
                  </button>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center space-x-1.5 ring-2 ring-emerald-500/30 active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add New Item to Inventory</span>
                  </button>
                </div>
              </div>

              {/* Add New Item Form inside Inventory View */}
              {showAddForm && (
                <form
                  onSubmit={handleCreateProduct}
                  className="p-5 bg-white dark:bg-[#0e1118]/90 border-2 border-emerald-500/40 rounded-2xl space-y-4 animate-fadeIn shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                    <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center space-x-2">
                      <Plus className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Add New Component / Item to Store Stocks</span>
                    </h3>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Store Owner Admin Portal</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                    <div>
                      <label className="block text-zinc-600 dark:text-zinc-300 font-bold mb-1">Item Title / Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. ESP32-WROOM-32 Dev Board"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-600 dark:text-zinc-300 font-bold mb-1">Category *</label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-zinc-600 dark:text-zinc-300 font-bold mb-1">Subcategory (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. WiFi & Bluetooth, Sensors"
                        value={newSubcategory}
                        onChange={(e) => setNewSubcategory(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-600 dark:text-zinc-300 font-bold mb-1">Price (₹ INR) *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={newPrice}
                        onChange={(e) => setNewPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl text-emerald-600 dark:text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-600 dark:text-zinc-300 font-bold mb-1">Initial Stock Quantity *</label>
                      <input
                        type="number"
                        min="0"
                        value={newStockQty}
                        onChange={(e) => setNewStockQty(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white font-bold focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-600 dark:text-zinc-300 font-bold mb-1">Component Image (Upload or Preset)</label>
                      <div className="space-y-1.5">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const res = await validateAndProcessFileUpload(file, { maxSizeMb: 5 });
                              if (res.success && res.dataUrl) {
                                setNewImage(res.dataUrl);
                              } else if (res.error) {
                                alert(res.error);
                              }
                            }
                          }}
                          className="block w-full text-[10px] text-zinc-500 dark:text-zinc-400 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-semibold file:bg-emerald-500/20 file:text-emerald-700 dark:text-emerald-300 hover:file:bg-emerald-500/30 cursor-pointer"
                        />
                        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1">
                          <button
                            type="button"
                            onClick={() => setNewImage('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80')}
                            className="px-2 py-1 bg-zinc-50 dark:bg-[#121620] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-[10px] text-zinc-600 dark:text-zinc-300 rounded border border-zinc-200 dark:border-zinc-800 shrink-0"
                          >
                            Microcontroller
                          </button>
                          <button
                            type="button"
                            onClick={() => setNewImage('https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&w=600&q=80')}
                            className="px-2 py-1 bg-zinc-50 dark:bg-[#121620] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-[10px] text-zinc-600 dark:text-zinc-300 rounded border border-zinc-200 dark:border-zinc-800 shrink-0"
                          >
                            Sensor
                          </button>
                          <button
                            type="button"
                            onClick={() => setNewImage('https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80')}
                            className="px-2 py-1 bg-zinc-50 dark:bg-[#121620] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-[10px] text-zinc-600 dark:text-zinc-300 rounded border border-zinc-200 dark:border-zinc-800 shrink-0"
                          >
                            Circuit
                          </button>
                          <button
                            type="button"
                            onClick={() => setNewImage('https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80')}
                            className="px-2 py-1 bg-zinc-50 dark:bg-[#121620] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-[10px] text-zinc-600 dark:text-zinc-300 rounded border border-zinc-200 dark:border-zinc-800 shrink-0"
                          >
                            Display
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-zinc-600 dark:text-zinc-300 font-bold text-xs mb-1">Item Description & Lab Specs</label>
                    <textarea
                      rows={2}
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Enter specs, datasheet notes, or pinout details..."
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2 bg-zinc-50 dark:bg-[#121620] text-zinc-600 dark:text-zinc-300 font-bold text-xs rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all"
                    >
                      ✓ Save & Add Item to Inventory
                    </button>
                  </div>
                </form>
              )}

              {/* Inventory Stock Table */}
              <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-zinc-800 dark:text-zinc-200">
                    <thead className="bg-zinc-50 dark:bg-[#090b10] text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                      <tr>
                        <th className="p-3">Product Component</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Stock Qty</th>
                        <th className="p-3">Stock Status</th>
                        <th className="p-3 text-right">Quick Stock Adjust & Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {filteredProducts.map((p) => {
                        const stockQty = p.stockQuantity ?? 15;
                        const isLow = p.inStock && stockQty <= 5;
                        const isOut = !p.inStock || stockQty <= 0;

                        return (
                          <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-[#121620] transition-colors">
                            <td className="p-3">
                              <div className="flex items-center space-x-3">
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="w-10 h-10 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800 shrink-0 bg-white/5"
                                />
                                <div>
                                  <p className="font-bold text-zinc-900 dark:text-white">{p.name}</p>
                                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{p.id}</p>
                                </div>
                              </div>
                            </td>

                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium">
                                {p.category}
                              </span>
                            </td>

                            <td className="p-3 font-extrabold text-emerald-600 dark:text-emerald-400">
                              ₹{p.price}
                            </td>

                            <td className="p-3 font-extrabold text-zinc-900 dark:text-white">
                              {stockQty} units
                            </td>

                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                  isOut
                                    ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                                    : isLow
                                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                    : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                }`}
                              >
                                {isOut ? 'Out of Stock' : isLow ? 'Low Stock Warning' : 'In Stock'}
                              </span>
                            </td>

                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end space-x-1">
                                <button
                                  onClick={() => handleQuickAdjustStock(p, -5)}
                                  className="px-2 py-1 bg-white dark:bg-[#0e1118] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-rose-600 dark:text-rose-400 font-bold rounded border border-zinc-200 dark:border-zinc-800"
                                  title="Reduce 5 units"
                                >
                                  -5
                                </button>
                                <button
                                  onClick={() => handleQuickAdjustStock(p, -1)}
                                  className="px-2 py-1 bg-white dark:bg-[#0e1118] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold rounded border border-zinc-200 dark:border-zinc-800"
                                  title="Reduce 1 unit"
                                >
                                  -1
                                </button>
                                <button
                                  onClick={() => handleQuickAdjustStock(p, 1)}
                                  className="px-2 py-1 bg-white dark:bg-[#0e1118] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold rounded border border-zinc-200 dark:border-zinc-800"
                                  title="Add 1 unit"
                                >
                                  +1
                                </button>
                                <button
                                  onClick={() => handleQuickAdjustStock(p, 10)}
                                  className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold rounded shadow-xs mr-2"
                                  title="Restock 10 units"
                                >
                                  +10
                                </button>
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Delete "${p.name}" from inventory?`)) {
                                      onDeleteProduct(p.id);
                                    }
                                  }}
                                  className="px-2 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold rounded border border-rose-500/30"
                                  title="Delete Item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 4: CATEGORY / SUBCATEGORY MANAGEMENT ==================== */}
          {activeTab === 'categories' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between bg-zinc-50 dark:bg-[#121620] p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Category & Subcategory Hierarchy</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Organize store components into logical lab classifications.</p>
                </div>
                <button
                  onClick={() => setShowAddCatModal(true)}
                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold text-xs rounded-xl flex items-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Category</span>
                </button>
              </div>

              {/* Add Category Form Modal */}
              {showAddCatModal && (
                <form
                  onSubmit={handleAddCategory}
                  className="p-4 bg-zinc-50 dark:bg-[#121620] border border-amber-500/30 rounded-2xl space-y-3 text-xs"
                >
                  <h4 className="font-bold text-zinc-900 dark:text-white text-sm">Add New Component Category</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Category Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Wireless & RF Modules"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Subcategories (Comma separated)</label>
                      <input
                        type="text"
                        placeholder="e.g. LoRa, Zigbee, NRF24L01, Bluetooth"
                        value={newCatSubs}
                        onChange={(e) => setNewCatSubs(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Category Description</label>
                    <input
                      type="text"
                      placeholder="Brief description of hardware modules in this group..."
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                    />
                  </div>
                  <div className="flex items-center justify-end space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddCatModal(false)}
                      className="px-3 py-1 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold rounded-lg"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="px-3 py-1 bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 font-bold rounded-lg">
                      Save Category
                    </button>
                  </div>
                </form>
              )}

              {/* Categories Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map((cat) => {
                  const productCount = products.filter((p) => p.category === cat.name).length;

                  return (
                    <div key={cat.id} className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center space-x-2">
                            <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                            <span>{cat.name}</span>
                          </h4>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{cat.description}</p>
                        </div>
                        <span className="px-2 py-0.5 text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded">
                          {productCount} products
                        </span>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Subcategories:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {cat.subcategories.map((sub, i) => (
                            <span key={i} className="px-2 py-0.5 bg-white dark:bg-[#0e1118] text-zinc-600 dark:text-zinc-300 rounded border border-zinc-200 dark:border-zinc-800 text-[11px] font-medium">
                              {sub}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 5: ORDERS MANAGEMENT ==================== */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {/* Order Status Filter Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 dark:bg-[#121620] p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="flex flex-wrap items-center gap-1 text-xs">
                  {['All', 'Pending Confirmation', 'Confirmed', 'Dispatched', 'Completed', 'Cancelled'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                        orderStatusFilter === st ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      {st} ({st === 'All' ? orders.length : orders.filter((o) => o.status === st).length})
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-500 dark:text-zinc-400" />
                    <input
                      type="text"
                      placeholder="Search by Order ID, buyer, email..."
                      value={orderSearchFilter}
                      onChange={(e) => setOrderSearchFilter(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => exportOrdersToCsv(orders)}
                    disabled={orders.length === 0}
                    className="px-3 py-1.5 bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5 shrink-0 disabled:opacity-40 cursor-pointer"
                    title="Export all orders as CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Export CSV</span>
                  </button>
                  {onRefreshOrders && (
                    <button
                      type="button"
                      onClick={onRefreshOrders}
                      disabled={isRefreshingOrders}
                      className="px-3 py-1.5 bg-white dark:bg-[#0e1118] hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                      title="Refresh orders from Firestore"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingOrders ? 'animate-spin' : ''}`} />
                      <span>{isRefreshingOrders ? 'Syncing…' : 'Refresh'}</span>
                    </button>
                  )}
                </div>
              </div>

              {ordersSyncError && (
                <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl text-xs text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span><strong>Firestore Sync Error:</strong> {ordersSyncError}</span>
                </div>
              )}

              {/* Orders List */}
              {filteredOrders.length === 0 ? (
                <div className="py-12 text-center text-zinc-500 dark:text-zinc-400 text-xs">
                  No orders found matching status filter "{orderStatusFilter}".
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.orderId}
                      className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md"
                    >
                      {/* Order Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400">#{order.orderId}</span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400">• {new Date(order.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5">
                            Payment: <span className="font-bold text-zinc-900 dark:text-white">{order.paymentMethod}</span>
                          </p>
                        </div>

                        {/* Order Status Controller */}
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Status:</span>
                          <select
                            value={order.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value as OrderStatus;
                              if (nextStatus === 'Cancelled') {
                                const reason = window.prompt(
                                  `Why is order #${order.orderId} being cancelled? (Sent to buyer's notification bell)`,
                                  order.cancellationReason || ''
                                );
                                if (reason === null) return;
                                onUpdateOrderStatus(order.orderId, nextStatus, reason.trim() || undefined);
                              } else {
                                onUpdateOrderStatus(order.orderId, nextStatus);
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold focus:outline-none ${
                              order.status === 'Completed'
                                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                : order.status === 'Cancelled'
                                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            <option value="Pending Confirmation" className="bg-white dark:bg-[#0e1118] text-zinc-900 dark:text-white">Pending Confirmation</option>
                            <option value="Confirmed" className="bg-white dark:bg-[#0e1118] text-zinc-900 dark:text-white">Confirmed</option>
                            <option value="Dispatched" className="bg-white dark:bg-[#0e1118] text-zinc-900 dark:text-white">Dispatched</option>
                            <option value="Completed" className="bg-white dark:bg-[#0e1118] text-zinc-900 dark:text-white">Completed</option>
                            <option value="Cancelled" className="bg-white dark:bg-[#0e1118] text-zinc-900 dark:text-white">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      {/* Buyer Details Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs bg-white dark:bg-[#090b10] p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <div className="space-y-1">
                          <p className="font-bold text-zinc-500 dark:text-zinc-400 uppercase text-[10px]">Buyer Info</p>
                          <p className="font-bold text-zinc-900 dark:text-white flex items-center"><User className="w-3.5 h-3.5 mr-1 text-amber-600 dark:text-amber-400" />{order.buyer.name}</p>
                          <p className="text-zinc-600 dark:text-zinc-300 flex items-center"><Phone className="w-3.5 h-3.5 mr-1 text-emerald-600 dark:text-emerald-400" />{order.buyer.phone}</p>
                          {order.buyer.alternatePhone && (
                            <p className="text-amber-700 dark:text-amber-300 flex items-center text-[11px]"><Phone className="w-3 h-3 mr-1 text-amber-600 dark:text-amber-400" />Alt: {order.buyer.alternatePhone}</p>
                          )}
                          <p className="text-zinc-600 dark:text-zinc-300 flex items-center break-all"><Mail className="w-3.5 h-3.5 mr-1 text-amber-600 dark:text-amber-400 shrink-0" />{order.buyer.email}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="font-bold text-zinc-500 dark:text-zinc-400 uppercase text-[10px]">Academic Details</p>
                          <p className="text-zinc-800 dark:text-zinc-200 flex items-center"><Building className="w-3.5 h-3.5 mr-1 text-purple-600 dark:text-purple-400" />{order.buyer.collegeName}</p>
                          <p className="text-zinc-600 dark:text-zinc-300 flex items-center"><GraduationCap className="w-3.5 h-3.5 mr-1 text-amber-600 dark:text-amber-400" />{order.buyer.department} • {order.buyer.yearOrRollNo}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="font-bold text-zinc-500 dark:text-zinc-400 uppercase text-[10px]">Delivery Address</p>
                          <p className="text-zinc-800 dark:text-zinc-200 flex items-start"><MapPin className="w-3.5 h-3.5 mr-1 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />{order.buyer.hostelAddress}</p>
                          {(order.buyer.city || order.buyer.state || order.buyer.pinCode) && (
                            <p className="text-zinc-600 dark:text-zinc-300 pl-4 text-[11px]">
                              {[order.buyer.city, order.buyer.state].filter(Boolean).join(', ')}
                              {order.buyer.pinCode ? ` - ${order.buyer.pinCode}` : ''}
                            </p>
                          )}
                          {order.buyer.landmark && (
                            <p className="text-zinc-500 dark:text-zinc-400 pl-4 text-[11px] italic">Landmark: {order.buyer.landmark}</p>
                          )}
                        </div>
                      </div>

                      {/* Order Items Table */}
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Ordered Hardware Items:</p>
                        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-[#090b10] rounded-xl p-3 border border-zinc-200 dark:border-zinc-800 text-xs">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="py-1.5 flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-zinc-600 dark:text-zinc-300">{item.quantity}x</span>
                                <span className="text-zinc-900 dark:text-white font-medium">{item.productName}</span>
                              </div>
                              <span className="font-extrabold text-emerald-600 dark:text-emerald-400">₹{item.price * item.quantity}</span>
                            </div>
                          ))}

                          <div className="pt-2 space-y-1 text-[11px] text-zinc-600 dark:text-zinc-300">
                            <div className="flex justify-between">
                              <span>Subtotal</span>
                              <span className="font-mono">₹{order.subtotal}</span>
                            </div>
                            {order.kitFee > 0 && (
                              <div className="flex justify-between">
                                <span>Lab Guide & Layout Kit</span>
                                <span className="font-mono">₹{order.kitFee}</span>
                              </div>
                            )}
                            {order.discount > 0 && (
                              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                <span>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</span>
                                <span className="font-mono">-₹{order.discount}</span>
                              </div>
                            )}
                          </div>

                          <div className="pt-2 flex items-center justify-between font-extrabold text-sm text-zinc-900 dark:text-white">
                            <span>Grand Total ({order.paymentMethod || 'COD'}):</span>
                            <span className="text-emerald-600 dark:text-emerald-400 text-base">₹{order.grandTotal}</span>
                          </div>
                        </div>
                      </div>

                      {/* Delivery Date & Time Scheduler (visible for Confirmed / Dispatched / Pending) */}
                      {order.status !== 'Cancelled' && order.status !== 'Completed' && onUpdateOrderDeliveryEta && (
                        <div className="p-3 rounded-xl bg-white dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-200 font-semibold">
                              <CalendarClock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              <span>
                                {(order.estimatedDeliveryDate || order.estimatedDeliveryTime)
                                  ? `Scheduled Delivery: ${formatDeliveryEta(order.estimatedDeliveryDate, order.estimatedDeliveryTime)}`
                                  : 'Schedule Expected Delivery Date & Time'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (editingEtaOrderId === order.orderId) {
                                  setEditingEtaOrderId(null);
                                } else {
                                  setEditingEtaOrderId(order.orderId);
                                  setEtaDate(order.estimatedDeliveryDate || '');
                                  setEtaTime(order.estimatedDeliveryTime || '');
                                  setEtaNote(order.trackingNote || '');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-semibold text-[11px] cursor-pointer"
                            >
                              {editingEtaOrderId === order.orderId
                                ? 'Cancel'
                                : order.estimatedDeliveryDate
                                ? 'Update Date & Time'
                                : 'Set Delivery Date & Time'}
                            </button>
                          </div>

                          {order.trackingNote && editingEtaOrderId !== order.orderId && (
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                              Note: {order.trackingNote}
                            </p>
                          )}

                          {editingEtaOrderId === order.orderId && (
                            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div>
                                  <label className="block text-[10px] font-mono uppercase text-zinc-500 dark:text-zinc-400 mb-1">
                                    Delivery Date
                                  </label>
                                  <input
                                    type="date"
                                    value={etaDate}
                                    onChange={(e) => setEtaDate(e.target.value)}
                                    className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-mono uppercase text-zinc-500 dark:text-zinc-400 mb-1">
                                    Time Slot / Time
                                  </label>
                                  <input
                                    type="text"
                                    value={etaTime}
                                    onChange={(e) => setEtaTime(e.target.value)}
                                    placeholder="e.g. 2:00 PM – 4:00 PM"
                                    className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                                  />
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-1.5">
                                {['10:00 AM – 12:00 PM', '2:00 PM – 4:00 PM', '5:00 PM – 7:00 PM'].map((slot) => (
                                  <button
                                    key={slot}
                                    type="button"
                                    onClick={() => setEtaTime(slot)}
                                    className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-amber-500/15 text-[10px] font-mono text-zinc-600 dark:text-zinc-300 cursor-pointer"
                                  >
                                    {slot}
                                  </button>
                                ))}
                              </div>

                              <input
                                type="text"
                                value={etaNote}
                                onChange={(e) => setEtaNote(e.target.value)}
                                placeholder="Optional delivery note (e.g. Call 10 min before arrival)"
                                className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white"
                              />

                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!etaDate && !etaTime.trim()) return;
                                    onUpdateOrderDeliveryEta(order.orderId, etaDate, etaTime.trim(), etaNote.trim());
                                    setEditingEtaOrderId(null);
                                  }}
                                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Save &amp; Notify Buyer</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Admin Notes & Actions Section */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                        <div className="text-zinc-500 dark:text-zinc-400 italic">
                          {order.ownerNotes ? `Notes: "${order.ownerNotes}"` : 'No owner notes attached.'}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openPrintableInvoice(order)}
                            className="px-3 py-1 bg-zinc-200/80 hover:bg-zinc-300/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Invoice</span>
                          </button>

                          <button
                            onClick={() => {
                              if (window.confirm(`Delete order #${order.orderId}?`)) {
                                onDeleteOrder(order.orderId);
                              }
                            }}
                            className="px-3 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Order</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 6: CUSTOMER MANAGEMENT ==================== */}
          {activeTab === 'customers' && (
            <div className="space-y-4">
              <div className="bg-zinc-50 dark:bg-[#121620] p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Registered Student Buyers Directory</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Contact details and transaction history for campus customers.</p>
                </div>
                <span className="px-3 py-1 bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold text-xs rounded-xl border border-purple-500/30">
                  {customersList.length} total buyers
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customersList.map((cust, idx) => (
                  <div key={idx} className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center font-bold text-amber-600 dark:text-amber-400">
                        {cust.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-zinc-900 dark:text-white">{cust.name}</h4>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">{cust.collegeName} • {cust.department}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300 bg-white dark:bg-[#090b10] p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <p className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1.5 text-emerald-600 dark:text-emerald-400 shrink-0" />{cust.phone || 'No phone'}</p>
                      <p className="flex items-center truncate"><Mail className="w-3.5 h-3.5 mr-1.5 text-amber-600 dark:text-amber-400 shrink-0" />{cust.email || 'No email'}</p>
                      <div className="flex items-start pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
                        <MapPin className="w-3.5 h-3.5 mr-1.5 mt-0.5 text-amber-500 shrink-0" />
                        <div className="min-w-0">
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200 block text-[10px] uppercase tracking-wider">Default Delivery Address</span>
                          <span className="text-[11px] break-words">
                            {cust.hostelAddress
                              ? [
                                  cust.hostelAddress,
                                  cust.landmark,
                                  cust.city,
                                  cust.state,
                                  cust.pinCode,
                                ]
                                  .filter(Boolean)
                                  .join(', ')
                              : 'Not provided yet'}
                          </span>
                        </div>
                      </div>
                      {cust.savedAddresses && cust.savedAddresses.length > 0 && (
                        <div className="pt-1.5 border-t border-zinc-100 dark:border-zinc-800/80 space-y-1">
                          <span className="font-semibold text-zinc-500 dark:text-zinc-400 block text-[10px] uppercase tracking-wider">
                            Saved Addresses ({cust.savedAddresses.length})
                          </span>
                          <div className="space-y-1">
                            {cust.savedAddresses.map((sa) => (
                              <div key={sa.id} className="text-[11px] text-zinc-600 dark:text-zinc-400">
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{sa.label}</span>
                                {sa.isDefault && (
                                  <span className="ml-1 px-1 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[9px] font-bold uppercase">Default</span>
                                )}
                                : {[sa.address, sa.landmark, sa.city, sa.state, sa.pinCode].filter(Boolean).join(', ')}
                                {sa.phone ? ` (${sa.phone})` : ''}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-zinc-500 dark:text-zinc-400">Orders: <strong className="text-zinc-900 dark:text-white">{cust.totalOrders}</strong></span>
                      <span className="text-zinc-500 dark:text-zinc-400">Total Spent: <strong className="text-emerald-600 dark:text-emerald-400">₹{cust.totalSpent}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB 7: RETURNS & REFUNDS MANAGEMENT ==================== */}
          {activeTab === 'returns' && (
            <div className="space-y-4">
              <div className="bg-zinc-50 dark:bg-[#121620] p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Component Return & Replacement Requests</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Review buyer return tickets for defective sensors or incorrect items. Decisions persist to Firestore and notify the buyer.</p>
                </div>
                {onRefreshOrders && (
                  <button
                    type="button"
                    onClick={onRefreshOrders}
                    disabled={isRefreshingOrders}
                    className="px-3 py-1.5 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingOrders ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                )}
              </div>

              {returnTickets.length === 0 ? (
                <div className="py-12 text-center text-zinc-500 dark:text-zinc-400 text-xs">
                  No pending or historical return requests logged.
                </div>
              ) : (
                <div className="space-y-4">
                  {returnTickets.map(({ order: ord, request: req, itemProductId }) => {
                    const reqDateLabel = req.requestedAt && !Number.isNaN(new Date(req.requestedAt).getTime())
                      ? new Date(req.requestedAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : req.requestedAt;
                    const fallbackItem = itemProductId
                      ? ord.items.find((it) => it.productId === itemProductId)
                      : ord.items[0];
                    const itemName = req.productName || fallbackItem?.productName;
                    const itemQty = req.quantity || fallbackItem?.quantity;

                    return (
                      <div key={`${ord.orderId}-${itemProductId || 'main'}`} className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
                          <div className="text-xs">
                            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">Order #{ord.orderId}</span>
                            {itemName && (
                              <span className="font-semibold text-zinc-900 dark:text-white"> • {itemName}{itemQty ? ` (Qty: ${itemQty})` : ''}</span>
                            )}
                            <span className="text-zinc-500 dark:text-zinc-400"> • Buyer: {ord.buyer.name} ({ord.buyer.phone}{ord.buyer.email ? ` • ${ord.buyer.email}` : ''})</span>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              req.status === 'Approved' || req.status === 'Refunded / Replaced'
                                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                : req.status === 'Rejected'
                                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>

                        <div className="text-xs text-zinc-600 dark:text-zinc-300 space-y-1">
                          <p><strong>Reason stated:</strong> "{req.reason}"</p>
                          {req.notes && (
                            <p><strong>Details / Note:</strong> {req.notes}</p>
                          )}
                          <p className="text-zinc-500 dark:text-zinc-400">Requested: {reqDateLabel} • Order Total: ₹{ord.grandTotal}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                          <button
                            onClick={() => handleUpdateReturnStatus(ord.orderId, 'Approved', 'Return approved by store owner.', itemProductId)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
                          >
                            Approve Return
                          </button>
                          <button
                            onClick={() => handleUpdateReturnStatus(ord.orderId, 'Refunded / Replaced', 'Replacement item dispatched / refund issued.', itemProductId)}
                            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold rounded-lg cursor-pointer"
                          >
                            Mark Refunded / Replaced
                          </button>
                          <button
                            onClick={() => handleUpdateReturnStatus(ord.orderId, 'Rejected', 'Return request could not be approved.', itemProductId)}
                            className="px-3 py-1.5 bg-rose-600/20 text-rose-700 dark:text-rose-300 hover:bg-rose-600/30 font-bold rounded-lg cursor-pointer"
                          >
                            Reject Request
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 8: COUPONS & DISCOUNTS ==================== */}
          {activeTab === 'coupons' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-zinc-50 dark:bg-[#121620] p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Discount Coupons & Campus Offers</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Create checkout promotional codes for lab teams.</p>
                </div>
                <button
                  onClick={() => setShowAddCouponModal(true)}
                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold text-xs rounded-xl flex items-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Coupon</span>
                </button>
              </div>

              {/* Add Coupon Modal Form */}
              {showAddCouponModal && (
                <form onSubmit={handleAddCoupon} className="p-4 bg-zinc-50 dark:bg-[#121620] border border-amber-500/30 rounded-2xl space-y-3 text-xs">
                  <h4 className="font-bold text-zinc-900 dark:text-white text-sm">Create New Discount Coupon</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Coupon Code *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CAPSTONE25"
                        value={newCoupCode}
                        onChange={(e) => setNewCoupCode(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white font-mono uppercase"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Discount Type</label>
                      <select
                        value={newCoupType}
                        onChange={(e) => setNewCoupType(e.target.value as any)}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                      >
                        <option value="percent">Percentage (%)</option>
                        <option value="fixed">Flat Amount (₹)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Discount Value *</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={newCoupVal}
                        onChange={(e) => setNewCoupVal(Number(e.target.value))}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Min Order Amount (₹)</label>
                      <input
                        type="number"
                        value={newCoupMin}
                        onChange={(e) => setNewCoupMin(Number(e.target.value))}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Max Redemption Limit</label>
                      <input
                        type="number"
                        value={newCoupUses}
                        onChange={(e) => setNewCoupUses(Number(e.target.value))}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-1">
                    <button type="button" onClick={() => setShowAddCouponModal(false)} className="px-3 py-1 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold rounded-lg">
                      Cancel
                    </button>
                    <button type="submit" className="px-3 py-1 bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 font-bold rounded-lg">
                      Save Coupon
                    </button>
                  </div>
                </form>
              )}

              {/* Coupons List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {coupons.map((c) => (
                  <div key={c.id} className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-extrabold text-sm text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30">
                        {c.code}
                      </span>
                      <button
                        onClick={() => {
                          setCoupons(coupons.map((item) => item.id === c.id ? { ...item, isActive: !item.isActive } : item));
                        }}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                          c.isActive ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-300 font-medium">{c.description}</p>

                    <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-0.5 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                      <p>Discount: <strong className="text-zinc-900 dark:text-white">{c.discountType === 'percent' ? `${c.discountValue}%` : `₹${c.discountValue}`} OFF</strong></p>
                      <p>Min Order: <strong className="text-zinc-900 dark:text-white">₹{c.minOrderValue}</strong></p>
                      <p>Used: <strong className="text-zinc-900 dark:text-white">{c.timesUsed} / {c.maxUses} times</strong></p>
                    </div>

                    <button
                      onClick={() => setCoupons(coupons.filter((item) => item.id !== c.id))}
                      className="w-full py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-xs rounded-lg transition-all"
                    >
                      Delete Coupon
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB 9: PROMO BANNERS MANAGEMENT ==================== */}
          {activeTab === 'banners' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-zinc-50 dark:bg-[#121620] p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Storefront Hero Promotional Banners</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Manage announcements on the top store landing page.</p>
                </div>
                <button
                  onClick={() => setShowAddBannerModal(true)}
                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold text-xs rounded-xl flex items-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Banner</span>
                </button>
              </div>

              {/* Add Banner Form */}
              {showAddBannerModal && (
                <form onSubmit={handleAddBanner} className="p-4 bg-zinc-50 dark:bg-[#121620] border border-amber-500/30 rounded-2xl space-y-3 text-xs">
                  <h4 className="font-bold text-zinc-900 dark:text-white text-sm">Create New Promo Banner</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Banner Title *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Free Hostel Express Delivery"
                        value={newBanTitle}
                        onChange={(e) => setNewBanTitle(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Badge Text</label>
                      <input
                        type="text"
                        placeholder="e.g. Limited Offer"
                        value={newBanBadge}
                        onChange={(e) => setNewBanBadge(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Subtitle / Details</label>
                    <input
                      type="text"
                      placeholder="Order hardware components before 2 PM for same-day delivery..."
                      value={newBanSubtitle}
                      onChange={(e) => setNewBanSubtitle(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                    />
                  </div>
                  <div className="flex items-center justify-end space-x-2 pt-1">
                    <button type="button" onClick={() => setShowAddBannerModal(false)} className="px-3 py-1 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold rounded-lg">
                      Cancel
                    </button>
                    <button type="submit" className="px-3 py-1 bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950 font-bold rounded-lg">
                      Save Banner
                    </button>
                  </div>
                </form>
              )}

              {/* Banners List */}
              <div className="space-y-3">
                {banners.map((b) => (
                  <div key={b.id} className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded">
                        {b.badgeText || 'Promo'}
                      </span>
                      <button
                        onClick={() => {
                          setBanners(banners.map((item) => item.id === b.id ? { ...item, isActive: !item.isActive } : item));
                        }}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                          b.isActive ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {b.isActive ? 'Live' : 'Hidden'}
                      </button>
                    </div>

                    <h4 className="font-extrabold text-zinc-900 dark:text-white text-base">{b.title}</h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300">{b.subtitle}</p>

                    <div className="flex items-center justify-end pt-2 border-t border-zinc-200 dark:border-zinc-800">
                      <button
                        onClick={() => setBanners(banners.filter((item) => item.id !== b.id))}
                        className="px-3 py-1 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold text-xs rounded-lg"
                      >
                        Remove Banner
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB 10: REVIEW MODERATION ==================== */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 dark:bg-[#121620] p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center space-x-1 text-xs">
                  {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setReviewStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                        reviewStatusFilter === st ? 'bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      {st} ({st === 'All' ? reviews.length : reviews.filter((r) => r.status === st).length})
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredReviews.map((rev) => (
                  <div key={rev.id} className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-900 dark:text-white text-sm">{rev.productName}</span>
                      <div className="flex items-center space-x-1 text-amber-600 dark:text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span className="font-extrabold">{rev.rating} / 5</span>
                      </div>
                    </div>

                    <p className="text-zinc-600 dark:text-zinc-300 italic">"{rev.comment}"</p>

                    <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                      <span>By <strong>{rev.reviewerName}</strong> ({rev.reviewerCollege}) • {rev.date}</span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setReviews(reviews.map((r) => r.id === rev.id ? { ...r, status: 'Approved' } : r))}
                          className="px-2.5 py-1 bg-emerald-600 text-white font-bold rounded-lg"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => setReviews(reviews.map((r) => r.id === rev.id ? { ...r, status: 'Rejected' } : r))}
                          className="px-2.5 py-1 bg-rose-600/20 text-rose-700 dark:text-rose-300 font-bold rounded-lg"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB 11: PROJECT IDEAS & BOM KITS MANAGEMENT ==================== */}
          {activeTab === 'project_ideas' && (
            <div className="space-y-4">
              {/* Header Bar with Stats and Add Button */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 dark:bg-[#121620] p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-white flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <span>Project Ideas & BOM Hardware Kits ({projects.length})</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Add new engineering project ideas, modify titles, descriptions, domain categories, difficulty levels, budget targets, or upload custom hero images.
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsCreatingProjectWithEditorModal(true)}
                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-zinc-950 font-extrabold text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Project Idea</span>
                  </button>
                </div>
              </div>

              {/* Projects Grid / List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((proj) => {
                  const isEditing = editingProjectId === proj.id;

                  return (
                    <div
                      key={proj.id}
                      className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
                    >
                      {isEditing ? (
                        /* Editing Form */
                        <div className="space-y-3 text-xs">
                          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                            <span className="font-extrabold text-amber-600 dark:text-amber-400">Editing Project Idea</span>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleSaveEditProject(proj)}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg flex items-center space-x-1"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Save</span>
                              </button>
                              <button
                                onClick={() => setEditingProjectId(null)}
                                className="px-3 py-1 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 font-bold rounded-lg"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div>
                              <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Project Title</label>
                              <input
                                type="text"
                                value={editProjTitle}
                                onChange={(e) => setEditProjTitle(e.target.value)}
                                className="w-full mt-1 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-900 dark:text-white font-bold text-xs"
                              />
                            </div>

                            <div>
                              <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Subtitle / Summary</label>
                              <input
                                type="text"
                                value={editProjSubtitle}
                                onChange={(e) => setEditProjSubtitle(e.target.value)}
                                className="w-full mt-1 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 text-xs"
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Domain</label>
                                <select
                                  value={editProjDomain}
                                  onChange={(e) => setEditProjDomain(e.target.value)}
                                  className="w-full mt-1 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1.5 text-zinc-900 dark:text-white text-xs"
                                >
                                  <option value="Sensors">Sensors</option>
                                  <option value="IoT & Cloud">IoT & Cloud</option>
                                  <option value="Robotics">Robotics</option>
                                  <option value="Automation">Automation</option>
                                  <option value="Audio/Visual">Audio/Visual</option>
                                </select>
                              </div>

                              <div>
                                <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Difficulty</label>
                                <select
                                  value={editProjDifficulty}
                                  onChange={(e) => setEditProjDifficulty(e.target.value as any)}
                                  className="w-full mt-1 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1.5 text-zinc-900 dark:text-white text-xs"
                                >
                                  <option value="Beginner">Beginner</option>
                                  <option value="Intermediate">Intermediate</option>
                                  <option value="Advanced">Advanced</option>
                                </select>
                              </div>

                              <div>
                                <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Budget (₹)</label>
                                <input
                                  type="number"
                                  value={editProjBudget}
                                  onChange={(e) => setEditProjBudget(Number(e.target.value))}
                                  className="w-full mt-1 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1.5 text-zinc-900 dark:text-white text-xs"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Hero Image URL</label>
                              <div className="flex space-x-2 mt-1">
                                <input
                                  type="text"
                                  value={editProjImage}
                                  onChange={(e) => setEditProjImage(e.target.value)}
                                  className="flex-1 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setImageChangeTarget({
                                      title: `Change Photo for ${proj.title}`,
                                      currentUrl: editProjImage,
                                      onSave: (newUrl) => setEditProjImage(newUrl),
                                    })
                                  }
                                  className="px-3 py-1.5 bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-lg font-bold text-xs"
                                >
                                  Upload / Pick
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Detailed Description</label>
                              <textarea
                                value={editProjDesc}
                                onChange={(e) => setEditProjDesc(e.target.value)}
                                rows={3}
                                className="w-full mt-1 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-zinc-800 dark:text-zinc-200 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* Read-Only View */
                        <>
                          <div className="flex space-x-3">
                            <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 flex-shrink-0 group/img">
                              <img
                                src={proj.heroImage}
                                alt={proj.title}
                                className="w-full h-full object-cover"
                              />
                              <button
                                onClick={() =>
                                  setImageChangeTarget({
                                    title: `Change Photo for ${proj.title}`,
                                    currentUrl: proj.heroImage,
                                    onSave: (newUrl) => {
                                      if (onUpdateProject) {
                                        onUpdateProject({ ...proj, heroImage: newUrl });
                                      }
                                    },
                                  })
                                }
                                className="absolute inset-0 bg-zinc-50 dark:bg-[#090b10]/70 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center text-amber-600 dark:text-amber-400 font-bold text-[10px] transition-all"
                              >
                                <Image className="w-5 h-5 mb-1" />
                                <span>Change Image</span>
                              </button>
                            </div>

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="px-2 py-0.5 text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded uppercase">
                                  {proj.domain}
                                </span>
                                <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded">
                                  {proj.difficulty}
                                </span>
                              </div>

                              <h4 className="font-extrabold text-zinc-900 dark:text-white text-sm truncate" title={proj.title}>
                                {proj.title}
                              </h4>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                                {proj.subtitle || proj.description}
                              </p>

                              <div className="flex items-center space-x-3 text-xs pt-1 text-zinc-600 dark:text-zinc-300 font-bold">
                                <span>Est. Budget: <strong className="text-emerald-600 dark:text-emerald-400">₹{proj.estimatedBudget}</strong></span>
                                <span>Time: <strong>{proj.estimatedHours} hrs</strong></span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                              BOM Components: <strong className="text-zinc-800 dark:text-zinc-200">{proj.bom.length} items</strong>
                            </span>

                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => setEditorProjectModalTarget(proj)}
                                className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-lg font-bold flex items-center space-x-1"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                                <span>Edit Project</span>
                              </button>

                              {onDeleteProject && (
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Delete project idea "${proj.title}"?`)) {
                                      onDeleteProject(proj.id);
                                    }
                                  }}
                                  className="px-3 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add New Project Idea Modal */}
              {showAddProjectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-100 dark:bg-[#090b10] backdrop-blur-md">
                  <div className="relative w-full max-w-lg bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-5 text-zinc-900 dark:text-white space-y-4 max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                      <div className="flex items-center space-x-2">
                        <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        <h3 className="font-extrabold text-base">Add New Project Idea</h3>
                      </div>
                      <button onClick={() => setShowAddProjectModal(false)} className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form onSubmit={handleCreateNewProject} className="space-y-3 text-xs">
                      <div>
                        <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Project Title *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Smart IoT Weather Station with ESP32"
                          value={newProjTitle}
                          onChange={(e) => setNewProjTitle(e.target.value)}
                          className="w-full mt-1 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-white font-bold text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Subtitle / Tagline</label>
                        <input
                          type="text"
                          placeholder="e.g. Real-time temperature & atmospheric pressure telemetry."
                          value={newProjSubtitle}
                          onChange={(e) => setNewProjSubtitle(e.target.value)}
                          className="w-full mt-1 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-800 dark:text-zinc-200 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Domain</label>
                          <select
                            value={newProjDomain}
                            onChange={(e) => setNewProjDomain(e.target.value)}
                            className="w-full mt-1 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl px-2 py-2 text-zinc-900 dark:text-white text-xs"
                          >
                            <option value="Sensors">Sensors</option>
                            <option value="IoT & Cloud">IoT & Cloud</option>
                            <option value="Robotics">Robotics</option>
                            <option value="Automation">Automation</option>
                            <option value="Audio/Visual">Audio/Visual</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Difficulty</label>
                          <select
                            value={newProjDifficulty}
                            onChange={(e) => setNewProjDifficulty(e.target.value as any)}
                            className="w-full mt-1 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl px-2 py-2 text-zinc-900 dark:text-white text-xs"
                          >
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Est. Budget (₹)</label>
                          <input
                            type="number"
                            value={newProjBudget}
                            onChange={(e) => setNewProjBudget(Number(e.target.value))}
                            className="w-full mt-1 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl px-2 py-2 text-zinc-900 dark:text-white text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Hero Image URL</label>
                        <div className="flex space-x-2 mt-1">
                          <input
                            type="text"
                            value={newProjImage}
                            onChange={(e) => setNewProjImage(e.target.value)}
                            className="flex-1 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-800 dark:text-zinc-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setImageChangeTarget({
                                title: 'Upload or Select Photo for New Project',
                                currentUrl: newProjImage,
                                onSave: (newUrl) => setNewProjImage(newUrl),
                              })
                            }
                            className="px-3 py-2 bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-xl font-bold text-xs"
                          >
                            Upload Photo
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Description</label>
                        <textarea
                          value={newProjDesc}
                          onChange={(e) => setNewProjDesc(e.target.value)}
                          placeholder="Describe what the student will build and learn..."
                          rows={3}
                          className="w-full mt-1 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl p-2 text-zinc-800 dark:text-zinc-200 text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Learning Objectives (comma separated)</label>
                        <input
                          type="text"
                          value={newProjObjectives}
                          onChange={(e) => setNewProjObjectives(e.target.value)}
                          className="w-full mt-1 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-800 dark:text-zinc-200 text-xs"
                        />
                      </div>

                      <div className="flex justify-end space-x-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                        <button
                          type="button"
                          onClick={() => setShowAddProjectModal(false)}
                          className="px-4 py-2 bg-zinc-50 dark:bg-[#121620] text-zinc-600 dark:text-zinc-300 font-bold rounded-xl"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-amber-500 text-zinc-950 font-extrabold rounded-xl hover:bg-amber-400"
                        >
                          Publish Project Idea
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB: NOTIFICATIONS ==================== */}
          {activeTab === 'notifications' && (
            <div className="space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!notifTitle.trim() || !notifMessage.trim() || !onSendNotification) return;
                  setNotifSending(true);
                  setNotifFeedback('');
                  const res = await onSendNotification({
                    title: notifTitle.trim(),
                    message: notifMessage.trim(),
                    type: notifType,
                    ...(notifTargetEmail.trim() ? { targetEmail: notifTargetEmail.trim().toLowerCase() } : {}),
                    ...(notifCouponCode.trim() ? { couponCode: notifCouponCode.trim().toUpperCase() } : {}),
                    sentBy: 'Store Admin',
                  });
                  setNotifSending(false);
                  if (res.ok) {
                    setNotifTitle('');
                    setNotifMessage('');
                    setNotifTargetEmail('');
                    setNotifCouponCode('');
                    setNotifFeedback('Notification sent!');
                    setTimeout(() => setNotifFeedback(''), 3000);
                  } else {
                    setNotifFeedback(res.error || 'Failed to send notification.');
                  }
                }}
                className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <Bell className="w-4 h-4 text-amber-500" />
                    <span>Send Notification to Users</span>
                  </h3>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Leave email blank to broadcast to everyone
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-zinc-500 dark:text-zinc-400 mb-1">Type</label>
                    <select
                      value={notifType}
                      onChange={(e) => setNotifType(e.target.value as AppNotification['type'])}
                      className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                    >
                      <option value="offer">Offer / Discount</option>
                      <option value="new_product">New Product</option>
                      <option value="order">Order Update / Cancellation</option>
                      <option value="general">Announcement</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-zinc-500 dark:text-zinc-400 mb-1">
                      Target User Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={notifTargetEmail}
                      onChange={(e) => setNotifTargetEmail(e.target.value)}
                      placeholder="Blank = all users"
                      className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-zinc-500 dark:text-zinc-400 mb-1">
                      Coupon Code (Optional)
                    </label>
                    <input
                      type="text"
                      value={notifCouponCode}
                      onChange={(e) => setNotifCouponCode(e.target.value)}
                      placeholder="e.g. WELCOME10"
                      className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white font-mono uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={notifTitle}
                    onChange={(e) => setNotifTitle(e.target.value)}
                    placeholder="e.g. Weekend Offer: 15% Off Sensors"
                    className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 mb-1">Message *</label>
                  <textarea
                    rows={3}
                    required
                    value={notifMessage}
                    onChange={(e) => setNotifMessage(e.target.value)}
                    placeholder="Write details for users..."
                    className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {notifFeedback}
                  </span>
                  <button
                    type="submit"
                    disabled={notifSending}
                    className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{notifSending ? 'Sending…' : 'Send Notification'}</span>
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Sent History ({notifications.length})
                </h4>
                {notifications.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                    No notifications sent yet. New products, offers, and order cancellations also send automatically.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-zinc-900 dark:text-white">{n.title}</span>
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-mono uppercase">
                              {n.type}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                              {n.targetEmail ? `→ ${n.targetEmail}` : '→ All Users'}
                            </span>
                          </div>
                          <p className="text-zinc-600 dark:text-zinc-300">{n.message}</p>
                          <p className="text-[10px] font-mono text-zinc-400">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {onDeleteNotification && (
                          <button
                            type="button"
                            onClick={() => onDeleteNotification(n.id)}
                            className="p-1.5 text-zinc-400 hover:text-rose-500 cursor-pointer shrink-0"
                            aria-label="Delete notification"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Bar */}
        <div className="px-4 sm:px-6 py-3 bg-zinc-50 dark:bg-[#090b10] border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
          <span>Inception Seller Console • Synced with Cloud Firestore</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-zinc-200/80 hover:bg-zinc-300/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Back to Store
          </button>
        </div>
        </div>

        {/* Image Change Modal */}
        {imageChangeTarget && (
          <ImageChangeModal
            isOpen={!!imageChangeTarget}
            onClose={() => setImageChangeTarget(null)}
            title={imageChangeTarget.title}
            currentImageUrl={imageChangeTarget.currentUrl}
            onSaveImage={(newUrl) => {
              imageChangeTarget.onSave(newUrl);
              setImageChangeTarget(null);
            }}
          />
        )}

        {/* Full Admin Project Editor Modal for Edit */}
        {editorProjectModalTarget && (
          <AdminProjectEditorModal
            isOpen={!!editorProjectModalTarget}
            onClose={() => setEditorProjectModalTarget(null)}
            project={editorProjectModalTarget}
            allProducts={products}
            onSaveProject={(updatedProj) => {
              if (onUpdateProject) {
                onUpdateProject(updatedProj);
              }
              setEditorProjectModalTarget(null);
            }}
          />
        )}

        {/* Full Admin Project Editor Modal for Create */}
        {isCreatingProjectWithEditorModal && (
          <AdminProjectEditorModal
            isOpen={isCreatingProjectWithEditorModal}
            onClose={() => setIsCreatingProjectWithEditorModal(false)}
            project={null}
            allProducts={products}
            onSaveProject={(newProj) => {
              if (onAddProject) {
                onAddProject(newProj);
              }
              setIsCreatingProjectWithEditorModal(false);
            }}
          />
        )}

      </div>
    </div>
  );
};
