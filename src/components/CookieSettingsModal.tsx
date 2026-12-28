import React, { useState } from 'react';
import { X, ShieldCheck, Cookie, Save, CheckCircle2 } from 'lucide-react';
import { CookiePreferences } from '../types';

interface CookieSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: CookiePreferences;
  onSavePreferences: (prefs: CookiePreferences) => void;
}

export const CookieSettingsModal: React.FC<CookieSettingsModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onSavePreferences,
}) => {
  const [analytics, setAnalytics] = useState(preferences.analytics);
  const [caching, setCaching] = useState(preferences.cachingPerformance);
  const [marketing, setMarketing] = useState(preferences.marketing);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onSavePreferences({
      essential: true,
      analytics,
      cachingPerformance: caching,
      marketing,
      hasConsented: true,
      updatedAt: new Date().toISOString(),
    });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-xl w-full p-6 text-zinc-900 dark:text-zinc-100 shadow-2xl relative space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-500/15 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-500/30">
              <Cookie className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">Cookie & Privacy Controls</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Manage how data and cache are stored on your device</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#141821] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saved Toast */}
        {savedSuccess && (
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Privacy preferences saved successfully!</span>
          </div>
        )}

        {/* Toggles List */}
        <div className="space-y-4 text-xs">
          
          {/* Essential */}
          <div className="p-3.5 bg-zinc-100 dark:bg-[#141821] border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-zinc-900 dark:text-white">Essential & Session Storage</span>
                <span className="px-1.5 py-0.5 bg-amber-500/15 text-amber-600 dark:text-amber-400 rounded text-[10px] font-bold uppercase">Required</span>
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
                Necessary for cart items, order checkout history, and student profile login state. Cannot be disabled.
              </p>
            </div>
            <div className="shrink-0 mt-1">
              <input type="checkbox" checked disabled className="w-4 h-4 accent-blue-600 cursor-not-allowed" />
            </div>
          </div>

          {/* Performance Caching */}
          <div className="p-3.5 bg-zinc-100 dark:bg-[#141821] border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="font-bold text-zinc-900 dark:text-white">Offline Performance Caching</span>
              <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
                Stores catalog components and project guides locally so the store loads instantly even on weak campus Wi-Fi.
              </p>
            </div>
            <div className="shrink-0 mt-1">
              <input
                type="checkbox"
                checked={caching}
                onChange={(e) => setCaching(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Analytics */}
          <div className="p-3.5 bg-zinc-100 dark:bg-[#141821] border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="font-bold text-zinc-900 dark:text-white">Store Analytics & Search Trends</span>
              <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
                Helps store admins analyze which components are in high demand across engineering departments to restock accurately.
              </p>
            </div>
            <div className="shrink-0 mt-1">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Marketing */}
          <div className="p-3.5 bg-zinc-100 dark:bg-[#141821] border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="font-bold text-zinc-900 dark:text-white">Campus Offers & Discount Notifications</span>
              <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
                Allows displaying personalized student coupon popups and flash discount banners on component kits.
              </p>
            </div>
            <div className="shrink-0 mt-1">
              <input
                type="checkbox"
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-4">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Your settings are saved locally</span>
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 bg-zinc-100 dark:bg-[#141821] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-xs font-semibold rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 text-xs font-bold rounded-xl shadow-lg transition-all flex items-center space-x-1"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Preferences</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
