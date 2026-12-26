import React, { useState } from 'react';
import {
  X,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Copy,
  Check,
  Cpu,
  Layers,
  Wrench,
  BookOpen,
  HelpCircle,
  FileText,
  Clock,
  Sparkles,
  Zap,
  Info
} from 'lucide-react';
import { VerifiedComponent } from '../../types';

interface ComponentDetailModalProps {
  component: VerifiedComponent | null;
  onClose: () => void;
  onBookmarkToggle?: (componentId: string) => void;
  isBookmarked?: boolean;
  onSelectRelated?: (componentNameOrPart: string) => void;
  onOpenAssistantForComponent?: (component: VerifiedComponent) => void;
}

export const ComponentDetailModal: React.FC<ComponentDetailModalProps> = ({
  component,
  onClose,
  onBookmarkToggle,
  isBookmarked = false,
  onSelectRelated,
  onOpenAssistantForComponent,
}) => {
  const [activeTab, setActiveTab] = useState<'specs' | 'pinout' | 'wiring' | 'code' | 'troubleshoot' | 'sources'>('specs');
  const [copiedCode, setCopiedCode] = useState(false);

  if (!component) return null;

  const handleCopyCode = () => {
    if (!component.sampleCode) return;
    navigator.clipboard.writeText(component.sampleCode.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-fadeIn">
      <div 
        className="w-full max-w-5xl bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto text-zinc-900 dark:text-zinc-100 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="p-4 sm:p-5 bg-zinc-50 dark:bg-[#090b10] border-b border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-3 shrink-0">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-lg">
                {component.partNumber}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono px-2 py-0.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                {component.manufacturer}
              </span>
              <span className="text-xs text-zinc-700 dark:text-zinc-300 font-mono px-2 py-0.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                {component.category}
              </span>
              {component.verifiedStatus === 'VERIFIED_MANUFACTURER_DATASHEET' ? (
                <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-lg flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                  <span>Verified Datasheet</span>
                </span>
              ) : (
                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-lg flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                  <span>Official Docs</span>
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
              {component.name}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-sans leading-relaxed line-clamp-2">
              {component.shortDescription}
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {onBookmarkToggle && (
              <button
                onClick={() => onBookmarkToggle(component.id)}
                title={isBookmarked ? "Remove Bookmark" : "Save Component"}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400'
                    : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800'
                }`}
              >
                {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              </button>
            )}

            {onOpenAssistantForComponent && (
              <button
                onClick={() => onOpenAssistantForComponent(component)}
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-mono font-semibold uppercase tracking-wider cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-zinc-800 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto px-4 py-2 bg-zinc-100/80 dark:bg-[#0b0e14] border-b border-zinc-200 dark:border-zinc-800 text-xs shrink-0">
          <button
            onClick={() => setActiveTab('specs')}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'specs'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold border border-zinc-200 dark:border-zinc-700 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span>Specifications</span>
          </button>

          <button
            onClick={() => setActiveTab('pinout')}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'pinout'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold border border-zinc-200 dark:border-zinc-700 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Pinout ({component.pinConfiguration?.length || 0} Pins)</span>
          </button>

          <button
            onClick={() => setActiveTab('wiring')}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'wiring'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold border border-zinc-200 dark:border-zinc-700 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Wrench className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Circuit & Wiring</span>
          </button>

          {component.sampleCode && (
            <button
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
                activeTab === 'code'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold border border-zinc-200 dark:border-zinc-700 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Sample Code</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('troubleshoot')}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'troubleshoot'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold border border-zinc-200 dark:border-zinc-700 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
            <span>Troubleshooting</span>
          </button>

          <button
            onClick={() => setActiveTab('sources')}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'sources'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold border border-zinc-200 dark:border-zinc-700 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>Datasheet & Citations</span>
          </button>
        </div>

        {/* Scrollable Tab Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm font-sans">
          
          {/* TAB 1: SPECIFICATIONS */}
          {activeTab === 'specs' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Beginner Friendly Overview Card */}
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <BookOpen className="w-4 h-4" />
                  <span>Beginner-Friendly Explanation</span>
                </div>
                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
                  {component.beginnerExplanation}
                </p>
              </div>

              {/* Working Principle & Physics */}
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <Info className="w-4 h-4" />
                  <span>Working Principle & Physics</span>
                </div>
                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans whitespace-pre-line">
                  {component.operatingPrinciple}
                </p>
              </div>

              {/* TECHNICAL SPECIFICATIONS & OPERATING CONDITIONS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-zinc-700 dark:text-zinc-300 flex items-center space-x-2">
                    <Cpu className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Technical Ratings & Verified Parameters</span>
                  </h3>
                  <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                    Source: Manufacturer Datasheet
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 bg-zinc-50 dark:bg-[#090b10] rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Operating Voltage Range</span>
                    <div className="text-sm font-mono font-bold text-zinc-900 dark:text-white">
                      {component.operatingVoltage || 'Not Specified'}
                    </div>
                  </div>

                  <div className="p-3 bg-zinc-50 dark:bg-[#090b10] rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Supply Voltage Requirements</span>
                    <div className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {component.supplyVoltage || 'Not Specified'}
                    </div>
                  </div>

                  <div className="p-3 bg-zinc-50 dark:bg-[#090b10] rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Operating Current (Typical)</span>
                    <div className="text-sm font-mono font-bold text-zinc-800 dark:text-zinc-200">
                      {component.operatingCurrent || 'Not Specified'}
                    </div>
                  </div>

                  <div className="p-3 bg-zinc-50 dark:bg-[#090b10] rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Communication Interface</span>
                    <div className="text-sm font-mono font-bold text-amber-600 dark:text-amber-400">
                      {component.communicationInterfaces || 'GPIO / Analog / Discrete'}
                    </div>
                  </div>

                  {component.packageTypes && component.packageTypes.length > 0 && (
                    <div className="p-3 bg-zinc-50 dark:bg-[#090b10] rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                      <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Package / Form Factor</span>
                      <div className="text-sm font-mono text-zinc-700 dark:text-zinc-300">
                        {component.packageTypes.join(', ')}
                      </div>
                    </div>
                  )}

                  <div className="p-3 bg-zinc-50 dark:bg-[#090b10] rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Verification Status</span>
                    <div className="text-sm font-mono font-semibold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                      <span>{component.verifiedStatus}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CRITICAL DISTINCTION: RECOMMENDED VS ABSOLUTE MAXIMUM RATINGS */}
              <div className="space-y-3 pt-2">
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-300/70 dark:border-amber-600/30 space-y-3">
                  <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Important: Operating Conditions vs. Absolute Maximum Ratings</span>
                  </div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 font-sans leading-relaxed">
                    Manufacturer datasheets distinguish between <strong className="text-emerald-700 dark:text-emerald-400">Recommended Operating Conditions</strong> (nominal guaranteed performance) and <strong className="text-rose-700 dark:text-rose-400">Absolute Maximum Ratings</strong> (stress limits beyond which permanent physical silicon destruction occurs). Do not operate at absolute maximum ratings.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1">
                    <div className="p-2.5 bg-white dark:bg-black/40 rounded-lg border border-amber-200 dark:border-zinc-800">
                      <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Max Voltage Rating</div>
                      <div className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                        {component.absoluteMaxRatings.maxVoltage || 'See Datasheet'}
                      </div>
                    </div>

                    <div className="p-2.5 bg-white dark:bg-black/40 rounded-lg border border-amber-200 dark:border-zinc-800">
                      <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Max Current Rating</div>
                      <div className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                        {component.absoluteMaxRatings.maxCurrent || 'See Datasheet'}
                      </div>
                    </div>

                    <div className="p-2.5 bg-white dark:bg-black/40 rounded-lg border border-amber-200 dark:border-zinc-800">
                      <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Max Operating Temp</div>
                      <div className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                        {component.absoluteMaxRatings.operatingTemp || '125°C'}
                      </div>
                    </div>

                    <div className="p-2.5 bg-white dark:bg-black/40 rounded-lg border border-amber-200 dark:border-zinc-800">
                      <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Max Power Dissipation</div>
                      <div className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                        {component.absoluteMaxRatings.powerDissipation || 'See Datasheet'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Advantages & Limitations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Key Advantages</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                    {component.advantages.map((adv, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <span className="text-emerald-600 dark:text-emerald-400 mt-0.5">•</span>
                        <span>{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400 flex items-center space-x-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Limitations & Constraints</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                    {component.limitations.map((lim, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <span className="text-amber-600 dark:text-amber-400 mt-0.5">•</span>
                        <span>{lim}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Related Components */}
              {component.relatedComponentIds && component.relatedComponentIds.length > 0 && (
                <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="text-xs font-mono uppercase tracking-wider font-bold text-zinc-700 dark:text-zinc-300">
                    Related & Compatible Components
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {component.relatedComponentIds.map((rel, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSelectRelated && onSelectRelated(rel)}
                        className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white font-mono text-xs cursor-pointer transition-colors"
                      >
                        {rel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: PINOUT */}
          {activeTab === 'pinout' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Verified Pin Configuration & Terminal Functions</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
                    Factual pin designations verified from official {component.manufacturer} technical documentation.
                  </p>
                </div>
                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 px-2 py-0.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                  Total Pins: {component.pinConfiguration?.length || 0}
                </span>
              </div>

              {/* Detailed Verified Pinout Table */}
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-md overflow-hidden bg-zinc-50 dark:bg-[#090b10]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 font-mono text-zinc-500 dark:text-zinc-400 uppercase text-[11px]">
                      <th className="p-3 w-16">Pin #</th>
                      <th className="p-3 w-32">Designation</th>
                      <th className="p-3 w-28">Type</th>
                      <th className="p-3 w-36">Function</th>
                      <th className="p-3">Description & Electrical Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 font-mono">
                    {component.pinConfiguration.map((pin, idx) => (
                      <tr key={idx} className="hover:bg-zinc-100 dark:hover:bg-zinc-900/60 transition-colors">
                        <td className="p-3 font-bold text-amber-600 dark:text-amber-400">
                          {pin.pinNumber}
                        </td>
                        <td className="p-3 font-bold text-zinc-900 dark:text-zinc-100">
                          {pin.pinName}
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-lg text-[10px] uppercase font-bold bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                            {pin.pinType}
                          </span>
                        </td>
                        <td className="p-3 text-zinc-700 dark:text-zinc-300 text-[11px]">
                          {pin.pinFunction}
                        </td>
                        <td className="p-3 text-zinc-700 dark:text-zinc-300 font-sans text-xs">
                          {pin.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: CIRCUIT & WIRING */}
          {activeTab === 'wiring' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Wiring Instructions */}
              <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <Wrench className="w-4 h-4" />
                  <span>Wiring Instructions & Best Practices</span>
                </div>
                <div className="space-y-2 text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
                  {component.wiringInstructions.map((step, idx) => (
                    <div key={idx} className="flex items-start space-x-2">
                      <span className="font-mono text-xs text-amber-600 dark:text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded-lg shrink-0">
                        0{idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Example Circuit Configuration */}
              <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-emerald-600 dark:text-emerald-400">
                  Example Circuit Description
                </h4>
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans whitespace-pre-line">
                  {component.exampleCircuit}
                </p>
              </div>

              {/* Compatible Boards */}
              <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-zinc-700 dark:text-zinc-300">
                  Compatible Microcontrollers & Development Boards
                </h4>
                <div className="flex flex-wrap gap-2">
                  {component.compatibleBoards.map((board, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono text-xs"
                    >
                      {board}
                    </span>
                  ))}
                </div>
              </div>

              {/* Typical Applications */}
              <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-purple-600 dark:text-purple-400">
                  Typical Practical Engineering Applications
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                  {component.typicalApplications.map((app, idx) => (
                    <li key={idx} className="p-2.5 bg-zinc-100 dark:bg-zinc-900/50 rounded border border-zinc-200 dark:border-zinc-800/80 flex items-center space-x-2">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 4: SAMPLE CODE */}
          {activeTab === 'code' && component.sampleCode && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                    <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>{component.sampleCode.title}</span>
                  </h3>
                  <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    Language / Target: {component.sampleCode.language.toUpperCase()}
                  </span>
                </div>

                <button
                  onClick={handleCopyCode}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-mono cursor-pointer transition-colors"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900 dark:bg-[#090b10]">
                <pre className="p-4 text-xs font-mono text-amber-300 overflow-x-auto leading-relaxed whitespace-pre">
                  <code>{component.sampleCode.code}</code>
                </pre>
              </div>
            </div>
          )}

          {/* TAB 5: TROUBLESHOOTING & SAFETY */}
          {activeTab === 'troubleshoot' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Safety Precautions Box */}
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-600/30 space-y-2">
                <div className="flex items-center space-x-2 text-rose-700 dark:text-rose-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Safety Precautions & Handling Hazards</span>
                </div>
                <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300 font-sans">
                  {component.safetyPrecautions.map((safe, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-rose-600 dark:text-rose-400 font-mono text-sm leading-none">•</span>
                      <span>{safe}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Common Mistakes & Troubleshooting */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-zinc-700 dark:text-zinc-300 flex items-center space-x-2">
                  <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Common Student Mistakes & Diagnostic Solutions</span>
                </h4>

                <div className="space-y-3">
                  {component.commonMistakes.map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                      <div className="flex items-center space-x-2 text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                        <span>Mistake:</span>
                        <span className="text-zinc-800 dark:text-zinc-200 font-sans">{item.mistake}</span>
                      </div>
                      {item.cause && (
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 font-sans pl-4">
                          <span className="text-zinc-400 dark:text-zinc-500 font-mono text-[10px] uppercase block">Underlying Cause:</span>
                          <p>{item.cause}</p>
                        </div>
                      )}
                      <div className="text-xs text-zinc-700 dark:text-zinc-300 font-sans pl-4 border-l-2 border-emerald-500/50 space-y-1">
                        <span className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px] uppercase font-bold block">
                          Verified Resolution:
                        </span>
                        <p>{item.fix}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: DATASHEET & SOURCE CITATIONS */}
          {activeTab === 'sources' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Official Datasheet Primary Action */}
              <div className="p-5 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold flex items-center space-x-1.5">
                    <FileText className="w-4 h-4" />
                    <span>Primary Manufacturer Technical Document</span>
                  </div>
                  <h4 className="text-base font-bold text-zinc-900 dark:text-white">
                    {component.partNumber} Official Datasheet
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Direct access to official silicon characterization graphs, AC/DC parameters, and thermal curves.
                  </p>
                </div>

                <a
                  href={component.datasheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-mono font-bold text-xs uppercase tracking-wider transition-colors shrink-0 shadow-md cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Open Datasheet (PDF)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Source Verification Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-zinc-700 dark:text-zinc-300">
                    Source Citations & Reference Portals
                  </h4>
                  <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>Last Verified: {component.lastVerified || 'Active'}</span>
                  </span>
                </div>

                <div className="border border-zinc-200 dark:border-zinc-800 rounded-md overflow-hidden bg-zinc-50 dark:bg-[#090b10]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 font-mono text-zinc-500 dark:text-zinc-400 uppercase text-[11px]">
                        <th className="p-3">Source Portal</th>
                        <th className="p-3">Type</th>
                        <th className="p-3 text-right">Access</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 font-sans">
                      {component.sourceUrls.map((citation, idx) => (
                        <tr key={idx} className="hover:bg-zinc-100 dark:hover:bg-zinc-900/60 transition-colors">
                          <td className="p-3 font-semibold text-zinc-800 dark:text-zinc-200">
                            {citation.label}
                          </td>
                          <td className="p-3 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 uppercase">
                            {citation.sourceType}
                          </td>
                          <td className="p-3 text-right">
                            <a
                              href={citation.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-xs text-amber-600 dark:text-amber-400 hover:text-amber-300 font-mono underline"
                            >
                              <span>Visit</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 bg-zinc-50 dark:bg-[#090b10] border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
          <div className="flex items-center space-x-2 font-mono text-[11px]">
            <span>Part: <strong className="text-zinc-900 dark:text-white">{component.partNumber}</strong></span>
            <span>•</span>
            <span>Level: <strong className="text-amber-600 dark:text-amber-400">{component.learningLevel.toUpperCase()}</strong></span>
          </div>

          <div className="flex items-center space-x-2">
            <a
              href={component.datasheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white border border-zinc-300 dark:border-zinc-700 font-mono text-xs flex items-center space-x-1 transition-colors"
            >
              <span>Datasheet</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-mono text-xs cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
