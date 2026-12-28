import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { MOCK_PRODUCTS, MOCK_PROJECTS, MOCK_COMMUNITY_POSTS } from './data/mockData';
import { Project, Product, CartItem, AIRecommendation, CommunityPost, UserProfile, PlacedOrder, OrderStatus, ReturnRequest, AppNotification } from './types';
import { Header } from './components/Header';
import { ProjectCard } from './components/ProjectCard';
import { ProjectDetailView } from './components/ProjectDetailView';
import { SingleProductDetailView } from './components/SingleProductDetailView';
import { ProjectFinderModal } from './components/ProjectFinderModal';
import { MarketplaceView } from './components/MarketplaceView';
import { CommunityShowcase } from './components/CommunityShowcase';
import { CartCheckoutModal } from './components/CartCheckoutModal';
import { AdminInventoryModal } from './components/AdminInventoryModal';
import { UserProfileModal } from './components/UserProfileModal';
import { ContactSupportModal } from './components/ContactSupportModal';
import { WatchlistModal } from './components/WatchlistModal';
import { BuyerLoginModal } from './components/BuyerLoginModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { CookieSettingsModal } from './components/CookieSettingsModal';
import { LegalModal } from './components/LegalModal';
import { CacheSettingsModal } from './components/CacheSettingsModal';
import { SitemapModal } from './components/SitemapModal';
import { ErrorLogModal } from './components/ErrorLogModal';
import { SupabaseModal } from './components/SupabaseModal';
import { FirebaseHostingModal } from './components/FirebaseHostingModal';
import { Footer } from './components/Footer';
import { LearningHubMain } from './components/LearningHub/LearningHubMain';
import { LocalAiAssistant } from './components/LocalAiAssistant';
import { StorefrontHero } from './components/StorefrontHero';
import { LocalAiStatus } from './lib/localAiApi';
import { CookiePreferences } from './types';
import { AppLogger } from './lib/logger';
import { createSlug, updateProductSchemaJsonLd } from './lib/seo';
import {
  subscribeToProducts,
  saveProductToFirestore,
  deleteProductFromFirestore,
  syncAllProductsToFirestore,
  seedProductsToFirestoreIfEmpty,
  subscribeToProjects,
  saveProjectToFirestore,
  deleteProjectFromFirestore,
  seedProjectsToFirestoreIfEmpty,
  uploadImageDataUrlToStorageIfNeeded,
  subscribeToUserOrders,
  subscribeToAllOrders,
  fetchAllOrdersFromFirestore,
  saveUserToFirestore,
  subscribeToAllUsers,
  checkAndCompleteEmailSignIn,
  saveOrderToFirestore,
  updateOrderStatusInFirestore,
  updateOrderDeliveryEtaInFirestore,
  submitReturnRequestInFirestore,
  updateReturnRequestStatusInFirestore,
  updateOrderAddressInFirestore,
  cancelOrderInFirestore,
  deleteOrderFromFirestore,
  subscribeToAdminAuth,
  signOutFirebaseAuth,
  subscribeToNotifications,
  sendNotificationToFirestore,
  deleteNotificationFromFirestore,
} from './lib/firebase';
import { isSupabaseConfigured, fetchSupabaseProducts, fetchSupabaseProjects, saveSupabaseProduct, saveSupabaseProject, createSupabaseOrder, saveSupabaseUserProfile } from './lib/supabase';
import { Search, Sparkles, Filter, IndianRupee, Cpu, ShieldAlert, User, LogIn, UserCheck, Database, Compass } from 'lucide-react';

const PRODUCTS_STORAGE_KEY = 'inception_college_products';
const PROJECTS_STORAGE_KEY = 'inception_college_projects';
const PROFILE_STORAGE_KEY = 'inception_user_profile';
const ORDERS_STORAGE_KEY = 'inception_orders_list';
const WATCHLIST_PROJECTS_KEY = 'inception_watchlist_projects';
const WATCHLIST_PRODUCTS_KEY = 'inception_watchlist_products';
const CART_STORAGE_KEY = 'inception_cart_items';
const ADMIN_AUTH_STORAGE_KEY = 'inception_admin_authenticated';
const COOKIES_STORAGE_KEY = 'inception_cookie_preferences';
const THEME_STORAGE_KEY = 'inception_theme_preference';
const READ_NOTIFS_STORAGE_KEY = 'inception_read_notifications';

export default function App() {
  const [activeTab, setActiveTab] = useState<'projects' | 'marketplace' | 'learn'>('projects');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const isAdminTabMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('admin') === 'true';

  // User Role State ('student' vs 'owner') verified by real Firebase Auth (never blindly trusted from localStorage)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminAuthChecked, setAdminAuthChecked] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<'student' | 'owner'>('student');

  useEffect(() => {
    if (isAdminTabMode) {
      document.title = 'Admin Dashboard | Inception Store';
    }
  }, [isAdminTabMode]);

  useEffect(() => {
    const unsubscribe = subscribeToAdminAuth((isAdmin) => {
      setIsAdminAuthenticated(isAdmin);
      setUserRole(isAdmin ? 'owner' : 'student');
      setAdminAuthChecked(true);
      try {
        if (isAdmin) {
          localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, 'true');
        } else {
          localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
        }
      } catch (e) {
        console.error(e);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Dynamic Products State with localStorage persistence
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load saved products', e);
    }
    return MOCK_PRODUCTS;
  });

  // Dynamic Project Ideas State with localStorage persistence
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load saved projects', e);
    }
    return MOCK_PROJECTS;
  });

  // User Profile State with localStorage persistence
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && (parsed.email || (parsed.name && parsed.name !== 'Guest Visitor'))) {
          const loaded: UserProfile = {
            ...parsed,
            isLoggedIn: true,
          };
          try {
            localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(loaded));
          } catch (e) {}
          return loaded;
        }
      }
    } catch (e) {
      console.error('Failed to load saved profile', e);
    }
    return {
      id: '',
      name: '',
      email: '',
      phone: '',
      collegeName: '',
      department: '',
      yearOrRollNo: '',
      hostelAddress: '',
      isLoggedIn: false,
    };
  });

  // Placed Orders State with localStorage persistence & Firestore syncing
  const [orders, setOrders] = useState<PlacedOrder[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load saved orders', e);
    }
    return [];
  });

  // Pending action after auth (e.g. user clicked Add to Cart or Buy Now before logging in)
  const [pendingAuthAction, setPendingAuthAction] = useState<{
    type: 'addToCart' | 'buyNow' | 'addBom';
    product?: Product;
    quantity?: number;
    items?: { product: Product; quantity: number }[];
  } | null>(null);

  // Cart & Owned Components State (cart persisted across page reloads)
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load saved cart', e);
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.error('Failed to persist cart', e);
    }
  }, [cartItems]);
  const [ownedProductIds, setOwnedProductIds] = useState<Set<string>>(new Set());

  // Modals & Watchlist State
  const [isFinderOpen, setIsFinderOpen] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isAdminInventoryOpen, setIsAdminInventoryOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [profileInitialTab, setProfileInitialTab] = useState<'profile' | 'orders' | 'auth'>('profile');
  const [isSupportOpen, setIsSupportOpen] = useState<boolean>(false);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState<boolean>(false);
  const [isBuyerLoginOpen, setIsBuyerLoginOpen] = useState<boolean>(false);
  const [buyerLoginMessage, setBuyerLoginMessage] = useState<string>('');
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState<boolean>(false);
  const [adminLoginMessage, setAdminLoginMessage] = useState<string>('');
  const [supportTargetOrderId, setSupportTargetOrderId] = useState<string | undefined>(undefined);
  const [supportTargetItemName, setSupportTargetItemName] = useState<string | undefined>(undefined);

  // Cookie & Privacy Preferences State
  const [cookiePreferences, setCookiePreferences] = useState<CookiePreferences>(() => {
    try {
      const saved = localStorage.getItem(COOKIES_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load cookie preferences', e);
    }
    return {
      essential: true,
      analytics: true,
      cachingPerformance: true,
      marketing: true,
      hasConsented: false,
    };
  });

  const [isCookieSettingsOpen, setIsCookieSettingsOpen] = useState<boolean>(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState<boolean>(false);
  const [legalModalTab, setLegalModalTab] = useState<'terms' | 'privacy'>('terms');
  const [isCacheSettingsOpen, setIsCacheSettingsOpen] = useState<boolean>(false);
  const [isSitemapOpen, setIsSitemapOpen] = useState<boolean>(false);
  const [isErrorLogOpen, setIsErrorLogOpen] = useState<boolean>(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState<boolean>(false);
  const [isFirebaseHostingOpen, setIsFirebaseHostingOpen] = useState<boolean>(false);

  // Local AI Workbench State
  const [isLocalAiOpen, setIsLocalAiOpen] = useState<boolean>(false);
  const [localAiInitialPrompt, setLocalAiInitialPrompt] = useState<string | null>(null);
  const [localAiStatus, setLocalAiStatus] = useState<LocalAiStatus | null>(null);
  const [marketplaceCategory, setMarketplaceCategory] = useState<string>('All');
  const [isNearFooter, setIsNearFooter] = useState<boolean>(false);
  const [isAiBubbleDismissed, setIsAiBubbleDismissed] = useState<boolean>(false);

  // Auto-hide the floating AI button when the footer enters view so footer links stay 100% clickable
  useEffect(() => {
    const footerEl = document.querySelector('footer');
    if (!footerEl || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsNearFooter(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(footerEl);
    return () => observer.disconnect();
  }, [isAdminTabMode]);

  const handleOpenLocalAi = (prompt?: string) => {
    if (prompt) setLocalAiInitialPrompt(prompt);
    setIsLocalAiOpen(true);
  };

  // Theme Preference State ('dark' | 'light')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {
      console.error('Failed to load theme preference', e);
    }
    return 'dark'; // Default sleek engineering dark/slate aesthetic
  });

  // Sync theme with HTML document class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {
      console.error('Failed to save theme preference', e);
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Sync app navigation (tabs, product detail, project detail) with browser Back/Forward buttons
  const isApplyingPopStateRef = React.useRef(false);
  const hasInitializedHistoryRef = React.useRef(false);

  // Restore initial navigation state from URL hash if present (deep linking)
  useEffect(() => {
    if (isAdminTabMode) return;
    const parseHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) {
        return { tab: 'projects' as 'projects' | 'marketplace' | 'learn', productId: null as string | null, projectId: null as string | null };
      }
      const params = new URLSearchParams(hash);
      const tabParam = params.get('tab');
      const tab: 'projects' | 'marketplace' | 'learn' =
        tabParam === 'marketplace' || tabParam === 'learn' ? tabParam : 'projects';
      return {
        tab,
        productId: params.get('product'),
        projectId: params.get('project'),
      };
    };

    const handlePopState = (ev: PopStateEvent) => {
      isApplyingPopStateRef.current = true;
      const state = ev.state as { tab?: 'projects' | 'marketplace' | 'learn'; productId?: string | null; projectId?: string | null } | null;
      const target = state && state.tab ? state : parseHash();
      setActiveTab(target.tab || 'projects');
      if (target.productId) {
        const foundProd = products.find((p) => p.id === target.productId) || null;
        setSelectedProduct(foundProd);
        setSelectedProject(null);
      } else if (target.projectId) {
        const foundProj = projects.find((p) => p.id === target.projectId) || null;
        setSelectedProject(foundProj);
        setSelectedProduct(null);
      } else {
        setSelectedProduct(null);
        setSelectedProject(null);
      }
      window.scrollTo({ top: 0 });
    };

    if (!hasInitializedHistoryRef.current) {
      hasInitializedHistoryRef.current = true;
      const initial = parseHash();
      if (initial.productId) {
        const foundProd = products.find((p) => p.id === initial.productId);
        if (foundProd) {
          setSelectedProduct(foundProd);
          setActiveTab(initial.tab);
        }
      } else if (initial.projectId) {
        const foundProj = projects.find((p) => p.id === initial.projectId);
        if (foundProj) {
          setSelectedProject(foundProj);
          setActiveTab(initial.tab);
        }
      } else if (initial.tab !== 'projects') {
        setActiveTab(initial.tab);
      }
      window.history.replaceState(
        {
          tab: initial.tab,
          productId: initial.productId,
          projectId: initial.projectId,
        },
        '',
        window.location.href
      );
    }

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAdminTabMode, products, projects]);

  // Push a browser history entry whenever activeTab, selectedProduct, or selectedProject changes
  useEffect(() => {
    if (isAdminTabMode || !hasInitializedHistoryRef.current) return;
    if (isApplyingPopStateRef.current) {
      isApplyingPopStateRef.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (activeTab !== 'projects') params.set('tab', activeTab);
    if (selectedProduct) params.set('product', selectedProduct.id);
    else if (selectedProject) params.set('project', selectedProject.id);
    const nextHash = params.toString() ? `#${params.toString()}` : '';
    const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.pushState(
        {
          tab: activeTab,
          productId: selectedProduct?.id || null,
          projectId: selectedProject?.id || null,
        },
        '',
        nextUrl
      );
    }
  }, [activeTab, selectedProduct, selectedProject, isAdminTabMode]);

  // Initialize global error listener, SEO structured data, and Firestore real-time sync
  useEffect(() => {
    AppLogger.initializeGlobalErrorListeners();
    updateProductSchemaJsonLd(products);
  }, [products]);

  // Real-time Notifications (order updates, new products, offers, admin broadcasts)
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(READ_NOTIFS_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved));
    } catch {}
    return new Set();
  });

  useEffect(() => {
    const unsub = subscribeToNotifications((list) => {
      setNotifications(list);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const visibleNotifications = notifications.filter((n) => {
    if (!n.targetEmail) return true;
    const myEmail = (userProfile.email || '').trim().toLowerCase();
    return Boolean(myEmail && n.targetEmail.trim().toLowerCase() === myEmail);
  });

  const handleMarkNotificationRead = (id: string) => {
    setReadNotificationIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      try {
        localStorage.setItem(READ_NOTIFS_STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  };

  const handleMarkAllNotificationsRead = () => {
    setReadNotificationIds((prev) => {
      const next = new Set(prev);
      visibleNotifications.forEach((n) => next.add(n.id));
      try {
        localStorage.setItem(READ_NOTIFS_STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  };

  const handleClickNotification = (notif: AppNotification) => {
    handleMarkNotificationRead(notif.id);
    if (notif.type === 'order') {
      openAccountModal('orders');
    } else if (notif.productId) {
      const targetProd = products.find((p) => p.id === notif.productId);
      if (targetProd) {
        setSelectedProject(null);
        setSelectedProduct(targetProd);
        setActiveTab('marketplace');
      } else {
        setActiveTab('marketplace');
      }
    } else if (notif.type === 'offer') {
      setActiveTab('marketplace');
    }
  };

  // Real-time sync for products and projects from Firestore
  useEffect(() => {
    seedProductsToFirestoreIfEmpty(MOCK_PRODUCTS).catch((err) => {
      console.warn('Firestore initial seeding warning:', err);
    });
    seedProjectsToFirestoreIfEmpty(MOCK_PROJECTS).catch((err) => {
      console.warn('Firestore initial projects seeding warning:', err);
    });

    const unsubscribe = subscribeToProducts((firestoreProducts) => {
      if (firestoreProducts && firestoreProducts.length > 0) {
        setProducts(firestoreProducts);
        try {
          localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(firestoreProducts));
        } catch (e) {}
      }
    });

    const unsubscribeProjects = subscribeToProjects((firestoreProjects) => {
      if (firestoreProjects && firestoreProjects.length > 0) {
        // Restore simulationCode JS functions omitted during Firestore serialization
        const hydrated = firestoreProjects.map((fp) => {
          const mockMatch = MOCK_PROJECTS.find((mp) => mp.id === fp.id);
          const fallbackSim = mockMatch?.simulationConfig?.simulationCode || (() => ({ outputsState: {}, logMessage: 'Simulation ready.' }));
          return {
            ...fp,
            simulationConfig: {
              inputs: fp.simulationConfig?.inputs || mockMatch?.simulationConfig?.inputs || [],
              outputs: fp.simulationConfig?.outputs || mockMatch?.simulationConfig?.outputs || [],
              initialLogs: fp.simulationConfig?.initialLogs || mockMatch?.simulationConfig?.initialLogs || ['System ready.'],
              simulationCode: typeof fp.simulationConfig?.simulationCode === 'function' ? fp.simulationConfig.simulationCode : fallbackSim,
            },
          };
        });
        setProjects(hydrated);
        try {
          localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(hydrated));
        } catch (e) {}
      }
    });

    // Supabase load on mount if configured
    if (isSupabaseConfigured()) {
      fetchSupabaseProducts()
        .then((supProds) => {
          if (supProds && supProds.length > 0) {
            setProducts(supProds);
          }
        })
        .catch((err) => {
          console.warn('Supabase products fetch warning:', err);
        });

      fetchSupabaseProjects()
        .then((supProjs) => {
          if (supProjs && supProjs.length > 0) {
            setProjects(supProjs);
          }
        })
        .catch((err) => {
          console.warn('Supabase projects fetch warning:', err);
        });
    }

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
      if (typeof unsubscribeProjects === 'function') unsubscribeProjects();
    };
  }, []);

  // Dynamic Registered Users state synchronized with Firestore
  const [allRegisteredUsers, setAllRegisteredUsers] = useState<UserProfile[]>([]);

  // Real-time sync for registered users from Firestore
  useEffect(() => {
    const unsub = subscribeToAllUsers((usersList) => {
      if (usersList) {
        setAllRegisteredUsers(usersList);
      }
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  // Check if returning from a Firebase email sign-in link
  useEffect(() => {
    checkAndCompleteEmailSignIn().then((signedInProfile) => {
      if (signedInProfile) {
        handleUpdateProfile(signedInProfile);
      }
    }).catch((err) => console.warn('Email sign in link check notice:', err));
  }, []);

  // Auto-sync current user profile to Firestore database if already logged in or contains profile info
  useEffect(() => {
    if (userProfile && (userProfile.email || userProfile.phone || userProfile.id)) {
      if (!userProfile.isLoggedIn) {
        const active: UserProfile = { ...userProfile, isLoggedIn: true };
        setUserProfile(active);
        try {
          localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(active));
        } catch (e) {}
        saveUserToFirestore(active);
      } else {
        saveUserToFirestore(userProfile);
      }
    }
  }, [userProfile.email, userProfile.phone, userProfile.id, userProfile.isLoggedIn]);

  const handleBuyerLogout = () => {
    signOutFirebaseAuth();
    const emptyProfile: UserProfile = {
      id: '',
      name: '',
      email: '',
      phone: '',
      collegeName: '',
      department: '',
      yearOrRollNo: '',
      hostelAddress: '',
      isLoggedIn: false,
    };
    setUserProfile(emptyProfile);
    try {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to clear profile', e);
    }
  };

  // Track deleted order IDs in this session so real-time merges never resurrect deleted orders
  const deletedOrderIdsRef = React.useRef<Set<string>>(new Set());
  const [ordersSyncError, setOrdersSyncError] = useState<string | null>(null);
  const [isRefreshingOrders, setIsRefreshingOrders] = useState<boolean>(false);

  const mergeOrdersFromFirestore = (allOrders: PlacedOrder[]) => {
    setOrders((prev) => {
      const byId = new Map<string, PlacedOrder>();
      const localUnsynced: PlacedOrder[] = [];
      const firestoreIds = new Set(allOrders.map((o) => o.orderId));
      prev.forEach((o) => {
        if (!deletedOrderIdsRef.current.has(o.orderId)) {
          byId.set(o.orderId, o);
          if (!firestoreIds.has(o.orderId)) {
            localUnsynced.push(o);
          }
        }
      });
      allOrders.forEach((o) => {
        if (!deletedOrderIdsRef.current.has(o.orderId)) {
          byId.set(o.orderId, o);
        }
      });
      if (localUnsynced.length > 0) {
        localUnsynced.forEach((ord) => {
          saveOrderToFirestore(ord).catch(() => {});
        });
      }
      const merged = Array.from(byId.values()).sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || '')
      );
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(merged));
      } catch (e) {}
      return merged;
    });
  };

  const refreshOrdersFromFirestore = async () => {
    setIsRefreshingOrders(true);
    setOrdersSyncError(null);
    const res = await fetchAllOrdersFromFirestore();
    setIsRefreshingOrders(false);
    if (!res.ok) {
      setOrdersSyncError(res.error || 'Failed to sync orders from Firestore.');
      return;
    }
    mergeOrdersFromFirestore(res.orders);
  };

  // Real-time sync for orders from Firestore based on logged-in user email or store owner role
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    if (userRole === 'owner' || isAdminInventoryOpen) {
      setOrdersSyncError(null);
      unsubscribe = subscribeToAllOrders(
        (allOrders) => {
          setOrdersSyncError(null);
          if (allOrders) {
            mergeOrdersFromFirestore(allOrders);
          }
        },
        (errMsg) => {
          setOrdersSyncError(errMsg);
        }
      );
    } else if (userProfile.email && userProfile.isLoggedIn) {
      unsubscribe = subscribeToUserOrders(userProfile.email, (userOrders) => {
        if (userOrders) {
          setOrders((prev) => {
            const byId = new Map<string, PlacedOrder>();
            prev.forEach((o) => byId.set(o.orderId, o));
            userOrders.forEach((o) => byId.set(o.orderId, o));
            const merged = Array.from(byId.values()).sort((a, b) =>
              (b.createdAt || '').localeCompare(a.createdAt || '')
            );
            try {
              localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(merged));
            } catch (e) {}
            return merged;
          });
        }
      });
    }
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [userProfile.email, userProfile.isLoggedIn, userRole, isAdminInventoryOpen]);

  // Force a fresh one-shot sync whenever Admin Dashboard opens (or dedicated ?admin=true tab loads)
  useEffect(() => {
    if ((isAdminInventoryOpen || isAdminTabMode) && isAdminAuthenticated) {
      refreshOrdersFromFirestore();
    }
  }, [isAdminInventoryOpen, isAdminTabMode, isAdminAuthenticated]);

  const handleSaveCookiePreferences = (prefs: CookiePreferences) => {
    setCookiePreferences(prefs);
    try {
      localStorage.setItem(COOKIES_STORAGE_KEY, JSON.stringify(prefs));
    } catch (e) {
      console.error('Failed to save cookie preferences', e);
    }
  };

  const handleOpenLegalTerms = () => {
    setLegalModalTab('terms');
    setIsLegalModalOpen(true);
  };

  const handleOpenLegalPrivacy = () => {
    setLegalModalTab('privacy');
    setIsLegalModalOpen(true);
  };

  const handleClearAllCache = () => {
    try {
      localStorage.clear();
    } catch (e) {
      console.error(e);
    }
    setProducts(MOCK_PRODUCTS);
    setOrders([]);
    setWatchlistProjectIds(new Set());
    setWatchlistProductIds(new Set());
    handleSaveCookiePreferences({
      essential: true,
      analytics: true,
      cachingPerformance: true,
      marketing: true,
      hasConsented: false,
    });
  };

  const handleForceRefreshCatalog = () => {
    setProducts(MOCK_PRODUCTS);
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(MOCK_PRODUCTS));
    } catch (e) {
      console.error(e);
    }
  };


  const handleOpenBuyerLogin = (msg?: string) => {
    setBuyerLoginMessage(msg || 'Log in or create a student buyer account to complete your purchase and claim campus discounts.');
    setIsBuyerLoginOpen(true);
  };

  const openAdminInNewTab = () => {
    if (isAdminTabMode) {
      if (isAdminAuthenticated) {
        setIsAdminInventoryOpen(true);
      } else {
        setIsAdminLoginOpen(true);
      }
      return true;
    }
    const url = `${window.location.origin}${window.location.pathname}?admin=true`;
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    return Boolean(win);
  };

  const handleOpenAdminLogin = (msg?: string) => {
    setAdminLoginMessage(msg || 'Log in with Store Admin credentials to access inventory control & orders.');
    if (!isAdminTabMode && openAdminInNewTab()) {
      return;
    }
    setIsAdminLoginOpen(true);
  };

  const handleOpenAdminDashboard = () => {
    if (!isAdminTabMode && openAdminInNewTab()) {
      return;
    }
    if (!isAdminAuthenticated) {
      setAdminLoginMessage('Sign in with Store Admin credentials to open the Admin Dashboard.');
      setIsAdminLoginOpen(true);
    } else {
      setIsAdminInventoryOpen(true);
    }
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    setUserRole('owner');
    setAdminAuthChecked(true);
    try {
      localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, 'true');
    } catch (e) {
      console.error(e);
    }
    if (isAdminTabMode) {
      setIsAdminInventoryOpen(true);
    } else if (!openAdminInNewTab()) {
      setIsAdminInventoryOpen(true);
    }
  };

  const handleAdminLogout = () => {
    signOutFirebaseAuth();
    setIsAdminAuthenticated(false);
    setUserRole('student');
    try {
      localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
    setIsAdminInventoryOpen(false);
  };

  // Watchlist Persistence State
  const [watchlistProjectIds, setWatchlistProjectIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(WATCHLIST_PROJECTS_KEY);
      if (saved) return new Set(JSON.parse(saved));
    } catch (e) {
      console.error('Failed to load watchlist projects', e);
    }
    return new Set();
  });

  const [watchlistProductIds, setWatchlistProductIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(WATCHLIST_PRODUCTS_KEY);
      if (saved) return new Set(JSON.parse(saved));
    } catch (e) {
      console.error('Failed to load watchlist products', e);
    }
    return new Set();
  });

  const handleToggleWatchlistProject = (projectId: string) => {
    setWatchlistProjectIds((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) {
        next.delete(projectId);
      } else {
        next.add(projectId);
      }
      try {
        localStorage.setItem(WATCHLIST_PROJECTS_KEY, JSON.stringify(Array.from(next)));
      } catch (e) {
        console.error('Failed to save watchlist projects', e);
      }
      return next;
    });
  };

  const handleToggleWatchlistProduct = (productId: string) => {
    setWatchlistProductIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      try {
        localStorage.setItem(WATCHLIST_PRODUCTS_KEY, JSON.stringify(Array.from(next)));
      } catch (e) {
        console.error('Failed to save watchlist products', e);
      }
      return next;
    });
  };

  const handleClearWatchlist = () => {
    setWatchlistProjectIds(new Set());
    setWatchlistProductIds(new Set());
    localStorage.removeItem(WATCHLIST_PROJECTS_KEY);
    localStorage.removeItem(WATCHLIST_PRODUCTS_KEY);
  };

  const handleOpenSupport = (orderId?: string, itemName?: string) => {
    setSupportTargetOrderId(orderId);
    setSupportTargetItemName(itemName);
    setIsSupportOpen(true);
  };

  // Community Posts
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(MOCK_COMMUNITY_POSTS);

  // Filtering State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedDomain, setSelectedDomain] = useState<string>('All');
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<number>(1500);

  // Persist products to local state + localStorage cache (Cloud Firestore updated via targeted single-doc calls)
  const persistProductsLocal = (newProducts: Product[]) => {
    setProducts(newProducts);
    if (isSupabaseConfigured()) {
      newProducts.forEach((p) => saveSupabaseProduct(p));
    }
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(newProducts));
    } catch (e) {
      console.warn('LocalStorage quota limit reached when persisting products. Attempting payload optimization...', e);
      try {
        const optimizedProducts = newProducts.map((p) => {
          if (p.image && p.image.startsWith('data:') && p.image.length > 50000) {
            return {
              ...p,
              image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
            };
          }
          return p;
        });
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(optimizedProducts));
      } catch (err) {
        console.warn('LocalStorage quota still exceeded. State retained safely in application memory.', err);
      }
    }
  };

  // Persist project ideas to local state + localStorage cache
  const persistProjectsLocal = (newProjects: Project[]) => {
    setProjects(newProjects);
    if (isSupabaseConfigured()) {
      newProjects.forEach((p) => saveSupabaseProject(p));
    }
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(newProjects));
    } catch (e) {
      console.warn('LocalStorage quota limit reached when persisting projects.', e);
    }
  };

  const handleUpdateProject = async (updated: Project) => {
    const uploadedImage = await uploadImageDataUrlToStorageIfNeeded(updated.heroImage, 'projects', updated.id);
    const finalProj = uploadedImage !== updated.heroImage ? { ...updated, heroImage: uploadedImage } : updated;
    const next = projects.map((p) => (p.id === finalProj.id ? finalProj : p));
    persistProjectsLocal(next);
    saveProjectToFirestore(finalProj);
    if (selectedProject?.id === finalProj.id) {
      setSelectedProject(finalProj);
    }
  };

  const handleAddProject = async (newProj: Project) => {
    const uploadedImage = await uploadImageDataUrlToStorageIfNeeded(newProj.heroImage, 'projects', newProj.id);
    const finalProj = uploadedImage !== newProj.heroImage ? { ...newProj, heroImage: uploadedImage } : newProj;
    const next = [finalProj, ...projects];
    persistProjectsLocal(next);
    saveProjectToFirestore(finalProj);
  };

  const handleDeleteProject = (projId: string) => {
    const next = projects.filter((p) => p.id !== projId);
    persistProjectsLocal(next);
    deleteProjectFromFirestore(projId);
    if (selectedProject?.id === projId) {
      setSelectedProject(null);
    }
  };

  const handleResetProjects = () => {
    persistProjectsLocal(MOCK_PROJECTS);
    MOCK_PROJECTS.forEach((proj) => saveProjectToFirestore(proj));
    localStorage.removeItem(PROJECTS_STORAGE_KEY);
  };

  const handleChangeProjectPhoto = async (projectId: string, newPhotoUrl: string) => {
    const uploadedImage = await uploadImageDataUrlToStorageIfNeeded(newPhotoUrl, 'projects', projectId);
    const next = projects.map((p) =>
      p.id === projectId ? { ...p, heroImage: uploadedImage } : p
    );
    persistProjectsLocal(next);
    const target = next.find((p) => p.id === projectId);
    if (target) saveProjectToFirestore(target);
    if (selectedProject?.id === projectId) {
      setSelectedProject((prev) => (prev ? { ...prev, heroImage: uploadedImage } : null));
    }
  };

  // Helper to persist profile
  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    const isExplicitLogout = updatedProfile.isLoggedIn === false;
    const finalProfile: UserProfile = {
      ...updatedProfile,
      isLoggedIn: isExplicitLogout ? false : Boolean(updatedProfile.isLoggedIn || updatedProfile.email || updatedProfile.name),
    };
    setUserProfile(finalProfile);
    if (finalProfile.email || finalProfile.id) {
      saveUserToFirestore(finalProfile);
    }
    if (isSupabaseConfigured()) {
      saveSupabaseUserProfile(finalProfile);
    }
    if (finalProfile.isLoggedIn) {
      // Preserve active Firebase Auth admin session when updating profile / placing an order
      try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(finalProfile));
      } catch (e) {
        console.error('Failed to save profile', e);
      }
    } else {
      try {
        localStorage.removeItem(PROFILE_STORAGE_KEY);
      } catch (e) {}
    }
  };

  // Helper to persist orders
  const updateAndPersistOrders = (newOrders: PlacedOrder[]) => {
    setOrders(newOrders);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(newOrders));
    } catch (e) {
      console.error('Failed to save orders', e);
    }
  };

  const handlePlaceOrders = (newOrders: PlacedOrder[]) => {
    if (!newOrders || newOrders.length === 0) return;
    newOrders.forEach((o) => deletedOrderIdsRef.current.delete(o.orderId));
    setOrders((prev) => {
      const next = [...newOrders, ...prev];
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    newOrders.forEach((newOrder) => {
      saveOrderToFirestore(newOrder).then((res) => {
        if (!res.ok) {
          console.warn('[Order Sync] Saved locally; Firestore sync failed:', res.error);
        }
      });
      if (isSupabaseConfigured()) {
        createSupabaseOrder({
          id: newOrder.orderId,
          userEmail: newOrder.buyer?.email || '',
          items: newOrder.items || [],
          totalAmount: newOrder.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0,
          deliveryMethod: newOrder.buyer?.hostelAddress ? 'hostel' : 'pickup',
          hostelRoom: newOrder.buyer?.hostelAddress || '',
        });
      }
    });
  };

  const handlePlaceOrder = (newOrder: PlacedOrder) => {
    handlePlaceOrders([newOrder]);
  };

  const handleCancelOrder = (orderId: string, reason?: string) => {
    const finalReason = reason || 'Cancelled by request';
    const actor: 'owner' | 'student' = userRole === 'owner' ? 'owner' : 'student';
    const updated = orders.map((o) =>
      o.orderId === orderId
        ? {
            ...o,
            status: 'Cancelled' as OrderStatus,
            cancellationReason: finalReason,
            cancelledBy: actor,
            updatedAt: new Date().toISOString(),
          }
        : o
    );
    updateAndPersistOrders(updated);
    cancelOrderInFirestore(orderId, finalReason, actor);
  };

  const handleUpdateCartQuantity = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      setCartItems((prev) => prev.filter((i) => i.product.id !== productId));
    } else {
      setCartItems((prev) =>
        prev.map((i) => (i.product.id === productId ? { ...i, quantity: newQty } : i))
      );
    }
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus, notes?: string) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    const nowIso = new Date().toISOString();
    const prevHistory = targetOrder?.statusHistory && targetOrder.statusHistory.length > 0
      ? targetOrder.statusHistory
      : targetOrder
      ? [{ status: 'Pending Confirmation' as OrderStatus, timestamp: targetOrder.createdAt }]
      : [];
    const nextHistory = [
      ...prevHistory,
      { status: newStatus, timestamp: nowIso, ...(notes ? { note: notes } : {}) },
    ];
    const updated = orders.map((o) =>
      o.orderId === orderId
        ? {
            ...o,
            status: newStatus,
            statusHistory: nextHistory,
            ownerNotes: notes !== undefined ? notes : o.ownerNotes,
            ...(newStatus === 'Cancelled' && notes ? { cancellationReason: notes, cancelledBy: 'owner' as const } : {}),
            updatedAt: nowIso,
          }
        : o
    );
    updateAndPersistOrders(updated);
    updateOrderStatusInFirestore(orderId, newStatus, notes, nextHistory);
    if (newStatus === 'Cancelled' && notes) {
      cancelOrderInFirestore(orderId, notes, 'owner');
    }
    const buyerEmail = (targetOrder?.buyer?.email || targetOrder?.userEmail || '').trim().toLowerCase();
    if (buyerEmail) {
      const statusLabel = newStatus === 'Completed' ? 'Delivered' : newStatus;
      sendNotificationToFirestore({
        title: `Order #${orderId}: ${statusLabel}`,
        message:
          newStatus === 'Cancelled'
            ? notes
              ? `Your order was cancelled. Reason: ${notes}`
              : 'Your order was cancelled by the store. Contact support if you have questions.'
            : notes
            ? `Status updated to ${statusLabel}. Note: ${notes}`
            : `Your order status has been updated to ${statusLabel}.`,
        type: 'order',
        targetEmail: buyerEmail,
        orderId,
        sentBy: 'Store Admin',
      });
    }
  };

  const handleUpdateOrderDeliveryEta = (
    orderId: string,
    estimatedDeliveryDate: string,
    estimatedDeliveryTime: string,
    trackingNote?: string
  ) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    const nowIso = new Date().toISOString();
    const updated = orders.map((o) =>
      o.orderId === orderId
        ? {
            ...o,
            estimatedDeliveryDate,
            estimatedDeliveryTime,
            ...(trackingNote !== undefined ? { trackingNote } : {}),
            updatedAt: nowIso,
          }
        : o
    );
    updateAndPersistOrders(updated);
    updateOrderDeliveryEtaInFirestore(orderId, estimatedDeliveryDate, estimatedDeliveryTime, trackingNote);

    const buyerEmail = (targetOrder?.buyer?.email || targetOrder?.userEmail || '').trim().toLowerCase();
    if (buyerEmail && (estimatedDeliveryDate || estimatedDeliveryTime)) {
      const readableDate = estimatedDeliveryDate
        ? new Date(`${estimatedDeliveryDate}T00:00:00`).toLocaleDateString('en-IN', {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : '';
      const whenText = [readableDate, estimatedDeliveryTime].filter(Boolean).join(' • ');
      sendNotificationToFirestore({
        title: `Delivery Scheduled: #${orderId}`,
        message: `Expected delivery: ${whenText}.${trackingNote ? ` Note: ${trackingNote}` : ''}`,
        type: 'order',
        targetEmail: buyerEmail,
        orderId,
        sentBy: 'Store Admin',
      });
    }
  };

  const handleReorderItems = (order: PlacedOrder) => {
    const itemsToAdd: { product: Product; quantity: number }[] = [];
    (order.items || []).forEach((it) => {
      const prod = products.find((p) => p.id === it.productId);
      if (prod && prod.inStock) {
        itemsToAdd.push({ product: prod, quantity: it.quantity || 1 });
      }
    });
    if (itemsToAdd.length === 0) {
      alert('Items from this order are currently unavailable.');
      return;
    }
    setIsProfileOpen(false);
    handleAddBomToCart(itemsToAdd);
  };

  const handleRequestReturn = async (
    orderId: string,
    reason: string,
    notes?: string,
    itemMeta?: { productId: string; productName: string; quantity: number }
  ): Promise<{ ok: boolean; error?: string }> => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) {
      return { ok: false, error: 'Order not found.' };
    }
    const nowIso = new Date().toISOString();
    const isMultiItemLegacy = targetOrder.items.length > 1 && itemMeta?.productId;
    const singleItem = targetOrder.items[0];
    const newReturn: ReturnRequest = {
      requestedAt: nowIso,
      reason: reason.trim() || 'Return / Replacement requested',
      ...(notes && notes.trim() ? { notes: notes.trim() } : {}),
      status: 'Pending Approval',
      productId: itemMeta?.productId || singleItem?.productId,
      productName: itemMeta?.productName || singleItem?.productName,
      quantity: itemMeta?.quantity || singleItem?.quantity,
    };
    const itemKey = isMultiItemLegacy ? itemMeta!.productId : undefined;
    const result = await submitReturnRequestInFirestore(orderId, newReturn, itemKey);
    const updated = orders.map((o) => {
      if (o.orderId !== orderId) return o;
      if (itemKey) {
        return {
          ...o,
          returnRequests: { ...(o.returnRequests || {}), [itemKey]: newReturn },
          updatedAt: nowIso,
        };
      }
      return { ...o, returnRequest: newReturn, updatedAt: nowIso };
    });
    updateAndPersistOrders(updated);
    return result;
  };

  const handleUpdateReturnStatus = async (
    orderId: string,
    status: ReturnRequest['status'],
    notes?: string,
    itemProductId?: string
  ) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) return;
    const existingReq = itemProductId
      ? targetOrder.returnRequests?.[itemProductId]
      : targetOrder.returnRequest;
    if (!existingReq) return;
    const nowIso = new Date().toISOString();
    const updatedReturn: ReturnRequest = {
      ...existingReq,
      status,
      ...(notes !== undefined ? { notes } : {}),
    };
    const productSuffix = updatedReturn.productName ? ` (${updatedReturn.productName})` : '';
    const ownerNote = `[Return Request${productSuffix}: ${status}]${notes ? ` ${notes}` : ''}`;
    const updated = orders.map((o) => {
      if (o.orderId !== orderId) return o;
      if (itemProductId) {
        return {
          ...o,
          returnRequests: { ...(o.returnRequests || {}), [itemProductId]: updatedReturn },
          ownerNotes: ownerNote,
          updatedAt: nowIso,
        };
      }
      return {
        ...o,
        returnRequest: updatedReturn,
        ownerNotes: ownerNote,
        updatedAt: nowIso,
      };
    });
    updateAndPersistOrders(updated);
    await updateReturnRequestStatusInFirestore(orderId, updatedReturn, ownerNote, itemProductId);

    const buyerEmail = (targetOrder.buyer?.email || targetOrder.userEmail || '').trim().toLowerCase();
    if (buyerEmail) {
      sendNotificationToFirestore({
        title: `Return Update #${orderId}${productSuffix}: ${status}`,
        message: notes
          ? `Your return/replacement request${productSuffix} is now "${status}". Note: ${notes}`
          : `Your return/replacement request${productSuffix} status has been updated to "${status}".`,
        type: 'order',
        targetEmail: buyerEmail,
        orderId,
        sentBy: 'Store Admin',
      });
    }
  };

  const handleUpdateOrderAddress = async (
    orderId: string,
    addressPatch: Partial<PlacedOrder['buyer']>
  ): Promise<{ ok: boolean; error?: string }> => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) {
      return { ok: false, error: 'Order not found.' };
    }
    if (targetOrder.status !== 'Pending Confirmation') {
      return { ok: false, error: 'Address can only be changed while order is Pending Confirmation.' };
    }
    const updatedBuyer: PlacedOrder['buyer'] = {
      ...targetOrder.buyer,
      ...addressPatch,
      email: targetOrder.buyer.email, // Keep buyer email immutable for ownership rules
    };
    const result = await updateOrderAddressInFirestore(orderId, updatedBuyer);
    const updated = orders.map((o) =>
      o.orderId === orderId
        ? { ...o, buyer: updatedBuyer, updatedAt: new Date().toISOString() }
        : o
    );
    updateAndPersistOrders(updated);
    return result;
  };

  const handleDeleteOrder = (orderId: string) => {
    deletedOrderIdsRef.current.add(orderId);
    const updated = orders.filter((o) => o.orderId !== orderId);
    updateAndPersistOrders(updated);
    deleteOrderFromFirestore(orderId);
  };

  // Product Management Handlers for Store Owner / Admin (persisted individually to Firestore)
  const uploadProductImagesIfNeeded = async (prod: Product): Promise<Product> => {
    const uploadedMain = await uploadImageDataUrlToStorageIfNeeded(prod.image, 'products', prod.id);
    const uploadedExtras = Array.isArray(prod.images)
      ? await Promise.all(
          prod.images.map((url, idx) =>
            uploadImageDataUrlToStorageIfNeeded(url, 'products', `${prod.id}-img${idx + 2}`)
          )
        )
      : undefined;
    return {
      ...prod,
      image: uploadedMain,
      ...(uploadedExtras ? { images: uploadedExtras } : {}),
    };
  };

  const handleUpdateProduct = async (updated: Product) => {
    const finalProd = await uploadProductImagesIfNeeded(updated);
    const next = products.map((p) => (p.id === finalProd.id ? finalProd : p));
    persistProductsLocal(next);
    saveProductToFirestore(finalProd);
  };

  const handleUpdateProductPrice = (productId: string, newPrice: number) => {
    const next = products.map((p) => (p.id === productId ? { ...p, price: newPrice } : p));
    persistProductsLocal(next);
    const target = next.find((p) => p.id === productId);
    if (target) saveProductToFirestore(target);
  };

  const handleAddProduct = async (newProd: Product) => {
    const finalProd = await uploadProductImagesIfNeeded(newProd);
    const next = [finalProd, ...products];
    persistProductsLocal(next);
    saveProductToFirestore(finalProd);
    sendNotificationToFirestore({
      title: `New Component Added: ${finalProd.name}`,
      message: `Now available in ${finalProd.category} for ₹${finalProd.price}.`,
      type: 'new_product',
      productId: finalProd.id,
      sentBy: 'Store Admin',
    });
  };

  const handleDeleteProduct = (prodId: string) => {
    const next = products.filter((p) => p.id !== prodId);
    persistProductsLocal(next);
    deleteProductFromFirestore(prodId);
  };

  const handleResetProducts = () => {
    persistProductsLocal(MOCK_PRODUCTS);
    syncAllProductsToFirestore(MOCK_PRODUCTS);
    localStorage.removeItem(PRODUCTS_STORAGE_KEY);
  };

  // Dynamic Products Map (calculates project BOM totals dynamically using live prices)
  const productsMap = new Map<string, Product>();
  products.forEach((p) => productsMap.set(p.id, p));

  // Toggle Owned Product
  const handleToggleOwnedProduct = (productId: string) => {
    setOwnedProductIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  // Add Item to Cart
  const handleAddToCart = (product: Product, quantity = 1) => {
    if (!userProfile.isLoggedIn) {
      setPendingAuthAction({ type: 'addToCart', product, quantity });
      setBuyerLoginMessage('Please verify your email with OTP and complete your details to add components to your cart.');
      setIsBuyerLoginOpen(true);
      return;
    }
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  // Add Entire Filtered BOM to Cart
  const handleAddBomToCart = (items: { product: Product; quantity: number }[]) => {
    if (!userProfile.isLoggedIn) {
      setPendingAuthAction({ type: 'addBom', items });
      setBuyerLoginMessage('Please verify your email with OTP and complete your details to add project kit to cart.');
      setIsBuyerLoginOpen(true);
      return;
    }
    items.forEach((item) => {
      setCartItems((prev) => {
        const existing = prev.find((i) => i.product.id === item.product.id);
        if (existing) {
          return prev.map((i) =>
            i.product.id === item.product.id ? { ...i, quantity: i.quantity + item.quantity } : i
          );
        }
        return [...prev, { product: item.product, quantity: item.quantity }];
      });
    });
    setIsCartOpen(true);
  };

  const handleAddProjectKitToCart = (project: Project) => {
    const itemsToAdd = project.bom
      .map((b) => {
        const prod = productsMap.get(b.productId);
        if (prod) return { product: prod, quantity: b.quantity };
        return null;
      })
      .filter(Boolean) as { product: Product; quantity: number }[];

    if (itemsToAdd.length > 0) {
      handleAddBomToCart(itemsToAdd);
    }
  };

  // Handle AI Recommendation Selection
  const handleSelectRecommendedProject = (rec: AIRecommendation) => {
    const recTitle = (rec.title || '').toLowerCase();
    const matched = projects.find(
      (p) => {
        const pTitle = (p.title || '').toLowerCase();
        return pTitle.includes(recTitle) || recTitle.includes(pTitle);
      }
    );

    if (matched) {
      setSelectedProject(matched);
    } else {
      const customProj: Project = {
        id: 'proj-ai-' + Date.now(),
        title: rec.title,
        subtitle: rec.summary,
        difficulty: rec.difficulty,
        estimatedHours: 2.5,
        estimatedBudget: rec.budget,
        domain: 'Sensors',
        heroImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
        description: `${rec.summary} ${rec.whyRecommended}`,
        learningObjectives: [rec.learningOutcome, 'Master component compatibility and circuit logic'],
        bom: [
          { productId: 'prod-esp32', quantity: 1 },
          { productId: 'prod-mq2', quantity: 1 },
          { productId: 'prod-breadboard', quantity: 1 },
          { productId: 'prod-jumpers', quantity: 1 },
        ],
        quiz: projects[0]?.quiz || MOCK_PROJECTS[0].quiz,
        pinoutTable: projects[0]?.pinoutTable || MOCK_PROJECTS[0].pinoutTable,
        codeSnippet: projects[0]?.codeSnippet || MOCK_PROJECTS[0].codeSnippet,
        simulationConfig: projects[0]?.simulationConfig || MOCK_PROJECTS[0].simulationConfig,
        facultyApproved: true,
        instructorName: 'Inception AI Guide',
        eWasteScore: { reusablePercent: 92, recyclablePackaging: true, carbonFootprint: 'Low' },
      };
      setSelectedProject(customProj);
    }
  };

  // Filter Projects
  const filteredProjects = projects.filter((proj) => {
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch =
      (proj.title || '').toLowerCase().includes(q) ||
      (proj.description || '').toLowerCase().includes(q);
    const matchesDiff = selectedDifficulty === 'All' || proj.difficulty === selectedDifficulty;
    const matchesDomain = selectedDomain === 'All' || proj.domain === selectedDomain;
    const matchesBudget = proj.estimatedBudget <= maxBudgetFilter;
    return matchesSearch && matchesDiff && matchesDomain && matchesBudget;
  });

  const cartTotalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const buyerOrders = orders.filter((o) => {
    const profileEmail = (userProfile.email || '').trim().toLowerCase();
    const profilePhone = (userProfile.phone || '').trim();
    const orderEmail = (o.buyer?.email || o.userEmail || '').trim().toLowerCase();
    const orderPhone = (o.buyer?.phone || '').trim();
    return (
      (Boolean(profileEmail) && orderEmail === profileEmail) ||
      (Boolean(profilePhone) && orderPhone === profilePhone)
    );
  });

  const activeOrdersCount = buyerOrders.filter(
    (o) => o.status !== 'Completed' && o.status !== 'Cancelled'
  ).length;

  const openAccountModal = (tab: 'profile' | 'orders' | 'auth' = 'profile') => {
    if (!userProfile.isLoggedIn) {
      handleOpenBuyerLogin(
        tab === 'orders'
          ? 'Sign in to view and track your current and past orders.'
          : 'Sign in to view your buyer account profile and orders.'
      );
      return;
    }
    setProfileInitialTab(tab);
    setIsProfileOpen(true);
  };

  const closeAdminTabOrModal = () => {
    if (isAdminTabMode) {
      window.location.href = `${window.location.origin}${window.location.pathname}`;
      return;
    }
    setIsAdminInventoryOpen(false);
  };

  if (isAdminTabMode) {
    return (
      <div className={`min-h-screen w-full font-sans antialiased flex flex-col items-center justify-center transition-colors ${isAdminAuthenticated ? '' : 'p-4'} ${theme === 'dark' ? 'bg-[#08090c] text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
        {!adminAuthChecked ? (
          <div className="flex flex-col items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
            <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <span>Verifying Store Admin session…</span>
          </div>
        ) : isAdminAuthenticated ? (
          <AdminInventoryModal
            isOpen={true}
            onClose={closeAdminTabOrModal}
            products={products}
            onUpdateProduct={handleUpdateProduct}
            onAddProduct={handleAddProduct}
            onDeleteProduct={handleDeleteProduct}
            onResetProducts={handleResetProducts}
            orders={orders}
            ordersSyncError={ordersSyncError}
            isRefreshingOrders={isRefreshingOrders}
            onRefreshOrders={refreshOrdersFromFirestore}
            registeredUsers={allRegisteredUsers}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateOrderDeliveryEta={handleUpdateOrderDeliveryEta}
            onUpdateReturnStatus={handleUpdateReturnStatus}
            onDeleteOrder={handleDeleteOrder}
            onAdminLogout={handleAdminLogout}
            projects={projects}
            onUpdateProject={handleUpdateProject}
            onAddProject={handleAddProject}
            onDeleteProject={handleDeleteProject}
            notifications={notifications}
            onSendNotification={sendNotificationToFirestore}
            onDeleteNotification={deleteNotificationFromFirestore}
          />
        ) : (
          <AdminLoginModal
            isOpen={true}
            onClose={closeAdminTabOrModal}
            onAdminLoginSuccess={() => {
              handleAdminLoginSuccess();
              setIsAdminLoginOpen(false);
            }}
            contextualMessage={adminLoginMessage || 'Sign in with authorized Store Admin credentials to open the Admin Dashboard.'}
          />
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-screen w-full max-w-full overflow-x-hidden font-sans antialiased flex flex-col justify-between selection:bg-amber-400 selection:text-zinc-950 transition-colors duration-300 ${theme === 'dark' ? 'bg-[#08090c] text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      <div>
        {/* App Navigation Header */}
        <Header
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedProject(null);
            setSelectedProduct(null);
          }}
          cartCount={cartTotalCount}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenFinder={() => setIsFinderOpen(true)}
          onOpenLocalAi={() => handleOpenLocalAi()}
          localAiOllamaOnline={Boolean(localAiStatus?.ollama.available)}
          userRole={userRole}
          setUserRole={setUserRole}
          onOpenAdminInventory={handleOpenAdminDashboard}
          userProfile={userProfile}
          onOpenProfile={() => openAccountModal('profile')}
          onOpenOrders={() => openAccountModal('orders')}
          activeOrdersCount={activeOrdersCount}
          onOpenBuyerLogin={handleOpenBuyerLogin}
          onBuyerLogout={handleBuyerLogout}
          isAdminAuthenticated={isAdminAuthenticated}
          onOpenAdminLogin={handleOpenAdminLogin}
          onAdminLogout={handleAdminLogout}
          onOpenSupport={() => handleOpenSupport()}
          watchlistCount={watchlistProjectIds.size + watchlistProductIds.size}
          onOpenWatchlist={() => setIsWatchlistOpen(true)}
          notifications={visibleNotifications}
          readNotificationIds={readNotificationIds}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          onClickNotification={handleClickNotification}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {/* Active Admin Role Banner */}
        {isAdminAuthenticated && (
          <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 flex items-center justify-between text-xs text-amber-800 dark:text-amber-200 font-medium">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
              <span>
                <strong>STORE OWNER ADMIN PORTAL ACTIVE:</strong> You are logged in with Admin credentials. Manage prices, inventory, and confirm student orders.
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleOpenAdminDashboard}
                className="px-2.5 py-1 bg-amber-500 text-slate-950 font-bold rounded hover:bg-amber-400 text-[11px] transition-colors shadow-sm cursor-pointer"
              >
                Open Admin Dashboard ↗
              </button>
              <button
                onClick={handleAdminLogout}
                className="px-2 py-1 bg-slate-900 hover:bg-rose-900/40 text-rose-300 rounded text-[11px] border border-slate-700 transition-colors"
              >
                Logout Admin
              </button>
            </div>
          </div>
        )}

        {/* Main Workspace Render */}
        <main className="pb-16">
          {selectedProduct ? (
            <SingleProductDetailView
              product={selectedProduct}
              allProducts={products}
              allProjects={projects}
              onBack={() => setSelectedProduct(null)}
              onAddToCart={(prod, qty) => handleAddToCart(prod, qty)}
              onBuyNow={(prod, qty) => {
                if (!userProfile.isLoggedIn) {
                  setPendingAuthAction({ type: 'buyNow', product: prod, quantity: qty });
                  setBuyerLoginMessage('Please sign in and enter your delivery details to proceed to express checkout.');
                  setIsBuyerLoginOpen(true);
                  return;
                }
                handleAddToCart(prod, qty);
                setIsCartOpen(true);
              }}
              onSelectProject={(proj) => {
                setSelectedProduct(null);
                setSelectedProject(proj);
              }}
              onSelectProduct={(prod) => setSelectedProduct(prod)}
              isWatched={watchlistProductIds.has(selectedProduct.id)}
              onToggleWatchlist={handleToggleWatchlistProduct}
              userRole={userRole}
              onUpdateProduct={handleUpdateProduct}
            />
          ) : selectedProject ? (
            <ProjectDetailView
              project={selectedProject}
              productsMap={productsMap}
              onBack={() => setSelectedProject(null)}
              ownedProductIds={ownedProductIds}
              onToggleOwnedProduct={handleToggleOwnedProduct}
              onAddBomToCart={handleAddBomToCart}
              isWatched={watchlistProjectIds.has(selectedProject.id)}
              onToggleWatchlist={handleToggleWatchlistProject}
              onChangePhoto={isAdminAuthenticated ? (projId, newPhotoUrl) => handleChangeProjectPhoto(projId, newPhotoUrl) : undefined}
              userRole={userRole}
              isAdminAuthenticated={isAdminAuthenticated}
              onUpdateProject={handleUpdateProject}
              allProducts={products}
            />
          ) : activeTab === 'projects' ? (
            /* Redesigned Flagship Storefront & Projects Directory */
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
              <StorefrontHero
                products={products}
                projects={projects}
                ownedProductIds={ownedProductIds}
                localAiStatus={localAiStatus}
                cartItems={cartItems}
                onUpdateCartQuantity={handleUpdateCartQuantity}
                onOpenLocalAi={handleOpenLocalAi}
                onOpenFinder={() => setIsFinderOpen(true)}
                onNavigateMarketplace={(category) => {
                  setMarketplaceCategory(category || 'All');
                  setActiveTab('marketplace');
                  setSelectedProject(null);
                  setSelectedProduct(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onAddToCart={(prod, qty) => handleAddToCart(prod, qty || 1)}
                onSelectProduct={(prod) => setSelectedProduct(prod)}
                onSelectProject={(proj) => setSelectedProject(proj)}
              />

              {/* Project Blueprints Section */}
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-2 text-[11px] font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold">
                      <Compass className="w-3.5 h-3.5" />
                      <span>Build-Ready Project Kits</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight mt-0.5">
                      Explore Step-by-Step Blueprints
                    </h2>
                  </div>
                  <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                    Showing {filteredProjects.length} of {projects.length} kits
                  </p>
                </div>

                {/* Filter & Search Bar */}
                <div className="p-4 rounded-xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 space-y-4 tactile-surface">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* Search */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search projects (e.g. Smoke, Radar)"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    {/* Difficulty Filter */}
                    <div>
                      <select
                        value={selectedDifficulty}
                        onChange={(e) => setSelectedDifficulty(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 font-mono focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="All">All Difficulty Levels</option>
                        <option value="Beginner">Beginner (1-2 hrs)</option>
                        <option value="Intermediate">Intermediate (2-4 hrs)</option>
                        <option value="Advanced">Advanced (4+ hrs)</option>
                      </select>
                    </div>

                    {/* Domain Filter */}
                    <div>
                      <select
                        value={selectedDomain}
                        onChange={(e) => setSelectedDomain(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 font-mono focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="All">All Domains</option>
                        <option value="Sensors">Sensors & Safety</option>
                        <option value="IoT & Cloud">IoT & Cloud</option>
                        <option value="Robotics">Robotics</option>
                        <option value="Automation">Automation</option>
                      </select>
                    </div>

                    {/* Max Budget Filter Slider & Input */}
                    <div className="flex flex-col justify-center px-2">
                      <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                        <span>Max Budget:</span>
                        <div className="flex items-center space-x-1 bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-1.5 py-0.5 focus-within:ring-1 focus-within:ring-amber-500">
                          <span className="font-bold text-amber-600 dark:text-amber-400 text-xs">₹</span>
                          <input
                            type="number"
                            min="0"
                            max="10000"
                            step="50"
                            value={maxBudgetFilter}
                            onChange={(e) => setMaxBudgetFilter(Math.max(0, Number(e.target.value)))}
                            className="w-16 bg-transparent font-bold text-amber-600 dark:text-amber-400 font-mono text-xs focus:outline-none text-right tabular-nums"
                            placeholder="Max"
                          />
                        </div>
                      </div>
                      <input
                        type="range"
                        min="300"
                        max="3000"
                        step="50"
                        value={maxBudgetFilter}
                        onChange={(e) => setMaxBudgetFilter(Number(e.target.value))}
                        className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Projects Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProjects.map((proj) => {
                    const ownedCount = proj.bom.filter((b) => ownedProductIds.has(b.productId)).length;

                    return (
                      <ProjectCard
                        key={proj.id}
                        project={proj}
                        onSelectProject={(p) => setSelectedProject(p)}
                        ownedProductsCount={ownedCount}
                        isWatched={watchlistProjectIds.has(proj.id)}
                        onToggleWatchlist={handleToggleWatchlistProject}
                        onChangePhoto={isAdminAuthenticated ? (projId, newPhotoUrl) => handleChangeProjectPhoto(projId, newPhotoUrl) : undefined}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          ) : activeTab === 'learn' ? (
            <LearningHubMain
              onBackToDashboard={() => setActiveTab('projects')}
              onAddToCart={(prod, qty) => handleAddToCart(prod, qty || 1)}
              products={products}
            />
          ) : (
            <MarketplaceView
              products={products}
              cartItems={cartItems}
              onUpdateCartQuantity={handleUpdateCartQuantity}
              onAddToCart={(prod) => handleAddToCart(prod, 1)}
              userRole={userRole}
              onOpenAdminModal={handleOpenAdminDashboard}
              onUpdateProductPrice={handleUpdateProductPrice}
              onUpdateProduct={handleUpdateProduct}
              watchlistProductIds={watchlistProductIds}
              onToggleWatchlistProduct={handleToggleWatchlistProduct}
              onSelectProduct={(prod) => setSelectedProduct(prod)}
              initialCategory={marketplaceCategory}
              onOpenLocalAi={handleOpenLocalAi}
            />
          )}
        </main>
      </div>

      {/* Professional Footer */}
      <Footer
        onOpenLegalTerms={handleOpenLegalTerms}
        onOpenLegalPrivacy={handleOpenLegalPrivacy}
        onOpenCookieSettings={() => setIsCookieSettingsOpen(true)}
        onOpenCacheSettings={() => setIsCacheSettingsOpen(true)}
        onOpenSitemap={() => setIsSitemapOpen(true)}
        onOpenErrorLogs={() => setIsErrorLogOpen(true)}
        onOpenAdminInventory={handleOpenAdminDashboard}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenFirebaseHosting={() => setIsFirebaseHostingOpen(true)}
      />

      {/* Cookie Consent Banner */}
      <CookieConsentBanner
        preferences={cookiePreferences}
        onSavePreferences={handleSaveCookiePreferences}
        onOpenPreferencesModal={() => setIsCookieSettingsOpen(true)}
      />

      {/* Cookie & Privacy Settings Modal */}
      <CookieSettingsModal
        isOpen={isCookieSettingsOpen}
        onClose={() => setIsCookieSettingsOpen(false)}
        preferences={cookiePreferences}
        onSavePreferences={handleSaveCookiePreferences}
      />

      {/* Terms & Conditions / Privacy Policy Modal */}
      <LegalModal
        isOpen={isLegalModalOpen}
        onClose={() => setIsLegalModalOpen(false)}
        initialTab={legalModalTab}
      />

      {/* Local Caching & Performance Settings Modal */}
      <CacheSettingsModal
        isOpen={isCacheSettingsOpen}
        onClose={() => setIsCacheSettingsOpen(false)}
        productsCount={products.length}
        projectsCount={MOCK_PROJECTS.length}
        ordersCount={orders.length}
        onClearAllCache={handleClearAllCache}
        onForceRefreshCatalog={handleForceRefreshCatalog}
      />

      {/* Sitemap & SEO Index Modal */}
      <SitemapModal
        isOpen={isSitemapOpen}
        onClose={() => setIsSitemapOpen(false)}
        products={products}
        projects={MOCK_PROJECTS}
      />

      {/* System Diagnostics & Error Logs Modal */}
      <ErrorLogModal
        isOpen={isErrorLogOpen}
        onClose={() => setIsErrorLogOpen(false)}
      />

      {/* Supabase Connection & Setup Guide Modal */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        products={products}
        projects={projects}
      />

      {/* AI Project Finder Modal */}
      <ProjectFinderModal
        isOpen={isFinderOpen}
        onClose={() => setIsFinderOpen(false)}
        onSelectRecommendedProject={handleSelectRecommendedProject}
      />

      {/* Shopping Cart & Razorpay Modal */}
      <CartCheckoutModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onRemoveItem={(prodId) => setCartItems(cartItems.filter((i) => i.product.id !== prodId))}
        onClearCart={() => setCartItems([])}
        userProfile={userProfile}
        onPlaceOrder={handlePlaceOrder}
        onPlaceOrders={handlePlaceOrders}
        onUpdateQuantity={handleUpdateCartQuantity}
        onOpenSupport={handleOpenSupport}
        onCancelOrder={handleCancelOrder}
        onOpenBuyerLogin={handleOpenBuyerLogin}
        onUpdateProfile={handleUpdateProfile}
        onTrackOrder={() => {
          setIsCartOpen(false);
          setProfileInitialTab('orders');
          setIsProfileOpen(true);
        }}
      />

      {/* Dedicated Buyer Login & Registration Modal */}
      <BuyerLoginModal
        isOpen={isBuyerLoginOpen}
        onClose={() => {
          setIsBuyerLoginOpen(false);
          setPendingAuthAction(null);
        }}
        userProfile={userProfile}
        onLoginSuccess={(updatedProfile) => {
          handleUpdateProfile(updatedProfile);
          setIsBuyerLoginOpen(false);
          if (pendingAuthAction) {
            if (pendingAuthAction.type === 'addToCart' && pendingAuthAction.product) {
              const prod = pendingAuthAction.product;
              const qty = pendingAuthAction.quantity || 1;
              setCartItems((prev) => {
                const existing = prev.find((i) => i.product.id === prod.id);
                if (existing) {
                  return prev.map((i) => (i.product.id === prod.id ? { ...i, quantity: i.quantity + qty } : i));
                }
                return [...prev, { product: prod, quantity: qty }];
              });
            } else if (pendingAuthAction.type === 'buyNow' && pendingAuthAction.product) {
              const prod = pendingAuthAction.product;
              const qty = pendingAuthAction.quantity || 1;
              setCartItems((prev) => {
                const existing = prev.find((i) => i.product.id === prod.id);
                if (existing) {
                  return prev.map((i) => (i.product.id === prod.id ? { ...i, quantity: i.quantity + qty } : i));
                }
                return [...prev, { product: prod, quantity: qty }];
              });
              setIsCartOpen(true);
            } else if (pendingAuthAction.type === 'addBom' && pendingAuthAction.items) {
              pendingAuthAction.items.forEach((item) => {
                setCartItems((prev) => {
                  const existing = prev.find((i) => i.product.id === item.product.id);
                  if (existing) {
                    return prev.map((i) => (i.product.id === item.product.id ? { ...i, quantity: i.quantity + item.quantity } : i));
                  }
                  return [...prev, { product: item.product, quantity: item.quantity }];
                });
              });
              setIsCartOpen(true);
            }
            setPendingAuthAction(null);
          } else if (cartItems.length > 0) {
            setIsCartOpen(true);
          }
        }}
        contextualMessage={buyerLoginMessage}
        onContinueAsGuest={() => {
          setIsBuyerLoginOpen(false);
          setPendingAuthAction(null);
          if (cartItems.length > 0) {
            setIsCartOpen(true);
          }
        }}
      />

      {/* Dedicated Store Owner & Admin Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onAdminLoginSuccess={() => {
          handleAdminLoginSuccess();
          setIsAdminLoginOpen(false);
        }}
        contextualMessage={adminLoginMessage}
      />

      {/* College Store Owner & Admin Price / Inventory Modal */}
      <AdminInventoryModal
        isOpen={isAdminInventoryOpen}
        onClose={() => setIsAdminInventoryOpen(false)}
        products={products}
        onUpdateProduct={handleUpdateProduct}
        onAddProduct={handleAddProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetProducts={handleResetProducts}
        orders={orders}
        ordersSyncError={ordersSyncError}
        isRefreshingOrders={isRefreshingOrders}
        onRefreshOrders={refreshOrdersFromFirestore}
        registeredUsers={allRegisteredUsers}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onUpdateOrderDeliveryEta={handleUpdateOrderDeliveryEta}
        onUpdateReturnStatus={handleUpdateReturnStatus}
        onDeleteOrder={handleDeleteOrder}
        onAdminLogout={handleAdminLogout}
        projects={projects}
        onUpdateProject={handleUpdateProject}
        onAddProject={handleAddProject}
        onDeleteProject={handleDeleteProject}
        notifications={notifications}
        onSendNotification={sendNotificationToFirestore}
        onDeleteNotification={deleteNotificationFromFirestore}
      />

      {/* Buyer Account & College Profile Modal */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        initialTab={profileInitialTab}
        userProfile={userProfile}
        onUpdateProfile={handleUpdateProfile}
        studentOrders={buyerOrders}
        userRole={userRole}
        setUserRole={setUserRole}
        onOpenAdminInventory={() => {
          setIsProfileOpen(false);
          handleOpenAdminDashboard();
        }}
        onCancelOrder={handleCancelOrder}
        onRequestReturn={handleRequestReturn}
        onUpdateOrderAddress={handleUpdateOrderAddress}
        onReorder={handleReorderItems}
        onOpenSupport={handleOpenSupport}
        onOpenWatchlist={() => setIsWatchlistOpen(true)}
      />

      {/* Contact Support & Ticket Modal */}
      <ContactSupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
        orders={orders}
        initialOrderId={supportTargetOrderId}
        initialProductName={supportTargetItemName}
        userProfile={userProfile}
      />

      {/* Saved Watchlist Modal */}
      <WatchlistModal
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
        watchlistProjectIds={watchlistProjectIds}
        watchlistProductIds={watchlistProductIds}
        projects={MOCK_PROJECTS}
        products={products}
        onToggleWatchlistProject={handleToggleWatchlistProject}
        onToggleWatchlistProduct={handleToggleWatchlistProduct}
        onSelectProject={(p) => setSelectedProject(p)}
        onAddToCart={(prod) => handleAddToCart(prod, 1)}
        onAddProjectKitToCart={handleAddProjectKitToCart}
        onClearWatchlist={handleClearWatchlist}
        onNavigateToTab={(tab) => {
          setActiveTab(tab);
          setSelectedProject(null);
        }}
      />

      {/* Firebase Hosting & Cloud Storage Guide Modal */}
      <FirebaseHostingModal
        isOpen={isFirebaseHostingOpen}
        onClose={() => setIsFirebaseHostingOpen(false)}
      />

      {/* Local AI Workbench Drawer */}
      <LocalAiAssistant
        isOpen={isLocalAiOpen}
        onClose={() => setIsLocalAiOpen(false)}
        products={products}
        projects={projects}
        ownedProductIds={ownedProductIds}
        onAddToCart={handleAddToCart}
        onSelectProduct={(prod) => {
          setSelectedProject(null);
          setSelectedProduct(prod);
        }}
        onSelectProject={(proj) => {
          setSelectedProduct(null);
          setSelectedProject(proj);
        }}
        initialPrompt={localAiInitialPrompt}
        onClearInitialPrompt={() => setLocalAiInitialPrompt(null)}
        onStatusChange={setLocalAiStatus}
      />

      {/* Bottom Right Floating Inception AI Button & Speech Bubble (auto-hides near footer so links stay clickable) */}
      <div
        id="floating-ai-finder-container"
        className={`fixed right-3 sm:right-5 z-40 flex flex-col items-end group max-w-[calc(100vw-1.5rem)] transition-all duration-300 ${
          !cookiePreferences.hasConsented
            ? 'bottom-28 sm:bottom-32 md:bottom-24'
            : 'bottom-3 sm:bottom-5'
        } ${
          isNearFooter
            ? 'opacity-0 translate-y-3 pointer-events-none'
            : 'opacity-100 translate-y-0'
        }`}
        aria-hidden={isNearFooter}
      >
        {/* Dismissible Message Speech Bubble Popup */}
        {!isAiBubbleDismissed && (
          <div
            id="floating-ai-finder-bubble"
            onClick={() => handleOpenLocalAi()}
            className="mb-1.5 max-w-full bg-white dark:bg-[#141821] text-zinc-900 dark:text-zinc-100 text-[10px] font-semibold pl-2.5 pr-1.5 py-1 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-700 cursor-pointer hover:border-amber-500/50 dark:hover:border-amber-400/50 transition-all flex items-center space-x-1.5 relative z-40"
            title="Got ideas? Explore them here!"
          >
            <Sparkles className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
            <span className="truncate">Got ideas? Explore them here!</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsAiBubbleDismissed(true);
              }}
              aria-label="Dismiss tip"
              className="ml-0.5 w-4 h-4 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 flex items-center justify-center text-[10px] leading-none cursor-pointer shrink-0"
            >
              ×
            </button>
            {/* Speech Bubble Arrow Tail */}
            <div className="absolute -bottom-1 right-5 w-2 h-2 bg-white dark:bg-[#141821] rotate-45 border-r border-b border-zinc-200 dark:border-zinc-700"></div>
          </div>
        )}

        {/* Floating Inception AI Trigger Button (Compact Storefront Theme) */}
        <button
          id="floating-ai-finder-btn"
          onClick={() => handleOpenLocalAi()}
          className="flex items-center space-x-1.5 h-8 px-3 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-semibold text-xs shadow-lg border border-zinc-700 dark:border-amber-300/70 transition-all transform hover:scale-105 active:scale-95 group/btn cursor-pointer"
          title="Open Inception AI Assistant"
          aria-label="Open Inception AI Assistant"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dark:bg-emerald-700 animate-pulse shrink-0" />
          <Sparkles className="w-3.5 h-3.5 text-amber-400 dark:text-zinc-950 transition-transform group-hover/btn:rotate-12" />
          <span className="font-mono font-bold tracking-wide text-[11px]">AI Finder</span>
          <span className="px-1.5 py-0.2 text-[8px] font-mono font-black bg-amber-400 text-zinc-950 dark:bg-zinc-950 dark:text-amber-400 rounded-full uppercase">
            Smart
          </span>
        </button>
      </div>
    </div>
  );
}
