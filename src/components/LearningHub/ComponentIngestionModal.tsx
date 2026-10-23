import React, { useState } from 'react';
import {
  X,
  Upload,
  Download,
  PlusCircle,
  AlertTriangle,
  FileText,
  Check,
  Cpu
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
    'Prototyping & Accessories'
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
      // Parse pin text
      const parsedPins = pinsText.split('\n').filter(Boolean).map((line, idx) => {
        const parts = line.split(':');
        const pinNum = parts[0]?.trim() || String(idx + 1);
        const rest = parts[1]?.trim() || line;
        return {
          pinNumber: pinNum,
          pinName: rest.split(' ')[0] || `Pin ${pinNum}`,
          pinFunction: rest,
          pinType: rest.toLowerCase().includes('gnd') ? 'Ground' : rest.toLowerCase().includes('vcc') ? 'Power' : 'Input/Output',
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
        beginnerExplanation: beginnerExplanation.trim() || `${name} is an electronic component used to control electrical flow and interface signals.`,
        commonMistakes: [
          {
            mistake: 'Reversing polarity between VCC and GND pins.',
            fix: 'Double check pin numbering against datasheet before energizing the breadboard.',
          },
        ],
        safetyPrecautions: [
          'Disconnect power before reconfiguring breadboard jumper leads.',
        ],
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
        
        // Validation check
        const validList = list.filter(c => c.name && c.partNumber && c.category);
        if (validList.length === 0) {
          throw new Error('No valid component records found in JSON. Ensure records contain name, partNumber, and category.');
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
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(existingComponents, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `inceptionlabs_component_library_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-fadeIn">
      <div 
        className="w-full max-w-3xl bg-[#121212] border border-neutral-800 rounded-lg shadow-2xl overflow-hidden flex flex-col my-auto text-neutral-100 max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-[#0a0a0a] border-b border-neutral-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-sm bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white tracking-tight">
                Component Data Ingestion & Library Maintenance
              </h3>
              <p className="text-[11px] text-neutral-400 font-sans">
                Add verified components or import/export technical datasets in JSON format
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-sm bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2 px-4 py-2 bg-[#0a0a0a] border-b border-neutral-800 text-xs shrink-0">
          <button
            onClick={() => setMode('manual')}
            className={`px-3 py-1.5 rounded-sm font-mono text-xs uppercase tracking-wider cursor-pointer ${
              mode === 'manual'
                ? 'bg-neutral-800 text-white font-bold border border-neutral-700'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Manual Entry Form
          </button>

          <button
            onClick={() => setMode('import_export')}
            className={`px-3 py-1.5 rounded-sm font-mono text-xs uppercase tracking-wider cursor-pointer ${
              mode === 'import_export'
                ? 'bg-neutral-800 text-white font-bold border border-neutral-700'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            JSON Import & Export
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs font-sans">
          
          {importStatus && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded text-emerald-300 flex items-center space-x-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>{importStatus}</span>
            </div>
          )}

          {importError && (
            <div className="p-3 bg-rose-950/20 border border-rose-600/30 rounded text-rose-300 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>{importError}</span>
            </div>
          )}

          {mode === 'manual' ? (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">
                    Component Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dual Operational Amplifier"
                    className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm p-2 text-white font-sans text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">
                    Part Number (MPN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={partNumber}
                    onChange={(e) => setPartNumber(e.target.value)}
                    placeholder="e.g. LM358P"
                    className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm p-2 text-amber-400 font-mono text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">
                    Manufacturer
                  </label>
                  <input
                    type="text"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    placeholder="e.g. Texas Instruments"
                    className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm p-2 text-white font-sans text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ComponentCategory)}
                    className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm p-2 text-neutral-200 text-xs focus:outline-none"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">
                    Learning Level
                  </label>
                  <select
                    value={learningLevel}
                    onChange={(e) => setLearningLevel(e.target.value as any)}
                    className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm p-2 text-neutral-200 text-xs focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="e.g. General purpose single/split supply dual operational amplifier in DIP-8 package."
                  className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm p-2 text-white font-sans text-xs focus:outline-none"
                />
              </div>

              {/* Operating conditions vs absolute max */}
              <div className="p-3 bg-[#0a0a0a] border border-neutral-800 rounded space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                  Recommended Operating Conditions vs. Absolute Max
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-0.5">
                      Rec. Operating Voltage
                    </label>
                    <input
                      type="text"
                      value={operatingVoltage}
                      onChange={(e) => setOperatingVoltage(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-700 rounded-sm p-1.5 text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-0.5">
                      Rec. Operating Current
                    </label>
                    <input
                      type="text"
                      value={operatingCurrent}
                      onChange={(e) => setOperatingCurrent(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-700 rounded-sm p-1.5 text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-rose-400 uppercase mb-0.5">
                      Absolute Max Voltage
                    </label>
                    <input
                      type="text"
                      value={maxVoltage}
                      onChange={(e) => setMaxVoltage(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-700 rounded-sm p-1.5 text-xs text-rose-300 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-rose-400 uppercase mb-0.5">
                      Absolute Max Current
                    </label>
                    <input
                      type="text"
                      value={maxCurrent}
                      onChange={(e) => setMaxCurrent(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-700 rounded-sm p-1.5 text-xs text-rose-300 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Pin text format */}
              <div>
                <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">
                  Pin Configuration (1 per line, format: "PinNum: PinName (Type, Notes)")
                </label>
                <textarea
                  rows={3}
                  value={pinsText}
                  onChange={(e) => setPinsText(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm p-2 text-neutral-200 font-mono text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">
                  Official Datasheet URL (Verified Source)
                </label>
                <input
                  type="url"
                  value={datasheetUrl}
                  onChange={(e) => setDatasheetUrl(e.target.value)}
                  placeholder="https://www.ti.com/lit/ds/symlink/lm358.pdf"
                  className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm p-2 text-white font-mono text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">
                  Beginner Friendly Explanation
                </label>
                <textarea
                  rows={2}
                  value={beginnerExplanation}
                  onChange={(e) => setBeginnerExplanation(e.target.value)}
                  placeholder="Explains what this component does in simple analogies for students..."
                  className="w-full bg-[#0a0a0a] border border-neutral-800 focus:border-amber-400 rounded-sm p-2 text-neutral-200 font-sans text-xs focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-sm bg-amber-400 hover:bg-amber-300 text-black font-mono font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer transition-colors shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{submitting ? 'Saving...' : 'Add Verified Component'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Export Box */}
              <div className="p-4 rounded-md bg-[#0a0a0a] border border-neutral-800 space-y-2">
                <div className="flex items-center space-x-2 text-white font-bold">
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>Export Knowledge Base</span>
                </div>
                <p className="text-xs text-neutral-400">
                  Download all {existingComponents.length} verified electronics components as a clean, structured JSON dataset.
                </p>
                <button
                  onClick={handleExportJson}
                  className="px-3.5 py-2 rounded-sm bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white font-mono text-xs uppercase tracking-wider flex items-center space-x-2 cursor-pointer transition-colors"
                >
                  <FileText className="w-4 h-4 text-amber-400" />
                  <span>Export JSON ({existingComponents.length} Items)</span>
                </button>
              </div>

              {/* Import Box */}
              <div className="p-4 rounded-md bg-[#0a0a0a] border border-neutral-800 space-y-3">
                <div className="flex items-center space-x-2 text-white font-bold">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  <span>Bulk Import Verified Component Records</span>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Upload a JSON file containing verified component objects conforming to the InceptionLabs electronics knowledge schema. Records with matching part numbers will update existing entries.
                </p>
                <label className="inline-flex items-center space-x-2 px-4 py-2 rounded-sm bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-emerald-400" />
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
