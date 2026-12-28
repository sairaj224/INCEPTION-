import React, { useState } from 'react';
import { Cpu, Zap, AlertTriangle, ShieldCheck, CheckCircle2, Play, Info, Filter, ArrowRight, BookOpen, Layers } from 'lucide-react';
import { MicrocontrollerBoard, BoardPin, ProtocolType } from '../../types';
import { MICROCONTROLLER_BOARDS } from '../../data/learningBoardsData';
import { PinoutDiagramSvg } from './PinoutDiagramSvg';

interface MicrocontrollerPinoutViewProps {
  onOpenVideoModal?: (video: any) => void;
}

export const MicrocontrollerPinoutView: React.FC<MicrocontrollerPinoutViewProps> = ({ onOpenVideoModal }) => {
  const [selectedBoardId, setSelectedBoardId] = useState<string>('esp32-devkit-v1');
  const [activeProtocolFilter, setActiveProtocolFilter] = useState<ProtocolType | 'ALL'>('ALL');
  
  const currentBoard = MICROCONTROLLER_BOARDS.find((b) => b.id === selectedBoardId) || MICROCONTROLLER_BOARDS[0];
  const [selectedPin, setSelectedPin] = useState<BoardPin | null>(currentBoard.pins[15] || currentBoard.pins[0]);

  const handleSelectBoard = (board: MicrocontrollerBoard) => {
    setSelectedBoardId(board.id);
    setSelectedPin(board.pins[0] || null);
    setActiveProtocolFilter('ALL');
  };

  const protocolFilterOptions: { label: string; value: ProtocolType | 'ALL'; color: string }[] = [
    { label: 'All Pins', value: 'ALL', color: 'slate' },
    { label: 'I2C Bus (SDA/SCL)', value: 'I2C', color: 'amber' },
    { label: 'SPI Bus (MOSI/MISO/SCK)', value: 'SPI', color: 'purple' },
    { label: 'UART Serial (TX/RX)', value: 'UART', color: 'pink' },
    { label: 'ADC Analog In', value: 'ADC', color: 'emerald' },
    { label: 'PWM Timers', value: 'PWM', color: 'cyan' },
    { label: 'Power & Ground', value: 'Power', color: 'red' },
    { label: 'Boot / Strapping Pins', value: 'Strapping', color: 'amber' },
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="rounded-2xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 p-6 sm:p-8 text-zinc-900 dark:text-zinc-100 space-y-4 tactile-surface">
        <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-700 dark:text-orange-300 font-mono text-[11px] uppercase tracking-wider font-semibold">
          <Cpu className="w-3.5 h-3.5" />
          <span>Interactive Microcontroller Pinout Explorer</span>
        </div>
        
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Visual Board Diagrams & Pin Logic Inspector
        </h2>
        
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
          Select an embedded development board, filter pins by protocol (I2C, SPI, UART, ADC, PWM), and click any pin to inspect voltage rating, strapping states, and recommended wiring.
        </p>

        {/* Board Selection Tabs */}
        <div className="flex flex-wrap gap-2 pt-1">
          {MICROCONTROLLER_BOARDS.map((board) => {
            const isSelected = board.id === currentBoard.id;
            return (
              <button
                key={board.id}
                onClick={() => handleSelectBoard(board)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-mono transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-zinc-900 dark:bg-amber-400 text-white dark:text-zinc-950 border-zinc-900 dark:border-amber-400 font-semibold shadow-sm'
                    : 'bg-zinc-50 dark:bg-[#090b10] hover:border-amber-500/50 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>{board.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Protocol Quick-Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 text-xs font-mono">
        <span className="text-zinc-500 dark:text-zinc-400 font-semibold flex items-center space-x-1 shrink-0 mr-1 uppercase tracking-wider text-[11px]">
          <Filter className="w-3.5 h-3.5 text-amber-500" />
          <span>Protocol:</span>
        </span>
        {protocolFilterOptions.map((opt) => {
          const isActive = activeProtocolFilter === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => setActiveProtocolFilter(opt.value)}
              className={`px-3 py-1.5 rounded-full shrink-0 transition-all text-[11px] cursor-pointer border ${
                isActive
                  ? 'bg-amber-400 text-zinc-950 border-amber-400 font-semibold shadow-sm'
                  : 'bg-white dark:bg-[#10131a] hover:border-amber-500/40 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Main Interactive Pinout Layout: SVG Diagram + Selected Pin Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive Visual SVG Diagram */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 tactile-surface overflow-hidden">
            <PinoutDiagramSvg
              board={currentBoard}
              selectedPin={selectedPin}
              onSelectPin={(pin) => setSelectedPin(pin)}
              activeProtocolFilter={activeProtocolFilter}
            />
          </div>

          {/* Critical Board Warnings Callout */}
          {currentBoard.criticalWarnings.length > 0 && (
            <div className="rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 p-4 space-y-2 text-zinc-600 dark:text-zinc-300 text-xs">
              <div className="flex items-center space-x-2 font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Critical Hardware & Logic Safety Warnings</span>
              </div>
              <ul className="space-y-1 pl-6 list-disc text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                {currentBoard.criticalWarnings.map((warn, i) => (
                  <li key={i}>{warn}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Deep-Dive Pin Inspector Card */}
        <div className="lg:col-span-5 space-y-4">
          {selectedPin ? (
            <div className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-5 space-y-4 text-zinc-800 dark:text-zinc-200 tactile-surface">
              
              {/* Pin Header */}
              <div className="flex items-start justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-amber-600 dark:text-amber-400 font-mono text-[10px] font-bold uppercase tracking-wider">
                      PIN #{selectedPin.pinSequence} ({selectedPin.side.toUpperCase()})
                    </span>
                    {selectedPin.isStrappingPin && (
                      <span className="px-2 py-0.5 rounded-sm bg-white dark:bg-[#0e1118] border border-amber-400/40 text-amber-600 dark:text-amber-400 font-mono text-[10px] font-bold uppercase tracking-wider">
                        STRAPPING PIN
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-mono mt-1">
                    {selectedPin.pinName}
                  </h3>
                </div>

                <span className={`px-2.5 py-1 rounded-sm text-xs font-mono font-bold uppercase tracking-wider ${
                  selectedPin.safeForBoot ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                }`}>
                  {selectedPin.safeForBoot ? '✓ Safe For Boot' : '⚠ Caution on Boot'}
                </span>
              </div>

              {/* Pin Attributes Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Voltage Tolerance:</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">{selectedPin.voltage}</span>
                </div>
                <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Max Pin Current:</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedPin.maxCurrentMa} mA</span>
                </div>
                <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Internal Pull-up:</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedPin.pullUpAvailable ? 'Yes (Software)' : 'None / External'}</span>
                </div>
                <div className="bg-zinc-50 dark:bg-[#090b10] p-2.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400 text-[10px] block">Primary Category:</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">{selectedPin.primaryType}</span>
                </div>
              </div>

              {/* Supported Communication Protocols */}
              <div className="space-y-1.5">
                <span className="text-xs font-mono font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">Supported Hardware Protocols:</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedPin.protocols.map((proto) => (
                    <span
                      key={proto}
                      className="px-2 py-0.5 rounded-sm bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-[10px] font-mono font-bold uppercase"
                    >
                      {proto}
                    </span>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">Hardware Pin Description:</span>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-[#090b10] p-3 rounded-sm border border-zinc-200 dark:border-zinc-800 font-sans">
                  {selectedPin.description}
                </p>
              </div>

              {/* Recommended Connection & Why */}
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Recommended Uses (Why Connect Here):</span>
                </span>
                <p className="text-xs text-zinc-800 dark:text-zinc-200 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 p-3 rounded-sm leading-relaxed font-sans">
                  {selectedPin.recommendedUse}
                </p>
              </div>

              {/* Caution Warning if any */}
              {selectedPin.cautionWarning && (
                <div className="p-3 rounded-sm bg-zinc-50 dark:bg-[#090b10] border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-start space-x-2 font-sans">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span>{selectedPin.cautionWarning}</span>
                </div>
              )}

            </div>
          ) : (
            <div className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-8 text-center text-zinc-500 dark:text-zinc-400 space-y-2 font-sans">
              <Info className="w-8 h-8 mx-auto text-zinc-500 dark:text-zinc-400" />
              <p className="text-xs">Click any pin on the diagram to inspect its detailed specifications.</p>
            </div>
          )}

          {/* Board Architecture Specs Card */}
          <div className="rounded-md bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 p-5 space-y-3 text-xs tactile-surface">
            <h4 className="font-mono font-bold text-zinc-900 dark:text-zinc-100 flex items-center space-x-1.5 uppercase tracking-wider">
              <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{currentBoard.shortName} Architecture Specs</span>
            </h4>
            
            <div className="space-y-2 text-zinc-600 dark:text-zinc-300 divide-y divide-zinc-200 dark:divide-zinc-800 text-[11px] font-mono">
              <div className="flex justify-between py-1">
                <span className="text-zinc-500 dark:text-zinc-400">Processor Core:</span>
                <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{currentBoard.architecture}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-500 dark:text-zinc-400">Flash & SRAM:</span>
                <span className="text-zinc-800 dark:text-zinc-200">{currentBoard.flashMemory} Flash / {currentBoard.sram}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-500 dark:text-zinc-400">Connectivity:</span>
                <span className="text-emerald-600 dark:text-emerald-400">{currentBoard.wirelessConnectivity}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-500 dark:text-zinc-400">Hardware Peripherals:</span>
                <span className="text-zinc-600 dark:text-zinc-300">
                  {currentBoard.gpioPinsCount} GPIO · {currentBoard.adcPinsCount} ADC · {currentBoard.pwmPinsCount} PWM · {currentBoard.i2cCount} I2C · {currentBoard.spiCount} SPI
                </span>
              </div>
            </div>

            {/* Video Lesson for this board */}
            {currentBoard.videos && currentBoard.videos.length > 0 && (
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
                <span className="text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
                  Featured Board Tutorial & Pinout Video
                </span>
                {currentBoard.videos.map((vid) => (
                  <div key={vid.id} className="p-3.5 rounded-sm bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 block font-bold">
                          {vid.channel} · {vid.duration}
                        </span>
                        <h5 className="font-bold text-zinc-900 dark:text-zinc-100 text-xs mt-0.5 font-sans">{vid.title}</h5>
                      </div>
                      <button
                        onClick={() => onOpenVideoModal && onOpenVideoModal(vid)}
                        className="px-3 py-1.5 rounded-sm bg-amber-400 hover:bg-amber-300 text-zinc-950 font-mono text-xs uppercase tracking-wider font-bold flex items-center space-x-1.5 shrink-0 transition-all cursor-pointer shadow-xs active:scale-98"
                      >
                        <Play className="w-3.5 h-3.5 fill-neutral-950" />
                        <span>Watch</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">{vid.summary}</p>
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
