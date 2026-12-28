import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Filter,
  SlidersHorizontal,
  Bookmark,
  BookmarkCheck,
  FileText,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  PlusCircle,
  Clock,
  Layers,
  Cpu,
  Radio,
  Zap,
  Activity,
  Monitor,
  BatteryCharging,
  Wrench,
  ChevronRight,
  Info
} from 'lucide-react';
import { ComponentCategory, VerifiedComponent, Product } from '../../types';
import { VERIFIED_COMPONENTS } from '../../data/componentLibraryData';
import { ComponentDetailModal } from './ComponentDetailModal';
import { ComponentAssistantDrawer } from './ComponentAssistantDrawer';
import { ComponentIngestionModal } from './ComponentIngestionModal';
import {
  subscribeToComponents,
  saveComponentToFirestore,
  seedComponentsToFirestoreIfEmpty
} from '../../lib/firebase';

const CATEGORY_ICONS: Record<ComponentCategory, React.ComponentType<{ className?: string }>> = {
  'Basic Electronic Components': Zap,
  'Integrated Circuits': Cpu,
  'Microcontrollers & Dev Boards': Layers,
  'Sensors': Activity,
  'Communication Modules': Radio,
  'Displays & Output Devices': Monitor,
  'Power Electronics': BatteryCharging,
  'Prototyping & Accessories': Wrench,
};

const CATEGORIES: { id: ComponentCategory | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'All Components' },
  { id: 'Basic Electronic Components', label: 'Basic Components' },
  { id: 'Integrated Circuits', label: 'Integrated Circuits' },
  { id: 'Microcontrollers & Dev Boards', label: 'Microcontrollers' },
  { id: 'Sensors', label: 'Sensors' },
  { id: 'Communication Modules', label: 'Communication' },
  { id: 'Displays & Output Devices', label: 'Displays & Outputs' },
  { id: 'Power Electronics', label: 'Power Electronics' },
  { id: 'Prototyping & Accessories', label: 'Prototyping & Accessories' },
];

interface ComponentLibraryViewProps {
  products?: Product[];
}

function mapProductCategoryToLearn(category: string): ComponentCategory {
  const cat = (category || '').toLowerCase();
  if (cat.includes('microcontroller')) return 'Microcontrollers & Dev Boards';
  if (cat.includes('sensor')) return 'Sensors';
  if (cat.includes('display')) return 'Displays & Output Devices';
  if (cat.includes('power') || cat.includes('battery')) return 'Power Electronics';
  if (cat.includes('comm') || cat.includes('wifi') || cat.includes('radio')) return 'Communication Modules';
  if (cat.includes('actuator') || cat.includes('motor')) return 'Prototyping & Accessories';
  return 'Basic Electronic Components';
}

function findSpecValue(specs: Record<string, string> | undefined, patterns: RegExp[]): string | undefined {
  if (!specs) return undefined;
  for (const [k, v] of Object.entries(specs)) {
    if (v && patterns.some((re) => re.test(k))) return v;
  }
  return undefined;
}

function mergeStoreProductsIntoLearnComponents(
  baseComponents: VerifiedComponent[],
  storeProducts: Product[]
): VerifiedComponent[] {
  if (!storeProducts || storeProducts.length === 0) return baseComponents;
  const usedProductIds = new Set<string>();

  const mergedExisting = baseComponents.map((comp) => {
    const partNorm = (comp.partNumber || '').toLowerCase();
    const nameNorm = (comp.name || '').toLowerCase();
    const matched = storeProducts.find((p) => {
      const pId = (p.id || '').toLowerCase().replace(/^prod-/, '');
      const pName = (p.name || '').toLowerCase();
      return (
        (pId && (partNorm.includes(pId) || comp.id.toLowerCase().includes(pId))) ||
        (partNorm.length >= 4 && pName.includes(partNorm)) ||
        (pName.length >= 6 && nameNorm.includes(pName))
      );
    });
    if (!matched) return comp;
    usedProductIds.add(matched.id);

    const specVoltage = findSpecValue(matched.specs, [/operating voltage|voltage/i]);
    const specCurrent = findSpecValue(matched.specs, [/operating current|current/i]);
    const specInterface = findSpecValue(matched.specs, [/interface|wireless|communication|protocol/i]);
    const hasProductDatasheet = Boolean(matched.datasheetUrl && !matched.hideDatasheet);

    const extraPinConfigs =
      (!comp.pinConfiguration || comp.pinConfiguration.length === 0) && matched.pinout?.length
        ? matched.pinout.map((pinLabel, idx) => ({
            pinNumber: String(idx + 1),
            pinName: pinLabel,
            pinType: 'I/O' as const,
            pinFunction: pinLabel,
            description: 'From product specifications',
          }))
        : comp.pinConfiguration;

    return {
      ...comp,
      ...(hasProductDatasheet ? { datasheetUrl: matched.datasheetUrl! } : {}),
      ...(specVoltage ? { operatingVoltage: specVoltage } : {}),
      ...(specCurrent ? { operatingCurrent: specCurrent } : {}),
      ...(specInterface ? { communicationInterfaces: specInterface } : {}),
      ...(matched.highlights?.length ? { advantages: Array.from(new Set([...matched.highlights, ...comp.advantages])) } : {}),
      pinConfiguration: extraPinConfigs,
    };
  });

  // Dynamically expose new Store products with specs or datasheet in Learn without duplicating storage
  const dynamicFromProducts: VerifiedComponent[] = [];
  storeProducts.forEach((p) => {
    if (usedProductIds.has(p.id)) return;
    const hasSpecs = p.specs && Object.keys(p.specs).length > 0;
    const hasDatasheet = Boolean(p.datasheetUrl && !p.hideDatasheet);
    const hasHighlights = Boolean(p.highlights && p.highlights.length > 0);
    if (!hasSpecs && !hasDatasheet && !hasHighlights) return;

    const specVoltage = findSpecValue(p.specs, [/operating voltage|voltage/i]);
    const specCurrent = findSpecValue(p.specs, [/operating current|current/i]);
    const specInterface = findSpecValue(p.specs, [/interface|wireless|communication|protocol/i]);
    const partCode = p.id.replace(/^prod-(custom-)?/, '').toUpperCase().slice(0, 14) || p.name.slice(0, 12).toUpperCase();

    dynamicFromProducts.push({
      id: `store-${p.id}`,
      name: p.name,
      partNumber: partCode,
      manufacturer: p.subcategory || p.category,
      category: mapProductCategoryToLearn(p.category),
      subcategory: p.subcategory || p.category,
      shortDescription: p.description || '',
      beginnerExplanation: p.detailGuide?.whyDoINeedThis || p.description || '',
      operatingPrinciple: p.detailGuide?.howDoesItWork || 'See specifications and datasheet for operating details.',
      operatingVoltage: specVoltage || 'See Specs',
      supplyVoltage: specVoltage || 'See Specs',
      operatingCurrent: specCurrent || 'See Specs',
      inputOutputCharacteristics: specInterface || 'See Specs',
      communicationInterfaces: specInterface || 'See Specs',
      electricalCharacteristics: p.specs || {},
      manufacturerUrl: hasDatasheet ? p.datasheetUrl! : '',
      packageTypes: [],
      pinConfiguration: (p.pinout || []).map((pinLabel, idx) => ({
        pinNumber: String(idx + 1),
        pinName: pinLabel,
        pinType: 'I/O',
        pinFunction: pinLabel,
        description: 'Pin from store product details',
      })),
      absoluteMaxRatings: {
        maxVoltage: specVoltage || 'See Datasheet',
        maxCurrent: specCurrent || 'See Datasheet',
        operatingTemp: 'See Datasheet',
        powerDissipation: 'See Datasheet',
      },
      wiringInstructions: Object.entries(p.specs || {}).map(([k, v]) => `${k}: ${v}`),
      exampleCircuit: p.detailGuide?.howDoesItWork || p.description || '',
      compatibleBoards: [],
      typicalApplications: p.detailGuide?.realLifeApplications || [],
      advantages: p.highlights && p.highlights.length > 0 ? p.highlights : Object.entries(p.specs || {}).slice(0, 6).map(([k, v]) => `${k}: ${v}`),
      limitations: p.detailGuide?.whatIfIDontUseIt ? [p.detailGuide.whatIfIDontUseIt] : [],
      safetyPrecautions: ['Verify supply voltage and pinout before powering on.'],
      commonMistakes: [],
      relatedComponentIds: [],
      datasheetUrl: hasDatasheet ? p.datasheetUrl! : '',
      sourceUrls: hasDatasheet
        ? [{ label: 'Product Datasheet PDF', url: p.datasheetUrl!, sourceType: 'Manufacturer Datasheet' }]
        : [],
      verifiedStatus: hasDatasheet ? 'VERIFIED_MANUFACTURER_DATASHEET' : 'VERIFIED_OFFICIAL_DOCS',
      learningLevel: 'Beginner',
      lastVerified: 'Synced from Store',
    });
  });

  return [...mergedExisting, ...dynamicFromProducts];
}

export const ComponentLibraryView: React.FC<ComponentLibraryViewProps> = ({ products = [] }) => {
  const [components, setComponents] = useState<VerifiedComponent[]>(VERIFIED_COMPONENTS);
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>('ALL');
  const [selectedVoltageFilter, setSelectedVoltageFilter] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'partNumber' | 'category' | 'level'>('name');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  // Bookmarks & Recently Viewed in LocalStorage
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('inception_bookmarked_components');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('inception_recent_components');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modals & Drawers state
  const [activeModalComponent, setActiveModalComponent] = useState<VerifiedComponent | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [assistantContextComponent, setAssistantContextComponent] = useState<VerifiedComponent | null>(null);
  const [isIngestionOpen, setIsIngestionOpen] = useState(false);

  // Firestore Live Sync
  useEffect(() => {
    seedComponentsToFirestoreIfEmpty(VERIFIED_COMPONENTS);
    const unsubscribe = subscribeToComponents((firestoreComponents) => {
      if (firestoreComponents && firestoreComponents.length > 0) {
        const map = new Map<string, VerifiedComponent>();
        VERIFIED_COMPONENTS.forEach((c) => map.set(c.id, c));
        firestoreComponents.forEach((c) => map.set(c.id, c));
        setComponents(Array.from(map.values()));
      }
    });

    return () => unsubscribe();
  }, []);

  // Save Bookmarks
  const toggleBookmark = (componentId: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(componentId)
        ? prev.filter((id) => id !== componentId)
        : [...prev, componentId];
      try {
        localStorage.setItem('inception_bookmarked_components', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  // Track Recently Viewed
  const handleInspectComponent = (comp: VerifiedComponent) => {
    setActiveModalComponent(comp);
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== comp.id);
      const updated = [comp.id, ...filtered].slice(0, 8);
      try {
        localStorage.setItem('inception_recent_components', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const handleOpenAssistant = (comp?: VerifiedComponent) => {
    setAssistantContextComponent(comp || null);
    setIsAssistantOpen(true);
  };

  // Extract unique manufacturers for filter dropdown
  const effectiveComponents = useMemo(
    () => mergeStoreProductsIntoLearnComponents(components, products),
    [components, products]
  );

  const manufacturers = useMemo(() => {
    const set = new Set<string>();
    effectiveComponents.forEach((c) => {
      if (c.manufacturer) set.add(c.manufacturer);
    });
    return Array.from(set).sort();
  }, [effectiveComponents]);

  // Filtered & Sorted components
  const filteredComponents = useMemo(() => {
    return effectiveComponents
      .filter((c) => {
        // Category
        if (selectedCategory !== 'ALL' && c.category !== selectedCategory) {
          return false;
        }
        // Bookmarks
        if (showBookmarksOnly && !bookmarkedIds.includes(c.id)) {
          return false;
        }
        // Manufacturer
        if (selectedManufacturer !== 'ALL' && c.manufacturer !== selectedManufacturer) {
          return false;
        }
        // Learning Level
        if (selectedLevel !== 'ALL' && c.learningLevel !== selectedLevel) {
          return false;
        }
        // Voltage
        if (selectedVoltageFilter !== 'ALL') {
          const vRange = (c.operatingVoltage || '').toLowerCase();
          if (selectedVoltageFilter === '3.3V' && !vRange.includes('3.3')) return false;
          if (selectedVoltageFilter === '5.0V' && !vRange.includes('5')) return false;
          if (selectedVoltageFilter === '12V' && !vRange.includes('12')) return false;
        }
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesName = c.name.toLowerCase().includes(q);
          const matchesPart = c.partNumber.toLowerCase().includes(q);
          const matchesDesc = c.shortDescription.toLowerCase().includes(q);
          const matchesMfg = c.manufacturer.toLowerCase().includes(q);
          const matchesPins = c.pinConfiguration?.some(
            (p) =>
              p.pinName.toLowerCase().includes(q) ||
              p.pinFunction.toLowerCase().includes(q) ||
              p.description.toLowerCase().includes(q)
          );
          if (!matchesName && !matchesPart && !matchesDesc && !matchesMfg && !matchesPins) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'partNumber') return a.partNumber.localeCompare(b.partNumber);
        if (sortBy === 'category') return a.category.localeCompare(b.category);
        if (sortBy === 'level') return a.learningLevel.localeCompare(b.learningLevel);
        return 0;
      });
  }, [
    effectiveComponents,
    selectedCategory,
    showBookmarksOnly,
    bookmarkedIds,
    selectedManufacturer,
    selectedLevel,
    selectedVoltageFilter,
    searchQuery,
    sortBy,
  ]);

  // Recently Viewed component objects
  const recentlyViewedComponents = useMemo(() => {
    return recentlyViewedIds
      .map((id) => effectiveComponents.find((c) => c.id === id))
      .filter((c): c is VerifiedComponent => !!c);
  }, [recentlyViewedIds, effectiveComponents]);

  const handleSaveComponent = async (newComp: VerifiedComponent) => {
    await saveComponentToFirestore(newComp);
    setComponents((prev) => {
      const existingIdx = prev.findIndex((c) => c.id === newComp.id || c.partNumber === newComp.partNumber);
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = newComp;
        return copy;
      }
      return [newComp, ...prev];
    });
  };

  const handleBulkImport = async (newList: VerifiedComponent[]) => {
    let savedCount = 0;
    for (const item of newList) {
      await saveComponentToFirestore(item);
      savedCount++;
    }
    setComponents((prev) => {
      const map = new Map<string, VerifiedComponent>();
      prev.forEach((c) => map.set(c.partNumber, c));
      newList.forEach((c) => map.set(c.partNumber, c));
      return Array.from(map.values());
    });
    return savedCount;
  };

  return (
    <div className="space-y-6 animate-fadeIn text-zinc-900 dark:text-zinc-100">
      
      {/* Header Banner & Action Bar */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 flex flex-col md:flex-row md:items-center justify-between gap-4 tactile-surface">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
              Electronics Component Knowledge Base
            </h2>
            <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-semibold uppercase tracking-wider tabular-nums">
              {components.length} Verified Records
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Authoritative semiconductor datasheets, operating bounds, pinout references, circuit wiring & live AI assistant.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => handleOpenAssistant()}
            className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-mono text-xs font-semibold flex items-center space-x-2 cursor-pointer transition-colors shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Datasheet AI</span>
          </button>

          <button
            onClick={() => setIsIngestionOpen(true)}
            className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 font-mono text-xs font-medium flex items-center space-x-1.5 cursor-pointer transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 text-emerald-500" />
            <span>Ingest / Export</span>
          </button>
        </div>
      </div>

      {/* 8 COMPONENT CATEGORIES BAR */}
      <div className="p-2.5 bg-zinc-100/80 dark:bg-[#090b10] rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-x-auto">
        <div className="flex items-center space-x-1.5 min-w-max">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const Icon = cat.id === 'ALL' ? Layers : CATEGORY_ICONS[cat.id as ComponentCategory];
            const count = cat.id === 'ALL' 
              ? components.length 
              : components.filter((c) => c.category === cat.id).length;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-all ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-700 font-semibold shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-white/60 dark:hover:bg-zinc-900 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-500' : 'text-zinc-400'}`} />
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold tabular-nums ${
                  isActive ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' : 'bg-zinc-200/80 dark:bg-zinc-900 text-zinc-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SEARCH AND FILTERS TOOLBAR */}
      <div className="p-4 rounded-xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 space-y-3 tactile-surface">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by part number (LM358P, ESP32, 1N4007), name, pins, or keyword…"
              className="w-full bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 focus:border-amber-500 rounded-lg pl-9 pr-3 py-2 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 text-xs font-mono cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Bookmarks Toggle */}
          <button
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
              showBookmarksOnly
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300 font-semibold'
                : 'bg-zinc-50 dark:bg-[#090b10] border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            {showBookmarksOnly ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span>Saved ({bookmarkedIds.length})</span>
          </button>
        </div>

        {/* Second Row: Specific Filters & Sorting */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-xs font-mono">
          
          {/* Manufacturer Filter */}
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase mb-1">
              Manufacturer
            </label>
            <select
              value={selectedManufacturer}
              onChange={(e) => setSelectedManufacturer(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="ALL">All Manufacturers</option>
              {manufacturers.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Voltage Filter */}
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase mb-1">
              Voltage Family
            </label>
            <select
              value={selectedVoltageFilter}
              onChange={(e) => setSelectedVoltageFilter(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="ALL">Any Operating Voltage</option>
              <option value="3.3V">3.3V Logic Friendly</option>
              <option value="5.0V">5.0V Standard TTL</option>
              <option value="12V">12V / High Voltage</option>
            </select>
          </div>

          {/* Learning Level */}
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase mb-1">
              Learning Level
            </label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="ALL">All Student Levels</option>
              <option value="Beginner">Beginner Friendly</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced Architecture</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase mb-1">
              Sort Order
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="name">Sort by Component Name</option>
              <option value="partNumber">Sort by Part Number (MPN)</option>
              <option value="category">Sort by Category</option>
              <option value="level">Sort by Difficulty Level</option>
            </select>
          </div>

        </div>
      </div>

      {/* RECENTLY VIEWED BAR (if any) */}
      {recentlyViewedComponents.length > 0 && (
        <div className="p-3 bg-zinc-100/70 dark:bg-[#090b10] rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2">
          <div className="flex items-center space-x-1.5 text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Recently Inspected</span>
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1">
            {recentlyViewedComponents.map((c) => (
              <button
                key={c.id}
                onClick={() => handleInspectComponent(c)}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 hover:border-amber-500/50 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-mono flex items-center space-x-2 cursor-pointer transition-colors shrink-0"
              >
                <span className="font-bold text-amber-600 dark:text-amber-400">{c.partNumber}</span>
                <span className="text-zinc-500 dark:text-zinc-400 truncate max-w-[120px]">{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* RESULTS COUNT & FILTER SUMMARY */}
      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-mono px-1">
        <span>
          Showing <strong className="text-zinc-900 dark:text-white tabular-nums">{filteredComponents.length}</strong> of{' '}
          <span className="tabular-nums">{components.length}</span> components
        </span>
        {filteredComponents.length === 0 && (
          <span className="text-amber-600 dark:text-amber-400">No components match selected criteria.</span>
        )}
      </div>

      {/* COMPONENT CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredComponents.map((comp) => {
          const isBookmarked = bookmarkedIds.includes(comp.id);
          const CategoryIcon = CATEGORY_ICONS[comp.category] || Cpu;

          return (
            <div
              key={comp.id}
              className="p-5 rounded-xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 hover:border-amber-500/50 dark:hover:border-amber-400/40 transition-all duration-200 flex flex-col justify-between space-y-4 group tactile-surface hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="space-y-3">
                
                {/* Card Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-md truncate">
                        {comp.partNumber}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500 truncate">
                        {comp.manufacturer}
                      </span>
                    </div>

                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-sm sm:text-base group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-snug">
                      {comp.name}
                    </h3>
                  </div>

                  <button
                    onClick={() => toggleBookmark(comp.id)}
                    title={isBookmarked ? 'Remove Bookmark' : 'Save Component'}
                    className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                      isBookmarked
                        ? 'bg-amber-400 border-amber-300 text-zinc-950'
                        : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-amber-500'
                    }`}
                  >
                    {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                {/* Category Badge & Verification */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center space-x-1">
                    <CategoryIcon className="w-3 h-3 text-zinc-400" />
                    <span>{comp.category}</span>
                  </span>

                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 flex items-center space-x-1 font-semibold">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Verified</span>
                  </span>
                </div>

                {/* Description Snippet */}
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                  {comp.shortDescription}
                </p>

                {/* Compact Spec Grid */}
                <div className="grid grid-cols-2 gap-2 p-2.5 bg-zinc-50 dark:bg-[#090b10] rounded-lg border border-zinc-200 dark:border-zinc-800/80 text-[11px] font-mono">
                  <div>
                    <span className="text-zinc-500 block text-[9px] uppercase tracking-wider">Voltage</span>
                    <strong className="text-zinc-900 dark:text-zinc-100 truncate block mt-0.5">
                      {comp.operatingVoltage || 'Standard'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[9px] uppercase tracking-wider">Pin Count</span>
                    <strong className="text-zinc-900 dark:text-zinc-100 block mt-0.5 tabular-nums">
                      {comp.pinConfiguration?.length || 0} Pins
                    </strong>
                  </div>
                </div>

              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                <a
                  href={comp.datasheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[11px] flex items-center space-x-1 transition-colors"
                >
                  <FileText className="w-3 h-3 text-amber-500" />
                  <span>Datasheet</span>
                  <ExternalLink className="w-2.5 h-2.5 text-zinc-400" />
                </a>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handleOpenAssistant(comp)}
                    title="Ask AI regarding this component"
                    className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/25 cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleInspectComponent(comp)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 font-mono text-[11px] font-semibold flex items-center space-x-1 cursor-pointer transition-colors"
                  >
                    <span>Inspect</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* COMPONENT DETAIL MODAL */}
      <ComponentDetailModal
        component={activeModalComponent}
        onClose={() => setActiveModalComponent(null)}
        isBookmarked={activeModalComponent ? bookmarkedIds.includes(activeModalComponent.id) : false}
        onBookmarkToggle={toggleBookmark}
        onSelectRelated={(relatedName) => {
          const found = components.find(
            (c) =>
              c.name.toLowerCase().includes(relatedName.toLowerCase()) ||
              c.partNumber.toLowerCase().includes(relatedName.toLowerCase())
          );
          if (found) {
            handleInspectComponent(found);
          } else {
            setSearchQuery(relatedName);
            setActiveModalComponent(null);
          }
        }}
        onOpenAssistantForComponent={(comp) => {
          setActiveModalComponent(null);
          handleOpenAssistant(comp);
        }}
      />

      {/* AI COMPONENT ASSISTANT DRAWER */}
      <ComponentAssistantDrawer
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        activeComponentContext={assistantContextComponent}
        onSelectComponentByName={(nameOrPart) => {
          const found = components.find(
            (c) =>
              c.name.toLowerCase().includes(nameOrPart.toLowerCase()) ||
              c.partNumber.toLowerCase().includes(nameOrPart.toLowerCase())
          );
          if (found) {
            handleInspectComponent(found);
          } else {
            setSearchQuery(nameOrPart);
          }
        }}
      />

      {/* DATA INGESTION & EXPORT MODAL */}
      <ComponentIngestionModal
        isOpen={isIngestionOpen}
        onClose={() => setIsIngestionOpen(false)}
        onSaveComponent={handleSaveComponent}
        onBulkImport={handleBulkImport}
        existingComponents={components}
      />

    </div>
  );
};
