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
      <div className="rounded-md bg-[#121212] border border-neutral-800 p-6 sm:p-8 text-neutral-100 space-y-4 tactile-surface">
        <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-sm bg-amber-400/10 border border-amber-400/20 text-amber-400 font-mono text-xs uppercase tracking-wider font-bold">
          <Wrench className="w-3.5 h-3.5 text-amber-400" />
          <span>Practical Lab Wiring & Compatibility Engine</span>
        </div>
        
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-100">
          Microcontroller & Sensor Wiring Matchmaker
        </h2>
        
        <p className="text-xs sm:text-sm text-neutral-400 max-w-3xl leading-relaxed font-sans">
          Select any development board and any sensor module to verify <strong>voltage level compatibility</strong>, determine pull-up resistor requirements, and obtain color-coded breadboard wiring instructions before applying power.
        </p>
      </div>

      {/* Interactive Matchmaker Configurator */}
      <div className="rounded-md bg-[#121212] border border-neutral-800 p-6 space-y-6 text-neutral-200 tactile-surface">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* 1. Select Microcontroller */}
          <div className="space-y-3">
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-300 flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>1. Choose Development Board:</span>
            </label>
            <select
              value={selectedMcuId}
              onChange={(e) => setSelectedMcuId(e.target.value)}
              className="w-full p-2.5 bg-[#0a0a0a] border border-neutral-800 rounded-sm text-xs text-neutral-100 font-mono focus:outline-none focus:border-amber-400"
            >
              {MICROCONTROLLER_BOARDS.map((board) => (
                <option key={board.id} value={board.id}>
                  {board.name} ({board.operatingVoltage})
                </option>
              ))}
            </select>
            <div className="text-[11px] text-neutral-400 bg-[#0a0a0a] p-3 rounded-sm border border-neutral-800 font-mono">
              <strong>Logic Rating:</strong> <span className="text-amber-400">{selectedMcu.operatingVoltage}</span>
            </div>
          </div>

          {/* 2. Select Sensor */}
          <div className="space-y-3">
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-300 flex items-center space-x-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>2. Choose Sensor / Peripheral:</span>
            </label>
            <select
              value={selectedSensorId}
              onChange={(e) => setSelectedSensorId(e.target.value)}
              className="w-full p-2.5 bg-[#0a0a0a] border border-neutral-800 rounded-sm text-xs text-neutral-100 font-mono focus:outline-none focus:border-amber-400"
            >
              {SENSOR_TOPICS.map((sensor) => (
                <option key={sensor.id} value={sensor.id}>
                  {sensor.modelNumber} — {sensor.name}
                </option>
              ))}
            </select>
            <div className="text-[11px] text-neutral-400 bg-[#0a0a0a] p-3 rounded-sm border border-neutral-800 font-mono">
              <strong>Sensor Supply:</strong> <span className="text-neutral-200">{selectedSensor.specs.operatingVoltage}</span> · <strong>Interface:</strong> <span className="text-amber-400">{selectedSensor.specs.outputType}</span>
            </div>
          </div>

        </div>

        {/* Dynamic Compatibility Verdict Card */}
        <div className={`p-4 rounded-sm border space-y-3 ${
          isDirectlyCompatible
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            : 'bg-amber-400/10 border-amber-400/30 text-amber-300'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              {isDirectlyCompatible ? (
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              )}
              <h4 className="font-mono font-bold text-xs uppercase tracking-wider">
                {isDirectlyCompatible
                  ? 'Direct Logic Compatibility: 100% Safe'
                  : 'Voltage Level Shifting Required for Safe Operation'}
              </h4>
            </div>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-xs bg-[#0a0a0a] border border-neutral-800 text-neutral-300">
              {selectedMcu.shortName} + {selectedSensor.modelNumber}
            </span>
          </div>

          <p className="text-xs leading-relaxed font-sans text-neutral-200">
            {isDirectlyCompatible
              ? `The ${selectedSensor.modelNumber} operates natively within the ${selectedMcu.operatingVoltage} logic specifications of the ${selectedMcu.name}. You can connect digital/analog signal lines directly without voltage dividers.`
              : `CRITICAL SAFETY NOTE: The ${selectedSensor.modelNumber} outputs a 5.0V signal, while the ${selectedMcu.name} has strict 3.3V logic inputs. Connect a 1kΩ series resistor and a 2kΩ pull-down resistor to GND on the sensor output line to step 5.0V down to a safe 3.33V level.`}
          </p>
        </div>

        {/* Step-by-Step Breadboard Wiring Table */}
        <div className="space-y-3 pt-2">
          <h4 className="font-mono font-bold text-neutral-200 text-xs uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Recommended Breadboard Pin-to-Pin Wiring</span>
          </h4>

          <div className="overflow-x-auto border border-neutral-800 rounded-sm">
            <table className="w-full text-left text-[11px] font-mono divide-y divide-neutral-800">
              <thead className="bg-[#0a0a0a] text-neutral-400 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Step</th>
                  <th className="py-2.5 px-3">Sensor Pin</th>
                  <th className="py-2.5 px-3">Microcontroller Pin</th>
                  <th className="py-2.5 px-3">Jumper Color</th>
                  <th className="py-2.5 px-3">Engineering Function</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800 bg-[#121212]">
                {selectedSensor.circuitDiagram.wiringSteps.map((step) => (
                  <tr key={step.step} className="hover:bg-neutral-900/50 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-amber-400">#{step.step}</td>
                    <td className="py-2.5 px-3 font-bold text-neutral-100">{step.fromComponentPin}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-400">{step.toBoardPin}</td>
                    <td className="py-2.5 px-3">
                      <span className="inline-flex items-center space-x-1.5 font-sans text-neutral-300">
                        <span className="w-2.5 h-2.5 rounded-xs" style={{
                          backgroundColor: step.wireColor.toLowerCase() === 'red' ? '#ef4444' :
                            step.wireColor.toLowerCase() === 'black' ? '#525252' :
                            step.wireColor.toLowerCase() === 'yellow' ? '#f59e0b' :
                            step.wireColor.toLowerCase() === 'blue' ? '#38bdf8' : '#a855f7'
                        }}></span>
                        <span>{step.wireColor}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-neutral-400 font-sans">{step.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Embedded Systems Best Practices Checklist */}
      <div className="rounded-md bg-[#121212] border border-neutral-800 p-6 space-y-4 text-xs text-neutral-300 tactile-surface">
        <h3 className="font-mono font-bold text-neutral-100 text-xs uppercase tracking-wider flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>The Top 5 Hardware Prototyping Golden Rules</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
          <div className="p-3 rounded-sm bg-[#0a0a0a] border border-neutral-800 space-y-1">
            <span className="font-mono font-bold text-amber-400 block uppercase tracking-wider">1. Always Double-Check Ground First</span>
            <p className="text-neutral-400 font-sans">Never power on a circuit before confirming all modular boards share a unified 0V common ground return.</p>
          </div>
          <div className="p-3 rounded-sm bg-[#0a0a0a] border border-neutral-800 space-y-1">
            <span className="font-mono font-bold text-amber-400 block uppercase tracking-wider">2. Decouple Noisy Actuators</span>
            <p className="text-neutral-400 font-sans">High-current servo motors and relay coils must use external power supplies to prevent MCU brownout resets.</p>
          </div>
          <div className="p-3 rounded-sm bg-[#0a0a0a] border border-neutral-800 space-y-1">
            <span className="font-mono font-bold text-amber-400 block uppercase tracking-wider">3. Pull-Up Resistors on I2C Buses</span>
            <p className="text-neutral-400 font-sans">I2C lines (SDA and SCL) are open-drain and always require 4.7kΩ pull-up resistors to VCC.</p>
          </div>
          <div className="p-3 rounded-sm bg-[#0a0a0a] border border-neutral-800 space-y-1">
            <span className="font-mono font-bold text-amber-400 block uppercase tracking-wider">4. Respect 3.3V GPIO Limits</span>
            <p className="text-neutral-400 font-sans">ESP32, RP2040 Pico, and STM32 chips are strictly 3.3V logic. Always shift 5V inputs down with resistors.</p>
          </div>
        </div>
      </div>

    </div>
  );
};
