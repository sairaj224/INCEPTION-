import React, { useState } from 'react';
import { BookOpen, Award, Activity, Cpu, Video, Wrench, X, Sparkles, Compass, ShieldCheck, Layers } from 'lucide-react';
import { LearningPathView } from './LearningPathView';
import { SensorExplorerView } from './SensorExplorerView';
import { MicrocontrollerPinoutView } from './MicrocontrollerPinoutView';
import { PracticalGuidesView } from './PracticalGuidesView';
import { StepByStepTutorialView } from './StepByStepTutorialView';
import { ComponentLibraryView } from './ComponentLibraryView';
import { VideoLesson, Product } from '../../types';

interface LearningHubMainProps {
  onBackToDashboard?: () => void;
  onAddToCart?: (product: Product, quantity?: number) => void;
  products?: Product[];
}

export const LearningHubMain: React.FC<LearningHubMainProps> = ({
  onBackToDashboard,
  onAddToCart,
  products = [],
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'components' | 'path' | 'tutorials' | 'sensors' | 'microcontrollers' | 'practical'>('components');
  const [activeVideoModal, setActiveVideoModal] = useState<VideoLesson | null>(null);

  const subTabs = [
    { id: 'components', label: 'Component Library & Datasheets', icon: Layers, badge: 'Verified DB' },
    { id: 'path', label: 'Learning Path', icon: Award, badge: '7 Stages' },
    { id: 'tutorials', label: 'Step-by-Step Guides', icon: BookOpen, badge: 'Ad-Free Lab' },
    { id: 'sensors', label: 'Sensor Explorer', icon: Activity, badge: 'Live Sim' },
    { id: 'microcontrollers', label: 'Microcontrollers & Pinouts', icon: Cpu, badge: 'Interactive' },
    { id: 'practical', label: 'Wiring & Logic Checker', icon: Wrench, badge: 'Matchmaker' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn">
      
      {/* Top Learning Hub Navigation Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-lg bg-[#121212] border border-neutral-800 text-neutral-100 tactile-surface">
        
        {/* Title & Badge */}
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-md bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 shrink-0 shadow-inner">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-neutral-100 tracking-tight">
                InspectionLabs Learning Hub
              </h1>
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified Curriculum</span>
              </span>
            </div>
            <p className="text-xs text-neutral-400 font-sans leading-relaxed">
              Interactive electronics tutorials, sensor physics, microcontroller pinouts & breadboard wiring guides
            </p>
          </div>
        </div>

        {/* Sub-Tab Navigation Switcher */}
        <div className="flex items-center space-x-1 overflow-x-auto p-1 bg-[#0a0a0a] rounded-md border border-neutral-800 text-xs">
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveSubTab(tab.id as any);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  isActive
                    ? 'bg-neutral-800 text-neutral-100 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] font-semibold'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-neutral-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Sub-Tab View Content */}
      <div>
        {activeSubTab === 'components' && <ComponentLibraryView />}
        {activeSubTab === 'path' && <LearningPathView onOpenVideoModal={(v) => setActiveVideoModal(v)} />}
        {activeSubTab === 'tutorials' && (
          <StepByStepTutorialView onAddToCart={onAddToCart} products={products} />
        )}
        {activeSubTab === 'sensors' && <SensorExplorerView onOpenVideoModal={(v) => setActiveVideoModal(v)} />}
        {activeSubTab === 'microcontrollers' && <MicrocontrollerPinoutView onOpenVideoModal={(v) => setActiveVideoModal(v)} />}
        {activeSubTab === 'practical' && <PracticalGuidesView />}
      </div>

      {/* Video Modal Player */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
          <div className="w-full max-w-3xl bg-[#121212] border border-neutral-800 rounded-lg overflow-hidden shadow-2xl space-y-4 text-neutral-200 tactile-surface">
            
            {/* Modal Header */}
            <div className="p-4 bg-[#0a0a0a] border-b border-neutral-800 flex items-center justify-between">
              <div className="flex items-center space-x-2 truncate">
                <span className="px-2 py-0.5 rounded-sm bg-amber-400/10 text-amber-400 border border-amber-400/20 font-mono text-[10px] font-bold uppercase tracking-wider">
                  {activeVideoModal.category}
                </span>
                <h3 className="font-bold text-neutral-100 text-xs sm:text-sm truncate">
                  {activeVideoModal.title}
                </h3>
              </div>

              <button
                onClick={() => setActiveVideoModal(null)}
                className="w-8 h-8 rounded-sm bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors border border-neutral-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Video Responsive Embed */}
            <div className="px-4 sm:px-6">
              <div className="relative aspect-video w-full rounded-md overflow-hidden bg-black shadow-inner border border-neutral-800">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideoModal.youtubeId}?autoplay=1&rel=0`}
                  title={activeVideoModal.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                ></iframe>
              </div>
            </div>

            {/* Video Metadata & Takeaway Notes */}
            <div className="p-4 sm:p-6 space-y-3 pt-0 text-xs">
              <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono">
                <span>Channel: <strong className="text-neutral-200">{activeVideoModal.channel}</strong></span>
                <span>Duration: <strong className="text-amber-400 font-mono">{activeVideoModal.duration}</strong></span>
              </div>

              <p className="text-neutral-300 leading-relaxed bg-[#0a0a0a] p-3 rounded-md border border-neutral-800 font-sans">
                {activeVideoModal.summary}
              </p>

              {activeVideoModal.keyTakeaways.length > 0 && (
                <div className="space-y-1.5">
                  <span className="font-mono text-xs uppercase tracking-wider text-amber-400 font-bold">
                    Key Concept Takeaways:
                  </span>
                  <ul className="list-disc pl-5 space-y-1 text-neutral-300 text-[11px]">
                    {activeVideoModal.keyTakeaways.map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-[#0a0a0a] border-t border-neutral-800 flex justify-end">
              <button
                onClick={() => setActiveVideoModal(null)}
                className="px-4 py-2 rounded-sm bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer"
              >
                Close Video Lesson
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
