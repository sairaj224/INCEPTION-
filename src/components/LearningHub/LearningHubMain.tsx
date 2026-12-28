import React, { useState } from 'react';
import {
  BookOpen,
  Award,
  Activity,
  Cpu,
  Wrench,
  X,
  ShieldCheck,
  Layers,
  GraduationCap,
  ArrowLeft,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { LearningPathView } from './LearningPathView';
import { SensorExplorerView } from './SensorExplorerView';
import { MicrocontrollerPinoutView } from './MicrocontrollerPinoutView';
import { PracticalGuidesView } from './PracticalGuidesView';
import { StepByStepTutorialView } from './StepByStepTutorialView';
import { ComponentLibraryView } from './ComponentLibraryView';
import { VideoLesson, Product } from '../../types';
import { VERIFIED_COMPONENTS } from '../../data/componentLibraryData';
import { LEARNING_PATH_STAGES } from '../../data/learningPathData';
import { SENSOR_TOPICS } from '../../data/learningSensorsData';
import { MICROCONTROLLER_BOARDS } from '../../data/learningBoardsData';

interface LearningHubMainProps {
  onBackToDashboard?: () => void;
  onAddToCart?: (product: Product, quantity?: number) => void;
  products?: Product[];
}

type SubTabId = 'components' | 'path' | 'tutorials' | 'sensors' | 'microcontrollers' | 'practical';

export const LearningHubMain: React.FC<LearningHubMainProps> = ({
  onBackToDashboard,
  onAddToCart,
  products = [],
}) => {
  const [activeSubTab, setActiveSubTab] = useState<SubTabId>('components');
  const [activeVideoModal, setActiveVideoModal] = useState<VideoLesson | null>(null);

  const subTabs: Array<{
    id: SubTabId;
    label: string;
    shortDesc: string;
    icon: React.ComponentType<{ className?: string }>;
    badge: string;
    accent: string;
  }> = [
    {
      id: 'components',
      label: 'Component Library',
      shortDesc: 'Verified datasheets & limits',
      icon: Layers,
      badge: `${VERIFIED_COMPONENTS.length} Parts`,
      accent: 'text-amber-500 bg-amber-500/10 border-amber-500/25',
    },
    {
      id: 'path',
      label: 'Learning Path',
      shortDesc: 'Structured mastery track',
      icon: Award,
      badge: `${LEARNING_PATH_STAGES.length} Stages`,
      accent: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25',
    },
    {
      id: 'tutorials',
      label: 'Step-by-Step Lab',
      shortDesc: 'Guided builds & serial sim',
      icon: BookOpen,
      badge: 'Ad-Free',
      accent: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/25',
    },
    {
      id: 'sensors',
      label: 'Sensor Explorer',
      shortDesc: 'Live physics & simulators',
      icon: Activity,
      badge: `${SENSOR_TOPICS.length} Simulators`,
      accent: 'text-violet-500 bg-violet-500/10 border-violet-500/25',
    },
    {
      id: 'microcontrollers',
      label: 'MCU Pinouts',
      shortDesc: 'Interactive SVG diagrams',
      icon: Cpu,
      badge: `${MICROCONTROLLER_BOARDS.length} Boards`,
      accent: 'text-orange-500 bg-orange-500/10 border-orange-500/25',
    },
    {
      id: 'practical',
      label: 'Wiring Checker',
      shortDesc: '3.3V / 5V logic matchmaker',
      icon: Wrench,
      badge: 'Safety Tool',
      accent: 'text-rose-500 bg-rose-500/10 border-rose-500/25',
    },
  ];

  const handleSelectTab = (id: SubTabId) => {
    setActiveSubTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Executive Academy Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#0d1016] pcb-grid-bg hero-spotlight shadow-sm dark:shadow-2xl">
        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              {onBackToDashboard && (
                <button
                  onClick={onBackToDashboard}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[11px] font-mono text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Back to Storefront</span>
                </button>
              )}
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Curriculum</span>
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 shadow-sm">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white leading-tight">
                  Inception Labs Academy
                </h1>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
                  Datasheet references, interactive pinout diagrams, live sensor simulators & guided lab builds.
                </p>
              </div>
            </div>
          </div>

          {/* Right Key Academy Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-white/80 dark:bg-[#090b10]/80 border border-zinc-200 dark:border-zinc-800 backdrop-blur">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Datasheets</div>
              <div className="text-base font-mono font-bold text-zinc-900 dark:text-white tabular-nums">
                {VERIFIED_COMPONENTS.length} Verified
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-white/80 dark:bg-[#090b10]/80 border border-zinc-200 dark:border-zinc-800 backdrop-blur">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Curriculum</div>
              <div className="text-base font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {LEARNING_PATH_STAGES.length} Stages
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-white/80 dark:bg-[#090b10]/80 border border-zinc-200 dark:border-zinc-800 backdrop-blur">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Simulators</div>
              <div className="text-base font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {SENSOR_TOPICS.length} Live Labs
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-white/80 dark:bg-[#090b10]/80 border border-zinc-200 dark:border-zinc-800 backdrop-blur">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Pinout Maps</div>
              <div className="text-base font-mono font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">
                {MICROCONTROLLER_BOARDS.length} Boards
              </div>
            </div>
          </div>
        </div>

        {/* Clean 6-Module Navigation Grid (Zero cramping or clipped labels) */}
        <div className="relative z-10 px-4 sm:px-6 pb-5 pt-2 border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-[#090b10]/60 backdrop-blur">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2">
            {subTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`group text-left p-3 rounded-xl border transition-all duration-150 cursor-pointer flex flex-col justify-between gap-2 ${
                    isActive
                      ? 'bg-white dark:bg-[#141923] border-amber-500 dark:border-amber-400 shadow-md ring-1 ring-amber-500/20'
                      : 'bg-white/70 dark:bg-[#0f131b]/80 border-zinc-200 dark:border-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-white dark:hover:bg-white dark:bg-[#10131a]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${tab.accent}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded font-semibold whitespace-nowrap ${
                        isActive
                          ? 'bg-amber-400/20 text-amber-700 dark:text-amber-300'
                          : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  </div>
                  <div>
                    <div
                      className={`text-xs font-bold leading-snug ${
                        isActive
                          ? 'text-zinc-900 dark:text-white'
                          : 'text-zinc-800 dark:text-zinc-200 group-hover:text-amber-600 dark:group-hover:text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {tab.label}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight mt-0.5 line-clamp-1">
                      {tab.shortDesc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Module Content */}
      <div className="min-w-0">
        {activeSubTab === 'components' && <ComponentLibraryView />}
        {activeSubTab === 'path' && <LearningPathView onOpenVideoModal={(v) => setActiveVideoModal(v)} />}
        {activeSubTab === 'tutorials' && (
          <StepByStepTutorialView onAddToCart={onAddToCart} products={products} />
        )}
        {activeSubTab === 'sensors' && <SensorExplorerView onOpenVideoModal={(v) => setActiveVideoModal(v)} />}
        {activeSubTab === 'microcontrollers' && (
          <MicrocontrollerPinoutView onOpenVideoModal={(v) => setActiveVideoModal(v)} />
        )}
        {activeSubTab === 'practical' && <PracticalGuidesView />}
      </div>

      {/* Video Lesson Modal */}
      {activeVideoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveVideoModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-2xl text-zinc-800 dark:text-zinc-200"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 bg-zinc-50 dark:bg-[#0b0d12] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5 min-w-0">
                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-mono text-[10px] font-bold uppercase tracking-wider shrink-0">
                  {activeVideoModal.category}
                </span>
                <h3 className="font-bold text-zinc-900 dark:text-white text-sm truncate">
                  {activeVideoModal.title}
                </h3>
              </div>

              <button
                onClick={() => setActiveVideoModal(null)}
                className="w-8 h-8 rounded-lg bg-zinc-200/70 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label="Close video"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Video Embed */}
            <div className="p-5 pb-0">
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-zinc-200 dark:border-zinc-800 shadow-inner">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideoModal.youtubeId}?autoplay=1&rel=0`}
                  title={activeVideoModal.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                ></iframe>
              </div>
            </div>

            {/* Metadata & Takeaways */}
            <div className="p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-zinc-500 dark:text-zinc-400 text-[11px] font-mono">
                <span>
                  Instructor / Channel:{' '}
                  <strong className="text-zinc-900 dark:text-zinc-100">{activeVideoModal.channel}</strong>
                </span>
                <span className="inline-flex items-center space-x-1 text-amber-600 dark:text-amber-400 font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{activeVideoModal.duration}</span>
                </span>
              </div>

              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-[#0b0d12] p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
                {activeVideoModal.summary}
              </p>

              {activeVideoModal.keyTakeaways.length > 0 && (
                <div className="space-y-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
                    Key Concept Takeaways
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeVideoModal.keyTakeaways.map((note, i) => (
                      <div
                        key={i}
                        className="flex items-start space-x-2 p-2.5 rounded-lg bg-zinc-50 dark:bg-[#0b0d12] border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-700 dark:text-zinc-300"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-zinc-50 dark:bg-[#0b0d12] border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
              <button
                onClick={() => setActiveVideoModal(null)}
                className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white dark:bg-[#0e1118] text-white dark:text-zinc-950 font-mono text-xs font-semibold transition-colors cursor-pointer"
              >
                Close Lesson
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
