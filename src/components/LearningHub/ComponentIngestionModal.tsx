import React, { useState } from 'react';
import {
  X,
  Upload,
  Download,
  PlusCircle,
  AlertTriangle,
  FileText,
  Check,
  Cpu,
} from 'lucide-react';
import { ComponentCategory, VerifiedComponent } from '../../types';

interface ComponentIngestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveComponent: (component: VerifiedComponent) => Promise<void>;
  onBulkImport: (components: VerifiedComponent[]) => Promise<number>;
  existingComponents: VerifiedComponent[];
}

export const ComponentIngestionModal: React.FC<ComponentIngestionModalProps> = ({
  isOpen,
  onClose,
  onSaveComponent,
  onBulkImport,
  existingComponents,
}) => {
  const [mode, setMode] = useState<'manual' | 'import_export'>('manual');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Manual Form States
  const [name, setName] = useState('');
  const [partNumber, setPartNumber] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [category, setCategory] = useState<ComponentCategory>('Basic Electronic Components');
  const [shortDescription, setShortDescription] = useState('');
  const [operatingVoltage, setOperatingVoltage] = useState('3.3V to 5.0V DC');
  const [operatingCurrent, setOperatingCurrent] = useState('15 mA');
  const [maxVoltage, setMaxVoltage] = useState('6.0V DC');
  const [maxCurrent, setMaxCurrent] = useState('50 mA');
  const [datasheetUrl, setDatasheetUrl] = useState('');
  const [beginnerExplanation, setBeginnerExplanation] = useState('');
  const [pinsText, setPinsText] = useState('1: VCC (Power, 5V)\n2: OUT (Output, Signal)\n3: GND (Ground, 0V)');
  const [learningLevel, setLearningLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');

  const categoriesList: ComponentCategory[] = [
    'Basic Electronic Components',
    'Integrated Circuits',
    'Microcontrollers & Dev Boards',
    'Sensors',
    'Communication Modules',
    'Displays & Output Devices',
    'Power Electronics',
    'Prototyping & Accessories',
  ];

  if (!isOpen) return null;

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !partNumber.trim()) {
      setImportError('Component Name and Part Number are required.');
      return;
    }

    setSubmitting(true);
    setImportError(null);

    try {
      const parsedPins = pinsText
        .split('\n')
        .filter(Boolean)
        .map((line, idx) => {
          const parts = line.split(':');
          const pinNum = parts[0]?.trim() || String(idx + 1);
          const rest = parts[1]?.trim() || line;
          return {
            pinNumber: pinNum,
            pinName: rest.split(' ')[0] || `Pin ${pinNum}`,
            pinFunction: rest,
            pinType: rest.toLowerCase().includes('gnd')
              ? 'Ground'
              : rest.toLowerCase().includes('vcc')
              ? 'Power'
              : 'Input/Output',
            description: rest,
          };
        });

      const newComp: VerifiedComponent = {
        id: `custom_${Date.now()}_${partNumber.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        name: name.trim(),
        partNumber: partNumber.trim(),
        manufacturer: manufacturer.trim() || 'Generic / Multiple Sources',
        category,
        subcategory: 'Custom Lab Component',
        shortDescription: shortDescription.trim() || `${name} electronic component for rapid prototyping.`,
        operatingPrinciple: 'Solid-state semiconductor operation as specified in manufacturer documentation.',
        operatingVoltage,
        supplyVoltage: operatingVoltage,
        operatingCurrent,
        inputOutputCharacteristics: 'Standard digital/analog characteristics',
        communicationInterfaces: 'GPIO / Analog',
        electricalCharacteristics: {
          'Operating Voltage': operatingVoltage,
          'Operating Current': operatingCurrent,
        },
        absoluteMaxRatings: {
          maxVoltage,
          maxCurrent,
          powerDissipation: '500 mW',
          operatingTemp: '-40°C to +85°C',
          storageTemp: '-55°C to +125°C',
        },
        pinConfiguration: parsedPins,
        typicalApplications: ['Educational electronics', 'Breadboard circuit design'],
        compatibleBoards: ['Arduino Uno', 'ESP32 DevKit', 'Raspberry Pi Pico'],
        wiringInstructions: [
          'Connect Ground to MCU system ground rail.',
          'Connect VCC to regulated voltage rail within recommended range.',
          'Add a 100nF ceramic decoupling capacitor across VCC and GND.',
        ],
        exampleCircuit: `Standard test circuit powered by ${operatingVoltage} rail.`,
        beginnerExplanation:
          beginnerExplanation.trim() ||
          `${name} is an electronic component used to control electrical flow and interface signals.`,
        commonMistakes: [
          {
            mistake: 'Reversing polarity between VCC and GND pins.',
            fix: 'Double check pin numbering against datasheet before energizing the breadboard.',
          },
        ],
        safetyPrecautions: ['Disconnect power before reconfiguring breadboard jumper leads.'],
        datasheetUrl: datasheetUrl.trim() || 'https://www.datasheets.com/',
        manufacturerUrl: datasheetUrl.trim() || 'https://www.datasheets.com/',
        sourceUrls: [
          {
            label: 'Manufacturer Verified Record',
            url: datasheetUrl.trim() || 'https://www.datasheets.com/',
            sourceType: 'Manufacturer Datasheet',
          },
        ],
        advantages: ['Standard footprint', 'Reliable performance in typical conditions'],
        limitations: ['Follow strict voltage and thermal operating bounds'],
        learningLevel,
        verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
        packageTypes: ['DIP / Module'],
        relatedComponentIds: [],
        lastVerified: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await onSaveComponent(newComp);
      setImportStatus(`Successfully saved ${newComp.name} (${newComp.partNumber})`);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      setImportError(err.message || 'Failed to save component.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJsonImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const list: VerifiedComponent[] = Array.isArray(parsed) ? parsed : [parsed];

        const validList = list.filter((c) => c.name && c.partNumber && c.category);
        if (validList.length === 0) {
          throw new Error(
            'No valid component records found in JSON. Ensure records contain name, partNumber, and category.'
          );
        }

        const count = await onBulkImport(validList);
        setImportStatus(`Successfully imported ${count} components into knowledge base.`);
        setTimeout(() => onClose(), 1500);
      } catch (err: any) {
        setImportError(err.message || 'Invalid JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleExportJson = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(existingComponents, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `inception_component_library_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const inputClass =
    'w-full bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 focus:border-amber-500 rounded-lg px-3 py-2 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 text-xs focus:outline-none transition-colors';

  const labelClass =
    'block text-[11px] font-mono font-medium text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto text-zinc-900 dark:text-zinc-100 max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-zinc-50 dark:bg-[#090b10] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Cpu className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-white tracking-tight truncate">
                Component Data &amp; Library Manager
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                Add verified components or import/export technical datasets in JSON format
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg bg-zinc-200/70 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Tab Switcher */}
        <div className="px-5 py-2.5 bg-zinc-50/70 dark:bg-[#0b0e14] border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div className="inline-flex p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 gap-1">
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`px-3.5 py-1.5 rounded-md font-mono text-xs font-medium transition-all cursor-pointer ${
                mode === 'manual'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Manual Entry
            </button>

            <button
              type="button"
              onClick={() => setMode('import_export')}
              className={`px-3.5 py-1.5 rounded-md font-mono text-xs font-medium transition-all cursor-pointer ${
                mode === 'import_export'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              JSON Import &amp; Export
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          {importStatus && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 flex items-center space-x-2 font-medium">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{importStatus}</span>
            </div>
          )}

          {importError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-700 dark:text-rose-300 flex items-center space-x-2 font-medium">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{importError}</span>
            </div>
          )}

          {mode === 'manual' ? (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelClass}>Component Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dual Operational Amplifier"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Part Number (MPN) *</label>
                  <input
                    type="text"
                    required
                    value={partNumber}
                    onChange={(e) => setPartNumber(e.target.value)}
                    placeholder="e.g. LM358P"
                    className={`${inputClass} font-mono text-amber-700 dark:text-amber-300`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className={labelClass}>Manufacturer</label>
                  <input
                    type="text"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    placeholder="e.g. Texas Instruments"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ComponentCategory)}
                    className={`${inputClass} cursor-pointer`}
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Learning Level</label>
                  <select
                    value={learningLevel}
                    onChange={(e) => setLearningLevel(e.target.value as any)}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Short Description</label>
                <input
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="General purpose single/split supply dual op-amp in DIP-8 package."
                  className={inputClass}
                />
              </div>

              {/* Operating conditions vs absolute max */}
              <div className="p-4 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">
                  Recommended Operating Conditions vs. Absolute Max
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">
                      Rec. Voltage
                    </label>
                    <input
                      type="text"
                      value={operatingVoltage}
                      onChange={(e) => setOperatingVoltage(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">
                      Rec. Current
                    </label>
                    <input
                      type="text"
                      value={operatingCurrent}
                      onChange={(e) => setOperatingCurrent(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-rose-600 dark:text-rose-400 uppercase mb-1">
                      Abs. Max Voltage
                    </label>
                    <input
                      type="text"
                      value={maxVoltage}
                      onChange={(e) => setMaxVoltage(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-rose-300 dark:border-rose-500/40 rounded-lg px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-300 font-mono focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-rose-600 dark:text-rose-400 uppercase mb-1">
                      Abs. Max Current
                    </label>
                    <input
                      type="text"
                      value={maxCurrent}
                      onChange={(e) => setMaxCurrent(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-rose-300 dark:border-rose-500/40 rounded-lg px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-300 font-mono focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* Pin configuration */}
              <div>
                <label className={labelClass}>
                  Pin Configuration (1 per line: &quot;PinNum: PinName (Type, Notes)&quot;)
                </label>
                <textarea
                  rows={3}
                  value={pinsText}
                  onChange={(e) => setPinsText(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className={labelClass}>Official Datasheet URL</label>
                <input
                  type="url"
                  value={datasheetUrl}
                  onChange={(e) => setDatasheetUrl(e.target.value)}
                  placeholder="https://www.ti.com/lit/ds/symlink/lm358.pdf"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className={labelClass}>Beginner Explanation</label>
                <textarea
                  rows={2}
                  value={beginnerExplanation}
                  onChange={(e) => setBeginnerExplanation(e.target.value)}
                  placeholder="Explain what this component does in simple terms..."
                  className={inputClass}
                />
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-mono text-xs font-medium cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-mono font-semibold text-xs flex items-center space-x-1.5 cursor-pointer transition-colors shadow-sm disabled:opacity-50"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{submitting ? 'Saving...' : 'Add Component'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Export Box */}
              <div className="p-5 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center space-x-2.5 text-zinc-900 dark:text-white font-semibold text-sm">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-amber-400">
                    <Download className="w-4 h-4" />
                  </div>
                  <span>Export Knowledge Base</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Download all <strong className="text-zinc-900 dark:text-zinc-100">{existingComponents.length}</strong> verified electronics components as a structured JSON dataset.
                </p>
                <button
                  onClick={handleExportJson}
                  className="px-4 py-2 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-mono text-xs font-medium flex items-center space-x-2 cursor-pointer transition-colors shadow-sm"
                >
                  <FileText className="w-4 h-4 text-amber-500" />
                  <span>Export JSON ({existingComponents.length} Items)</span>
                </button>
              </div>

              {/* Import Box */}
              <div className="p-5 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center space-x-2.5 text-zinc-900 dark:text-white font-semibold text-sm">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Upload className="w-4 h-4" />
                  </div>
                  <span>Bulk Import Component Records</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Upload a JSON file containing verified component objects conforming to the Inception Labs schema. Matching part numbers update existing entries.
                </p>
                <label className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-semibold cursor-pointer transition-colors shadow-sm">
                  <Upload className="w-4 h-4" />
                  <span>Select JSON File</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleJsonImport}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
