import React from 'react';
import { Shield, Cookie, FileText, Globe, Bug, GitBranch, RefreshCw } from 'lucide-react';
import { InceptionLogo } from './InceptionLogo';

interface FooterProps {
  onOpenLegalTerms: () => void;
  onOpenLegalPrivacy: () => void;
  onOpenCookieSettings: () => void;
  onOpenCacheSettings: () => void;
  onOpenSitemap?: () => void;
  onOpenErrorLogs?: () => void;
  onOpenAdminInventory?: () => void;
  isAdminAuthenticated?: boolean;
  onOpenSupabaseModal?: () => void;
  onOpenFirebaseHosting?: () => void;
  onOpenFlowchart?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenLegalTerms,
  onOpenLegalPrivacy,
  onOpenCookieSettings,
  onOpenCacheSettings,
  onOpenSitemap,
  onOpenErrorLogs,
  onOpenFirebaseHosting,
  onOpenSupabaseModal,
  onOpenFlowchart,
}) => {
  return (
    <footer className="mt-16 bg-[#0a0a0a] border-t border-neutral-800 text-neutral-400 font-mono text-xs py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-neutral-800/80">
          
          {/* Col 1: Store Branding & Node Status */}
          <div className="space-y-3 md:col-span-1">
            <div>
              <InceptionLogo size="md" showSubtitle={false} showVersion={false} />
            </div>
            <p className="text-neutral-400 text-xs font-sans leading-relaxed">
              Campus Electronics & Microcontroller Hardware Lab Store. Verified components, modular BOMs & hostel dispatch.
            </p>
            <div className="pt-1">
              <button
                onClick={onOpenCacheSettings}
                className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 rounded-sm border border-neutral-800 text-[11px] font-mono transition-all cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>Storage Cached & Bench Ready</span>
              </button>
            </div>
          </div>

          {/* Col 2: Legal & Store Governance */}
          <div className="space-y-2">
            <h4 className="text-neutral-200 font-semibold text-xs uppercase tracking-widest">
              Governance & Policies
            </h4>
            <ul className="space-y-1.5 text-[11px] text-neutral-400">
              <li>
                <button
                  onClick={onOpenLegalTerms}
                  className="hover:text-amber-400 transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <FileText className="w-3 h-3 text-neutral-500" />
                  <span>Terms of Procurement</span>
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenLegalPrivacy}
                  className="hover:text-amber-400 transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <Shield className="w-3 h-3 text-neutral-500" />
                  <span>Privacy Notice</span>
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenCookieSettings}
                  className="hover:text-amber-400 transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <Cookie className="w-3 h-3 text-neutral-500" />
                  <span>Cookie Controls</span>
                </button>
              </li>
              {onOpenSitemap && (
                <li>
                  <button
                    onClick={onOpenSitemap}
                    className="hover:text-amber-400 transition-colors flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Globe className="w-3 h-3 text-neutral-500" />
                    <span>Catalog Sitemap & SEO</span>
                  </button>
                </li>
              )}
              {onOpenFlowchart && (
                <li>
                  <button
                    onClick={onOpenFlowchart}
                    className="hover:text-amber-400 transition-colors flex items-center space-x-1.5 cursor-pointer"
                  >
                    <GitBranch className="w-3 h-3 text-neutral-500" />
                    <span>State Transition Flowchart</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: Diagnostics & Data Infrastructure */}
          <div className="space-y-2">
            <h4 className="text-neutral-200 font-semibold text-xs uppercase tracking-widest">
              Diagnostics & Infrastructure
            </h4>
            <ul className="space-y-1.5 text-[11px] text-neutral-400">
              <li>
                <button
                  onClick={onOpenCacheSettings}
                  className="hover:text-amber-400 transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3 text-neutral-500" />
                  <span>Cache Diagnostics & Sync</span>
                </button>
              </li>
              {onOpenErrorLogs && (
                <li>
                  <button
                    onClick={onOpenErrorLogs}
                    className="hover:text-amber-400 transition-colors flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Bug className="w-3 h-3 text-neutral-500" />
                    <span>Telemetry & Diagnostics</span>
                  </button>
                </li>
              )}
              <li className="text-neutral-500">
                <span>Node: IIT Bombay / Hostels</span>
              </li>
              <li className="text-neutral-500">
                <span>Database: Firestore Verified</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-500 gap-2 font-mono">
          <div>
            © {new Date().getFullYear()} Inception Labs. All rights reserved.
          </div>
          <div className="flex items-center space-x-3 text-neutral-400">
            <button onClick={onOpenLegalTerms} className="hover:text-neutral-200">Terms</button>
            <span>/</span>
            <button onClick={onOpenLegalPrivacy} className="hover:text-neutral-200">Privacy</button>
            <span>/</span>
            <button onClick={onOpenCookieSettings} className="hover:text-neutral-200">Cookies</button>
            <span>/</span>
            <button onClick={onOpenCacheSettings} className="hover:text-neutral-200">Cache</button>
            {onOpenFirebaseHosting && (
              <>
                <span>/</span>
                <button onClick={onOpenFirebaseHosting} className="hover:text-amber-400 text-neutral-300">
                  Firebase Hosting
                </button>
              </>
            )}
            {onOpenSupabaseModal && (
              <>
                <span>/</span>
                <button onClick={onOpenSupabaseModal} className="hover:text-amber-400 text-neutral-300">
                  Supabase Integration
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
};
