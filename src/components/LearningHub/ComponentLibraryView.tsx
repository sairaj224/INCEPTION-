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
import { ComponentCategory, VerifiedComponent } from '../../types';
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

export const ComponentLibraryView: React.FC = () => {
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
  const manufacturers = useMemo(() => {
    const set = new Set<string>();
    components.forEach((c) => {
      if (c.manufacturer) set.add(c.manufacturer);
    });
    return Array.from(set).sort();
  }, [components]);

  // Filtered & Sorted components
  const filteredComponents = useMemo(() => {
    return components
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
    components,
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
      .map((id) => components.find((c) => c.id === id))
      .filter((c): c is VerifiedComponent => !!c);
  }, [recentlyViewedIds, components]);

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
    <div className="space-y-6 animate-fadeIn text-neutral-100">
      
      {/* Header Banner & Action Bar */}
      <div className="p-5 rounded-lg bg-[#121212] border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4 tactile-surface">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-100 tracking-tight">
              Electronics Component Knowledge Base
            </h2>
            <span className="font-mono text-xs px-2 py-0.5 rounded-sm bg-amber-400/10 text-amber-400 border border-amber-400/20 font-bold uppercase tracking-wider">
              {components.length} Verified Records
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 font-sans">
            Authoritative semiconductor datasheets, operating bounds, pinout references, circuit wiring & live AI assistant.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleOpenAssistant()}
            className="px-3.5 py-2 rounded-sm bg-neutral-900 hover:bg-neutral-800 text-amber-400 border border-amber-400/30 text-xs font-mono uppercase tracking-wider flex items-center space-x-2 cursor-pointer transition-colors shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Datasheet AI Assistant</span>
          </button>

          <button
            onClick={() => setIsIngestionOpen(true)}
            className="px-3.5 py-2 rounded-sm bg-neutral-900 hover:bg-neutral-800 text-neutral-200 hover:text-white border border-neutral-700 text-xs font-mono uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ingest / Export Data</span>
          </button>
        </div>
      </div>

      {/* 8 COMPONENT CATEGORIES BAR */}
      <div className="p-3 bg-[#0a0a0a] rounded-lg border border-neutral-800 overflow-x-auto">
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
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider cursor-pointer transition-all ${
                  isActive
                    ? 'bg-neutral-800 text-neutral-100 border border-neutral-700 font-bold shadow-inner'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-neutral-500'}`} />
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-sm font-bold ${
                  isActive ? 'bg-amber-400/20 text-amber-400' : 'bg-neutral-900 text-neutral-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SEARCH AND FILTERS TOOLBAR */}
      <div className="p-4 rounded-lg bg-[#121212] border border-neutral-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by part number (LM358P, ESP32, 1N4007), name, pins, or keyword..."
              className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 text-xs font-mono"
              >
                Clear
              </button>
            )}
          </div>

          {/* Bookmarks Toggle */}
          <button
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-sm text-xs font-mono uppercase tracking-wider border cursor-pointer transition-colors ${
              showBookmarksOnly
                ? 'bg-amber-400/15 border-amber-400/40 text-amber-400 font-bold'
                : 'bg-[#0a0a0a] border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            {showBookmarksOnly ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span>Saved ({bookmarkedIds.length})</span>
          </button>
        </div>

        {/* Second Row: Specific Filters & Sorting */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs font-mono">
          
          {/* Manufacturer Filter */}
          <div>
            <label className="block text-[10px] text-neutral-500 uppercase mb-1">
              Manufacturer
            </label>
            <select
              value={selectedManufacturer}
              onChange={(e) => setSelectedManufacturer(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-sm p-1.5 text-neutral-300 focus:outline-none focus:border-amber-400"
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
            <label className="block text-[10px] text-neutral-500 uppercase mb-1">
              Voltage Family
            </label>
            <select
              value={selectedVoltageFilter}
              onChange={(e) => setSelectedVoltageFilter(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-sm p-1.5 text-neutral-300 focus:outline-none focus:border-amber-400"
            >
              <option value="ALL">Any Operating Voltage</option>
              <option value="3.3V">3.3V Logic Friendly</option>
              <option value="5.0V">5.0V Standard TTL</option>
              <option value="12V">12V / High Voltage</option>
            </select>
          </div>

          {/* Learning Level */}
          <div>
            <label className="block text-[10px] text-neutral-500 uppercase mb-1">
              Learning Level
            </label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-sm p-1.5 text-neutral-300 focus:outline-none focus:border-amber-400"
            >
              <option value="ALL">All Student Levels</option>
              <option value="Beginner">Beginner Friendly</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced Architecture</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[10px] text-neutral-500 uppercase mb-1">
              Sort Order
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-sm p-1.5 text-neutral-300 focus:outline-none focus:border-amber-400"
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
        <div className="p-3 bg-[#0a0a0a] rounded-lg border border-neutral-800 space-y-2">
          <div className="flex items-center space-x-1.5 text-[11px] font-mono uppercase tracking-wider text-neutral-400">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Recently Inspected Components</span>
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1">
            {recentlyViewedComponents.map((c) => (
              <button
                key={c.id}
                onClick={() => handleInspectComponent(c)}
                className="px-2.5 py-1 rounded-sm bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-neutral-200 text-xs font-mono flex items-center space-x-2 cursor-pointer transition-colors shrink-0"
              >
                <span className="font-bold text-amber-400">{c.partNumber}</span>
                <span className="text-neutral-400 truncate max-w-[120px]">{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* RESULTS COUNT & FILTER SUMMARY */}
      <div className="flex items-center justify-between text-xs text-neutral-400 font-mono px-1">
        <span>
          Showing <strong className="text-neutral-100">{filteredComponents.length}</strong> of{' '}
          {components.length} components
        </span>
        {filteredComponents.length === 0 && (
          <span className="text-amber-400">No components match selected criteria.</span>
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
              className="p-4 rounded-lg bg-[#121212] border border-neutral-800 hover:border-neutral-700 transition-all flex flex-col justify-between space-y-4 group tactile-surface"
            >
              <div className="space-y-3">
                
                {/* Card Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-sm truncate">
                        {comp.partNumber}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400 truncate">
                        {comp.manufacturer}
                      </span>
                    </div>

                    <h3 className="font-bold text-neutral-100 text-sm sm:text-base group-hover:text-white transition-colors leading-snug">
                      {comp.name}
                    </h3>
                  </div>

                  <button
                    onClick={() => toggleBookmark(comp.id)}
                    title={isBookmarked ? 'Remove Bookmark' : 'Save Component'}
                    className={`p-1.5 rounded-sm border transition-colors cursor-pointer shrink-0 ${
                      isBookmarked
                        ? 'bg-amber-400/15 border-amber-400/40 text-amber-400'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-500 hover:text-neutral-300'
                    }`}
                  >
                    {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                {/* Category Badge & Verification */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                  <span className="px-2 py-0.5 rounded-sm bg-neutral-900 border border-neutral-800 text-neutral-300 flex items-center space-x-1">
                    <CategoryIcon className="w-3 h-3 text-neutral-400 mr-1" />
                    <span>{comp.category}</span>
                  </span>

                  <span className="px-2 py-0.5 rounded-sm bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center space-x-1">
                    <ShieldCheck className="w-3 h-3 mr-0.5" />
                    <span>Verified</span>
                  </span>
                </div>

                {/* Description Snippet */}
                <p className="text-xs text-neutral-400 font-sans leading-relaxed line-clamp-2">
                  {comp.shortDescription}
                </p>

                {/* Compact Spec Grid */}
                <div className="grid grid-cols-2 gap-1.5 p-2 bg-[#0a0a0a] rounded border border-neutral-800/80 text-[11px] font-mono">
                  <div>
                    <span className="text-neutral-500 block text-[10px] uppercase">Voltage Range:</span>
                    <strong className="text-neutral-200 truncate block">
                      {comp.operatingVoltage || 'Standard'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[10px] uppercase">Pin Count:</span>
                    <strong className="text-neutral-200 block">
                      {comp.pinConfiguration?.length || 0} Verified Pins
                    </strong>
                  </div>
                </div>

              </div>

              {/* Card Footer Actions */}
              <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between gap-2">
                <a
                  href={comp.datasheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-sm bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white font-mono text-[11px] flex items-center space-x-1 transition-colors"
                >
                  <FileText className="w-3 h-3 text-amber-400" />
                  <span>Datasheet</span>
                  <ExternalLink className="w-2.5 h-2.5 text-neutral-500" />
                </a>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handleOpenAssistant(comp)}
                    title="Ask AI regarding this component"
                    className="p-1.5 rounded-sm bg-neutral-900 hover:bg-neutral-800 text-amber-400 border border-neutral-800 hover:border-amber-400/40 cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleInspectComponent(comp)}
                    className="px-3 py-1.5 rounded-sm bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-[11px] uppercase tracking-wider font-semibold flex items-center space-x-1 cursor-pointer transition-colors shadow-inner"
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
