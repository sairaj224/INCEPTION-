import React, { useState } from 'react';
import { Search, Activity, Sliders, Play, Code, AlertTriangle, CheckCircle2, ChevronRight, Copy, Check, Info, Flame, Droplets, Sun, Gauge, Layers, Wrench, Sparkles, BookOpen } from 'lucide-react';
import { SensorTopic, SensorCategoryType } from '../../types';
import { SENSOR_TOPICS } from '../../data/learningSensorsData';

interface SensorExplorerViewProps {
  onOpenVideoModal?: (video: any) => void;
}

export const SensorExplorerView: React.FC<SensorExplorerViewProps> = ({ onOpenVideoModal }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<SensorCategoryType | 'All'>('All');
  const [selectedSensorId, setSelectedSensorId] = useState<string>(SENSOR_TOPICS[0].id);
  const [activeTab, setActiveTab] = useState<'overview' | 'simulator' | 'pinout_wiring' | 'code' | 'troubleshooting' | 'projects'>('overview');
  
  // Interactive Simulator State
  const [simValue, setSimValue] = useState<number>(SENSOR_TOPICS[0].simulation.defaultValue);
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);

  const selectedSensor = SENSOR_TOPICS.find((s) => s.id === selectedSensorId) || SENSOR_TOPICS[0];

  const handleSelectSensor = (sensor: SensorTopic) => {
    setSelectedSensorId(sensor.id);
    setSimValue(sensor.simulation.defaultValue);
    setActiveTab('overview');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setTimeout(() => {
        const pane = document.getElementById('sensor-detail-pane');
        if (pane) {
          pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 50);
    }
  };

  const handleCopyCode = (codeText: string, index: number) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeIndex(index);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  const filteredSensors = SENSOR_TOPICS.filter((s) => {
    const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch = s.name.toLowerCase().includes(q) || s.whatItMeasures.toLowerCase().includes(q) || s.modelNumber.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const simResult = selectedSensor.simulation.interpretValue(simValue);

  const categories: (SensorCategoryType | 'All')[] = [
    'All',
    'Temperature & Humidity',
    'Distance & Ranging',
    'Environmental & Gas',
    'Motion & Inertia',
    'Optical & Light',
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="rounded-2xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 p-6 sm:p-8 text-zinc-900 dark:text-zinc-100 space-y-4 tactile-surface">
        <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-700 dark:text-violet-300 font-mono text-[11px] uppercase tracking-wider font-semibold">
          <Activity className="w-3.5 h-3.5" />
          <span>Interactive Sensor Physics & Lab</span>
        </div>
        
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Sensor Knowledge Base & Live Simulator
        </h2>
        
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
          Explore operating principles, signal quantization, voltage tolerances, breadboard diagrams, copyable firmware, and live physical parameter simulation.
        </p>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search sensors (DHT22, Ultrasonic, MQ-2, LDR, MPU6050)…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-mono whitespace-nowrap transition-all cursor-pointer border ${
                  selectedCategory === cat
                    ? 'bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 border-zinc-900 dark:border-amber-400 font-semibold shadow-sm'
                    : 'bg-white dark:bg-[#090b10] hover:border-amber-500/50 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Sensor Directory Sidebar + Deep-Dive Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Sensor List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider px-1">
            Available Sensors ({filteredSensors.length})
          </div>

          <div className="space-y-2">
            {filteredSensors.map((sensor) => {
              const isSelected = sensor.id === selectedSensor.id;
              return (
                <button
                  key={sensor.id}
                  onClick={() => handleSelectSensor(sensor)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col space-y-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-[#141923] border-amber-500 dark:border-amber-400 text-zinc-900 dark:text-white shadow-md ring-1 ring-amber-500/20'
                      : 'bg-white/80 dark:bg-[#10131a] hover:border-zinc-400 dark:hover:border-zinc-700 border-zinc-200 dark:border-zinc-800/90 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-white dark:bg-[#0e1118] text-amber-600 dark:text-amber-400 font-bold border border-zinc-200 dark:border-zinc-800">
                      {sensor.category}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                      {sensor.specs.operatingVoltage}
                    </span>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 leading-snug font-mono">
                    {sensor.modelNumber}
                  </h4>

                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed font-sans">
                    {sensor.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Sensor Deep-Dive Explorer */}
        <div id="sensor-detail-pane" className="lg:col-span-8 space-y-6 scroll-mt-24">
          <div className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 overflow-hidden text-zinc-800 dark:text-zinc-200 tactile-surface">
            
            {/* Header Area */}
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 space-y-3 bg-zinc-50 dark:bg-[#090b10]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold">
                  {selectedSensor.category} · {selectedSensor.specs.outputType}
                </span>
                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  Model: <strong className="text-zinc-800 dark:text-zinc-200">{selectedSensor.modelNumber}</strong>
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                {selectedSensor.name}
              </h3>

              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans">
                {selectedSensor.summary}
              </p>

              {/* Sub-Navigation Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                {[
                  { id: 'overview', label: '1. Working & Specs', icon: Info },
                  { id: 'simulator', label: '2. Live Signal Simulator', icon: Sliders },
                  { id: 'pinout_wiring', label: '3. Pinout & Wiring', icon: Layers },
                  { id: 'code', label: '4. Firmware Code', icon: Code },
                  { id: 'troubleshooting', label: '5. Common Traps & Fixes', icon: Wrench },
                  { id: 'projects', label: '6. Video Lesson & Projects', icon: Play },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm font-mono text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                        isActive
                          ? 'bg-amber-400 text-zinc-950 font-bold shadow-xs'
                          : 'bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-[#141821] text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab 1: Working & Specs */}
            {activeTab === 'overview' && (
              <div className="p-6 space-y-6 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-zinc-50 dark:bg-[#090b10] p-4 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <h4 className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-xs flex items-center space-x-1.5 uppercase tracking-wider">
                      <Gauge className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>What It Measures</span>
                    </h4>
                    <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed text-[11px] font-sans">
                      {selectedSensor.whatItMeasures}
                    </p>
                  </div>

                  <div className="bg-zinc-50 dark:bg-[#090b10] p-4 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <h4 className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-xs flex items-center space-x-1.5 uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>How the Physics Works</span>
                    </h4>
                    <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed text-[11px] font-sans">
                      {selectedSensor.howItWorks}
                    </p>
                  </div>
                </div>

                {/* Technical Specifications Table */}
                <div className="space-y-2">
                  <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider">
                    Engineering Specifications
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono">
                    <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Operating Voltage:</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">{selectedSensor.specs.operatingVoltage}</span>
                    </div>
                    <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Current Consumption:</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedSensor.specs.currentConsumption}</span>
                    </div>
                    <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Measurement Range:</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedSensor.specs.measurementRange}</span>
                    </div>
                    <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Accuracy:</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{selectedSensor.specs.accuracy}</span>
                    </div>
                    <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Interface Protocol:</span>
                      <span className="font-bold text-zinc-600 dark:text-zinc-300">{selectedSensor.specs.outputType}</span>
                    </div>
                    <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Sampling Speed:</span>
                      <span className="font-bold text-zinc-600 dark:text-zinc-300">{selectedSensor.specs.responseSpeed}</span>
                    </div>
                  </div>
                </div>

                {/* Real-World Industry Applications */}
                <div className="space-y-2">
                  <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider">Industry & Practical Applications</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedSensor.applications.map((app, i) => (
                      <div key={i} className="flex items-center space-x-2 p-2 rounded-sm bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 text-[11px] font-sans">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{app}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Live Signal Simulator */}
            {activeTab === 'simulator' && (
              <div className="p-6 space-y-6 text-xs">
                <div className="bg-zinc-50 dark:bg-[#090b10] p-5 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-sm flex items-center space-x-2 uppercase tracking-wider">
                        <Sliders className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>{selectedSensor.simulation.parameterLabel}</span>
                      </h4>
                      <span className="text-zinc-500 dark:text-zinc-400 text-[11px] font-sans">
                        Drag the slider to simulate real physical environmental changes
                      </span>
                    </div>
                    <span className="text-base font-mono font-bold text-amber-600 dark:text-amber-400 bg-white dark:bg-[#0e1118] px-3 py-1 rounded-sm border border-zinc-200 dark:border-zinc-800">
                      {simValue} {selectedSensor.simulation.unit}
                    </span>
                  </div>

                  {/* Slider Control */}
                  <input
                    type="range"
                    min={selectedSensor.simulation.min}
                    max={selectedSensor.simulation.max}
                    step={selectedSensor.simulation.step}
                    value={simValue}
                    onChange={(e) => setSimValue(parseFloat(e.target.value))}
                    className="w-full h-2 bg-white dark:bg-[#0e1118] rounded-sm appearance-none cursor-pointer accent-amber-400 border border-zinc-200 dark:border-zinc-800"
                  />

                  {/* Output Simulation Readout Panel */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="bg-white dark:bg-[#10131a] p-3.5 rounded-sm border border-zinc-200 dark:border-zinc-800 space-y-1">
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px] uppercase tracking-wider block font-mono font-bold">
                        1. Raw Electrical Signal / Quantization:
                      </span>
                      <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                        {simResult.rawSignal}
                      </span>
                    </div>

                    <div className="bg-white dark:bg-[#10131a] p-3.5 rounded-sm border border-zinc-200 dark:border-zinc-800 space-y-1">
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px] uppercase tracking-wider block font-mono font-bold">
                        2. MCU Interpreted Engineering Value:
                      </span>
                      <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {simResult.convertedValue}
                      </span>
                    </div>
                  </div>

                  {/* Status Banner */}
                  <div className={`p-3.5 rounded-sm border flex items-center justify-between text-xs font-mono font-bold ${
                    simResult.statusColor === 'emerald'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : simResult.statusColor === 'rose'
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                      : 'bg-amber-400/10 border-amber-400/30 text-amber-600 dark:text-amber-400'
                  }`}>
                    <span>System State: {simResult.status}</span>
                    <span className="text-[10px] opacity-80">{selectedSensor.simulation.outputFormulaText}</span>
                  </div>

                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed bg-white dark:bg-[#10131a] p-3 rounded-sm border border-zinc-200 dark:border-zinc-800 font-sans">
                    <strong className="text-zinc-800 dark:text-zinc-200 font-mono">Sensor Technical Process:</strong> {simResult.technicalNote}
                  </p>
                </div>
              </div>
            )}

            {/* Tab 3: Pinout & Wiring */}
            {activeTab === 'pinout_wiring' && (
              <div className="p-6 space-y-6 text-xs">
                
                {/* Pinout Table */}
                <div className="space-y-2">
                  <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider">
                    Physical Pinout Mapping
                  </h4>
                  <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-sm">
                    <table className="w-full text-left text-[11px] font-mono divide-y divide-zinc-200 dark:divide-zinc-800">
                      <thead className="bg-zinc-50 dark:bg-[#090b10] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                        <tr>
                          <th className="py-2.5 px-3">Pin #</th>
                          <th className="py-2.5 px-3">Pin Name</th>
                          <th className="py-2.5 px-3">Function</th>
                          <th className="py-2.5 px-3">Voltage</th>
                          <th className="py-2.5 px-3">Recommended Connection</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-[#10131a]">
                        {selectedSensor.pinoutGuide.map((pin) => (
                          <tr key={pin.pinNumber} className="hover:bg-white dark:hover:bg-[#0e1118] transition-colors">
                            <td className="py-2 px-3 font-bold text-amber-600 dark:text-amber-400">{pin.pinNumber}</td>
                            <td className="py-2 px-3 font-bold text-zinc-900 dark:text-zinc-100">{pin.pinName}</td>
                            <td className="py-2 px-3 text-zinc-600 dark:text-zinc-300 font-sans">{pin.function}</td>
                            <td className="py-2 px-3 text-amber-600 dark:text-amber-400">{pin.voltage}</td>
                            <td className="py-2 px-3 text-zinc-600 dark:text-zinc-300 font-sans">{pin.recommendedConnection}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Step-by-Step Circuit Breadboard Wiring Steps */}
                <div className="space-y-3 pt-2">
                  <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Breadboard Wiring Instructions ({selectedSensor.circuitDiagram.microcontroller})</span>
                  </h4>

                  <div className="space-y-2">
                    {selectedSensor.circuitDiagram.wiringSteps.map((step) => (
                      <div key={step.step} className="p-3 rounded-sm bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 flex items-start space-x-3">
                        <span className="w-5 h-5 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                          {step.step}
                        </span>
                        <div className="space-y-0.5 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono">{step.fromComponentPin}</span>
                            <span className="text-zinc-500 dark:text-zinc-400">➔</span>
                            <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">{step.toBoardPin}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-xs bg-white dark:bg-[#0e1118] text-zinc-500 dark:text-zinc-400 font-mono border border-zinc-200 dark:border-zinc-800">
                              Wire Color: {step.wireColor}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans">{step.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Safety Notes */}
                  {selectedSensor.circuitDiagram.safetyNotes.length > 0 && (
                    <div className="p-3.5 rounded-sm bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs space-y-1">
                      <div className="font-mono font-bold flex items-center space-x-1.5 text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>Circuit Safety & Wiring Rules:</span>
                      </div>
                      <ul className="list-disc pl-5 space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 font-sans">
                        {selectedSensor.circuitDiagram.safetyNotes.map((note, idx) => (
                          <li key={idx}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* Tab 4: Firmware Code */}
            {activeTab === 'code' && (
              <div className="p-6 space-y-6 text-xs">
                {selectedSensor.codeExamples.map((ex, idx) => (
                  <div key={idx} className="rounded-sm bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 overflow-hidden space-y-2">
                    
                    <div className="p-3 bg-white dark:bg-[#10131a] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded-xs bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 font-mono font-bold text-[10px] uppercase tracking-wider">
                          {ex.platform}
                        </span>
                        <h4 className="font-bold text-zinc-900 dark:text-zinc-100 text-xs font-mono">{ex.title}</h4>
                      </div>

                      <button
                        onClick={() => handleCopyCode(ex.code, idx)}
                        className="px-2.5 py-1 rounded-sm bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-[#141821] text-zinc-800 dark:text-zinc-200 text-[11px] font-mono uppercase tracking-wider flex items-center space-x-1 border border-zinc-200 dark:border-zinc-800 transition-all cursor-pointer"
                      >
                        {copiedCodeIndex === idx ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                            <span>Copy Code</span>
                          </>
                        )}
                      </button>
                    </div>

                    {ex.librariesRequired.length > 0 && (
                      <div className="px-4 py-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center space-x-1.5 font-mono">
                        <span className="font-bold text-zinc-600 dark:text-zinc-300">Required Libraries:</span>
                        <span className="text-amber-600 dark:text-amber-400">{ex.librariesRequired.join(', ')}</span>
                      </div>
                    )}

                    <pre className="p-4 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-black overflow-x-auto leading-relaxed max-h-80 border-t border-b border-zinc-200 dark:border-zinc-800">
                      <code>{ex.code}</code>
                    </pre>

                    <p className="p-3 text-[11px] text-zinc-500 dark:text-zinc-400 bg-white dark:bg-[#10131a] border-t border-zinc-200 dark:border-zinc-800 leading-relaxed font-sans">
                      <strong className="text-zinc-800 dark:text-zinc-200 font-mono">Code Explanation:</strong> {ex.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 5: Common Traps & Fixes */}
            {activeTab === 'troubleshooting' && (
              <div className="p-6 space-y-6 text-xs">
                
                {/* Common Mistakes */}
                <div className="space-y-3">
                  <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Common Beginner Mistakes & Traps</span>
                  </h4>

                  <div className="space-y-2.5">
                    {selectedSensor.commonMistakes.map((item, i) => (
                      <div key={i} className="p-3.5 rounded-sm bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                        <div className="font-mono font-bold text-rose-600 dark:text-rose-400 flex items-center space-x-1.5 text-xs">
                          <span>✕ Mistake:</span>
                          <span className="text-zinc-800 dark:text-zinc-200 font-sans">{item.mistake}</span>
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans">
                          <strong className="text-zinc-600 dark:text-zinc-300 font-mono">Consequence:</strong> {item.consequence}
                        </p>
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 p-2 rounded-xs font-sans">
                          <strong className="font-mono text-emerald-700 dark:text-emerald-300">✓ The Fix:</strong> {item.fix}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Troubleshooting Flowchart */}
                <div className="space-y-3 pt-2">
                  <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider flex items-center space-x-2">
                    <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Troubleshooting Guide (Symptom ➔ Fix)</span>
                  </h4>

                  <div className="space-y-2">
                    {selectedSensor.troubleshootingGuide.map((guide, i) => (
                      <div key={i} className="p-3.5 rounded-sm bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                        <span className="text-zinc-900 dark:text-zinc-100 font-bold block font-mono text-xs">
                          Symptom: "{guide.symptom}"
                        </span>
                        <p className="text-[11px] text-amber-600 dark:text-amber-400 font-sans">
                          <strong className="font-mono text-zinc-500 dark:text-zinc-400">Probable Cause:</strong> {guide.probableCause}
                        </p>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-300 font-sans">
                          <strong className="font-mono text-zinc-500 dark:text-zinc-400">How to Fix:</strong> {guide.stepToFix}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* Tab 6: Video Lesson & Projects */}
            {activeTab === 'projects' && (
              <div className="p-6 space-y-6 text-xs">
                
                {/* Curated Video Lessons for this Sensor */}
                {selectedSensor.videos.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider flex items-center space-x-2">
                      <Play className="w-4 h-4 text-amber-600 dark:text-amber-400 fill-amber-400" />
                      <span>Dedicated Video Tutorial for {selectedSensor.modelNumber}</span>
                    </h4>

                    <div className="space-y-3">
                      {selectedSensor.videos.map((vid) => (
                        <div key={vid.id} className="p-5 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-3">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className="px-2 py-0.5 rounded-sm bg-white dark:bg-[#0e1118] text-amber-600 dark:text-amber-400 border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono font-bold uppercase tracking-wider">
                                  {vid.category}
                                </span>
                                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                                  Duration: {vid.duration}
                                </span>
                                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                                  Channel: <strong className="text-zinc-800 dark:text-zinc-200">{vid.channel}</strong>
                                </span>
                              </div>
                              <h5 className="font-bold text-zinc-900 dark:text-zinc-100 text-sm font-sans">{vid.title}</h5>
                            </div>

                            <button
                              onClick={() => onOpenVideoModal && onOpenVideoModal(vid)}
                              className="px-4 py-2 rounded-sm bg-amber-400 hover:bg-amber-300 text-zinc-950 font-mono text-xs uppercase tracking-wider font-bold flex items-center space-x-2 shrink-0 transition-all cursor-pointer shadow-xs active:scale-98"
                            >
                              <Play className="w-4 h-4 fill-neutral-950" />
                              <span>Watch Lesson</span>
                            </button>
                          </div>

                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">{vid.summary}</p>

                          {vid.keyTakeaways && vid.keyTakeaways.length > 0 && (
                            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                              <span className="text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block mb-1.5">
                                Key Takeaways from this Lesson:
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {vid.keyTakeaways.map((takeaway, idx) => (
                                  <span key={idx} className="px-2 py-1 rounded-sm bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-300 flex items-center space-x-1 font-sans">
                                    <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                                    <span>{takeaway}</span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mini Projects */}
                <div className="space-y-3 pt-2">
                  <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider">
                    Hands-on Mini Projects with {selectedSensor.modelNumber}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedSensor.miniProjects.map((proj, i) => (
                      <div key={i} className="p-4 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2 flex flex-col justify-between hover:border-zinc-200 dark:hover:border-zinc-800 transition-colors">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                              {proj.difficulty}
                            </span>
                          </div>
                          <h5 className="font-bold text-zinc-900 dark:text-zinc-100 text-xs font-sans">{proj.title}</h5>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">{proj.description}</p>
                        </div>

                        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                          <strong>Key Components:</strong> {proj.keyComponents.join(', ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
};
