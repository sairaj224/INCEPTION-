import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Terminal,
  Activity,
  Heart,
  Thermometer,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  ChevronUp,
  Cpu,
  Layers,
  ShoppingBag,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  FileCode,
  Download,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { TutorialGuide, Product } from '../../types';
import { TUTORIAL_GUIDES } from '../../data/learningTutorialsData';

interface StepByStepTutorialViewProps {
  onAddToCart?: (product: Product, quantity?: number) => void;
  products?: Product[];
}

export const StepByStepTutorialView: React.FC<StepByStepTutorialViewProps> = ({
  onAddToCart,
  products = [],
}) => {
  const [selectedTutorialId, setSelectedTutorialId] = useState<string>(TUTORIAL_GUIDES[0].id);
  const [activeCodeTab, setActiveCodeTab] = useState<number>(0);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [isZenMode, setIsZenMode] = useState<boolean>(false);
  const [fontSizeClass, setFontSizeClass] = useState<'text-xs' | 'text-sm'>('text-xs');

  // Interactive Live Serial Monitor & PPG Simulation State
  const [isFingerOnSensor, setIsFingerOnSensor] = useState<boolean>(true);
  const [simulatedBpm, setSimulatedBpm] = useState<number>(76);
  const [simulatedSpo2, setSimulatedSpo2] = useState<number>(99);
  const [autoScrollTerminal, setAutoScrollTerminal] = useState<boolean>(true);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [serialLogs, setSerialLogs] = useState<string[]>([
    '=== InceptionLabs: ESP32 + MAX30102 Workstation Session ===',
    '✓ MAX30102 Sensor detected at I2C address 0x57',
    'Place your index finger on the sensor with steady, gentle pressure...',
    '❤️ Heart Rate: 74 BPM | Instantaneous: 75 BPM | IR: 154230',
    '❤️ Heart Rate: 76 BPM | Instantaneous: 77 BPM | IR: 155100',
    '🫁 Oxygen Saturation (SpO2): 99 % | Status: VALID',
    '🌡️ Fingertip Temperature: 34.82 °C | 94.68 °F',
  ]);
  const [isSerialStreaming, setIsSerialStreaming] = useState<boolean>(true);
  const terminalLogsContainerRef = useRef<HTMLDivElement>(null);

  const activeTutorial =
    TUTORIAL_GUIDES.find((t) => t.id === selectedTutorialId) || TUTORIAL_GUIDES[0];

  const currentSnippet = activeTutorial.codeSnippets[activeCodeTab] || activeTutorial.codeSnippets[0];

  // Listen to window scroll to show Back to Top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToSection = (e: React.MouseEvent, sectionId: string) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 90;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  // Auto-generate serial stream when streaming is active
  useEffect(() => {
    if (!isSerialStreaming) return;

    const interval = setInterval(() => {
      setSerialLogs((prev) => {
        const next = [...prev];
        if (next.length > 50) next.shift();

        if (!isFingerOnSensor) {
          next.push(`⚠️ Waiting for finger... (IR amplitude: ${Math.floor(1100 + Math.random() * 300)})`);
        } else {
          const jitterBpm = Math.max(50, Math.min(160, Math.round(simulatedBpm + (Math.random() * 4 - 2))));
          const jitterIR = Math.floor(154000 + Math.random() * 1800);
          if (activeCodeTab === 1) {
            next.push(`🫁 Oxygen Saturation (SpO2): ${simulatedSpo2}% | Heart Rate: ${jitterBpm} BPM [Status: VALID]`);
          } else if (activeCodeTab === 2) {
            const temp = (34.75 + Math.random() * 0.15).toFixed(2);
            const tempF = (parseFloat(temp) * 1.8 + 32).toFixed(2);
            next.push(`🌡️ Fingertip Temperature: ${temp} °C | ${tempF} °F`);
          } else {
            next.push(`❤️ Heart Rate: ${jitterBpm} BPM | Instantaneous: ${jitterBpm} BPM | IR: ${jitterIR}`);
          }
        }
        return next;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [isSerialStreaming, isFingerOnSensor, simulatedBpm, simulatedSpo2, activeCodeTab]);

  // Terminal internal scroll only - NEVER scrolls the browser window
  useEffect(() => {
    if (autoScrollTerminal && terminalLogsContainerRef.current) {
      terminalLogsContainerRef.current.scrollTop = terminalLogsContainerRef.current.scrollHeight;
    }
  }, [serialLogs, autoScrollTerminal]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadIno = (filename: string, code: string) => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddStoreProduct = (storeId?: string) => {
    if (!storeId || !onAddToCart) return;
    const match = products.find((p) => p.id === storeId);
    if (match) {
      onAddToCart(match, 1);
    }
  };

  return (
    <div className={`space-y-6 animate-fadeIn ${isZenMode ? 'max-w-5xl mx-auto' : ''}`}>
      
      {/* Top Banner / Breadcrumb & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 tactile-surface">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-[11px] font-mono uppercase tracking-wider">
            <span className="text-zinc-500 dark:text-zinc-400">Learning Hub</span>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-amber-600 dark:text-amber-400 font-bold">Step-by-Step Guides</span>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Clean Ad-Free Lab Edition</span>
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
            Practical Hardware Tutorials & Code Walkthroughs
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
            Engineered specifically for electronics students: zero advertisements, clean typography, interactive simulation, and working Arduino code.
          </p>
        </div>

        {/* View Controls & Tutorial Switcher */}
        <div className="flex items-center space-x-2 self-start sm:self-center shrink-0">
          <select
            value={selectedTutorialId}
            onChange={(e) => {
              setSelectedTutorialId(e.target.value);
              setActiveCodeTab(0);
            }}
            aria-label="Select hardware tutorial"
            className="p-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-sm text-xs text-zinc-800 dark:text-zinc-200 font-mono focus:outline-none focus:border-amber-400 cursor-pointer shadow-inner"
          >
            {TUTORIAL_GUIDES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title.slice(0, 48)}...
              </option>
            ))}
          </select>

          {/* Reader Mode Toggle */}
          <button
            onClick={() => setIsZenMode(!isZenMode)}
            title={isZenMode ? 'Exit Reader Mode' : 'Enter Distraction-Free Reader Mode'}
            className="p-2 rounded-sm bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-[#141821] text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-all border border-zinc-200 dark:border-zinc-800 cursor-pointer"
          >
            {isZenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Tutorial Layout Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Sticky Table of Contents (Desktop Sidebar) */}
        {!isZenMode && (
          <div className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
            <div className="p-4 rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 space-y-3 tactile-surface">
              <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-bold">
                <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Table of Contents</span>
              </div>
              <nav className="space-y-1 text-xs">
                {activeTutorial.tableOfContents.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => handleJumpToSection(e, item.id)}
                    className="w-full text-left block px-2.5 py-1.5 rounded-sm text-zinc-500 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white dark:hover:bg-[#0e1118] transition-colors truncate cursor-pointer font-sans"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 font-mono">
                <div className="flex items-center justify-between">
                  <span>Target Board:</span>
                  <strong className="text-zinc-800 dark:text-zinc-200">{activeTutorial.boardTarget}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Target Sensor:</span>
                  <strong className="text-amber-600 dark:text-amber-400">{activeTutorial.sensorTarget}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Difficulty:</span>
                  <span className="px-1.5 py-0.5 rounded-xs bg-amber-400/10 text-amber-600 dark:text-amber-400 border border-amber-400/20 font-bold text-[10px]">
                    {activeTutorial.difficulty}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Estimated Time:</span>
                  <span className="text-zinc-600 dark:text-zinc-300">{activeTutorial.timeCommitment}</span>
                </div>
              </div>
            </div>

            {/* Inception Ad-Free Guarantee */}
            <div className="p-3.5 rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-300 space-y-1.5 tactile-surface">
              <div className="flex items-center space-x-1.5 font-mono uppercase tracking-wider font-bold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Ad-Free Reading</span>
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                Unlike external hobby blogs, this tutorial contains zero banner ads, tracking cookies, or sponsored popups.
              </p>
            </div>
          </div>
        )}

        {/* Tutorial Content Body */}
        <div className={isZenMode ? 'lg:col-span-12 space-y-6' : 'lg:col-span-9 space-y-6'}>
          
          {/* Article Header Card */}
          <div className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-4 tactile-surface">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-sm bg-white dark:bg-[#0e1118] text-amber-600 dark:text-amber-400 border border-zinc-200 dark:border-zinc-800 font-mono text-[10px] uppercase tracking-wider font-bold">
                {activeTutorial.category}
              </span>
              <span className="px-2 py-0.5 rounded-sm bg-white dark:bg-[#0e1118] text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-mono text-[10px] uppercase tracking-wider font-bold">
                I2C Protocol (0x57)
              </span>
              <span className="px-2 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono text-[10px] uppercase tracking-wider font-bold">
                Ad-Free Tutorial
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight leading-tight">
              {activeTutorial.title}
            </h1>

            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans">
              {activeTutorial.subtitle}
            </p>

            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400 font-mono">
              <span>Published by InceptionLabs • {activeTutorial.publishedDate}</span>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Text size:</span>
                <button
                  onClick={() => setFontSizeClass('text-xs')}
                  className={`px-2 py-0.5 rounded-sm border text-xs font-mono font-bold transition-all cursor-pointer ${
                    fontSizeClass === 'text-xs'
                      ? 'bg-amber-400 text-zinc-950 border-amber-400'
                      : 'bg-white dark:bg-[#0e1118] text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  Standard
                </button>
                <button
                  onClick={() => setFontSizeClass('text-sm')}
                  className={`px-2 py-0.5 rounded-sm border text-xs font-mono font-bold transition-all cursor-pointer ${
                    fontSizeClass === 'text-sm'
                      ? 'bg-amber-400 text-zinc-950 border-amber-400'
                      : 'bg-white dark:bg-[#0e1118] text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  Large
                </button>
              </div>
            </div>
          </div>

          {/* Section 1: Introduction */}
          <section id="intro" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-4 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                01
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Introducing the MAX30102 Pulse Oximeter and Heart Rate Sensor
              </h2>
            </div>

            <p className={`${fontSizeClass} text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans`}>
              {activeTutorial.overview}
            </p>

            {/* Highlight Box */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400 font-mono font-bold text-xs uppercase tracking-wider">
                  <Heart className="w-4 h-4" />
                  <span>Heart Rate (BPM)</span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                  Calculates real-time pulse rate (30 to 220 BPM) by tracking arterial systolic peaks with an IR photodetector.
                </p>
              </div>

              <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-xs uppercase tracking-wider">
                  <Activity className="w-4 h-4" />
                  <span>Oxygen Saturation (SpO2)</span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                  Computes relative absorption of dual 660nm Red and 880nm Infrared wavelengths across 100 rolling frames.
                </p>
              </div>

              <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400 font-mono font-bold text-xs uppercase tracking-wider">
                  <Thermometer className="w-4 h-4" />
                  <span>Die Temperature</span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                  On-chip precision temperature sensor (-40°C to +85°C) calibrated to compensate optical diode thermal shifts.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: How Does it Work? (Photoplethysmography Physics) */}
          <section id="how-it-works" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                02
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                How Does MAX30102 Work? (Photoplethysmography & Dual LEDs)
              </h2>
            </div>

            <p className={`${fontSizeClass} text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans`}>
              {activeTutorial.workingPrinciple.description}
            </p>

            {/* Visual Physics Diagram Card */}
            <div className="p-5 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
                Reflective Optical Photoplethysmography Architecture:
              </span>

              {/* Clean SVG Cross Section Representation */}
              <div className="p-4 rounded-sm bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-full max-w-lg space-y-3">
                  
                  {/* Finger Representation */}
                  <div className="relative py-4 px-6 rounded-md bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm">
                    <span className="font-mono text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold">
                      Human Finger Tissue
                    </span>
                    <div className="mt-2 py-1 px-3 rounded-xs bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-mono text-[11px] font-bold">
                      Arterial Capillary Blood Vessel (Pulsatile Volume)
                    </div>
                  </div>

                  {/* Light Beams & Reflection Arrows */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono py-1">
                    <div className="flex flex-col items-center text-rose-600 dark:text-rose-400">
                      <span className="font-bold">↑ 660nm Red LED</span>
                      <span className="text-[9px] text-zinc-500 dark:text-zinc-400">Absorbed by Deoxyhemoglobin</span>
                    </div>
                    <div className="flex flex-col items-center text-amber-600 dark:text-amber-400">
                      <span className="font-bold">↑ 880nm IR LED</span>
                      <span className="text-[9px] text-zinc-500 dark:text-zinc-400">Absorbed by Oxyhemoglobin</span>
                    </div>
                    <div className="flex flex-col items-center text-emerald-600 dark:text-emerald-400">
                      <span className="font-bold">↓ Reflected Light</span>
                      <span className="text-[9px] text-zinc-500 dark:text-zinc-400">Hits Photodetector</span>
                    </div>
                  </div>

                  {/* MAX30102 Module Surface */}
                  <div className="p-3 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 flex items-center justify-around">
                    <div className="px-3 py-1 rounded-sm bg-white dark:bg-[#0e1118] text-rose-600 dark:text-rose-400 border border-zinc-200 dark:border-zinc-800 text-xs font-mono font-bold">
                      Red LED
                    </div>
                    <div className="px-3 py-1 rounded-sm bg-white dark:bg-[#0e1118] text-amber-600 dark:text-amber-400 border border-zinc-200 dark:border-zinc-800 text-xs font-mono font-bold">
                      IR LED
                    </div>
                    <div className="px-4 py-1 rounded-sm bg-white dark:bg-[#0e1118] text-emerald-600 dark:text-emerald-400 border border-zinc-200 dark:border-zinc-800 text-xs font-mono font-bold">
                      Photodetector
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                  Figure 1: Cross-section showing dual LED emission and optical photodetector absorption curve.
                </p>
              </div>
            </div>

            {/* Scientific Breakdown Points */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                Core Physiological Principles:
              </h3>
              <ul className="space-y-2.5">
                {activeTutorial.workingPrinciple.scienceDetails.map((detail, idx) => (
                  <li key={idx} className="flex items-start space-x-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 font-sans">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Section 3: Required Hardware Components (Clean Store Integration) */}
          <section id="components" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                03
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Required Hardware Components
              </h2>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans leading-relaxed">
              Everything needed to build this lab project. All items are authentic, tested in college IoT labs, and available directly from our student catalog with 1-click cart add:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeTutorial.componentsNeeded.map((comp, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between space-y-3 hover:border-zinc-200 dark:hover:border-zinc-800 transition-all"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 font-sans">
                        {comp.name}
                      </span>
                      {comp.approxPriceInr && (
                        <span className="px-2 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-xs border border-emerald-500/20">
                          ₹{comp.approxPriceInr}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                      {comp.description}
                    </p>
                  </div>

                  {comp.storeProductId && (
                    <button
                      onClick={() => handleAddStoreProduct(comp.storeProductId)}
                      className="w-full py-2 px-3 rounded-sm bg-amber-400 hover:bg-amber-300 text-zinc-950 font-mono text-xs uppercase tracking-wider font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs active:scale-98"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Add to Project Cart (₹{comp.approxPriceInr})</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Wiring the MAX30102 to ESP32 */}
          <section id="wiring" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                04
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Wiring the MAX30102 Sensor to ESP32
              </h2>
            </div>

            <p className={`${fontSizeClass} text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans`}>
              The MAX30102 communicates with the ESP32 using the standard two-wire <strong>I2C serial protocol</strong>. Connect the sensor module to your development board as specified in the reference table below:
            </p>

            {/* Pinout Mapping Table */}
            <div className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-zinc-50 dark:bg-[#090b10] text-zinc-600 dark:text-zinc-300 uppercase tracking-wider font-bold border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="p-3">Pin</th>
                    <th className="p-3">ESP32 DevKit</th>
                    <th className="p-3">ESP32-S3</th>
                    <th className="p-3">Arduino Uno</th>
                    <th className="p-3">Wire Color</th>
                    <th className="p-3">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-[#10131a]">
                  {activeTutorial.pinoutTable.map((row, idx) => (
                    <tr key={idx} className="hover:bg-white dark:hover:bg-[#0e1118] transition-colors">
                      <td className="p-3 font-bold text-amber-600 dark:text-amber-400">{row.pinName}</td>
                      <td className="p-3 text-zinc-800 dark:text-zinc-200 font-semibold">{row.esp32Pin}</td>
                      <td className="p-3 text-zinc-500 dark:text-zinc-400">{row.esp32S3Pin || 'GPIO 8 / 9'}</td>
                      <td className="p-3 text-zinc-500 dark:text-zinc-400">{row.arduinoPin || 'A4 / A5'}</td>
                      <td className="p-3">
                        <span className="inline-flex items-center space-x-1.5 font-sans">
                          <span
                            className="w-2.5 h-2.5 rounded-xs"
                            style={{
                              backgroundColor:
                                row.wireColor.toLowerCase() === 'red'
                                  ? '#ef4444'
                                  : row.wireColor.toLowerCase() === 'black'
                                  ? '#525252'
                                  : row.wireColor.toLowerCase() === 'yellow'
                                  ? '#f59e0b'
                                  : row.wireColor.toLowerCase() === 'blue'
                                  ? '#38bdf8'
                                  : '#a855f7',
                            }}
                          ></span>
                          <span className="font-medium text-zinc-600 dark:text-zinc-300">{row.wireColor}</span>
                        </span>
                      </td>
                      <td className="p-3 text-zinc-500 dark:text-zinc-400 font-sans">{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Wiring Pro-Tips */}
            <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
              <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider block">
                Wiring Checklist & Precautions:
              </span>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-500 dark:text-zinc-400 font-sans">
                {activeTutorial.wiringNotes.map((note, idx) => (
                  <li key={idx} className="leading-relaxed">{note}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Section 5: Installing SparkFun Library */}
          <section id="library-install" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                05
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Installing the SparkFun MAX3010x Library
              </h2>
            </div>

            <p className={`${fontSizeClass} text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans`}>
              We recommend the battle-tested <strong>SparkFun MAX3010x Pulse and Proximity Sensor Library</strong>. It includes advanced digital peak detection and the complete Maxim blood oxygen saturation algorithm out of the box.
            </p>

            {/* Step-by-step Library Manager Card */}
            <div className="p-5 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-4">
              <div className="space-y-3">
                {activeTutorial.librarySetup.instructions.map((step, idx) => (
                  <div key={idx} className="flex items-start space-x-3 text-xs sm:text-sm">
                    <span className="w-6 h-6 rounded-sm bg-white dark:bg-[#0e1118] text-amber-600 dark:text-amber-400 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-300 leading-relaxed pt-0.5 font-sans">{step}</span>
                  </div>
                ))}
              </div>

              {/* Mock Arduino IDE Screenshot Graphic */}
              <div className="p-3.5 rounded-sm bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 space-y-2">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2 text-zinc-500 dark:text-zinc-400">
                  <span>Arduino IDE Library Manager</span>
                  <span className="text-emerald-600 dark:text-emerald-400">Status: Installed (v1.1.2)</span>
                </div>
                <div className="text-zinc-900 dark:text-zinc-100 font-bold">
                  SparkFun MAX3010x Pulse and Proximity Sensor Library by SparkFun
                </div>
                <p className="text-zinc-500 dark:text-zinc-400 text-[10px] font-sans">
                  Library for the MAX30102 Pulse and MAX30105 Particle Breakout. Adapted for DevLab SpO2 calculations.
                </p>
              </div>
            </div>
          </section>

          {/* Section 6, 7, 8: Working Arduino Code Implementation (Interactive Code Viewer) */}
          <section id="code-heart-rate" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                06
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                  Arduino C++ Code Implementations
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
                  Select between Heart Rate (BPM), Blood Oxygen (SpO2), or On-Chip Temperature sketches:
                </p>
              </div>
            </div>

            {/* Code Selector Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              {activeTutorial.codeSnippets.map((snippet, idx) => (
                <button
                  key={snippet.id}
                  onClick={() => setActiveCodeTab(idx)}
                  className={`px-3 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
                    activeCodeTab === idx
                      ? 'bg-amber-400 text-zinc-950 font-bold shadow-xs'
                      : 'bg-white dark:bg-[#0e1118] text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#141821] border border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>{idx + 1}. {snippet.title.split(':')[1]?.trim() || snippet.title}</span>
                </button>
              ))}
            </div>

            {/* Active Code Block */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-zinc-50 dark:bg-[#090b10] rounded-sm border border-zinc-200 dark:border-zinc-800 text-xs">
                <div className="flex items-center space-x-2 font-mono text-zinc-600 dark:text-zinc-300 truncate">
                  <span className="w-2 h-2 rounded-xs bg-emerald-400"></span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">{currentSnippet.filename}</span>
                  <span className="text-zinc-500 dark:text-zinc-400">({currentSnippet.libraries.join(', ')})</span>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => handleCopyCode(currentSnippet.code)}
                    className="px-3 py-1.5 rounded-sm bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-[#141821] text-zinc-800 dark:text-zinc-200 font-mono text-xs uppercase tracking-wider transition-all flex items-center space-x-1.5 cursor-pointer border border-zinc-200 dark:border-zinc-800"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleDownloadIno(currentSnippet.filename, currentSnippet.code)}
                    className="px-3 py-1.5 rounded-sm bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-[#141821] text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-mono text-xs uppercase tracking-wider transition-all flex items-center space-x-1.5 border border-amber-400/30 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .ino</span>
                  </button>
                </div>
              </div>

              {/* Code Pre Container */}
              <div className="relative rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-inner">
                <pre className="p-5 font-mono text-xs text-zinc-800 dark:text-zinc-200 overflow-auto leading-relaxed max-h-[500px]">
                  <code>{currentSnippet.code}</code>
                </pre>
              </div>

              {/* Step-by-Step Code Anatomy Explanation */}
              <div className="p-5 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-4">
                <span className="font-mono font-bold text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-300 block">
                  How This Code Works (Detailed Breakdown):
                </span>
                <div className="space-y-3">
                  {currentSnippet.explanationSteps.map((step, idx) => (
                    <div key={idx} className="p-3.5 rounded-sm bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 space-y-1">
                      <h4 className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">{step.title}</h4>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans">{step.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 7: Setup Configuration Parameters Reference Table */}
          <section id="code-anatomy" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                07
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                MAX30102 Setup Configuration Parameters
              </h2>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans">
              When calling <code className="text-amber-600 dark:text-amber-400 font-mono">particleSensor.setup(ledBrightness, sampleAverage, ledMode, sampleRate, pulseWidth, adcRange)</code>, the optical sensor registers are tuned. Here is what each parameter controls:
            </p>

            <div className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-zinc-50 dark:bg-[#090b10] text-zinc-600 dark:text-zinc-300 uppercase tracking-wider font-bold border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="p-3">Parameter</th>
                    <th className="p-3">Recommended</th>
                    <th className="p-3">Meaning</th>
                    <th className="p-3">Valid Options</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-[#10131a] text-[11px]">
                  <tr className="hover:bg-white dark:hover:bg-[#0e1118] transition-colors">
                    <td className="p-3 text-amber-600 dark:text-amber-400 font-bold">ledBrightness</td>
                    <td className="p-3 text-emerald-600 dark:text-emerald-400">60</td>
                    <td className="p-3 font-sans text-zinc-600 dark:text-zinc-300">LED current power drive (~12mA)</td>
                    <td className="p-3 text-zinc-500 dark:text-zinc-400">0 (Off) to 255 (50mA)</td>
                  </tr>
                  <tr className="hover:bg-white dark:hover:bg-[#0e1118] transition-colors">
                    <td className="p-3 text-amber-600 dark:text-amber-400 font-bold">sampleAverage</td>
                    <td className="p-3 text-emerald-600 dark:text-emerald-400">4</td>
                    <td className="p-3 font-sans text-zinc-600 dark:text-zinc-300">Number of internal samples averaged</td>
                    <td className="p-3 text-zinc-500 dark:text-zinc-400">1, 2, 4, 8, 16, 32</td>
                  </tr>
                  <tr className="hover:bg-white dark:hover:bg-[#0e1118] transition-colors">
                    <td className="p-3 text-amber-600 dark:text-amber-400 font-bold">ledMode</td>
                    <td className="p-3 text-emerald-600 dark:text-emerald-400">2</td>
                    <td className="p-3 font-sans text-zinc-600 dark:text-zinc-300">Active LED channels (Red + Infrared)</td>
                    <td className="p-3 text-zinc-500 dark:text-zinc-400">1 (Red), 2 (Red + IR), 3 (Red+IR+Green)</td>
                  </tr>
                  <tr className="hover:bg-white dark:hover:bg-[#0e1118] transition-colors">
                    <td className="p-3 text-amber-600 dark:text-amber-400 font-bold">sampleRate</td>
                    <td className="p-3 text-emerald-600 dark:text-emerald-400">100</td>
                    <td className="p-3 font-sans text-zinc-600 dark:text-zinc-300">Sampling rate in Hertz (samples/sec)</td>
                    <td className="p-3 text-zinc-500 dark:text-zinc-400">50, 100, 200, 400, 800, 1000, 1600, 3200</td>
                  </tr>
                  <tr className="hover:bg-white dark:hover:bg-[#0e1118] transition-colors">
                    <td className="p-3 text-amber-600 dark:text-amber-400 font-bold">pulseWidth</td>
                    <td className="p-3 text-emerald-600 dark:text-emerald-400">411</td>
                    <td className="p-3 font-sans text-zinc-600 dark:text-zinc-300">LED pulse duration in μs (18-bit resolution)</td>
                    <td className="p-3 text-zinc-500 dark:text-zinc-400">69 (15-bit), 118 (16-bit), 215, 411 (18-bit)</td>
                  </tr>
                  <tr className="hover:bg-white dark:hover:bg-[#0e1118] transition-colors">
                    <td className="p-3 text-amber-600 dark:text-amber-400 font-bold">adcRange</td>
                    <td className="p-3 text-emerald-600 dark:text-emerald-400">4096</td>
                    <td className="p-3 font-sans text-zinc-600 dark:text-zinc-300">Photodetector full-scale sensitivity range</td>
                    <td className="p-3 text-zinc-500 dark:text-zinc-400">2048, 4096, 8192, 16384 counts</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 8: Interactive Demonstration & Live Serial Monitor Simulator */}
          <section id="demo-simulator" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                08
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                  Interactive Live Serial Monitor & PPG Waveform Simulator
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
                  Test and observe how the ESP32 outputs telemetry in real-time before flashing hardware:
                </p>
              </div>
            </div>

            {/* Simulator Controls Bar */}
            <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                
                {/* Finger on Sensor Toggle */}
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setIsFingerOnSensor(!isFingerOnSensor)}
                    className={`px-3 py-1.5 rounded-sm font-mono text-xs uppercase tracking-wider font-bold transition-all flex items-center space-x-2 cursor-pointer shadow-xs ${
                      isFingerOnSensor
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/20'
                    }`}
                  >
                    <Activity className="w-4 h-4" />
                    <span>{isFingerOnSensor ? '✓ Finger Placed' : '✕ No Finger (Sensor Free)'}</span>
                  </button>

                  <button
                    onClick={() => setIsSerialStreaming(!isSerialStreaming)}
                    className="p-1.5 rounded-sm bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-[#141821] text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors border border-zinc-200 dark:border-zinc-800 cursor-pointer"
                    title={isSerialStreaming ? 'Pause Serial Stream' : 'Resume Serial Stream'}
                  >
                    {isSerialStreaming ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={() => setSerialLogs([])}
                    className="p-1.5 rounded-sm bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-[#141821] text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors border border-zinc-200 dark:border-zinc-800 cursor-pointer"
                    title="Clear Terminal Output"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                {/* Live Biometric Readout Badges */}
                <div className="flex items-center space-x-2">
                  <div className="px-2.5 py-1 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 flex items-center space-x-1.5 text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                    <Heart className="w-3.5 h-3.5 animate-pulse" />
                    <span>{isFingerOnSensor ? `${simulatedBpm} BPM` : '-- BPM'}</span>
                  </div>
                  <div className="px-2.5 py-1 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 flex items-center space-x-1.5 text-xs font-mono font-bold text-cyan-700 dark:text-cyan-400">
                    <span>🫁 {isFingerOnSensor ? `${simulatedSpo2}%` : '--%'}</span>
                  </div>
                  <div className="px-2.5 py-1 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 flex items-center space-x-1.5 text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                    <Thermometer className="w-3.5 h-3.5" />
                    <span>{isFingerOnSensor ? '34.8°C' : '--°C'}</span>
                  </div>
                </div>
              </div>

              {/* Slider Tuning Controls */}
              {isFingerOnSensor && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono font-bold text-zinc-600 dark:text-zinc-300">
                      <span>Simulate Heart Rate (BPM):</span>
                      <span className="text-rose-600 dark:text-rose-400">{simulatedBpm} BPM</span>
                    </div>
                    <input
                      type="range"
                      min={55}
                      max={140}
                      value={simulatedBpm}
                      onChange={(e) => setSimulatedBpm(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono font-bold text-zinc-600 dark:text-zinc-300">
                      <span>Simulate Blood Oxygen (SpO2 %):</span>
                      <span className="text-cyan-700 dark:text-cyan-400">{simulatedSpo2} %</span>
                    </div>
                    <input
                      type="range"
                      min={90}
                      max={100}
                      value={simulatedSpo2}
                      onChange={(e) => setSimulatedSpo2(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Embedded Arduino Serial Monitor Window */}
            <div className="rounded-md bg-black border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-inner">
              <div className="bg-zinc-50 dark:bg-[#090b10] px-4 py-2 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <div className="flex items-center space-x-2 font-mono">
                  <Terminal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Arduino Serial Monitor (COM5 / DOIT ESP32 DEVKIT V1)</span>
                </div>
                <div className="flex items-center space-x-3 text-[11px] font-mono">
                  <span className="text-amber-600 dark:text-amber-400 font-bold">115200 baud</span>
                  <button
                    type="button"
                    onClick={() => setAutoScrollTerminal(!autoScrollTerminal)}
                    className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-bold transition-colors cursor-pointer ${
                      autoScrollTerminal
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                        : 'bg-white dark:bg-[#0e1118] text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    Autoscroll: {autoScrollTerminal ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              <div
                ref={terminalLogsContainerRef}
                className="p-4 font-mono text-xs sm:text-[13px] text-emerald-600 dark:text-emerald-400 h-64 overflow-y-auto space-y-1 leading-relaxed bg-black scroll-smooth"
              >
                {serialLogs.map((log, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <span className="text-neutral-600 select-none text-[11px]">
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                    <span
                      className={
                        log.includes('❤️')
                          ? 'text-rose-400 font-bold'
                          : log.includes('🫁')
                          ? 'text-cyan-300 font-bold'
                          : log.includes('⚠️')
                          ? 'text-amber-400'
                          : 'text-emerald-300'
                      }
                    >
                      {log}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 9: Troubleshooting & Pro Tips */}
          <section id="troubleshooting" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                09
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Troubleshooting & Pro Tips
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeTutorial.troubleshootingTips.map((tip, idx) => (
                <div key={idx} className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="flex items-start space-x-2 text-amber-600 dark:text-amber-400 font-mono font-bold text-xs">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{tip.issue}</span>
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1 font-sans">
                    <p><strong className="text-zinc-600 dark:text-zinc-300">Probable Cause:</strong> {tip.cause}</p>
                    <p className="text-zinc-600 dark:text-zinc-300"><strong>How to Fix:</strong> {tip.solution}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Elastic Band Mounting Advice */}
            <div className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 text-xs space-y-2 text-zinc-600 dark:text-zinc-300">
              <div className="flex items-center space-x-2 font-mono uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400">
                <Info className="w-4 h-4" />
                <span>The Elastic Band Mounting Trick</span>
              </div>
              <p className="leading-relaxed font-sans text-zinc-500 dark:text-zinc-400">
                As demonstrated in university physiology experiments, holding the sensor with bare fingers introduces involuntary muscular micro-tremors that cause SpO2 drift. Always use a soft rubber band or Velcro strap wrapped around your fingertip with constant, gentle pressure.
              </p>
            </div>
          </section>

          {/* Section 10: Next Project Ideas */}
          <section id="next-steps" className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface scroll-mt-24">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                10
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Taking It Further: Recommended Expansions
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {activeTutorial.nextProjectIdeas.map((idea, idx) => (
                <div key={idx} className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2 flex flex-col justify-between hover:border-zinc-200 dark:hover:border-zinc-800 transition-colors">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 font-sans">
                      {idea.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                      {idea.description}
                    </p>
                  </div>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-semibold pt-2">
                    Compatible with same ESP32 code base →
                  </span>
                </div>
              ))}
            </div>
          </section>

        </div>
      </div>

      {/* Floating Back to Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 p-3 rounded-md bg-white dark:bg-[#10131a] hover:bg-zinc-100 dark:hover:bg-[#141821] text-amber-600 dark:text-amber-400 shadow-2xl transition-all border border-zinc-200 dark:border-zinc-800 flex items-center justify-center cursor-pointer active:scale-95"
          title="Scroll back to top"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
