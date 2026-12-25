import React, { useState } from 'react';
import { Cpu, Activity, AlertTriangle, CheckCircle2, ShieldCheck, Zap, Layers, Wrench, Sparkles, BookOpen, ArrowRight } from 'lucide-react';
import { MICROCONTROLLER_BOARDS } from '../../data/learningBoardsData';
import { SENSOR_TOPICS } from '../../data/learningSensorsData';

export const PracticalGuidesView: React.FC = () => {
  const [selectedMcuId, setSelectedMcuId] = useState<string>('esp32-devkit-v1');
  const [selectedSensorId, setSelectedSensorId] = useState<string>('hc-sr04-ultrasonic');

  const selectedMcu = MICROCONTROLLER_BOARDS.find((b) => b.id === selectedMcuId) || MICROCONTROLLER_BOARDS[0];
  const selectedSensor = SENSOR_TOPICS.find((s) => s.id === selectedSensorId) || SENSOR_TOPICS[0];

  // Logic Level Analysis
  const isMcu3V3 = selectedMcu.operatingVoltage.includes('3.3V');
  const isSensor5V = selectedSensor.specs.operatingVoltage.includes('5.0V') || selectedSensor.specs.operatingVoltage.includes('5V');
  const isDirectlyCompatible = (isMcu3V3 && !isSensor5V) || (!isMcu3V3 && isSensor5V) || selectedSensor.specs.operatingVoltage.includes('3.3V to 5');

  return (
    <div className="space-y-6">
      
      {/* Hero Banner */}
      <div className="rounded-2xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 p-6 sm:p-8 text-zinc-900 dark:text-zinc-100 space-y-3 tactile-surface">
        <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 font-mono text-[11px] uppercase tracking-wider font-semibold">
          <Wrench className="w-3.5 h-3.5" />
          <span>Lab Wiring & Compatibility Engine</span>
        </div>
        
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Microcontroller & Sensor Wiring Matchmaker
        </h2>
        
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
          Select any development board and sensor module to verify <strong className="text-zinc-900 dark:text-zinc-200">voltage level compatibility</strong>, pull-up resistor requirements, and color-coded breadboard wiring before applying power.
        </p>
      </div>

      {/* Interactive Matchmaker Configurator */}
      <div className="rounded-2xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 p-6 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* 1. Select Microcontroller */}
          <div className="space-y-2.5">
            <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-amber-500" />
              <span>1. Development Board</span>
            </label>
            <select
              value={selectedMcuId}
              onChange={(e) => setSelectedMcuId(e.target.value)}
              className="w-full p-2.5 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 font-mono focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              {MICROCONTROLLER_BOARDS.map((board) => (
                <option key={board.id} value={board.id}>
                  {board.name} ({board.operatingVoltage})
                </option>
              ))}
            </select>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-[#090b10] p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 font-mono">
              Logic Rating: <strong className="text-amber-600 dark:text-amber-400">{selectedMcu.operatingVoltage}</strong>
            </div>
          </div>

          {/* 2. Select Sensor */}
          <div className="space-y-2.5">
            <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 flex items-center space-x-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              <span>2. Sensor / Peripheral</span>
            </label>
            <select
              value={selectedSensorId}
              onChange={(e) => setSelectedSensorId(e.target.value)}
              className="w-full p-2.5 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 font-mono focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {SENSOR_TOPICS.map((sensor) => (
                <option key={sensor.id} value={sensor.id}>
                  {sensor.modelNumber} — {sensor.name}
                </option>
              ))}
            </select>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-[#090b10] p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 font-mono">
              Supply: <strong className="text-zinc-800 dark:text-zinc-200">{selectedSensor.specs.operatingVoltage}</strong> · Interface: <strong className="text-amber-600 dark:text-amber-400">{selectedSensor.specs.outputType}</strong>
            </div>
          </div>

        </div>

        {/* Dynamic Compatibility Verdict Card */}
        <div className={`p-5 rounded-xl border space-y-2.5 ${
          isDirectlyCompatible
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
            : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              {isDirectlyCompatible ? (
                <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              )}
              <h4 className="font-mono font-bold text-xs uppercase tracking-wider">
                {isDirectlyCompatible
                  ? 'Direct Logic Compatibility: Safe'
                  : 'Voltage Level Shifting Required'}
              </h4>
            </div>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white/70 dark:bg-[#090b10]/80 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200">
              {selectedMcu.shortName} + {selectedSensor.modelNumber}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-200">
            {isDirectlyCompatible
              ? `The ${selectedSensor.modelNumber} operates natively within the ${selectedMcu.operatingVoltage} logic specifications of the ${selectedMcu.name}. You can connect digital/analog signal lines directly without voltage dividers.`
              : `CRITICAL SAFETY NOTE: The ${selectedSensor.modelNumber} outputs a 5.0V signal, while the ${selectedMcu.name} has strict 3.3V logic inputs. Connect a 1kΩ series resistor and a 2kΩ pull-down resistor to GND on the sensor output line to step 5.0V down to a safe 3.33V level.`}
          </p>
        </div>

        {/* Step-by-Step Breadboard Wiring Table */}
        <div className="space-y-3 pt-2">
          <h4 className="font-mono font-semibold text-zinc-500 dark:text-zinc-400 text-[11px] uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-4 h-4 text-amber-500" />
            <span>Recommended Breadboard Pin-to-Pin Wiring</span>
          </h4>

          <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl">
            <table className="w-full text-left text-[11px] font-mono divide-y divide-zinc-200 dark:divide-zinc-800">
              <thead className="bg-zinc-50 dark:bg-[#090b10] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-3.5">Step</th>
                  <th className="py-3 px-3.5">Sensor Pin</th>
                  <th className="py-3 px-3.5">Board Pin</th>
                  <th className="py-3 px-3.5">Jumper Color</th>
                  <th className="py-3 px-3.5">Function</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-[#10131a]">
                {selectedSensor.circuitDiagram.wiringSteps.map((step) => (
                  <tr key={step.step} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                    <td className="py-2.5 px-3.5 font-bold text-amber-600 dark:text-amber-400">#{step.step}</td>
                    <td className="py-2.5 px-3.5 font-bold text-zinc-900 dark:text-zinc-100">{step.fromComponentPin}</td>
                    <td className="py-2.5 px-3.5 font-bold text-emerald-600 dark:text-emerald-400">{step.toBoardPin}</td>
                    <td className="py-2.5 px-3.5">
                      <span className="inline-flex items-center space-x-1.5 font-sans text-zinc-700 dark:text-zinc-300">
                        <span className="w-2.5 h-2.5 rounded-full" style={{
                          backgroundColor: step.wireColor.toLowerCase() === 'red' ? '#ef4444' :
                            step.wireColor.toLowerCase() === 'black' ? '#525252' :
                            step.wireColor.toLowerCase() === 'yellow' ? '#f59e0b' :
                            step.wireColor.toLowerCase() === 'blue' ? '#38bdf8' : '#a855f7'
                        }}></span>
                        <span>{step.wireColor}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 text-zinc-600 dark:text-zinc-400 font-sans">{step.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Embedded Systems Best Practices Checklist */}
      <div className="rounded-2xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 p-6 space-y-4 text-xs text-zinc-700 dark:text-zinc-300 tactile-surface">
        <h3 className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-xs uppercase tracking-wider flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Hardware Prototyping Golden Rules</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-1">
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400 block uppercase tracking-wider">1. Double-Check Ground First</span>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">Never power on a circuit before confirming all modular boards share a unified 0V common ground return.</p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-1">
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400 block uppercase tracking-wider">2. Decouple Noisy Actuators</span>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">High-current servo motors and relay coils must use external power supplies to prevent MCU brownout resets.</p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-1">
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400 block uppercase tracking-wider">3. Pull-Up Resistors on I2C Buses</span>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">I2C lines (SDA and SCL) are open-drain and always require 4.7kΩ pull-up resistors to VCC.</p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-1">
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400 block uppercase tracking-wider">4. Respect 3.3V GPIO Limits</span>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">ESP32, RP2040 Pico, and STM32 chips are strictly 3.3V logic. Always shift 5V inputs down with resistors.</p>
          </div>
        </div>
      </div>

    </div>
  );
};
