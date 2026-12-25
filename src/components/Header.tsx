import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, ShoppingBag, Package, Compass, BookOpen, Users, ShieldCheck, CheckCircle2, Settings2, UserCheck, ShieldAlert, User, HelpCircle, Heart, LogIn, Sun, Moon, GraduationCap, Menu, X, ChevronRight, ChevronDown, ExternalLink, GitBranch, Layers, Cpu } from 'lucide-react';
import { UserProfile } from '../types';
import { InceptionLogo } from './InceptionLogo';

interface UserPinAvatarProps {
  userProfile?: UserProfile;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const UserPinAvatar: React.FC<UserPinAvatarProps> = ({ userProfile, size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const sizeClasses = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-10 h-10' : size === 'xl' ? 'w-16 h-16' : 'w-8 h-8';
  const hasPhoto = Boolean(userProfile?.avatarUrl && !imgError);
  const initial = userProfile?.name?.trim()?.charAt(0)?.toUpperCase()
    || userProfile?.email?.trim()?.charAt(0)?.toUpperCase();
  const isLoggedIn = Boolean(userProfile?.isLoggedIn || (userProfile?.email && userProfile.email.includes('@')));

  return (
    <div className={`relative ${sizeClasses} rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 ${className}`}>
      {hasPhoto ? (
        <img
          src={userProfile!.avatarUrl}
          alt={userProfile?.name || 'Account'}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover select-none"
        />
      ) : isLoggedIn && initial ? (
        <span className={`${size === 'sm' ? 'text-[11px]' : 'text-sm'} font-bold select-none`}>
          {initial}
        </span>
      ) : (
        <User className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5'} text-zinc-500 dark:text-zinc-400`} />
      )}
    </div>
  );
};

interface HeaderProps {
  activeTab: 'projects' | 'marketplace' | 'learn';
  setActiveTab: (tab: 'projects' | 'marketplace' | 'learn') => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenFinder: () => void;
  onOpenLocalAi?: () => void;
  localAiOllamaOnline?: boolean;
  userRole: 'student' | 'owner';
  setUserRole: (role: 'student' | 'owner') => void;
  onOpenAdminInventory: () => void;
  userProfile: UserProfile;
  onOpenProfile: () => void;
  onOpenOrders?: () => void;
  activeOrdersCount?: number;
  onOpenBuyerLogin?: (msg?: string) => void;
  onBuyerLogout?: () => void;
  isAdminAuthenticated?: boolean;
  onOpenAdminLogin?: (msg?: string) => void;
  onAdminLogout?: () => void;
  onOpenSupport?: () => void;
  watchlistCount?: number;
  onOpenWatchlist?: () => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  cartCount,
  onOpenCart,
  onOpenFinder,
  onOpenLocalAi,
  localAiOllamaOnline = false,
  userRole,
  setUserRole,
  onOpenAdminInventory,
  userProfile,
  onOpenProfile,
  onOpenOrders,
  activeOrdersCount = 0,
  onOpenBuyerLogin,
  onBuyerLogout,
  isAdminAuthenticated = false,
  onOpenAdminLogin,
  onAdminLogout,
  onOpenSupport,
  watchlistCount = 0,
  onOpenWatchlist,
  theme = 'dark',
  onToggleTheme,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isUserLoggedIn = Boolean(userProfile?.isLoggedIn || (userProfile?.email && userProfile.email.includes('@')));

  // Close lines menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  // Close menu when pressing Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#08090c]/85 backdrop-blur-xl text-zinc-900 dark:text-zinc-100 border-b border-zinc-200 dark:border-zinc-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 py-1.5 gap-2">
          
          {/* Logo & Branding */}
          <div className="cursor-pointer py-1 group shrink-0 min-w-0" onClick={() => setActiveTab('projects')}>
            <InceptionLogo size="lg" />
          </div>

          {/* Core Navigation Tabs (Desktop) */}
          <nav className="hidden md:flex items-center space-x-1 bg-zinc-100 dark:bg-[#11141c] p-1 rounded-lg border border-zinc-200 dark:border-zinc-800/90 shrink-0">
            <button
              onClick={() => setActiveTab('projects')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-amber-500" />
              <span>Discover</span>
            </button>

            <button
              onClick={() => setActiveTab('marketplace')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'marketplace'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-500" />
              <span>Store</span>
            </button>

            <button
              onClick={() => setActiveTab('learn')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'learn'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-emerald-500" />
              <span>Lab Hub</span>
            </button>
          </nav>

          {/* Top Right Actions & User Menu */}
          <div className="flex items-center space-x-2 shrink-0" ref={menuRef}>
            {/* Local AI Pill Trigger */}
            {onOpenLocalAi && (
              <button
                onClick={onOpenLocalAi}
                className="h-8 px-2.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 transition-all flex items-center space-x-1.5 active:scale-95 cursor-pointer"
                title={localAiOllamaOnline ? 'Inception AI (Ollama Connected)' : 'Inception AI (Offline Ready)'}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-soft-pulse" />
                <Cpu className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-xs font-mono font-semibold uppercase tracking-wider">Inception AI</span>
              </button>
            )}

            {/* Theme Quick Toggle */}
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className="hidden sm:flex h-8 w-8 rounded-lg bg-zinc-100 dark:bg-[#11141c] hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 items-center justify-center transition-colors cursor-pointer"
                aria-label="Toggle theme"
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-500" />}
              </button>
            )}
            
            {/* Direct Quick-Access Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative h-8 px-2.5 rounded-lg bg-zinc-100 dark:bg-[#11141c] hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 transition-all flex items-center justify-center space-x-1.5 active:scale-95 cursor-pointer"
              aria-label="View Cart"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-xs font-mono uppercase tracking-wider">Cart</span>
              {cartCount > 0 && (
                <span className="bg-amber-400 text-zinc-950 text-[10px] font-mono font-bold px-1.5 py-0.2 rounded tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Quick Admin Indicator if logged in as Admin */}
            {isAdminAuthenticated && (
              <button
                onClick={onOpenAdminInventory}
                className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono uppercase tracking-wider hover:bg-amber-500/20 transition-all"
                title="Open Admin Dashboard"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                <span>Admin</span>
              </button>
            )}

            {/* USER PIN HOLE PICTURE BUTTON */}
            <div className="relative">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={`h-8 pl-1 pr-2.5 rounded-lg flex items-center justify-center space-x-2 font-mono text-xs border transition-all active:scale-95 cursor-pointer ${
                  isMenuOpen
                    ? 'bg-zinc-200 dark:bg-zinc-800 border-zinc-400 dark:border-zinc-600 text-zinc-900 dark:text-white'
                    : 'bg-zinc-100 dark:bg-[#11141c] hover:bg-zinc-200 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200'
                }`}
                title="Open User Profile & Menu"
                aria-label="Toggle User Profile and Actions Menu"
                aria-expanded={isMenuOpen}
              >
                {/* User Avatar */}
                <UserPinAvatar userProfile={userProfile} size="sm" className="border border-zinc-400 dark:border-zinc-700" />
                
                {/* Buyer Name & Status */}
                <div className="flex items-center space-x-1">
                  <span className="text-xs font-medium max-w-[85px] sm:max-w-[110px] truncate">
                    {isUserLoggedIn && userProfile.name ? userProfile.name.split(' ')[0] : (isUserLoggedIn && userProfile.email ? userProfile.email.split('@')[0] : 'Account')}
                  </span>
                  <ChevronDown className={`w-3 h-3 text-zinc-400 transition-transform duration-200 ${isMenuOpen ? 'rotate-180 text-amber-500' : ''}`} />
                </div>

                {watchlistCount > 0 && !isMenuOpen && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute top-1 right-1" />
                )}
              </button>

              {/* Clean Professional Account Dropdown */}
              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl z-50 overflow-hidden text-zinc-800 dark:text-zinc-200">
                  
                  {/* Top Account Identity Section */}
                  <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 space-y-3">
                    {isUserLoggedIn ? (
                      <>
                        <div className="flex items-center space-x-3">
                          <div className="relative shrink-0">
                            <UserPinAvatar userProfile={userProfile} size="lg" />
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0e1118] absolute bottom-0 right-0" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
                              {userProfile.name || userProfile.email?.split('@')[0] || 'Account'}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                              {userProfile.email}
                            </div>
                            {userProfile.collegeName && (
                              <div className="mt-1">
                                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 truncate block max-w-[160px]">
                                  {userProfile.collegeName}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            onClick={() => {
                              onOpenProfile();
                              setIsMenuOpen(false);
                            }}
                            className="flex-1 py-1.5 px-2.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs font-medium transition-colors cursor-pointer"
                          >
                            My Account
                          </button>
                          <button
                            onClick={() => {
                              if (onOpenBuyerLogin) onOpenBuyerLogin('Switch account');
                              setIsMenuOpen(false);
                            }}
                            className="py-1.5 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                          >
                            Switch
                          </button>
                          {onBuyerLogout && (
                            <button
                              onClick={() => {
                                onBuyerLogout();
                                setIsMenuOpen(false);
                              }}
                              className="py-1.5 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-medium transition-colors cursor-pointer"
                            >
                              Sign out
                            </button>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <UserPinAvatar userProfile={userProfile} size="lg" />
                          <div>
                            <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                              Your Account
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">
                              Track orders & saved items
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (onOpenBuyerLogin) onOpenBuyerLogin('Sign in to your account to track orders and manage your cart.');
                            setIsMenuOpen(false);
                          }}
                          className="w-full py-2 px-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>Sign in</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Navigation Links */}
                  <div className="p-1.5 space-y-0.5">
                    <button
                      onClick={() => {
                        if (onOpenOrders) {
                          onOpenOrders();
                        } else {
                          onOpenProfile();
                        }
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-xs font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer"
                    >
                      <div className="flex items-center space-x-2.5">
                        <Package className="w-4 h-4 text-zinc-400" />
                        <span>Orders & Tracking</span>
                      </div>
                      {activeOrdersCount > 0 ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] font-mono font-semibold tabular-nums">
                          {activeOrdersCount} active
                        </span>
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                      )}
                    </button>

                    <button
                      onClick={() => {
                        onOpenCart();
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-xs font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer"
                    >
                      <div className="flex items-center space-x-2.5">
                        <ShoppingBag className="w-4 h-4 text-zinc-400" />
                        <span>Shopping Cart</span>
                      </div>
                      {cartCount > 0 ? (
                        <span className="text-[11px] font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                          {cartCount}
                        </span>
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                      )}
                    </button>

                    {onOpenWatchlist && (
                      <button
                        onClick={() => {
                          onOpenWatchlist();
                          setIsMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-xs font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer"
                      >
                        <div className="flex items-center space-x-2.5">
                          <Heart className="w-4 h-4 text-zinc-400" />
                          <span>Saved Items</span>
                        </div>
                        {watchlistCount > 0 ? (
                          <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                            {watchlistCount}
                          </span>
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                        )}
                      </button>
                    )}

                    {onOpenSupport && (
                      <button
                        onClick={() => {
                          onOpenSupport();
                          setIsMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-xs font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer"
                      >
                        <div className="flex items-center space-x-2.5">
                          <HelpCircle className="w-4 h-4 text-zinc-400" />
                          <span>Help & Support</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                      </button>
                    )}
                  </div>

                  {/* Secondary Actions */}
                  <div className="p-1.5 border-t border-zinc-200 dark:border-zinc-800 space-y-0.5">
                    {isAdminAuthenticated ? (
                      <button
                        onClick={() => {
                          onOpenAdminInventory();
                          setIsMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-amber-500/10 text-amber-700 dark:text-amber-300 transition-colors text-xs font-medium cursor-pointer"
                      >
                        <div className="flex items-center space-x-2.5">
                          <Settings2 className="w-4 h-4" />
                          <span>Admin Dashboard</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          if (onOpenAdminLogin) onOpenAdminLogin('Sign in with store admin credentials.');
                          setIsMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 transition-colors text-xs font-medium cursor-pointer"
                      >
                        <div className="flex items-center space-x-2.5">
                          <ShieldAlert className="w-4 h-4" />
                          <span>Store Admin</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                      </button>
                    )}

                    {onToggleTheme && (
                      <button
                        onClick={() => onToggleTheme()}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-xs font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer"
                      >
                        <div className="flex items-center space-x-2.5">
                          {theme === 'dark' ? (
                            <Sun className="w-4 h-4 text-zinc-400" />
                          ) : (
                            <Moon className="w-4 h-4 text-zinc-400" />
                          )}
                          <span>Appearance</span>
                        </div>
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {theme === 'dark' ? 'Dark' : 'Light'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Nav Tabs (unified with desktop labels & theme) */}
        <div className="flex md:hidden items-center justify-around py-1.5 border-t border-zinc-200 dark:border-zinc-800/80 gap-1">
          <button
            onClick={() => setActiveTab('projects')}
            className={`flex-1 flex flex-col items-center py-1.5 px-2 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'projects'
                ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Compass className="w-4 h-4 mb-0.5 text-amber-500" />
            <span>Discover</span>
          </button>
          <button
            onClick={() => setActiveTab('marketplace')}
            className={`flex-1 flex flex-col items-center py-1.5 px-2 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'marketplace'
                ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <BookOpen className="w-4 h-4 mb-0.5 text-amber-500" />
            <span>Store</span>
          </button>
          <button
            onClick={() => setActiveTab('learn')}
            className={`flex-1 flex flex-col items-center py-1.5 px-2 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'learn'
                ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <GraduationCap className="w-4 h-4 mb-0.5 text-emerald-500" />
            <span>Lab Hub</span>
          </button>
        </div>
      </div>
    </header>
  );
};

