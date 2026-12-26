import React from 'react';
import { InceptionLogo } from './InceptionLogo';

interface FooterProps {
  onOpenLegalTerms: () => void;
  onOpenLegalPrivacy: () => void;
  onOpenCookieSettings: () => void;
  onOpenCacheSettings?: () => void;
  onOpenSitemap?: () => void;
  onOpenErrorLogs?: () => void;
  onOpenAdminInventory?: () => void;
  isAdminAuthenticated?: boolean;
  onOpenSupabaseModal?: () => void;
  onOpenFirebaseHosting?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenLegalTerms,
  onOpenLegalPrivacy,
  onOpenCookieSettings,
  onOpenAdminInventory,
  isAdminAuthenticated = false,
}) => {
  return (
    <footer className="mt-16 bg-zinc-100/80 dark:bg-[#08090c] border-t border-zinc-200 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-400 text-xs py-8 px-4 sm:px-6 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        {/* Brand & tagline */}
        <div className="space-y-2 max-w-sm">
          <InceptionLogo size="sm" showSubtitle={false} showVersion={false} />
          <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">
            Verified electronics components, microcontrollers, and project kits.
          </p>
        </div>

        {/* Clean minimal links & copyright */}
        <div className="flex flex-col sm:items-end gap-2">
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            <button
              onClick={onOpenLegalTerms}
              className="hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Terms
            </button>
            <button
              onClick={onOpenLegalPrivacy}
              className="hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Privacy
            </button>
            <button
              onClick={onOpenCookieSettings}
              className="hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Cookies
            </button>
            {onOpenAdminInventory && (
              <button
                onClick={onOpenAdminInventory}
                className="hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                {isAdminAuthenticated ? 'Seller Dashboard' : 'Seller Login'}
              </button>
            )}
          </div>
          <p className="text-[11px] text-zinc-500 font-mono">
            © {new Date().getFullYear()} Inception Labs. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
