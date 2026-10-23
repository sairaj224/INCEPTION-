import { VerifiedComponent } from '../types';

export const VERIFIED_COMPONENTS: VerifiedComponent[] = [
  // ==========================================
  // 1. BASIC ELECTRONIC COMPONENTS
  // ==========================================
  {
    id: 'comp-1n4007',
    name: '1N4007 1000V 1A Silicon Rectifier Diode',
    partNumber: '1N4007',
    manufacturer: 'Diodes Incorporated / Onsemi',
    category: 'Basic Electronic Components',
    subcategory: 'Diodes & Rectifiers',
    shortDescription: 'General purpose 1.0 Ampere silicon rectifier diode with high 1000V peak reverse voltage rating, industry standard for AC-DC power rectification and inductive flyback protection.',
    operatingPrinciple: 'P-N junction diode that conducts forward current with low forward voltage drop (~0.7V at 1A) and blocks reverse current up to 1000V breakdown voltage via an electrostatic depletion layer.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'Cathode (K)', pinFunction: 'Cathode terminal (indicated by silver/white band on package)', pinType: 'Passive', description: 'Connects to lower potential or positive rail for reverse flyback clamping' },
      { pinNumber: 2, pinName: 'Anode (A)', pinFunction: 'Anode terminal', pinType: 'Passive', description: 'Connects to higher potential in forward conduction or inductive switch node' },
    ],
    operatingVoltage: 'Forward: 0.6V to 1.1V drop | Reverse Blocking: up to 1000V peak',
    supplyVoltage: 'Passive component (No supply voltage required)',
    operatingCurrent: 'Average Rectified Output: 1.0A continuous at Ta = 75°C',
    absoluteMaxRatings: {
      maxVoltage: 'Peak Repetitive Reverse Voltage (Vrrm): 1000V | DC Blocking (Vr): 1000V',
      maxCurrent: 'Non-Repetitive Peak Forward Surge Current (Ifsm): 30A (8.3ms half sine)',
      powerDissipation: 'Thermal Resistance junction to ambient (RθJA): 50°C/W',
      operatingTemp: '-65°C to +175°C junction temperature',
      storageTemp: '-65°C to +175°C',
    },
    inputOutputCharacteristics: 'Forward Voltage Drop: 1.1V max at 1.0A DC | Reverse Leakage: 5.0µA max at 1000V, 25°C',
    communicationInterfaces: 'None (2-terminal passive semiconductor)',
    electricalCharacteristics: {
      'Max Forward Current': '1.0 A',
      'Max Reverse Voltage': '1000 V',
      'Forward Voltage Drop (Vf)': '1.0 V typ (1.1 V max at 1A)',
      'Reverse Recovery Time (trr)': '30 µs (Standard recovery, not for high-frequency SMPS >10kHz)',
      'Junction Capacitance': '15 pF (at 4V, 1MHz)',
    },
    typicalApplications: [
      'Mains AC line 50/60Hz bridge rectification',
      'Flyback / freewheeling diode across DC relay coils and inductive motors',
      'Reverse polarity protection on battery-powered Arduino inputs',
      'DC voltage clamp circuits',
    ],
    compatibleBoards: ['Arduino Uno', 'Arduino Nano', 'ESP32', 'Raspberry Pi Pico', 'Breadboard Prototypes'],
    wiringInstructions: [
      'Identify the silver/white band on the plastic cylinder: that end is the Cathode.',
      'For Reverse Polarity Protection: Connect Anode to power source positive, Cathode to MCU Vin.',
      'For Relay Flyback Protection: Connect Cathode to VCC (+5V or +12V) and Anode to switching transistor collector/drain (parallel across relay coil).',
    ],
    exampleCircuit: 'Anti-kickback flyback clamp: Relay coil connected between +12V and transistor Collector. 1N4007 placed in reverse across coil (Cathode to +12V, Anode to Collector). When transistor switches OFF, back-EMF is safely recirculated and clamped.',
    beginnerExplanation: 'Think of a diode like a one-way turnstile for electricity: current can easily walk forward into the anode and out of the cathode, but cannot walk backwards unless you push with over 1000 volts.',
    commonMistakes: [
      { mistake: 'Connecting the diode backwards in a power rail', cause: 'Mistaking the silver band for the positive lead', fix: 'Silver band is Cathode (-). In series polarity protection, current flows Anode ➔ Cathode.' },
      { mistake: 'Using 1N4007 in high-frequency (>100kHz) buck converters', cause: 'Slow reverse recovery time (30µs) causes overheating and massive switching loss', fix: 'Use a fast recovery Schottky diode (like 1N5819, SS34, or UF4007) for switching regulators.' },
    ],
    safetyPrecautions: [
      'Do not exceed 1.0A continuous forward current without adequate lead heat-sinking.',
      'Inductive spikes from large solenoid coils can generate high surge currents; ensure Ifsm stays under 30A.',
    ],
    datasheetUrl: 'https://www.diodes.com/assets/Datasheets/ds28002.pdf',
    manufacturerUrl: 'https://www.diodes.com/part/view/1N4007',
    sourceUrls: [
      { label: 'Diodes Inc Official 1N4001-1N4007 Datasheet', url: 'https://www.diodes.com/assets/Datasheets/ds28002.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey 1N4007 Catalog Specification', url: 'https://www.digikey.com/en/products/detail/diodes-incorporated/1N4007-T/77363', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified Technical Profile', url: 'https://www.datasheets.com/part-details/1n4007-diodes-incorporated-164741', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['DO-41 (Axial Through-hole)', 'SMA / DO-214AC (Surface Mount as M7)'],
    advantages: [
      'Extremely robust 1000V peak reverse voltage rating',
      'Ultra low cost and ubiquitous across every electronics lab',
      'Handles 30A non-repetitive surge pulses reliably',
    ],
    limitations: [
      'Standard recovery diode: slow 30µs recovery makes it unusable for switching power supplies >10kHz',
      'Relatively high 0.7V-1.1V forward voltage drop dissipates heat at currents near 1A',
    ],
    relatedComponentIds: ['comp-1n4733a', 'comp-srd-05vdc', 'comp-irfz44n'],
    approxPriceInr: 3,
  },

  {
    id: 'comp-2n2222a',
    name: '2N2222A 40V 800mA NPN Bipolar Junction Transistor',
    partNumber: '2N2222A',
    manufacturer: 'STMicroelectronics / Microchip / Onsemi',
    category: 'Basic Electronic Components',
    subcategory: 'Transistors (BJT)',
    shortDescription: 'High-speed NPN silicon switching and amplifying transistor capable of up to 800mA continuous collector current and 40V breakdown voltage, ideal for microcontroller GPIO buffering.',
    operatingPrinciple: 'Current-controlled bipolar transistor where a small base current (Ib) controls a much larger collector current (Ic) according to DC current gain hFE (β between 100 and 300).',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'Emitter (E)', pinFunction: 'Emitter terminal (arrow pointing out on schematic)', pinType: 'Output', description: 'Connects to circuit ground (GND) in standard common-emitter switch' },
      { pinNumber: 2, pinName: 'Base (B)', pinFunction: 'Base control terminal', pinType: 'Input', description: 'Requires a series base resistor (e.g. 1kΩ) from MCU GPIO' },
      { pinNumber: 3, pinName: 'Collector (C)', pinFunction: 'Collector terminal', pinType: 'Input', description: 'Connects to the low side of the load (buzzer, relay, LED strip)' },
    ],
    operatingVoltage: 'Collector-Emitter Saturation Vce(sat): 0.3V typ at Ic = 150mA | Breakdown Vceo: 40V',
    supplyVoltage: 'Base drive: Vbe ~ 0.7V for active conduction',
    operatingCurrent: 'Continuous Collector Current (Ic): up to 800mA (Recommended continuous: ≤500mA)',
    absoluteMaxRatings: {
      maxVoltage: 'Collector-Base Voltage (Vcbo): 75V | Collector-Emitter (Vceo): 40V | Emitter-Base (Vebo): 6.0V',
      maxCurrent: 'Collector Current continuous (Ic): 800mA',
      powerDissipation: 'Total Power Dissipation (Ptot) at 25°C ambient: 500mW (TO-92) / 1.8W (TO-18 metal can)',
      operatingTemp: '-65°C to +150°C junction temperature',
      storageTemp: '-65°C to +150°C',
    },
    inputOutputCharacteristics: 'DC Current Gain (hFE): 100 to 300 at Ic = 150mA | Vce(sat): 0.3V at Ib = 15mA, Ic = 150mA | Vbe(sat): 0.6V to 1.2V',
    communicationInterfaces: 'Analog / Digital switching (Base controlled by PWM or digital GPIO)',
    electricalCharacteristics: {
      'Transistor Polarity': 'NPN',
      'Max Collector Current (Ic)': '800 mA',
      'Collector-Emitter Voltage (Vceo)': '40 V',
      'Transition Frequency (fT)': '300 MHz (Excellent high speed switching capability)',
      'Turn-on Time': '35 ns',
      'Turn-off Time': '285 ns',
    },
    typicalApplications: [
      'Microcontroller GPIO buffer to switch 5V or 12V relays, solenoids, and DC motors',
      'LED string driver and high-power indicator driver',
      'Low-frequency audio preamplifier and sensor signal amplifier',
      'Bistable multivibrator and logic inverter gates',
    ],
    compatibleBoards: ['Arduino Uno', 'ESP32', 'Raspberry Pi Pico', 'STM32', 'Arduino Nano'],
    wiringInstructions: [
      'Place the 2N2222A flat face toward you in TO-92 package: Pins from left to right are 1=Emitter, 2=Base, 3=Collector.',
      'Connect Emitter directly to microcontroller GND.',
      'Connect MCU GPIO pin through a 1kΩ base current limiting resistor to Pin 2 (Base).',
      'Connect Pin 3 (Collector) to the negative wire of the load (e.g. buzzer, relay).',
      'Connect positive wire of load to +5V or +12V external supply.',
    ],
    exampleCircuit: 'MCU 3.3V GPIO ➔ 1kΩ resistor ➔ 2N2222A Base. Emitter to GND. Collector to 5V relay coil negative. Relay coil positive to +5V. 1N4007 flyback diode connected antiparallel across relay coil.',
    sampleCode: {
      language: 'cpp',
      title: 'Arduino GPIO Switch Buffer Code',
      code: `const int DRIVER_PIN = 7; // Connects to 2N2222A Base via 1k resistor

void setup() {
  pinMode(DRIVER_PIN, OUTPUT);
  digitalWrite(DRIVER_PIN, LOW); // Start with load turned OFF
}

void loop() {
  digitalWrite(DRIVER_PIN, HIGH); // Saturates transistor, pulls Collector to GND (~0.2V)
  delay(1000);
  digitalWrite(DRIVER_PIN, LOW);  // Transistor cutoff, load turns OFF
  delay(2000);
}`,
    },
    beginnerExplanation: 'Microcontroller pins can only safely supply ~20mA of current. A 2N2222A acts like an electrical lever: a tiny 2mA push from an Arduino pin lets you switch up to 500mA of motor or buzzer current effortlessly.',
    commonMistakes: [
      { mistake: 'Connecting MCU pin directly to the Base without a series resistor', cause: 'Base-emitter junction acts like a forward biased diode with only 0.7V drop, pulling excessive current from MCU', fix: 'Always insert a 1kΩ to 2.2kΩ series resistor between the MCU pin and Base.' },
      { mistake: 'Mixing up Emitter and Collector pinouts on TO-92 vs TO-18 metal cans', cause: 'Different package styles have reversed pin orders', fix: 'In TO-92 (flat face toward you): Left is Emitter, Center is Base, Right is Collector.' },
    ],
    safetyPrecautions: [
      'Do not dissipate more than 500mW in the plastic TO-92 package or it will burn your finger.',
      'Always add a flyback diode (like 1N4007) when switching inductive loads (relays or motors) to protect the transistor from high voltage kickback.',
    ],
    datasheetUrl: 'https://www.st.com/resource/en/datasheet/2n2222a.pdf',
    manufacturerUrl: 'https://www.st.com/',
    sourceUrls: [
      { label: 'STMicroelectronics Official 2N2222A Datasheet', url: 'https://www.st.com/resource/en/datasheet/2n2222a.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey 2N2222A Specification', url: 'https://www.digikey.com/en/products/detail/microchip-technology/2N2222A/143118', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified Transistor Specs', url: 'https://www.datasheets.com/part-details/2n2222a-stmicroelectronics-157922', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['TO-92 (Plastic Through-hole)', 'TO-18 (Metal Can)', 'SOT-23 (Surface Mount as MMBT2222A)'],
    advantages: [
      'High 800mA current capacity compared to general purpose BC547 (100mA)',
      'Fast 300MHz transition frequency handles PWM motor speed modulation cleanly',
      'Low saturation voltage drops only ~0.2V to 0.3V across switch',
    ],
    limitations: [
      'Requires continuous base current to stay on (unlike voltage-controlled MOSFETs)',
      'Cannot directly switch loads exceeding 40V or 800mA',
    ],
    relatedComponentIds: ['comp-1n4007', 'comp-irfz44n', 'comp-srd-05vdc'],
    approxPriceInr: 8,
  },

  {
    id: 'comp-irfz44n',
    name: 'IRFZ44N 55V 49A N-Channel Power MOSFET',
    partNumber: 'IRFZ44N',
    manufacturer: 'Infineon Technologies / International Rectifier',
    category: 'Basic Electronic Components',
    subcategory: 'Transistors (MOSFET)',
    shortDescription: 'Fifth-generation HEXFET Power MOSFET with ultra-low on-resistance of 17.5mΩ and fast switching speed, widely used for high-current DC motor control, H-bridges, and high-power LED arrays.',
    operatingPrinciple: 'Voltage-controlled field-effect transistor where an electric field applied to the insulated gate terminal creates an inversion channel between Drain and Source, permitting massive electron flow with near-zero gate drive current.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'Gate (G)', pinFunction: 'Gate control terminal (high impedance insulated electrode)', pinType: 'Input', description: 'Requires voltage drive (10V for full saturation; use logic-level gate driver or IRLZ44N for 3.3V/5V direct drive)' },
      { pinNumber: 2, pinName: 'Drain (D)', pinFunction: 'Drain terminal (connected internally to mounting tab)', pinType: 'Output', description: 'Connects to load low side' },
      { pinNumber: 3, pinName: 'Source (S)', pinFunction: 'Source terminal', pinType: 'Ground', description: 'Connects to 0V ground return' },
    ],
    operatingVoltage: 'Drain-to-Source Breakdown (Vdss): 55V | Recommended Gate Drive (Vgs): 10V (starts conducting at Vgs(th) = 2.0V to 4.0V)',
    supplyVoltage: 'Gate voltage: Vgs up to ±20V absolute max',
    operatingCurrent: 'Continuous Drain Current (Id): 49A at Tc = 25°C, 35A at Tc = 100°C (with adequate heatsink)',
    absoluteMaxRatings: {
      maxVoltage: 'Drain-to-Source Voltage (Vdss): 55V | Gate-to-Source Voltage (Vgs): ±20V',
      maxCurrent: 'Continuous Drain Current (Id): 49A | Pulsed Drain Current (Idm): 160A',
      powerDissipation: 'Maximum Power Dissipation (Pd): 94W at 25°C case temperature',
      operatingTemp: '-55°C to +175°C junction temperature',
      storageTemp: '-55°C to +175°C',
    },
    inputOutputCharacteristics: 'Static Drain-to-Source On-Resistance Rds(on): 17.5 mΩ max at Vgs = 10V, Id = 25A | Input Capacitance Ciss: 1470 pF | Total Gate Charge Qg: 63 nC',
    communicationInterfaces: 'PWM / Digital Gate Voltage switching',
    electricalCharacteristics: {
      'Transistor Type': 'N-Channel Enhancement Mode MOSFET',
      'Drain-Source Breakdown': '55 V',
      'Continuous Current (Id)': '49 A',
      'On-State Resistance (Rds_on)': '17.5 mΩ (at Vgs = 10V)',
      'Gate Threshold Voltage (Vgs_th)': '2.0 V to 4.0 V (Note: 3.3V logic does NOT fully saturate this MOSFET!)',
      'Single Pulse Avalanche Energy': '230 mJ',
    },
    typicalApplications: [
      'High-power 12V/24V DC brushed motor speed control using PWM',
      'High-brightness LED stage lighting and LED strip dimmer',
      'Electronic speed controllers (ESC) and robotics drive trains',
      'Automotive 12V solenoid and valve actuation',
    ],
    compatibleBoards: ['Arduino Uno', 'ESP32 (requires 5V/10V gate driver transistor)', 'Raspberry Pi Pico (requires gate driver)'],
    wiringInstructions: [
      'Pins in TO-220 package (metal tab at rear, pins facing down): Pin 1 (Left) = Gate, Pin 2 (Center) = Drain, Pin 3 (Right) = Source.',
      'Connect Source directly to Power GND.',
      'Connect a 10kΩ pull-down resistor between Gate and Source to prevent floating gate states.',
      'Connect Drain to the negative lead of your high-power load (e.g. 12V motor).',
      'Connect a 100Ω series resistor between your driver and Gate to suppress parasitic high-frequency oscillation.',
    ],
    exampleCircuit: 'High-current 12V motor switch: 12V Battery positive to motor positive. Motor negative to IRFZ44N Drain. IRFZ44N Source to Battery GND. Flyback diode across motor. Gate driven via small NPN buffer transistor to ensure 10V gate voltage.',
    beginnerExplanation: 'Unlike a mechanical switch or BJT that requires constant flow of current to stay on, a MOSFET acts like an electronic faucet valve operated purely by static electrical pressure (voltage) on the Gate.',
    commonMistakes: [
      { mistake: 'Trying to drive IRFZ44N directly from an ESP32 3.3V GPIO pin', cause: 'IRFZ44N has Vgs(th) of 2V-4V and needs 10V for minimum 17.5mΩ Rds(on). At 3.3V it sits in linear region and burns out under high load', fix: 'Use a logic-level MOSFET like IRLZ44N (which turns on fully at 4.5V/3.3V) or use a 2N2222A buffer to drive the gate with 10V-12V.' },
      { mistake: 'Leaving the Gate floating without a pull-down resistor', cause: 'Gate capacitance traps charge, causing random unwanted triggering from finger static', fix: 'Always install a 10kΩ resistor between Gate and Source.' },
    ],
    safetyPrecautions: [
      'MOSFET gate oxide is easily punctured by static electricity (ESD); handle on anti-static mats.',
      'Mount on an aluminum heatsink with thermal paste whenever switching currents above 5A continuously.',
    ],
    datasheetUrl: 'https://www.infineon.com/dgdl/Infineon-IRFZ44N-DataSheet-v01_01-EN.pdf?fileId=5546d462533600a40153563b3a9f220b',
    manufacturerUrl: 'https://www.infineon.com/part/IRFZ44N',
    sourceUrls: [
      { label: 'Infineon Official IRFZ44N Datasheet', url: 'https://www.infineon.com/dgdl/Infineon-IRFZ44N-DataSheet-v01_01-EN.pdf?fileId=5546d462533600a40153563b3a9f220b', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey IRFZ44N Technical Specifications', url: 'https://www.digikey.com/en/products/detail/infineon-technologies/IRFZ44NPBF/811802', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified Product Specs', url: 'https://www.datasheets.com/part-details/irfz44npbf-infineon-technologies-151040', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Intermediate',
    packageTypes: ['TO-220AB (Through-hole with metal mounting tab)', 'D2PAK / TO-263 (Surface mount)'],
    advantages: [
      'Extremely high 49A current rating and low 17.5mΩ on-state resistance',
      'Negligible steady-state gate power consumption',
      'Fast nanosecond-range switching speeds ideal for motor PWM',
    ],
    limitations: [
      'Standard gate threshold requires 10V for optimal low-resistance saturation',
      'Large input capacitance (1470pF) requires strong peak currents to switch at high frequencies',
    ],
    relatedComponentIds: ['comp-2n2222a', 'comp-1n4007', 'comp-tp4056'],
    approxPriceInr: 35,
  },

  {
    id: 'comp-srd-05vdc',
    name: 'Songle SRD-05VDC-SL-C 5V SPDT 10A Electromechanical Relay',
    partNumber: 'SRD-05VDC-SL-C',
    manufacturer: 'Songle Relay / Ningbo Songle',
    category: 'Basic Electronic Components',
    subcategory: 'Electromechanical Relays',
    shortDescription: 'Subminiature sealed SPDT power relay with 5V DC coil drive and 10A 250VAC contact ratings, providing galvanic isolation between low-voltage digital microcontrollers and high-voltage AC mains appliances.',
    operatingPrinciple: 'Electromagnetic coil energizes to produce a magnetic field that physically pulls a mechanical spring-loaded armature, switching the Common (COM) contact from Normally Closed (NC) to Normally Open (NO).',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'Coil Pin 1', pinFunction: 'Coil excitation input (+)', pinType: 'Power', description: 'Requires 5V DC nominal across coil (~71.4mA drive)' },
      { pinNumber: 2, pinName: 'Coil Pin 2', pinFunction: 'Coil excitation return (-)', pinType: 'Ground', description: 'Switched to GND via NPN transistor or optocoupler' },
      { pinNumber: 3, pinName: 'COM', pinFunction: 'Common terminal', pinType: 'Passive', description: 'Center contact that alternates between NC and NO' },
      { pinNumber: 4, pinName: 'NC', pinFunction: 'Normally Closed terminal', pinType: 'Passive', description: 'Connected to COM when coil is unpowered (OFF)' },
      { pinNumber: 5, pinName: 'NO', pinFunction: 'Normally Open terminal', pinType: 'Passive', description: 'Connects to COM when coil is energized (ON)' },
    ],
    operatingVoltage: 'Coil Nominal Voltage: 5V DC (Pick-up voltage: 3.75V max, Drop-out: 0.5V min)',
    supplyVoltage: 'Coil Drive: 5V DC ±10% | Contact Rating: up to 250V AC or 30V DC',
    operatingCurrent: 'Coil Operating Current: ~71.4 mA (Coil resistance: 70 Ω ±10%) | Coil Power: 0.36 W',
    absoluteMaxRatings: {
      maxVoltage: 'Max Switching Voltage: 250V AC / 30V DC | Dielectric Strength between coil & contacts: 1500V AC 1 min',
      maxCurrent: 'Max Switching Current: 10A at 250VAC / 10A at 30VDC',
      powerDissipation: 'Max Switching Power: 2500 VA / 300 W',
      operatingTemp: '-25°C to +70°C',
      storageTemp: '-40°C to +85°C',
    },
    inputOutputCharacteristics: 'Contact Resistance: 100 mΩ max at 6V DC 1A | Operate Time: 10 ms max | Release Time: 5 ms max | Electrical Life: 100,000 operations at rated load',
    communicationInterfaces: 'None (Electromechanical actuator driven by digital GPIO via buffer)',
    electricalCharacteristics: {
      'Contact Configuration': '1 Form C (SPDT: Single Pole Double Throw)',
      'AC Contact Rating': '10A 250VAC / 10A 125VAC',
      'DC Contact Rating': '10A 30VDC / 10A 28VDC',
      'Coil Resistance': '70 Ω (at 20°C)',
      'Insulation Resistance': '100 MΩ min at 500V DC',
    },
    typicalApplications: [
      'Home automation light switches, fans, and water pumps',
      'Galvanic isolation between 5V microcontrollers and 230V AC mains',
      'Emergency power cutoff and circuit breaker trips',
      'Industrial PLC output actuation',
    ],
    compatibleBoards: ['Arduino Uno', 'ESP32 (requires 5V relay module with transistor/optocoupler)', 'Raspberry Pi Pico', 'Arduino Nano'],
    wiringInstructions: [
      'NEVER connect coil pins directly to an MCU GPIO pin: 72mA exceeds the 20mA Arduino limit and 12mA ESP32 limit!',
      'Always use a transistor driver (e.g. 2N2222A) or buy a pre-built relay breakout module with built-in optocoupler and flyback diode.',
      'On relay screw terminal: Connect AC Live mains wire to COM, and AC load input wire to NO (Normally Open).',
    ],
    exampleCircuit: '5V VCC to Relay Coil (+) terminal. Relay Coil (-) to 2N2222A Collector. 2N2222A Emitter to GND. 1kΩ from Arduino Pin 8 to 2N2222A Base. 1N4007 diode across coil terminals (Cathode to 5V, Anode to Collector).',
    beginnerExplanation: 'A relay is an electrically-controlled mechanical light switch. Instead of using your finger to flip the switch, a small 5V electromagnet pulls the lever for you, keeping lethal AC mains electricity completely separate from your delicate microcontroller.',
    commonMistakes: [
      { mistake: 'Plugging the relay coil directly into an Arduino pin without a transistor', cause: '72mA coil current overloads the ATmega328P pin output stage and causes microcontroller resets', fix: 'Use a transistor driver or relay module with onboard optocoupler.' },
      { mistake: 'Touching AC mains contacts with bare hands while powered', cause: 'Lethal 230V shock hazard', fix: 'Always disconnect mains AC power completely before touching or adjusting screw terminals.' },
    ],
    safetyPrecautions: [
      'MAINS ELECTRICITY HAZARD: Switching 230V AC carries severe risk of electrocution and fire. Ensure proper wire gauges and enclose inside an insulated plastic housing.',
      'Inductive kickback from the coil will destroy microcontroller pins; a flyback diode across the coil is strictly required.',
    ],
    datasheetUrl: 'http://www.songle.com/en/pdf/20084211530263300.pdf',
    manufacturerUrl: 'http://www.songle.com/',
    sourceUrls: [
      { label: 'Songle Relay Official SRD Series Technical Datasheet', url: 'http://www.songle.com/en/pdf/20084211530263300.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'LCSC SRD-05VDC-SL-C Component Specifications', url: 'https://www.lcsc.com/product-detail/Relays_Songle-Relay-SRD-05VDC-SL-C_C33939.html', sourceType: 'LCSC' },
      { label: 'Datasheets.com Verified Product Profile', url: 'https://www.datasheets.com/part-details/srd-05vdc-sl-c-songle-relay-428612', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['Sealed Plastic Through-Hole 5-Pin DIP Package'],
    advantages: [
      'Complete physical galvanic isolation between low-voltage control and high-voltage AC circuits',
      'Heavy 10A current rating handles refrigerators, motors, and room heaters',
      'Audible mechanical click confirms contact closure for easy debugging',
    ],
    limitations: [
      'Mechanical moving contacts wear out over time (~100k cycles compared to solid-state relays)',
      'Relatively slow switching time (10ms) cannot be used for rapid PWM dimming',
    ],
    relatedComponentIds: ['comp-2n2222a', 'comp-1n4007', 'comp-esp32-wroom-32'],
    approxPriceInr: 25,
  },

  // ==========================================
  // 2. INTEGRATED CIRCUITS
  // ==========================================
  {
    id: 'comp-lm358p',
    name: 'LM358P Dual Low-Power Operational Amplifier',
    partNumber: 'LM358P',
    manufacturer: 'Texas Instruments / STMicroelectronics',
    category: 'Integrated Circuits',
    subcategory: 'Operational Amplifiers (Op-Amps)',
    shortDescription: 'Industry standard dual independent, high-gain, frequency-compensated operational amplifier designed specifically to operate from a single power supply over a wide range of voltages from 3.0V to 32V.',
    operatingPrinciple: 'Differential voltage amplifier that multiplies the difference between Non-Inverting (+) and Inverting (-) inputs by open-loop gain (~100,000), using negative feedback to establish precise gain, buffering, and filtering.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'OUT1', pinFunction: 'Amplifier 1 output', pinType: 'Output', description: 'Output swing from 0V up to Vcc - 1.5V' },
      { pinNumber: 2, pinName: 'IN1-', pinFunction: 'Amplifier 1 inverting input', pinType: 'Input', description: 'Negative feedback summing junction' },
      { pinNumber: 3, pinName: 'IN1+', pinFunction: 'Amplifier 1 non-inverting input', pinType: 'Input', description: 'Direct non-inverting signal input' },
      { pinNumber: 4, pinName: 'GND / VEE', pinFunction: 'Negative supply or circuit Ground', pinType: 'Ground', description: 'Connects to 0V ground in single supply systems' },
      { pinNumber: 5, pinName: 'IN2+', pinFunction: 'Amplifier 2 non-inverting input', pinType: 'Input', description: 'Channel 2 signal input' },
      { pinNumber: 6, pinName: 'IN2-', pinFunction: 'Amplifier 2 inverting input', pinType: 'Input', description: 'Channel 2 inverting input' },
      { pinNumber: 7, pinName: 'OUT2', pinFunction: 'Amplifier 2 output', pinType: 'Output', description: 'Channel 2 output' },
      { pinNumber: 8, pinName: 'VCC', pinFunction: 'Positive power supply', pinType: 'Power', description: '+3V to +32V single supply or ±1.5V to ±16V split supply' },
    ],
    operatingVoltage: 'Single Supply: +3.0V to +32V DC | Dual Split Supply: ±1.5V to ±16V DC',
    supplyVoltage: 'Recommended operating: 5.0V to 15.0V DC',
    operatingCurrent: 'Very low quiescent current: 0.7 mA typical (independent of supply voltage for both op-amps)',
    absoluteMaxRatings: {
      maxVoltage: 'Supply Voltage (Vcc - Vee): 32V | Differential Input Voltage: ±32V | Input Common-Mode: -0.3V to +32V',
      maxCurrent: 'Output Short-Circuit Current to GND: Continuous (at Vcc ≤ 15V)',
      powerDissipation: 'Package Dissipation: 830 mW (DIP-8 at 25°C)',
      operatingTemp: '0°C to +70°C (LM358) / -40°C to +85°C (LM2904)',
      storageTemp: '-65°C to +150°C',
    },
    inputOutputCharacteristics: 'Input Common-Mode Range includes Ground (0V) | Input Offset Voltage: 2.0 mV typ (7.0 mV max) | Input Bias Current: 20 nA typ | Unity-Gain Bandwidth: 1.0 MHz | Slew Rate: 0.5 V/µs',
    communicationInterfaces: 'Analog output voltage',
    electricalCharacteristics: {
      'Large Signal Voltage Gain': '100 V/mV (100 dB)',
      'Input Offset Voltage': '2.0 mV typ',
      'Common-Mode Rejection Ratio (CMRR)': '80 dB',
      'Power Supply Rejection (PSRR)': '100 dB',
      'Output Voltage Swing': '0V to Vcc - 1.5V (e.g. 0V to 3.5V on a 5V supply)',
    },
    typicalApplications: [
      'Transducer signal amplifiers for LDRs, thermistors, photodiode detectors',
      'Active low-pass and band-pass filters',
      'Precision analog voltage comparators and window detectors',
      'Unity-gain impedance buffer between high-resistance sensors and MCU ADC',
    ],
    compatibleBoards: ['Arduino Uno', 'Arduino Nano', 'ESP32 (requires output voltage divider to protect 3.3V ADC)', 'Raspberry Pi Pico'],
    wiringInstructions: [
      'Connect Pin 8 to +5V (VCC) and Pin 4 to 0V (GND). Place a 100nF ceramic decoupling capacitor across pins 8 and 4.',
      'For Non-Inverting Amplifier: Input signal to Pin 3 (IN1+). Resistor R1 from Pin 2 (IN1-) to GND. Feedback resistor Rf from Pin 1 (OUT1) to Pin 2 (IN1-). Gain = 1 + (Rf / R1).',
      'Tie unused inputs (pins 5 and 6) to GND and leave unused output (pin 7) open to prevent parasitic oscillations.',
    ],
    exampleCircuit: 'Sensor Signal Preamplifier: 10k thermistor divider into Pin 3 (IN1+). 10k from Pin 2 to GND, 90k feedback from Pin 1 to Pin 2. Multiplies tiny sensor voltage by Gain = 1 + (90k/10k) = 10x before entering Arduino Analog pin A0.',
    beginnerExplanation: 'An operational amplifier is a super-sensitive math machine: it measures the difference between its two input pins and amplifies that difference by 100,000 times, allowing negative feedback resistors to dictate the exact sensor amplification you want.',
    commonMistakes: [
      { mistake: 'Expecting the output to reach full 5V on a 5V supply', cause: 'LM358 is not a rail-to-rail output op-amp; its internal BJT Darlington pull-up stage saturates at Vcc - 1.5V (approx 3.5V max on 5V supply)', fix: 'Keep target output swings within 0V to 3.5V, or use a true Rail-to-Rail op-amp like the MCP6002 if you need a full 0V to 5V span.' },
      { mistake: 'Leaving unused op-amp inputs floating', cause: 'High input impedance picks up noise, causing high-frequency oscillations and heating the chip', fix: 'Configure the unused op-amp as a voltage follower: tie IN- to OUT, and connect IN+ to a mid-rail or ground voltage.' },
    ],
    safetyPrecautions: [
      'Do not apply input voltages higher than Vcc + 0.3V or below GND - 0.3V without series current-limiting resistors.',
      'Output short-circuit to Vcc will overheat and destroy the die; short-circuit to GND is safe only up to Vcc = 15V.',
    ],
    datasheetUrl: 'https://www.ti.com/lit/ds/symlink/lm358.pdf',
    manufacturerUrl: 'https://www.ti.com/product/LM358',
    sourceUrls: [
      { label: 'Texas Instruments Official LM358 Technical Datasheet', url: 'https://www.ti.com/lit/ds/symlink/lm358.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey LM358P Specification', url: 'https://www.digikey.com/en/products/detail/texas-instruments/LM358P/277042', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified Op-Amp Specs', url: 'https://www.datasheets.com/part-details/lm358p-texas-instruments-256569', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['DIP-8 (Through-Hole)', 'SOIC-8 (Surface Mount)', 'TSSOP-8'],
    advantages: [
      'Wide single-supply operation (3V to 32V) eliminates need for negative power supplies in battery projects',
      'Input common-mode range includes true ground (0V)',
      'Extremely low cost and available in every electronics education laboratory',
    ],
    limitations: [
      'Not rail-to-rail on positive output: tops out at Vcc - 1.5V',
      'Moderate 0.5V/µs slew rate and 1MHz bandwidth make it unsuitable for high-fidelity audio or high-speed signals',
    ],
    relatedComponentIds: ['comp-lm393p', 'comp-ne555p', 'comp-ads1115'],
    approxPriceInr: 12,
  },

  {
    id: 'comp-ne555p',
    name: 'NE555P Precision Bipolar Timer IC',
    partNumber: 'NE555P',
    manufacturer: 'Texas Instruments / STMicroelectronics',
    category: 'Integrated Circuits',
    subcategory: 'Timer & Clock ICs',
    shortDescription: 'The world’s most iconic and reliable monolithic timing circuit capable of producing accurate time delays or stable clock oscillations from microseconds to hours, supporting up to 200mA output drive.',
    operatingPrinciple: 'Internal voltage divider creates 1/3 Vcc and 2/3 Vcc reference voltages for two precision comparators. When Trigger drops below 1/3 Vcc, internal flip-flop sets output HIGH. When Threshold exceeds 2/3 Vcc, flip-flop resets output LOW and activates Discharge transistor.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'GND', pinFunction: 'Ground reference', pinType: 'Ground', description: 'Connects to 0V' },
      { pinNumber: 2, pinName: 'TRIG', pinFunction: 'Trigger input', pinType: 'Input', description: 'Sets flip-flop when voltage falls below 1/3 Vcc' },
      { pinNumber: 3, pinName: 'OUT', pinFunction: 'Timer output', pinType: 'Output', description: 'Can source or sink up to 200 mA' },
      { pinNumber: 4, pinName: 'RESET', pinFunction: 'Active-low reset', pinType: 'Input', description: 'Must be pulled to Vcc when not in use to avoid false resets' },
      { pinNumber: 5, pinName: 'CONT', pinFunction: 'Control voltage', pinType: 'Input', description: 'Direct access to 2/3 Vcc divider node (bypass to GND with 10nF cap)' },
      { pinNumber: 6, pinName: 'THRES', pinFunction: 'Threshold input', pinType: 'Input', description: 'Resets flip-flop when voltage exceeds 2/3 Vcc' },
      { pinNumber: 7, pinName: 'DISCH', pinFunction: 'Discharge pin', pinType: 'Output', description: 'Open-collector NPN transistor discharges timing capacitor' },
      { pinNumber: 8, pinName: 'VCC', pinFunction: 'Positive supply voltage', pinType: 'Power', description: '+4.5V to +16.0V DC operating range' },
    ],
    operatingVoltage: 'Recommended Operating: +4.5V to +16.0V DC (Standard 5V or 12V)',
    supplyVoltage: '4.5V to 16.0V (Absolute Max: 18.0V DC)',
    operatingCurrent: 'Supply Current: 3.0 mA typ at 5V, 10.0 mA typ at 15V (quiescent)',
    absoluteMaxRatings: {
      maxVoltage: 'Supply Voltage Vcc: 18V | Input Voltages (CONT, RESET, THRES, TRIG): Vcc',
      maxCurrent: 'Output Current (Sink or Source): 225 mA',
      powerDissipation: 'DIP-8 Power Dissipation: 600 mW at 25°C',
      operatingTemp: '0°C to +70°C (NE555) / -40°C to +85°C (SA555)',
      storageTemp: '-65°C to +150°C',
    },
    inputOutputCharacteristics: 'Timing Accuracy: 1% typical temperature drift | Max Operating Frequency: >500 kHz | Output Voltage High: Vcc - 1.7V at 100mA source | Output Low: 0.25V at 50mA sink',
    communicationInterfaces: 'Digital square wave / pulse output',
    electricalCharacteristics: {
      'Internal Voltage Divider': 'Three matched 5 kΩ internal precision resistors',
      'Max Output Sink Current': '200 mA',
      'Max Output Source Current': '200 mA',
      'Trigger Voltage': '1/3 Vcc (1.67V on 5V supply)',
      'Threshold Voltage': '2/3 Vcc (3.33V on 5V supply)',
    },
    typicalApplications: [
      'Astable multivibrator: square wave clock generator, tone generator, flashing LED flasher',
      'Monostable one-shot timer: pushbutton debounce pulse, delay timers for automated doors',
      'Pulse Width Modulation (PWM) speed controller for DC motors',
      'Missing pulse detector and frequency divider',
    ],
    compatibleBoards: ['Arduino Uno', 'ESP32 (requires voltage divider on output)', 'Raspberry Pi Pico', 'Standalone Breadboard Circuits'],
    wiringInstructions: [
      'Astable Oscillator (Free-running square wave): Connect Vcc (pin 8) and Reset (pin 4) to +5V. Pin 1 to GND.',
      'Connect resistor R1 between Pin 8 and Pin 7. Connect resistor R2 between Pin 7 and Pin 6.',
      'Jumper Pin 6 to Pin 2. Connect timing capacitor C1 between Pin 2 and GND.',
      'Formula: Frequency = 1.44 / ((R1 + 2*R2) * C1). Output square wave emerges on Pin 3.',
      'Place a 10nF ceramic cap between Pin 5 and GND to filter electrical noise from the comparator references.',
    ],
    exampleCircuit: '1Hz LED Flasher: R1 = 1kΩ, R2 = 68kΩ, C1 = 10µF electrolytic. Output Pin 3 connects through a 330Ω resistor to an LED anode. Flashes once every second without needing any software or microcontrollers.',
    beginnerExplanation: 'The 555 timer is like an automatic bucket-filler: it fills up an external capacitor bucket through a resistor until it reaches 2/3 full, then empties it through the discharge pin until it drops to 1/3 full, repeating forever to make clock pulses.',
    commonMistakes: [
      { mistake: 'Leaving Pin 4 (RESET) floating', cause: 'Floating reset pin catches electrical noise and randomly kills timer oscillations', fix: 'Always tie Pin 4 directly to VCC if not using active-low reset.' },
      { mistake: 'Omitting the 100nF decoupling capacitor on Pin 8 power supply', cause: 'Bipolar 555 introduces a 300mA shoot-through spike during output transitions that resets adjacent digital logic', fix: 'Place a 100nF ceramic plus 10µF capacitor close across Pin 8 and Pin 1.' },
    ],
    safetyPrecautions: [
      'Do not short Pin 3 to Vcc or GND without a load resistor; internal push-pull output can burn out.',
      'Do not exceed 16V supply voltage on bipolar NE555.',
    ],
    datasheetUrl: 'https://www.ti.com/lit/ds/symlink/ne555.pdf',
    manufacturerUrl: 'https://www.ti.com/product/NE555',
    sourceUrls: [
      { label: 'Texas Instruments Official NE555 Timer Datasheet', url: 'https://www.ti.com/lit/ds/symlink/ne555.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey NE555P Component Catalog', url: 'https://www.digikey.com/en/products/detail/texas-instruments/NE555P/277054', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified Timer Reference', url: 'https://www.datasheets.com/part-details/ne555p-texas-instruments-256598', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['DIP-8 (Through-Hole)', 'SOIC-8 (Surface Mount)', 'TSSOP-8'],
    advantages: [
      'Runs completely independently without writing a single line of firmware code',
      'Strong 200mA output directly drives LEDs, small buzzers, and relay coils',
      'Extremely wide timing range from microseconds to hours',
    ],
    limitations: [
      'Large supply current surge during switching (TLC555 CMOS version solves this)',
      'Minimum operating voltage is 4.5V (cannot run on 3.3V batteries like CMOS 7555)',
    ],
    relatedComponentIds: ['comp-lm358p', 'comp-2n2222a', 'comp-srd-05vdc'],
    approxPriceInr: 10,
  },

  {
    id: 'comp-lm7805ct',
    name: 'LM7805CT 5V 1.5A Positive Fixed Linear Voltage Regulator',
    partNumber: 'LM7805CT',
    manufacturer: 'STMicroelectronics / Texas Instruments / Onsemi',
    category: 'Integrated Circuits',
    subcategory: 'Voltage Regulators (LDO & Linear)',
    shortDescription: 'Three-terminal positive linear voltage regulator providing a clean, noise-free fixed 5.0V output at up to 1.5 Amperes, featuring internal thermal overload protection and short-circuit current limiting.',
    operatingPrinciple: 'Uses an internal bandgap voltage reference, error amplifier, and series NPN pass transistor. The circuit continuously compares output feedback with the reference to dynamically adjust transistor resistance, dropping excess voltage as heat.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'INPUT (IN)', pinFunction: 'Unregulated DC voltage input', pinType: 'Power', description: 'Connects to +7V to +25V DC raw power supply (needs min 2V headroom above 5V)' },
      { pinNumber: 2, pinName: 'GROUND (GND)', pinFunction: 'Circuit ground return', pinType: 'Ground', description: 'Common reference ground (also connected to the metal heat-sink tab)' },
      { pinNumber: 3, pinName: 'OUTPUT (OUT)', pinFunction: 'Regulated +5.0V DC output', pinType: 'Power', description: 'Clean +5.0V output rail for microcontrollers and sensors' },
    ],
    operatingVoltage: 'Input Voltage Range: 7.0V to 25.0V DC (Recommended: 7.5V to 12.0V DC) | Output: 5.0V ±4%',
    supplyVoltage: 'Requires minimum dropout voltage of 2.0V (Vin must be ≥ 7.0V to guarantee 5.0V output)',
    operatingCurrent: 'Output Current: up to 1.5A with adequate heatsink | Quiescent Current: ~5.0 mA',
    absoluteMaxRatings: {
      maxVoltage: 'Max Input Voltage: 35V DC',
      maxCurrent: 'Output Current: 1.5A (internally limited by foldback protection)',
      powerDissipation: 'Internally Limited (typically 15W with infinite heatsink; ~1.5W in free air without heatsink)',
      operatingTemp: '0°C to +125°C junction temperature',
      storageTemp: '-65°C to +150°C',
    },
    inputOutputCharacteristics: 'Output Voltage: 4.8V min, 5.0V typ, 5.2V max at 1A | Line Regulation: 3.0 mV typ (7V ≤ Vin ≤ 25V) | Load Regulation: 15 mV typ (5mA ≤ Iout ≤ 1.5A) | Ripple Rejection: 62 dB at 120Hz',
    communicationInterfaces: 'None (Power management linear regulator)',
    electricalCharacteristics: {
      'Output Voltage': '5.0 V DC fixed',
      'Dropout Voltage': '2.0 V (at 1A load)',
      'Peak Output Current': '2.2 A',
      'Output Noise Voltage': '40 µV (10Hz to 100kHz)',
      'Thermal Shutdown Temperature': '150°C',
    },
    typicalApplications: [
      'Stepping down 9V batteries or 12V DC wall adapters to clean 5V for Arduino Uno',
      'Low-noise power rail for sensitive analog-to-digital converters and audio DACs',
      'On-card regulation for digital logic modules',
    ],
    compatibleBoards: ['Arduino Uno', 'ESP32 (via 3.3V LDO downstream)', 'Arduino Nano', 'Custom PCB Power Stages'],
    wiringInstructions: [
      'TO-220 Pinout (metal tab at rear, pins pointing down): Pin 1 (Left) = Input, Pin 2 (Center) = Ground, Pin 3 (Right) = Output.',
      'Connect a 330nF (0.33µF) ceramic capacitor from Pin 1 (IN) to Pin 2 (GND) to suppress input line inductance oscillations.',
      'Connect a 100nF (0.1µF) ceramic or 10µF electrolytic capacitor from Pin 3 (OUT) to Pin 2 (GND) to improve transient load stability.',
    ],
    exampleCircuit: '12V Adapter to 5V Arduino Rail: 12V positive to LM7805 Pin 1. 12V GND to Pin 2. Pin 3 outputs 5.0V into Arduino 5V pin. 0.33µF on input, 10µF on output.',
    beginnerExplanation: 'Think of an LM7805 like a precise pressure regulator on a garden hose: no matter if the incoming pressure is 9V or 12V, it burns off the excess energy so that exactly 5.0V comes out of the spout.',
    commonMistakes: [
      { mistake: 'Supplying only 5.5V or 6V input and wondering why output drops below 5V', cause: 'LM7805 is a standard linear regulator with a 2.0V dropout voltage, requiring at least 7.0V input', fix: 'Provide at least 7.0V input, or switch to a Low Dropout (LDO) regulator like the AMS1117-5.0V (1.1V dropout).' },
      { mistake: 'Powering a 1A load from 12V without an aluminum heatsink', cause: 'Power dissipated = (12V - 5V) * 1A = 7 Watts! In free air without heatsink, chip enters thermal shutdown within 10 seconds', fix: 'Bolt the TO-220 tab to an aluminum heatsink with thermal paste, or use a high-efficiency switching buck regulator like LM2596.' },
    ],
    safetyPrecautions: [
      'Heatsink tab is electrically connected to Pin 2 (Ground); ensure it is not accidentally shorted to positive voltage rails.',
      'High thermal dissipation can make heatsink surface reach 90°C; avoid touching while running.',
    ],
    datasheetUrl: 'https://www.st.com/resource/en/datasheet/l78.pdf',
    manufacturerUrl: 'https://www.st.com/',
    sourceUrls: [
      { label: 'STMicroelectronics Official L78 / LM7805 Datasheet', url: 'https://www.st.com/resource/en/datasheet/l78.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey LM7805CT Technical Catalog', url: 'https://www.digikey.com/en/products/detail/stmicroelectronics/L7805CV/585964', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified Regulator Profile', url: 'https://www.datasheets.com/part-details/l7805cv-stmicroelectronics-157945', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['TO-220 (Through-Hole)', 'D2PAK / TO-263 (Surface Mount)'],
    advantages: [
      'Extremely clean, ripple-free DC output with zero high-frequency switching noise',
      'Built-in thermal overload protection and short circuit current limit',
      'Requires only two small external bypass capacitors to function',
    ],
    limitations: [
      'Linear efficiency is low when (Vin - Vout) is high: converts all dropped voltage directly into wasted heat',
      'High 2.0V dropout requires at least 7.0V input',
    ],
    relatedComponentIds: ['comp-lm2596s', 'comp-tp4056', 'comp-mb102'],
    approxPriceInr: 15,
  },

  {
    id: 'comp-l298n',
    name: 'L298N Dual Full-Bridge High-Power Motor Driver IC',
    partNumber: 'L298N',
    manufacturer: 'STMicroelectronics',
    category: 'Integrated Circuits',
    subcategory: 'Motor Drivers',
    shortDescription: 'Integrated monolithic dual full-bridge driver designed to accept standard TTL logic levels and drive inductive loads such as DC motors, bipolar stepper motors, and relays up to 46V and 2A per channel.',
    operatingPrinciple: 'Features two independent H-bridges comprised of bipolar power transistors. By switching diagonally opposite transistors ON, current can be reversed through a motor coil to control forward and reverse rotation.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'CURRENT SENSE A', pinFunction: 'Sense resistor connection for Bridge A', pinType: 'Ground', description: 'Connect to GND directly or via a low-value current sensing resistor' },
      { pinNumber: 2, pinName: 'OUT1', pinFunction: 'Bridge A Output 1', pinType: 'Output', description: 'Connects to Motor 1 terminal' },
      { pinNumber: 3, pinName: 'OUT2', pinFunction: 'Bridge A Output 2', pinType: 'Output', description: 'Connects to Motor 1 other terminal' },
      { pinNumber: 4, pinName: 'VS', pinFunction: 'Motor Power Supply', pinType: 'Power', description: '+4.5V up to +46V DC motor voltage rail' },
      { pinNumber: 5, pinName: 'IN1', pinFunction: 'Bridge A Logic Input 1', pinType: 'Input', description: 'TTL logic input from MCU' },
      { pinNumber: 6, pinName: 'ENA', pinFunction: 'Enable A input (Active High)', pinType: 'Input', description: 'Apply PWM signal here to control Motor A speed' },
      { pinNumber: 7, pinName: 'IN2', pinFunction: 'Bridge A Logic Input 2', pinType: 'Input', description: 'TTL logic input from MCU' },
      { pinNumber: 8, pinName: 'GND', pinFunction: 'Common Ground', pinType: 'Ground', description: 'Common reference connected to MCU GND and Motor Power GND' },
      { pinNumber: 9, pinName: 'VSS', pinFunction: 'Logic Supply Voltage', pinType: 'Power', description: '+5V DC logic power' },
      { pinNumber: 10, pinName: 'IN3', pinFunction: 'Bridge B Logic Input 3', pinType: 'Input', description: 'TTL logic input for Motor B' },
      { pinNumber: 11, pinName: 'ENB', pinFunction: 'Enable B input', pinType: 'Input', description: 'Apply PWM signal here to control Motor B speed' },
      { pinNumber: 12, pinName: 'IN4', pinFunction: 'Bridge B Logic Input 4', pinType: 'Input', description: 'TTL logic input for Motor B' },
      { pinNumber: 13, pinName: 'OUT3', pinFunction: 'Bridge B Output 3', pinType: 'Output', description: 'Connects to Motor 2 terminal' },
      { pinNumber: 14, pinName: 'OUT4', pinFunction: 'Bridge B Output 4', pinType: 'Output', description: 'Connects to Motor 2 other terminal' },
      { pinNumber: 15, pinName: 'CURRENT SENSE B', pinFunction: 'Sense resistor connection for Bridge B', pinType: 'Ground', description: 'Connect to GND directly or via sense resistor' },
    ],
    operatingVoltage: 'Motor Supply (Vs): +4.5V to +46V DC | Logic Supply (Vss): +4.5V to +7.0V (Standard 5V)',
    supplyVoltage: 'Vs up to 46V | Vss = 5.0V',
    operatingCurrent: 'Output Current: 2.0A continuous per channel (2.5A non-repetitive peak pulse)',
    absoluteMaxRatings: {
      maxVoltage: 'Power Supply (Vs): 50V | Logic Supply (Vss): 7V | Logic Input Voltage: -0.3V to 7V',
      maxCurrent: 'Total Continuous Current: 4A (2A per bridge) | Repetitive Peak Current: 3A per bridge',
      powerDissipation: 'Total Power Dissipation: 25W at Tcase = 75°C',
      operatingTemp: '-25°C to +130°C junction temperature',
      storageTemp: '-40°C to +150°C',
    },
    inputOutputCharacteristics: 'Logic High Input: 2.3V min to Vss | Logic Low: -0.3V to 1.5V | Saturation Total Drop (Source + Sink transistor): 1.8V typ at 1A, 3.2V typ at 2A',
    communicationInterfaces: 'Direction inputs (IN1-IN4) + PWM Speed Enable (ENA, ENB)',
    electricalCharacteristics: {
      'Number of Bridges': '2 Full H-Bridges (controls 2 DC motors bidirectional or 1 Bipolar Stepper)',
      'Max Motor Voltage': '46 V',
      'Continuous Output Current': '2 A per bridge',
      'Total Saturation Voltage Drop': '2.0V to 3.0V (Bipolar Vce drop generates notable heat)',
    },
    typicalApplications: [
      'Two-wheeled and four-wheeled differential robotics chassis',
      'Bipolar 4-wire stepper motor driver for 3D printers and CNC plotters',
      'High-current reversible linear actuator positioning',
    ],
    compatibleBoards: ['Arduino Uno', 'Arduino Nano', 'ESP32', 'Raspberry Pi Pico'],
    wiringInstructions: [
      'Connect Motor Power Supply (e.g. 12V LiPo battery) to Vs (12V screw terminal).',
      'Connect GND to Battery (-) and connect Arduino GND to this same common GND rail.',
      'Connect +5V logic supply to Vss terminal.',
      'Connect Motor 1 to OUT1 and OUT2.',
      'Connect Arduino Pin 9 (PWM) to ENA (remove onboard jumper), Pin 8 to IN1, Pin 7 to IN2.',
    ],
    exampleCircuit: 'Differential Robot Chassis: 12V Battery positive to L298N 12V in. Battery GND to L298N GND and Arduino GND. Left Motor to OUT1/OUT2. Right Motor to OUT3/OUT4. IN1=HIGH, IN2=LOW moves Left Motor forward.',
    sampleCode: {
      language: 'cpp',
      title: 'Arduino L298N DC Motor Speed & Direction Control',
      code: `const int ENA = 9; // PWM pin for speed
const int IN1 = 8;
const int IN2 = 7;

void setup() {
  pinMode(ENA, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
}

void loop() {
  // Move Forward at 75% speed
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  analogWrite(ENA, 190);
  delay(3000);

  // Stop / Brake
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, LOW);
  delay(1000);

  // Move Reverse at full speed
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  analogWrite(ENA, 255);
  delay(3000);
}`,
    },
    beginnerExplanation: 'A microcontroller cannot run high-power motors directly. The L298N acts like a pair of electronic railroad switches (H-Bridges): by flipping four internal transistors, it directs 12V electricity forward or backwards through the motor coils on command.',
    commonMistakes: [
      { mistake: 'Forgetting to connect Arduino GND and Motor Battery GND together', cause: 'Without a common ground reference, the logic signals from Arduino have no return path and motor behaves erratically', fix: 'Always join Arduino GND with the external motor battery GND.' },
      { mistake: 'Wondering why 12V battery only gives 10V to the motor', cause: 'L298N uses internal bipolar transistors that have a combined 1.8V to 2.5V saturation voltage drop', fix: 'Account for the ~2V voltage drop when selecting battery voltage, or upgrade to a modern MOSFET driver like TB6612FNG.' },
    ],
    safetyPrecautions: [
      'Must mount on a heatsink when driving motors over 1A continuous.',
      'Always install external fast-recovery clamping diodes across motor outputs if using bare IC (pre-assembled red modules include them).',
    ],
    datasheetUrl: 'https://www.st.com/resource/en/datasheet/l298.pdf',
    manufacturerUrl: 'https://www.st.com/',
    sourceUrls: [
      { label: 'STMicroelectronics Official L298N Datasheet', url: 'https://www.st.com/resource/en/datasheet/l298.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey L298N Component Technical Details', url: 'https://www.digikey.com/en/products/detail/stmicroelectronics/L298N/585970', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified Motor Driver Profile', url: 'https://www.datasheets.com/part-details/l298n-stmicroelectronics-157947', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['Multiwatt15 (Vertical through-hole with metal mounting tab)', 'PowerSO20 (Surface mount)'],
    advantages: [
      'Controls two independent DC motors or one 4-wire bipolar stepper motor',
      'Wide motor voltage range up to 46V DC',
      'Extremely durable and forgiving for student robotics experiments',
    ],
    limitations: [
      'High internal voltage drop (1.8V to 3.0V) leads to significant thermal dissipation and reduced motor torque',
      'Older bipolar technology is bulky compared to modern miniature MOSFET drivers',
    ],
    relatedComponentIds: ['comp-1n4007', 'comp-esp32-wroom-32', 'comp-28byj48'],
    approxPriceInr: 120,
  },

  // ==========================================
  // 3. MICROCONTROLLERS & DEV BOARDS
  // ==========================================
  {
    id: 'comp-esp32-wroom-32',
    name: 'ESP32-WROOM-32E Wi-Fi + BLE Microcontroller Module',
    partNumber: 'ESP32-WROOM-32E',
    manufacturer: 'Espressif Systems',
    category: 'Microcontrollers & Dev Boards',
    subcategory: 'SoC Modules (Wi-Fi & Bluetooth)',
    shortDescription: 'High-performance 32-bit dual-core Xtensa LX6 microcontroller running at up to 240MHz with integrated 2.4GHz Wi-Fi (802.11 b/g/n), Bluetooth v4.2 BR/EDR and BLE, 4MB SPI Flash, and rich capacitive touch and ADC peripherals.',
    operatingPrinciple: 'Features dual processor cores (Core 0 for wireless protocol stacks, Core 1 for user application firmware) communicating over internal high-speed buses with direct DMA support, integrated RF synthesizer, and ultra-low-power (ULP) co-processor.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'GND', pinFunction: 'Ground', pinType: 'Ground', description: '0V ground reference' },
      { pinNumber: 2, pinName: '3V3', pinFunction: '3.3V Power Supply input', pinType: 'Power', description: 'Requires 3.0V to 3.6V (needs at least 500mA peak capacity during Wi-Fi transmission)' },
      { pinNumber: 3, pinName: 'EN (CHIP_PU)', pinFunction: 'Chip Enable (Active High)', pinType: 'Input', description: 'Pull HIGH to run. Pull to GND to reset module. Requires 10µF capacitor to GND for reliable auto-programming.' },
      { pinNumber: 4, pinName: 'GPIO36 (VP)', pinFunction: 'ADC1_CH0 / Sensor VP', pinType: 'Analog', description: 'Input only analog pin, no internal pull-up/down' },
      { pinNumber: 5, pinName: 'GPIO39 (VN)', pinFunction: 'ADC1_CH3 / Sensor VN', pinType: 'Analog', description: 'Input only analog pin' },
      { pinNumber: 6, pinName: 'GPIO34', pinFunction: 'ADC1_CH6', pinType: 'Analog', description: 'Input only pin' },
      { pinNumber: 7, pinName: 'GPIO35', pinFunction: 'ADC1_CH7', pinType: 'Analog', description: 'Input only pin' },
      { pinNumber: 8, pinName: 'GPIO32', pinFunction: 'Touch9 / ADC1_CH4 / RTC_GPIO9', pinType: 'Bidirectional', description: 'Capacitive touch, ADC, RTC wake-up capable' },
      { pinNumber: 9, pinName: 'GPIO33', pinFunction: 'Touch8 / ADC1_CH5 / RTC_GPIO8', pinType: 'Bidirectional', description: 'Capacitive touch, ADC' },
      { pinNumber: 10, pinName: 'GPIO25', pinFunction: 'DAC1 / ADC2_CH8', pinType: 'Analog', description: 'True 8-bit digital-to-analog converter output' },
      { pinNumber: 11, pinName: 'GPIO26', pinFunction: 'DAC2 / ADC2_CH9', pinType: 'Analog', description: 'True 8-bit DAC output' },
      { pinNumber: 12, pinName: 'GPIO27', pinFunction: 'Touch7 / ADC2_CH7', pinType: 'Bidirectional', description: 'General purpose I/O' },
      { pinNumber: 13, pinName: 'GPIO14', pinFunction: 'HSPI_CLK / Touch6', pinType: 'Bidirectional', description: 'Outputs PWM during boot' },
      { pinNumber: 14, pinName: 'GPIO12', pinFunction: 'MTDI / Strapping Pin', pinType: 'Bidirectional', description: 'Must NOT be pulled HIGH during boot (sets flash voltage)' },
      { pinNumber: 15, pinName: 'GPIO13', pinFunction: 'MTCK / Touch4', pinType: 'Bidirectional', description: 'General purpose I/O' },
      { pinNumber: 16, pinName: 'GPIO15', pinFunction: 'MTDO / Strapping Pin', pinType: 'Bidirectional', description: 'Outputs boot debugging logs on UART' },
      { pinNumber: 17, pinName: 'GPIO2', pinFunction: 'Strapping Pin / Onboard Blue LED', pinType: 'Bidirectional', description: 'Must be LOW or floating to enter flashing mode' },
      { pinNumber: 18, pinName: 'GPIO0', pinFunction: 'Strapping Pin / Boot Mode', pinType: 'Input', description: 'Hold LOW during power-up to enter UART serial bootloader flashing mode' },
      { pinNumber: 19, pinName: 'GPIO4', pinFunction: 'Touch0 / ADC2_CH0', pinType: 'Bidirectional', description: 'General purpose I/O' },
      { pinNumber: 20, pinName: 'GPIO16', pinFunction: 'UART2_RX', pinType: 'Bidirectional', description: 'Hardware Serial 2 RX' },
      { pinNumber: 21, pinName: 'GPIO17', pinFunction: 'UART2_TX', pinType: 'Bidirectional', description: 'Hardware Serial 2 TX' },
      { pinNumber: 22, pinName: 'GPIO5', pinFunction: 'VSPI_CS / Strapping Pin', pinType: 'Bidirectional', description: 'Default SPI chip select' },
      { pinNumber: 23, pinName: 'GPIO18', pinFunction: 'VSPI_SCK', pinType: 'Bidirectional', description: 'Default hardware SPI clock' },
      { pinNumber: 24, pinName: 'GPIO19', pinFunction: 'VSPI_MISO', pinType: 'Bidirectional', description: 'Default hardware SPI MISO' },
      { pinNumber: 25, pinName: 'GPIO21', pinFunction: 'I2C_SDA', pinType: 'Bidirectional', description: 'Default hardware I2C data line' },
      { pinNumber: 26, pinName: 'GPIO22', pinFunction: 'I2C_SCL', pinType: 'Bidirectional', description: 'Default hardware I2C clock line' },
      { pinNumber: 27, pinName: 'GPIO23', pinFunction: 'VSPI_MOSI', pinType: 'Bidirectional', description: 'Default hardware SPI MOSI' },
    ],
    operatingVoltage: 'Operating Voltage: +3.0V to +3.6V DC (Nominal 3.3V) | ALL GPIOs are strictly 3.3V ONLY!',
    supplyVoltage: 'Power supply must deliver 3.3V with minimum 500mA current pulses for Wi-Fi RF calibration',
    operatingCurrent: 'Active Wi-Fi TX: 160 to 240 mA peak | Modem Sleep: 20 to 30 mA | Deep Sleep: 10 to 150 µA',
    absoluteMaxRatings: {
      maxVoltage: 'Supply Voltage Vdd: -0.3V to +3.6V | Maximum Voltage on any I/O pin: Vdd + 0.3V (3.6V MAX)',
      maxCurrent: 'Cumulative I/O Output Current: 1200 mA | Individual GPIO sink/source current: 40 mA (recommended 12-20mA)',
      powerDissipation: 'Internally managed',
      operatingTemp: '-40°C to +85°C ambient temperature',
      storageTemp: '-40°C to +150°C',
    },
    inputOutputCharacteristics: 'Input High: 0.75 * Vdd min (2.47V) | Input Low: 0.25 * Vdd max (0.82V) | 12-bit ADC (0 to 4095 counts across 0V to 3.3V with attenuation) | Two 8-bit DAC channels',
    communicationInterfaces: 'Wi-Fi 802.11 b/g/n, Bluetooth v4.2 BR/EDR & BLE, 3x UART, 3x SPI, 2x I2C, 2x I2S, CAN bus (TWAI), 10x Touch Sensors',
    electricalCharacteristics: {
      'CPU Architecture': 'Xtensa 32-bit LX6 Dual-Core @ 240 MHz (up to 600 DMIPS)',
      'Internal SRAM': '520 KB SRAM',
      'Flash Memory': '4 MB SPI Flash',
      'Wi-Fi Output Power': '+20 dBm (802.11b @ 1 Mbps)',
      'ADC Resolution': '12-bit SAR ADC with 18 channels',
    },
    typicalApplications: [
      'IoT smart home sensors reporting to cloud servers via MQTT or HTTP',
      'Bluetooth Low Energy (BLE) beacons and health telemetry trackers',
      'Remote environmental weather stations with Deep Sleep battery endurance',
      'Industrial Modbus to Wi-Fi gateway adapters',
    ],
    compatibleBoards: ['ESP32 DevKit V1', 'NodeMCU-32S', 'ESP32-WROVER', 'Custom IoT PCB modules'],
    wiringInstructions: [
      'NEVER connect 5.0V directly to any ESP32 GPIO pin: the chip is NOT 5V tolerant and will be permanently damaged!',
      'When powering from USB, use a devboard with onboard AMS1117-3.3V regulator.',
      'Default I2C connections: SDA = GPIO 21, SCL = GPIO 22.',
      'Default SPI connections: SCK = GPIO 18, MISO = GPIO 19, MOSI = GPIO 23, CS = GPIO 5.',
    ],
    exampleCircuit: 'Wi-Fi Cloud Temperature Logger: DHT22 data line connected to ESP32 GPIO 4 with 4.7kΩ pull-up to 3.3V. ESP32 connects to local Wi-Fi router and publishes JSON payloads to Firebase or MQTT broker every 60 seconds.',
    sampleCode: {
      language: 'cpp',
      title: 'ESP32 Wi-Fi & Dual-Core FreeRTOS Task Code',
      code: `#include <WiFi.h>

const char* ssid = "College_IoT_Lab";
const char* password = "electronics123";

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.print("ESP32 Connected! IP Address: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  Serial.printf("Core ID: %d | Free Heap: %d bytes\\n", xPortGetCoreID(), ESP.getFreeHeap());
  delay(5000);
}`,
    },
    beginnerExplanation: 'If an Arduino Uno is like a reliable bicycle, the ESP32 is a high-speed sports car: it has two CPU brains running at 240MHz, built-in Wi-Fi and Bluetooth antennas, and costs almost the same price.',
    commonMistakes: [
      { mistake: 'Connecting 5V sensor outputs (like 5V ultrasonic echo) directly to ESP32 pins', cause: 'ESP32 silicon has 3.6V maximum rating; 5V will burn the internal protection diodes and destroy the pin', fix: 'Use a resistor voltage divider (1kΩ and 2kΩ) to drop 5V to 3.3V before entering the ESP32.' },
      { mistake: 'Pulling GPIO 0 or GPIO 12 HIGH during power up', cause: 'These are strapping pins that control the bootloader mode and internal flash voltage; incorrect logic prevents normal boot', fix: 'Avoid using GPIO 0, 2, 12, and 15 for external pull-up sensors if possible.' },
    ],
    safetyPrecautions: [
      'Ensure 3.3V power supply capacitor has at least 10µF low-ESR ceramic decoupling to prevent brownout detector resets during Wi-Fi connection bursts.',
      'Always use static ESD wrist straps when handling bare surface-mount ESP32-WROOM modules.',
    ],
    datasheetUrl: 'https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.pdf',
    manufacturerUrl: 'https://www.espressif.com/en/products/socs/esp32',
    sourceUrls: [
      { label: 'Espressif Systems Official ESP32-WROOM-32E Datasheet', url: 'https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'Espressif Technical Reference Manual (700+ pages)', url: 'https://www.espressif.com/sites/default/files/documentation/esp32_technical_reference_manual_en.pdf', sourceType: 'Technical Reference Manual' },
      { label: 'DigiKey ESP32-WROOM-32E Part Details', url: 'https://www.digikey.com/en/products/detail/espressif-systems/ESP32-WROOM-32E-4MB/11685856', sourceType: 'DigiKey' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Intermediate',
    packageTypes: ['Surface Mount Module with Castellation Pins (38-pin SMD)', 'DevKit V1 DIP-30 / DIP-38 Breakout'],
    advantages: [
      'Incredible performance with dual-core 240MHz 32-bit CPU and 520KB SRAM',
      'Built-in 2.4GHz Wi-Fi and Bluetooth BLE eliminate expensive external shields',
      'Ultra-low power deep sleep mode consumes only ~10µA for multi-year battery life',
    ],
    limitations: [
      'Strict 3.3V logic: zero 5V tolerance on any GPIO pin',
      'ADC non-linearity near 0V and 3.3V requires software calibration curves for high-precision analog readings',
    ],
    relatedComponentIds: ['comp-dht22', 'comp-bmp280', 'comp-ssd1306', 'comp-tp4056'],
    approxPriceInr: 280,
  },

  {
    id: 'comp-atmega328p',
    name: 'ATmega328P-PU 8-Bit AVR Microcontroller (Arduino Uno Core)',
    partNumber: 'ATmega328P-PU',
    manufacturer: 'Microchip Technology / Atmel',
    category: 'Microcontrollers & Dev Boards',
    subcategory: '8-Bit Microcontrollers',
    shortDescription: 'Low-power 8-bit AVR RISC-based microcontroller with 32KB ISP Flash, 2KB SRAM, 1KB EEPROM, 23 programmable I/O lines, and 10-bit ADC, forming the legendary physical heart of the Arduino Uno and Nano platforms.',
    operatingPrinciple: 'Single-cycle execution RISC architecture achieving close to 1 MIPS per MHz. Executes compiled C/C++ machine code directly from internal non-volatile Flash with hardware timers, interrupts, and serial peripherals.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'PC6 (/RESET)', pinFunction: 'Active-low reset pin', pinType: 'Input', description: 'Pulled high via 10k resistor to +5V' },
      { pinNumber: 2, pinName: 'PD0 (RXD)', pinFunction: 'Digital Pin 0 / USART Receive', pinType: 'Bidirectional', description: 'Serial hardware RX' },
      { pinNumber: 3, pinName: 'PD1 (TXD)', pinFunction: 'Digital Pin 1 / USART Transmit', pinType: 'Bidirectional', description: 'Serial hardware TX' },
      { pinNumber: 4, pinName: 'PD2 (INT0)', pinFunction: 'Digital Pin 2 / External Interrupt 0', pinType: 'Bidirectional', description: 'Hardware interrupt line' },
      { pinNumber: 5, pinName: 'PD3 (INT1)', pinFunction: 'Digital Pin 3 / PWM Timer 2B', pinType: 'Bidirectional', description: 'Hardware interrupt 1, 8-bit PWM' },
      { pinNumber: 6, pinName: 'PD4 (XCK/T0)', pinFunction: 'Digital Pin 4', pinType: 'Bidirectional', description: 'General GPIO' },
      { pinNumber: 7, pinName: 'VCC', pinFunction: 'Digital Supply Voltage', pinType: 'Power', description: '+1.8V to +5.5V DC supply' },
      { pinNumber: 8, pinName: 'GND', pinFunction: 'Ground', pinType: 'Ground', description: '0V ground' },
      { pinNumber: 9, pinName: 'PB6 (XTAL1)', pinFunction: 'Crystal Oscillator Input 1', pinType: 'Input', description: '16MHz quartz crystal pin with 22pF cap to GND' },
      { pinNumber: 10, pinName: 'PB7 (XTAL2)', pinFunction: 'Crystal Oscillator Input 2', pinType: 'Output', description: '16MHz quartz crystal pin with 22pF cap to GND' },
      { pinNumber: 11, pinName: 'PD5 (T1)', pinFunction: 'Digital Pin 5 / PWM Timer 0B', pinType: 'Bidirectional', description: '8-bit PWM' },
      { pinNumber: 12, pinName: 'PD6 (AIN0)', pinFunction: 'Digital Pin 6 / PWM Timer 0A', pinType: 'Bidirectional', description: '8-bit PWM' },
      { pinNumber: 13, pinName: 'PD7 (AIN1)', pinFunction: 'Digital Pin 7', pinType: 'Bidirectional', description: 'General GPIO' },
      { pinNumber: 14, pinName: 'PB0 (ICP1)', pinFunction: 'Digital Pin 8', pinType: 'Bidirectional', description: 'Input capture pin' },
      { pinNumber: 15, pinName: 'PB1 (OC1A)', pinFunction: 'Digital Pin 9 / PWM Timer 1A', pinType: 'Bidirectional', description: '16-bit PWM' },
      { pinNumber: 16, pinName: 'PB2 (OC1B)', pinFunction: 'Digital Pin 10 / PWM / SPI_SS', pinType: 'Bidirectional', description: 'SPI Chip Select' },
      { pinNumber: 17, pinName: 'PB3 (MOSI)', pinFunction: 'Digital Pin 11 / PWM / SPI_MOSI', pinType: 'Bidirectional', description: 'Hardware SPI Master Out' },
      { pinNumber: 18, pinName: 'PB4 (MISO)', pinFunction: 'Digital Pin 12 / SPI_MISO', pinType: 'Bidirectional', description: 'Hardware SPI Master In' },
      { pinNumber: 19, pinName: 'PB5 (SCK)', pinFunction: 'Digital Pin 13 / SPI_SCK / LED', pinType: 'Bidirectional', description: 'SPI Clock and onboard L LED' },
      { pinNumber: 20, pinName: 'AVCC', pinFunction: 'Analog Voltage Supply', pinType: 'Power', description: 'Connect to Vcc via LC filter for low noise ADC' },
      { pinNumber: 21, pinName: 'AREF', pinFunction: 'Analog Reference Voltage', pinType: 'Input', description: 'Optional precision reference voltage for ADC' },
      { pinNumber: 22, pinName: 'GND', pinFunction: 'Ground', pinType: 'Ground', description: '0V ground' },
      { pinNumber: 23, pinName: 'PC0 (ADC0)', pinFunction: 'Analog Pin A0', pinType: 'Analog', description: '10-bit analog-to-digital channel 0' },
      { pinNumber: 24, pinName: 'PC1 (ADC1)', pinFunction: 'Analog Pin A1', pinType: 'Analog', description: '10-bit ADC channel 1' },
      { pinNumber: 25, pinName: 'PC2 (ADC2)', pinFunction: 'Analog Pin A2', pinType: 'Analog', description: '10-bit ADC channel 2' },
      { pinNumber: 26, pinName: 'PC3 (ADC3)', pinFunction: 'Analog Pin A3', pinType: 'Analog', description: '10-bit ADC channel 3' },
      { pinNumber: 27, pinName: 'PC4 (ADC4/SDA)', pinFunction: 'Analog Pin A4 / I2C_SDA', pinType: 'Bidirectional', description: 'Hardware I2C data' },
      { pinNumber: 28, pinName: 'PC5 (ADC5/SCL)', pinFunction: 'Analog Pin A5 / I2C_SCL', pinType: 'Bidirectional', description: 'Hardware I2C clock' },
    ],
    operatingVoltage: '1.8V to 5.5V DC (Runs at 16MHz when Vcc ≥ 4.5V; 8MHz at 2.7V to 5.5V)',
    supplyVoltage: '5.0V DC ±10% for standard 16MHz Arduino clock',
    operatingCurrent: 'Active: ~9.0 mA at 5V, 16MHz | Power-down Sleep: 0.1 µA at 1.8V',
    absoluteMaxRatings: {
      maxVoltage: 'Voltage on any Pin except RESET: -0.5V to Vcc + 0.5V (6.0V MAX) | Maximum Operating Voltage: 6.0V',
      maxCurrent: 'DC Current per I/O Pin: 40.0 mA | DC Current VCC and GND Pins: 200.0 mA',
      powerDissipation: 'Package Dissipation: 800 mW',
      operatingTemp: '-40°C to +85°C industrial range',
      storageTemp: '-65°C to +150°C',
    },
    inputOutputCharacteristics: 'Input High: 0.6 * Vcc min (3.0V on 5V supply) | Input Low: 0.3 * Vcc max (1.5V on 5V) | True 5.0V TTL/CMOS logic compatibility | 10-bit ADC (1024 discrete steps)',
    communicationInterfaces: 'Hardware USART (UART), Master/Slave SPI, Byte-oriented 2-Wire Serial (I2C at 400kHz)',
    electricalCharacteristics: {
      'Clock Speed': 'Up to 20 MHz (Standard Arduino crystal: 16 MHz)',
      'Flash Memory': '32 KB (0.5 KB used by Optiboot bootloader)',
      'SRAM': '2 KB',
      'EEPROM': '1 KB (retains data after power down for 100,000 write cycles)',
      'ADC Channels': '6 Channels on DIP-28, 8 Channels on TQFP-32',
    },
    typicalApplications: [
      'Introductory university electronics engineering curriculum labs',
      'DIY robotics and sensor telemetry prototypes',
      'Embedded PID temperature controllers and smart garden irrigation',
      'Standalone custom PCB industrial control boxes',
    ],
    compatibleBoards: ['Arduino Uno R3', 'Arduino Nano', 'Arduino Pro Mini', 'Breadboard Standalone DIY Arduino'],
    wiringInstructions: [
      'DIP-28 Standalone Breadboard Setup: Connect Pin 7 (VCC) and Pin 20 (AVCC) to +5V. Connect Pin 8 and Pin 22 to GND.',
      'Connect a 16MHz crystal between Pin 9 and Pin 10, with a 22pF ceramic cap from Pin 9 to GND, and Pin 10 to GND.',
      'Connect a 10kΩ pull-up resistor from Pin 1 (/RESET) to +5V.',
      'Place a 100nF decoupling capacitor across VCC and GND close to the chip.',
    ],
    exampleCircuit: 'Standalone Arduino Breadboard Circuit: ATmega328P with 16MHz crystal and 22pF caps, 10k reset pull-up, FTDI/CH340 USB-to-serial header connected to Pin 2 (RX) and Pin 3 (TX) with 100nF DTR capacitor for auto-reset flashing.',
    beginnerExplanation: 'The ATmega328P is the classic brain of the Arduino Uno: tough, reliable, 5V-tolerant, and designed to withstand the accidental short-circuits and wiring mistakes of beginner students.',
    commonMistakes: [
      { mistake: 'Exceeding 200mA total current drawn across all output pins simultaneously', cause: 'While each pin can handle 40mA, the internal Vcc lead frame limit is 200mA total; exceeding this will overheat the chip', fix: 'Use transistors (like 2N2222A or MOSFETs) to switch high current loads.' },
      { mistake: 'Leaving AVCC pin disconnected', cause: 'AVCC powers the internal analog multiplexer; without it, analogRead() returns erratic 1023 or 0 values', fix: 'Always connect AVCC (Pin 20) to +5V, ideally through a 10µH inductor or 100nF capacitor.' },
    ],
    safetyPrecautions: [
      'Do not apply more than 5.5V DC to VCC pin.',
      'Never short output pins set to HIGH directly to GND; internal current can destroy the output MOSFET within seconds.',
    ],
    datasheetUrl: 'https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf',
    manufacturerUrl: 'https://www.microchip.com/en-us/product/ATmega328P',
    sourceUrls: [
      { label: 'Microchip Official ATmega328P Full Complete Datasheet (600+ pages)', url: 'https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey ATMEGA328P-PU Product Details', url: 'https://www.digikey.com/en/products/detail/microchip-technology/ATMEGA328P-PU/1914589', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified AVR Profile', url: 'https://www.datasheets.com/part-details/atmega328p-pu-microchip-technology-141940', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['DIP-28 (Through-hole easy for breadboard)', 'TQFP-32 (Surface mount)', 'QFN-32 / MLF'],
    advantages: [
      'True 5.0V logic operates natively with 5V relays, sensors, and displays without level shifters',
      'Massive global open-source community support and thousands of tested libraries',
      'Extremely rugged silicon survives beginner prototyping mistakes',
    ],
    limitations: [
      'Very limited memory (only 32KB Flash and 2KB SRAM) prevents running complex graphics or web stacks',
      'Slow 16MHz 8-bit architecture compared to modern 240MHz 32-bit ESP32',
    ],
    relatedComponentIds: ['comp-esp32-wroom-32', 'comp-ch340g', 'comp-ne555p'],
    approxPriceInr: 180,
  },

  // ==========================================
  // 4. SENSORS
  // ==========================================
  {
    id: 'comp-dht22',
    name: 'DHT22 / AM2302 Digital Humidity & Temperature Sensor',
    partNumber: 'DHT22 (AM2302)',
    manufacturer: 'Aosong Electronics (ASAIR)',
    category: 'Sensors',
    subcategory: 'Temperature & Humidity',
    shortDescription: 'Calibrated digital temperature and relative humidity composite sensor with proprietary single-bus communication, featuring capacitive humidity sensing and an NTC thermistor element.',
    operatingPrinciple: 'Capacitive polymer humidity sensor measures dielectric constant changes caused by water vapor absorption. Temperature is measured with an NTC thermistor. An onboard 8-bit OTP microcontroller converts both analog signals into a 40-bit digital data stream.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'VDD', pinFunction: 'Power Supply Input', pinType: 'Power', description: '+3.3V to +5.5V DC supply' },
      { pinNumber: 2, pinName: 'DATA (SDA)', pinFunction: 'Single-Bus Bi-Directional Data', pinType: 'Bidirectional', description: 'Requires a 4.7kΩ to 10kΩ pull-up resistor to VDD' },
      { pinNumber: 3, pinName: 'NC', pinFunction: 'No Connection', pinType: 'NC', description: 'Do not connect' },
      { pinNumber: 4, pinName: 'GND', pinFunction: 'Ground Reference', pinType: 'Ground', description: 'Connect to 0V system ground' },
    ],
    operatingVoltage: '3.3V to 5.5V DC (Works natively with both 3.3V ESP32 and 5.0V Arduino)',
    supplyVoltage: '3.3V to 5.5V DC',
    operatingCurrent: 'Measuring: 1.0 to 1.5 mA | Standby: 40 to 50 µA',
    absoluteMaxRatings: {
      maxVoltage: 'Supply Voltage: 6.0V max',
      maxCurrent: 'Operating Current: 2.5 mA max',
      powerDissipation: 'Negligible (<10 mW)',
      operatingTemp: '-40°C to +80°C',
      storageTemp: '-40°C to +80°C',
    },
    inputOutputCharacteristics: 'Humidity Range: 0 to 99.9% RH (±2% accuracy) | Temp Range: -40°C to +80°C (±0.5°C accuracy) | Sampling Period: 2.0 seconds (0.5 Hz max rate)',
    communicationInterfaces: 'Single-Bus Custom 1-Wire Protocol (40-bit packet: 16-bit RH + 16-bit Temp + 8-bit Checksum)',
    electricalCharacteristics: {
      'Humidity Resolution': '0.1 % RH',
      'Temperature Resolution': '0.1 °C',
      'Max Sampling Rate': '0.5 Hz (Read once every 2 seconds minimum!)',
      'Pull-up Resistor Requirement': '4.7 kΩ to 10 kΩ on DATA line',
    },
    typicalApplications: [
      'Indoor weather stations and environmental monitoring systems',
      'HVAC smart thermostat control and dehumidifier automation',
      'Greenhouse and mushroom cultivation humidity regulators',
      'Server rack ambient thermal alert monitors',
    ],
    compatibleBoards: ['Arduino Uno', 'Arduino Nano', 'ESP32', 'Raspberry Pi Pico', 'ESP8266'],
    wiringInstructions: [
      'Pin 1 (Leftmost with grid facing you) connects to 3.3V or 5V.',
      'Pin 2 connects to any digital GPIO (e.g. Pin 2 on Arduino, GPIO 4 on ESP32).',
      'Connect a 4.7kΩ or 10kΩ resistor between Pin 1 (VDD) and Pin 2 (DATA).',
      'Pin 3 is No Connect.',
      'Pin 4 connects to GND.',
    ],
    exampleCircuit: 'ESP32 Weather Logger: DHT22 Pin 1 to ESP32 3V3, Pin 4 to GND. Pin 2 to GPIO 4 with a 4.7k pull-up resistor to 3V3. ESP32 reads temperature and humidity every 5 seconds and posts to web dashboard.',
    sampleCode: {
      language: 'cpp',
      title: 'Arduino DHT22 Sensor Readout Sketch',
      code: `#include "DHT.h"

#define DHTPIN 4     // Digital pin connected to DHT22
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  delay(2000); // Sensor requires at least 2 seconds between reads!

  float h = dht.readHumidity();
  float t = dht.readTemperature();

  if (isnan(h) || isnan(t)) {
    Serial.println("Failed to read from DHT22 sensor!");
    return;
  }

  Serial.printf("Humidity: %.1f %% | Temp: %.1f °C\\n", h, t);
}`,
    },
    beginnerExplanation: 'The DHT22 is like a digital hygrometer and thermometer in one plastic mesh box: inside, a moisture-absorbing sponge changes its electrical capacitance, which an onboard microchip translates into temperature and humidity numbers sent over a single wire.',
    commonMistakes: [
      { mistake: 'Querying the sensor in a rapid loop without a 2-second delay', cause: 'DHT22 internal ADC takes up to 2 seconds to refresh its measurement register; reading faster returns "NaN" (Not a Number) or stale data', fix: 'Always enforce an interval of at least 2000ms between calls to readTemperature().' },
      { mistake: 'Forgetting the pull-up resistor on the DATA line', cause: 'The single-bus protocol is open-drain; without a pull-up to VDD, the line floats and MCU fails to detect the handshake pulse', fix: 'Insert a 4.7kΩ or 10kΩ pull-up resistor between VDD and DATA.' },
    ],
    safetyPrecautions: [
      'Do not expose to chemical vapors, solvents, or acidic gases which can permanently contaminate the polymer sensing layer.',
      'Prolonged condensing moisture (>95% RH for hours) causes temporary sensor saturation until dried.',
    ],
    datasheetUrl: 'https://www.sparkfun.com/datasheets/Sensors/Temperature/DHT22.pdf',
    manufacturerUrl: 'http://www.aosong.com/en/',
    sourceUrls: [
      { label: 'Aosong Electronics Official AM2302 / DHT22 Datasheet', url: 'https://www.sparkfun.com/datasheets/Sensors/Temperature/DHT22.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'Adafruit DHT22 Technical Documentation & Guide', url: 'https://learn.adafruit.com/dht', sourceType: 'Official Board Documentation' },
      { label: 'Datasheets.com Verified DHT22 Part Data', url: 'https://www.datasheets.com/part-details/dht22-aosong-391850', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['4-Pin Single In-line Plastic Enclosure with Mounting Hole'],
    advantages: [
      'High ±2% RH and ±0.5°C accuracy outperforms cheap DHT11 sensors',
      'Wide operating temperature range from -40°C to +80°C',
      'Simple single-wire digital interface preserves precious microcontroller pins',
    ],
    limitations: [
      'Slow 2.0-second refresh period cannot track rapid wind-tunnel fluctuations',
      'Timing-sensitive single-bus protocol can be disrupted by high-priority RTOS interrupts',
    ],
    relatedComponentIds: ['comp-esp32-wroom-32', 'comp-bmp280', 'comp-ssd1306'],
    approxPriceInr: 195,
  },

  {
    id: 'comp-hc-sr04',
    name: 'HC-SR04 Ultrasonic Distance Sensor Module',
    partNumber: 'HC-SR04',
    manufacturer: 'ElecFreaks / Standard Educational Spec',
    category: 'Sensors',
    subcategory: 'Distance & Ranging',
    shortDescription: 'High-precision non-contact ultrasonic distance measuring module providing 2cm to 400cm measurement range with 3mm ranging accuracy, operating on standard 40kHz acoustic sonar pulses.',
    operatingPrinciple: 'Microcontroller sends a 10µs HIGH pulse on the Trigger pin. The sensor automatically emits eight 40kHz ultrasonic sound bursts and pulls the Echo pin HIGH. Echo stays HIGH until reflected sound returns; distance is calculated from echo pulse duration using sound velocity (340 m/s).',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'VCC', pinFunction: 'Power Supply (+5V DC)', pinType: 'Power', description: 'Requires strictly 5.0V DC supply for standard models' },
      { pinNumber: 2, pinName: 'TRIG', pinFunction: 'Trigger Pulse Input', pinType: 'Input', description: 'Apply 10µs TTL pulse to trigger measurement' },
      { pinNumber: 3, pinName: 'ECHO', pinFunction: 'Echo Pulse Output', pinType: 'Output', description: 'Outputs a 5V TTL pulse whose duration equals round-trip flight time' },
      { pinNumber: 4, pinName: 'GND', pinFunction: 'Ground Reference', pinType: 'Ground', description: '0V ground' },
    ],
    operatingVoltage: '5.0V DC (Caution: Echo pin outputs 5.0V logic!)',
    supplyVoltage: '5.0V DC ±10%',
    operatingCurrent: 'Working Current: 15 mA typ | Standby Current: < 2 mA',
    absoluteMaxRatings: {
      maxVoltage: 'Supply Voltage Vcc: 5.5V | Trigger Input: 5.5V',
      maxCurrent: 'Working current: 20 mA max',
      powerDissipation: 'Negligible (~75 mW)',
      operatingTemp: '-15°C to +70°C',
      storageTemp: '-40°C to +85°C',
    },
    inputOutputCharacteristics: 'Ranging Distance: 2 cm to 400 cm (0.8 in to 157 in) | Measuring Angle: 15 degrees | Resolution: 0.3 cm (3 mm) | Echo Pulse Width: 150 µs to 25 ms (38 ms if no obstacle detected)',
    communicationInterfaces: 'Digital Pulse Timing (10µs trigger in, pulse-width echo out)',
    electricalCharacteristics: {
      'Acoustic Frequency': '40 kHz',
      'Blind Zone (Min Distance)': '2 cm',
      'Max Detection Distance': '400 cm',
      'Distance Calculation Formula': 'Distance (cm) = (Echo Time in µs * 0.0343) / 2',
    },
    typicalApplications: [
      'Obstacle-avoidance rovers and autonomous wheeled robots',
      'Automated liquid tank level monitoring (non-contact ceiling mounted)',
      'Smart contactless trash cans and parking distance assistants',
      'Height and room dimension measuring tools',
    ],
    compatibleBoards: ['Arduino Uno', 'Arduino Nano', 'ESP32 (requires 5V to 3.3V voltage divider on Echo pin)', 'Raspberry Pi Pico (requires voltage divider)'],
    wiringInstructions: [
      'Connect VCC to +5V and GND to 0V.',
      'Connect TRIG to MCU Digital Output (e.g. Pin 9 on Arduino, GPIO 5 on ESP32).',
      'CRITICAL FOR ESP32 / PICO (3.3V MCUs): Connect ECHO to a voltage divider: 1kΩ from ECHO to MCU Pin, and 2kΩ from MCU Pin to GND. This scales 5.0V Echo down to 3.33V safely!',
    ],
    exampleCircuit: 'Autonomous Rover Obstacle Detector: HC-SR04 mounted on SG90 servo motor. VCC to 5V, GND to GND. TRIG to Arduino Pin 12, ECHO to Arduino Pin 11. Code measures distance and commands L298N motors to stop if obstacle < 15cm.',
    sampleCode: {
      language: 'cpp',
      title: 'Arduino Ultrasonic Range Finder Code',
      code: `const int TRIG_PIN = 9;
const int ECHO_PIN = 10;

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
}

void loop() {
  // Send 10µs Trigger pulse
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  // Measure duration of Echo pulse in microseconds
  long duration = pulseIn(ECHO_PIN, HIGH, 30000); // 30ms timeout (~5 meters)

  if (duration == 0) {
    Serial.println("Out of range or no obstacle detected.");
  } else {
    float distanceCm = (duration * 0.0343) / 2.0;
    Serial.printf("Distance: %.1f cm\\n", distanceCm);
  }

  delay(100); // Take 10 readings per second
}`,
    },
    beginnerExplanation: 'The HC-SR04 works exactly like a bat: one silver cylinder shrieks out an invisible high-pitched 40kHz sound burst, and the other cylinder listens for the bouncing echo. By timing how long the echo took to return, you calculate exact distance.',
    commonMistakes: [
      { mistake: 'Connecting the 5V ECHO pin directly to an ESP32 or Raspberry Pi Pico 3.3V GPIO', cause: 'HC-SR04 output stage drives Echo to full 5V, exceeding 3.6V maximum rating and destroying the MCU pin', fix: 'Always insert a 1kΩ / 2kΩ resistor voltage divider between the Echo pin and 3.3V microcontroller.' },
      { mistake: 'Trying to measure soft sound-absorbing materials (like fabric, cotton, or angled mirrors)', cause: 'Soft materials absorb ultrasonic waves instead of reflecting them, causing sensor timeout', fix: 'Aim at hard, perpendicular surfaces for reliable acoustic reflection.' },
    ],
    safetyPrecautions: [
      'Sensor must not be connected live while powered; always turn off power before plugging into breadboard.',
      'Do not get the ultrasonic transducer metal meshes wet; they are not waterproof (use JSN-SR04T for outdoor waterproof applications).',
    ],
    datasheetUrl: 'https://www.sparkfun.com/datasheets/Sensors/Proximity/HC-SR04.pdf',
    manufacturerUrl: 'https://www.elecfreaks.com/',
    sourceUrls: [
      { label: 'SparkFun / ElecFreaks Official HC-SR04 Technical Manual', url: 'https://www.sparkfun.com/datasheets/Sensors/Proximity/HC-SR04.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'Datasheets.com Ultrasonic Ranging Module Overview', url: 'https://www.datasheets.com/part-details/hc-sr04-elecfreaks-381920', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_OFFICIAL_DOCS',
    learningLevel: 'Beginner',
    packageTypes: ['Modular PCB with dual 16mm acoustic transducers and 4-pin 2.54mm header'],
    advantages: [
      'Very affordable and easy to code with pulseIn() or NewPing library',
      'Unaffected by sunlight, darkness, or optical ambient color (unlike IR sensors)',
      'Sub-centimeter accuracy down to 2cm',
    ],
    limitations: [
      'Cannot detect sound-absorbing soft materials or thin wire obstacles',
      'Blind zone of 0cm to 2cm (objects closer than 2cm read as out-of-range)',
    ],
    relatedComponentIds: ['comp-esp32-wroom-32', 'comp-sg90', 'comp-l298n'],
    approxPriceInr: 85,
  },

  // ==========================================
  // 5. COMMUNICATION MODULES
  // ==========================================
  {
    id: 'comp-nrf24l01',
    name: 'NRF24L01+ 2.4GHz GFSK Ultra-Low Power RF Transceiver Module',
    partNumber: 'nRF24L01+',
    manufacturer: 'Nordic Semiconductor',
    category: 'Communication Modules',
    subcategory: 'RF & Wireless Transceivers',
    shortDescription: 'Single-chip 2.4GHz ISM band transceiver with embedded baseband protocol engine (Enhanced ShockBurst), supporting up to 2 Mbps wireless data transmission with ultra-low power consumption.',
    operatingPrinciple: 'Operates in the worldwide 2.400 - 2.4835 GHz ISM band using GFSK modulation. Automatically handles packet framing, preamble, address validation, CRC computation, auto-acknowledgment, and automatic re-transmission without CPU overhead.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'GND', pinFunction: 'Ground Reference', pinType: 'Ground', description: 'Connects to 0V ground' },
      { pinNumber: 2, pinName: 'VCC', pinFunction: 'Power Supply Input (STRICTLY 1.9V to 3.6V)', pinType: 'Power', description: 'NEVER connect to 5V! Must have 10µF bypass cap right at pins' },
      { pinNumber: 3, pinName: 'CE', pinFunction: 'Chip Enable (RX/TX mode control)', pinType: 'Input', description: 'Active High triggers TX packet or RX listening' },
      { pinNumber: 4, pinName: 'CSN', pinFunction: 'SPI Chip Select (Active Low)', pinType: 'Input', description: 'Kept LOW during SPI bus transactions' },
      { pinNumber: 5, pinName: 'SCK', pinFunction: 'SPI Clock (up to 10 MHz)', pinType: 'Input', description: '5V tolerant input on logic pins' },
      { pinNumber: 6, pinName: 'MOSI', pinFunction: 'SPI Master-Out Slave-In', pinType: 'Input', description: '5V tolerant input' },
      { pinNumber: 7, pinName: 'MISO', pinFunction: 'SPI Master-In Slave-Out', pinType: 'Output', description: 'Outputs 3.3V data back to MCU' },
      { pinNumber: 8, pinName: 'IRQ', pinFunction: 'Maskable Interrupt Output (Active Low)', pinType: 'Output', description: 'Alerts MCU on packet received, packet sent, or max retries exceeded' },
    ],
    operatingVoltage: '1.9V to 3.6V DC (Power supply VCC must NOT exceed 3.6V! Logic SPI pins ARE 5V tolerant)',
    supplyVoltage: '3.3V DC regulated (Needs dedicated 100mA supply or 10µF electrolytic buffer cap)',
    operatingCurrent: 'Transmit (at 0 dBm): ~11.3 mA | Receive (at 2 Mbps): ~13.5 mA | Deep Power Down: 900 nA',
    absoluteMaxRatings: {
      maxVoltage: 'Supply Voltage Vcc: -0.3V to 3.6V | Input Voltage on SPI pins (CSN, SCK, MOSI, CE): 5.25V MAX',
      maxCurrent: 'Total current: 50 mA',
      powerDissipation: '60 mW',
      operatingTemp: '-40°C to +85°C',
      storageTemp: '-40°C to +125°C',
    },
    inputOutputCharacteristics: 'RF Output Power: 0 dBm (1 mW), -6 dBm, -12 dBm, -18 dBm | Air Data Rates: 250 kbps, 1 Mbps, 2 Mbps | Sensitivity: -85 dBm at 2 Mbps, -94 dBm at 250 kbps | Range: 30m indoors, 100m line of sight (up to 1000m with PA/LNA version)',
    communicationInterfaces: 'Hardware 4-wire SPI (up to 10 MHz speed) + CE & IRQ control pins',
    electricalCharacteristics: {
      'RF Frequency Range': '2400 to 2525 MHz (126 configurable RF channels)',
      'Modulation Format': 'GFSK',
      'MultiCeiver Architecture': 'Simultaneously listens to 6 independent data pipes',
      'Enhanced ShockBurst': 'Hardware auto-ACK, auto-retransmit, and 32-byte dynamic payload',
    },
    typicalApplications: [
      'Custom wireless remote controllers for RC drones, planes, and rovers',
      'Wireless sensor networks reporting to a central base station',
      'Ultra-low power remote key fobs and telemetry transponders',
    ],
    compatibleBoards: ['Arduino Uno', 'Arduino Nano', 'ESP32', 'Raspberry Pi Pico', 'STM32'],
    wiringInstructions: [
      'NEVER connect VCC to Arduino 5V! Connect VCC to 3.3V pin ONLY.',
      'SOLDER A 10µF ELECTROLYTIC CAPACITOR directly between Pin 1 (GND) and Pin 2 (VCC) on the module back: the #1 reason NRF24L01 fails to transmit is power supply noise during RF burst.',
      'SPI pins (SCK, MOSI, CSN, CE) are 5V tolerant, so they can connect directly to 5V Arduino Uno pins (13, 11, 10, 9).',
    ],
    exampleCircuit: 'Wireless Joystick Controller: Arduino Nano reading analog joysticks. NRF24L01 VCC to 3.3V, GND to GND. CSN to Pin 10, CE to Pin 9, SCK to Pin 13, MOSI to Pin 11, MISO to Pin 12. Transmits 4-byte command packet 50 times per second.',
    sampleCode: {
      language: 'cpp',
      title: 'Arduino NRF24L01 Simple Transmitter Code',
      code: `#include <SPI.h>
#include <nRF24L01.h>
#include <RF24.h>

RF24 radio(9, 10); // CE, CSN
const byte address[6] = "00001";

struct TelemetryData {
  int sensorValue;
  float batteryVolts;
};

void setup() {
  Serial.begin(115200);
  radio.begin();
  radio.openWritingPipe(address);
  radio.setPALevel(RF24_PA_MIN);
  radio.stopListening();
}

void loop() {
  TelemetryData data = { analogRead(A0), 4.12 };
  bool success = radio.write(&data, sizeof(data));
  
  if (success) {
    Serial.println("Packet ACK received from robot!");
  } else {
    Serial.println("Transmission failed / no ACK.");
  }
  delay(1000);
}`,
    },
    beginnerExplanation: 'The NRF24L01 is like a two-way walkie-talkie for microcontrollers: it sends packets of up to 32 bytes back and forth over 2.4GHz radio waves, automatically checking for errors and resending if the packet gets lost in the air.',
    commonMistakes: [
      { mistake: 'Connecting VCC to 5V on an Arduino Uno', cause: 'NRF24L01 chip Vcc absolute max is 3.6V; 5V burns the radio receiver instantly', fix: 'Connect VCC strictly to the 3.3V rail.' },
      { mistake: 'Skipping the 10µF bypass capacitor across GND and VCC', cause: 'Arduino 3.3V regulator cannot respond quickly to the 15mA RF burst, causing supply voltage dip and microcontroller lockup', fix: 'Solder a 10µF electrolytic or tantalum capacitor directly across the module VCC and GND pins.' },
    ],
    safetyPrecautions: [
      'Do not exceed 3.6V on VCC pin.',
      'Operate within legal ISM frequency regulations: keep power level at permitted regional limits.',
    ],
    datasheetUrl: 'https://infocenter.nordicsemi.com/pdf/nRF24L01P_PS_v1.0.pdf',
    manufacturerUrl: 'https://www.nordicsemi.com/',
    sourceUrls: [
      { label: 'Nordic Semiconductor Official nRF24L01+ Product Specification Datasheet', url: 'https://infocenter.nordicsemi.com/pdf/nRF24L01P_PS_v1.0.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey nRF24L01+ Technical Data', url: 'https://www.digikey.com/en/products/detail/nordic-semiconductor-asa/NRF24L01P-R/1638848', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified Nordic Semiconductor Part', url: 'https://www.datasheets.com/part-details/nrf24l01p-r-nordic-semiconductor-158220', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Intermediate',
    packageTypes: ['QFN-20 (Bare Silicon)', 'Miniature 8-Pin 2x4 Header PCB Module with PCB Trace Antenna'],
    advantages: [
      'Extremely low power consumption with sub-microamp deep sleep',
      'Enhanced ShockBurst hardware engine handles auto-acknowledgment and CRC checking',
      'Very inexpensive 2.4GHz wireless link capable of 2 Mbps throughput',
    ],
    limitations: [
      'Requires stable, clean 3.3V power supply with low ESR capacitance',
      'Cannot connect directly to standard Wi-Fi routers or smartphones (requires custom NRF24 bridge)',
    ],
    relatedComponentIds: ['comp-esp32-wroom-32', 'comp-atmega328p', 'comp-ch340g'],
    approxPriceInr: 90,
  },

  // ==========================================
  // 6. DISPLAYS & OUTPUT DEVICES
  // ==========================================
  {
    id: 'comp-ssd1306',
    name: 'SSD1306 0.96-Inch 128x64 Monochrome I2C OLED Display',
    partNumber: 'SSD1306',
    manufacturer: 'Solomon Systech',
    category: 'Displays & Output Devices',
    subcategory: 'OLED & Graphic Displays',
    shortDescription: 'Ultra-crisp 0.96-inch 128x64 dot matrix organic light emitting diode (OLED) display driver and controller with built-in charge pump and standard two-wire I2C interface (address 0x3C).',
    operatingPrinciple: 'Self-luminous organic semiconductor pixels emit light directly when forward biased by an internal DC-DC charge pump (~7.5V). Because no backlight is required, dark pixels emit zero light, achieving near-infinite contrast and ultra-wide 160° viewing angles.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'GND', pinFunction: 'Ground Reference', pinType: 'Ground', description: 'Connects to 0V system ground' },
      { pinNumber: 2, pinName: 'VCC', pinFunction: 'Power Supply Input (+3.3V to +5.0V)', pinType: 'Power', description: 'Breakout module has onboard regulator supporting both 3.3V and 5V' },
      { pinNumber: 3, pinName: 'SCL', pinFunction: 'I2C Serial Clock', pinType: 'Input', description: 'Connects to MCU I2C Clock (A5 on Uno, GPIO 22 on ESP32)' },
      { pinNumber: 4, pinName: 'SDA', pinFunction: 'I2C Serial Data', pinType: 'Bidirectional', description: 'Connects to MCU I2C Data (A4 on Uno, GPIO 21 on ESP32)' },
    ],
    operatingVoltage: '3.3V to 5.0V DC (Module contains onboard 3.3V LDO and I2C level shift pull-ups)',
    supplyVoltage: '3.3V to 5.0V DC',
    operatingCurrent: 'Average: ~20 mA (depends directly on number of lit pixels; all pixels lit: ~40 mA; all OFF: < 1 mA)',
    absoluteMaxRatings: {
      maxVoltage: 'Supply Voltage Vdd: -0.3V to 4.0V (Bare IC) / 5.5V on 4-pin breakout board',
      maxCurrent: 'Max pixel drive current: 100 µA per segment',
      powerDissipation: 'Total: ~200 mW max',
      operatingTemp: '-40°C to +85°C',
      storageTemp: '-40°C to +85°C',
    },
    inputOutputCharacteristics: 'Resolution: 128 x 64 pixels (8,192 individual light-emitting diodes) | Viewing Angle: >160 degrees | I2C Bus Address: 0x3C (or 0x3D via hardware jumper) | Frame Rate: up to 105 fps',
    communicationInterfaces: 'Hardware I2C (supports 100 kHz Standard Mode and 400 kHz Fast Mode)',
    electricalCharacteristics: {
      'Display Technology': 'Passive Matrix Monochrome OLED (White or Blue pixels)',
      'Contrast Ratio': '> 2000:1',
      'Built-in Charge Pump': 'Generates 7.5V OLED panel bias from 3.3V input',
      'Internal Display RAM': '128 x 64 bits = 1024 bytes GDDRAM',
    },
    typicalApplications: [
      'Real-time IoT dashboards displaying live sensor telemetry (temperature, humidity, pulse rate)',
      'Miniature portable gaming consoles and retro arcade games',
      'Smart watches, fitness trackers, and lab test instrument readouts',
      'System status, IP address, and Wi-Fi signal strength indicators',
    ],
    compatibleBoards: ['Arduino Uno', 'Arduino Nano', 'ESP32', 'Raspberry Pi Pico', 'STM32'],
    wiringInstructions: [
      'Connect GND to 0V and VCC to +3.3V (or +5V).',
      'Connect SCL to Arduino Pin A5 (or ESP32 GPIO 22).',
      'Connect SDA to Arduino Pin A4 (or ESP32 GPIO 21).',
      'No external pull-up resistors are required: the breakout module includes onboard 4.7kΩ pull-up resistors.',
    ],
    exampleCircuit: 'ESP32 Telemetry Display: SSD1306 VCC to ESP32 3V3, GND to GND. SCL to GPIO 22, SDA to GPIO 21. Uses Adafruit_SSD1306 library to render high-resolution battery gauges, Wi-Fi status icons, and live charts.',
    sampleCode: {
      language: 'cpp',
      title: 'Arduino SSD1306 128x64 OLED Hello World Code',
      code: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET    -1
#define SCREEN_ADDRESS 0x3C // 0x3C is standard for 0.96" OLED

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

void setup() {
  Serial.begin(115200);
  if(!display.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS)) {
    Serial.println("SSD1306 allocation failed");
    for(;;);
  }

  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(10, 15);
  display.println("InceptionLabs");
  display.setTextSize(2);
  display.setCursor(10, 32);
  display.println("OLED 128x64");
  display.display();
}

void loop() {}`,
    },
    beginnerExplanation: 'Unlike an LCD screen that shines a bright backlight through colored liquid crystals like stained glass, every single pixel on an OLED is its own tiny microscopic light bulb that turns on and off individually, giving pitch-black blacks and razor-sharp text.',
    commonMistakes: [
      { mistake: 'Screen stays completely black upon running code', cause: 'Wrong I2C address in software (e.g. using 0x3D instead of 0x3C), or forgetting display.display() after drawing commands', fix: 'Run an I2C scanner sketch to verify address (almost always 0x3C), and always call display.display() to flush the buffer to screen.' },
      { mistake: 'Leaving static graphics displayed continuously for months', cause: 'OLED organic materials degrade over time, leading to permanent pixel burn-in shadows', fix: 'Implement a screen saver mode or auto-sleep timer that turns the display off when idle.' },
    ],
    safetyPrecautions: [
      'The glass substrate is very thin (0.7mm); avoid applying pressure directly onto the glass panel during mounting.',
      'Do not bend the flexible flat cable (FFC) connector sharply where it joins the glass.',
    ],
    datasheetUrl: 'https://cdn-shop.adafruit.com/datasheets/SSD1306.pdf',
    manufacturerUrl: 'https://www.solomon-systech.com/',
    sourceUrls: [
      { label: 'Solomon Systech Official SSD1306 Controller Datasheet', url: 'https://cdn-shop.adafruit.com/datasheets/SSD1306.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'Adafruit 0.96" Monochrome OLED Documentation', url: 'https://learn.adafruit.com/monochrome-oled-breakouts', sourceType: 'Official Board Documentation' },
      { label: 'Datasheets.com Verified OLED Controller Data', url: 'https://www.datasheets.com/part-details/ssd1306-solomon-systech-183921', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['0.96-inch Glass Panel on 4-Pin I2C Breakout Board'],
    advantages: [
      'Self-emissive pixels offer infinite contrast and vivid readability from extreme 160° angles',
      'Ultra-compact form factor fits inside miniature watch enclosures and project boxes',
      'Only requires 2 microcontroller pins (I2C SDA and SCL)',
    ],
    limitations: [
      'Requires 1024 bytes of microcontroller RAM for full-frame buffer (takes half of Arduino Uno’s 2KB SRAM!)',
      'Susceptible to gradual OLED phosphor burn-in if static images remain on for years',
    ],
    relatedComponentIds: ['comp-esp32-wroom-32', 'comp-dht22', 'comp-bmp280'],
    approxPriceInr: 175,
  },

  {
    id: 'comp-sg90',
    name: 'Tower Pro SG90 9g Micro Analog Servo Motor',
    partNumber: 'SG90',
    manufacturer: 'Tower Pro',
    category: 'Displays & Output Devices',
    subcategory: 'Motors & Actuators',
    shortDescription: 'Lightweight 9-gram miniature analog servo motor with high output torque (1.8 kg-cm at 4.8V), internal gear train, potentiometer position feedback, and 50Hz PWM closed-loop angular control from 0° to 180°.',
    operatingPrinciple: 'Closed-loop positional feedback system: an internal DC motor turns nylon reduction gears connected to the output spline and a potentiometer. An onboard control circuit compares the input PWM pulse width (1.0ms to 2.0ms) with the potentiometer voltage to drive the motor until position error is zero.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'GND (Brown wire)', pinFunction: 'Power Ground', pinType: 'Ground', description: 'Connects to 0V system ground' },
      { pinNumber: 2, pinName: 'VCC (Red wire)', pinFunction: 'Power Supply Input (+4.8V to +6.0V)', pinType: 'Power', description: 'Requires external 5V supply with at least 500mA-800mA stall current' },
      { pinNumber: 3, pinName: 'PWM Signal (Orange wire)', pinFunction: 'Pulse Width Modulation Control', pinType: 'Input', description: 'Receives 50Hz PWM pulse (1ms = 0°, 1.5ms = 90°, 2ms = 180°)' },
    ],
    operatingVoltage: '4.8V to 6.0V DC (Standard 5.0V DC)',
    supplyVoltage: '4.8V to 6.0V DC',
    operatingCurrent: 'Idle Current: ~10 mA | Running Current: 100 to 250 mA | Stall Current: 500 to 800 mA peak',
    absoluteMaxRatings: {
      maxVoltage: 'Operating Voltage Max: 6.5V DC',
      maxCurrent: 'Stall Current: 800 mA at 5V',
      powerDissipation: 'Internally thermally constrained by miniature DC coreless motor',
      operatingTemp: '0°C to +55°C',
      storageTemp: '-20°C to +65°C',
    },
    inputOutputCharacteristics: 'Stall Torque: 1.8 kg-cm (25.0 oz-in) at 4.8V, 2.2 kg-cm at 6.0V | Operating Speed: 0.12 sec / 60 degrees at 4.8V | Rotation Angle: 180 degrees total travel | Dead Band Width: 7 µs',
    communicationInterfaces: 'Analog 50Hz PWM Pulse Position Modulation (Period: 20 ms, Pulse width: 1000 µs to 2000 µs)',
    electricalCharacteristics: {
      'Control Frequency': '50 Hz (20 ms frame rate)',
      '0 Degree Position': '1.0 ms pulse width (1000 µs)',
      '90 Degree (Neutral)': '1.5 ms pulse width (1500 µs)',
      '180 Degree Position': '2.0 ms pulse width (2000 µs)',
      'Gear Train Material': 'POM Nylon Gears',
    },
    typicalApplications: [
      'Pan-and-tilt camera tracking mounts and sensor scanners',
      'Robotic arm grippers, finger mechanisms, and walking hexapods',
      'RC model airplane ailerons, rudders, and steering gear',
      'Smart lock deadbolt turners and automated pet feeders',
    ],
    compatibleBoards: ['Arduino Uno', 'Arduino Nano', 'ESP32', 'Raspberry Pi Pico'],
    wiringInstructions: [
      'Wire Colors: Brown = Ground, Red = +5V, Orange = PWM Signal.',
      'NEVER power the Red wire from an Arduino or ESP32 5V pin when lifting loads: the 800mA stall current causes brownout resets!',
      'Power the Red and Brown wires from an external 5V 1A battery or adapter, and connect external GND to Arduino GND.',
      'Connect the Orange wire to any digital PWM pin (e.g. Pin 9 on Arduino).',
    ],
    exampleCircuit: 'Ultrasonic Sonar Radar Scanner: HC-SR04 sensor mounted on SG90 servo arm. Servo sweeps from 15° to 165° while taking distance measurements, creating a live radar sweep plot on a PC processing application.',
    sampleCode: {
      language: 'cpp',
      title: 'Arduino SG90 Servo Sweep Demonstration',
      code: `#include <Servo.h>

Servo myServo;

void setup() {
  myServo.attach(9); // Orange signal wire on digital pin 9
}

void loop() {
  // Sweep from 0 to 180 degrees
  for (int pos = 0; pos <= 180; pos += 1) {
    myServo.write(pos);
    delay(15);
  }
  // Sweep back from 180 to 0 degrees
  for (int pos = 180; pos >= 0; pos -= 1) {
    myServo.write(pos);
    delay(15);
  }
}`,
    },
    beginnerExplanation: 'Unlike a regular DC motor that spins continuously like a fan, a servo motor is a smart precision positioner: you tell it "turn to exactly 45 degrees", and it turns to 45 degrees and firmly locks itself in place.',
    commonMistakes: [
      { mistake: 'Powering the servo red wire directly from the Arduino 5V pin', cause: 'The servo motor draws up to 800mA during rapid acceleration, exceeding the onboard linear regulator limit and rebooting the microcontroller', fix: 'Use an external 5V power supply for the servo VCC, and connect all GNDs together.' },
      { mistake: 'Manually forcing the horn past its mechanical stop with pliers', cause: 'Nylon gears strip immediately under forced manual torque', fix: 'Always move the servo using electrical signals within its 0° to 180° calibrated travel limits.' },
    ],
    safetyPrecautions: [
      'Do not stall the servo output arm against a hard mechanical wall; stalled coreless motor will overheat and melt the plastic housing within 60 seconds.',
    ],
    datasheetUrl: 'http://www.ee.ic.ac.uk/pcheung/teaching/DE1_EE/stores/sg90_datasheet.pdf',
    manufacturerUrl: 'http://www.towerpro.com.tw/',
    sourceUrls: [
      { label: 'Tower Pro SG90 Official Mechanical & Electrical Datasheet', url: 'http://www.ee.ic.ac.uk/pcheung/teaching/DE1_EE/stores/sg90_datasheet.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'Datasheets.com Verified Servo Specification', url: 'https://www.datasheets.com/part-details/sg90-tower-pro-381940', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_OFFICIAL_DOCS',
    learningLevel: 'Beginner',
    packageTypes: ['Miniature Plastic Case with Output Spline, Horns, and Mounting Screws (9g weight)'],
    advantages: [
      'Extremely lightweight (9 grams) and low cost',
      'Built-in closed-loop positional feedback simplifies angular control',
      'Standard 3-pin connector compatible with all hobby microcontroller libraries',
    ],
    limitations: [
      'Nylon plastic gears strip under high impact or heavy shock loads (use MG90S metal gear version for high torque)',
      'Limited to 180 degrees rotation (cannot spin continuously unless modified)',
    ],
    relatedComponentIds: ['comp-hc-sr04', 'comp-esp32-wroom-32', 'comp-l298n'],
    approxPriceInr: 95,
  },

  // ==========================================
  // 7. POWER ELECTRONICS
  // ==========================================
  {
    id: 'comp-tp4056',
    name: 'TP4056 1A Standalone Linear Li-Ion Battery Charger IC with DW01A Protection',
    partNumber: 'TP4056',
    manufacturer: 'NanJing Top Power ASIC Corp',
    category: 'Power Electronics',
    subcategory: 'Battery Management & Charging',
    shortDescription: 'Complete constant-current/constant-voltage (CC/CV) linear charger for single cell 3.7V lithium-ion and lithium-polymer batteries, featuring internal MOSFET, programmable charge current up to 1000mA, and 4.2V termination voltage.',
    operatingPrinciple: 'Charges lithium cells in two stages: Constant Current (CC) mode charges battery at programmed rate (e.g. 1A) until cell voltage reaches 4.2V. The circuit then switches to Constant Voltage (CV) mode, holding 4.2V precisely while current tapers off to C/10 (100mA), where charging automatically terminates.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'TEMP', pinFunction: 'Temperature Sense input', pinType: 'Input', description: 'Connects to NTC thermistor inside battery pack (tied to GND if unused)' },
      { pinNumber: 2, pinName: 'PROG', pinFunction: 'Charge Current Programming', pinType: 'Passive', description: 'A resistor Rprog from this pin to GND sets charge current: Icharge = 1200V / Rprog' },
      { pinNumber: 3, pinName: 'GND', pinFunction: 'Ground Reference', pinType: 'Ground', description: '0V ground' },
      { pinNumber: 4, pinName: 'VCC', pinFunction: 'Input Supply (+4.5V to +5.5V)', pinType: 'Power', description: 'Normally powered by USB 5V (USB-C or Micro-USB)' },
      { pinNumber: 5, pinName: 'BAT', pinFunction: 'Battery Connection (+)', pinType: 'Power', description: 'Connects to positive terminal of 3.7V Li-Ion cell' },
      { pinNumber: 6, pinName: '/STDBY', pinFunction: 'Charge Complete Indicator (Active Low)', pinType: 'Output', description: 'Turns ON green LED when cell is fully charged' },
      { pinNumber: 7, pinName: '/CHRG', pinFunction: 'Charging In Progress Indicator (Active Low)', pinType: 'Output', description: 'Turns ON red LED while CC/CV charging is active' },
      { pinNumber: 8, pinName: 'CE', pinFunction: 'Chip Enable (Active High)', pinType: 'Input', description: 'Tied to Vcc for normal operation' },
    ],
    operatingVoltage: 'Input Voltage (Vcc): +4.5V to +5.5V DC | Battery Float Voltage: 4.2V ±1%',
    supplyVoltage: '4.5V to 5.5V DC (Nominal 5.0V from USB adapter)',
    operatingCurrent: 'Charge Current: Configurable from 100mA to 1000mA via single Rprog resistor (Default: 1.2kΩ = 1000mA)',
    absoluteMaxRatings: {
      maxVoltage: 'Input Supply Voltage (Vcc): 6.0V max | BAT Voltage: 5.5V max',
      maxCurrent: 'BAT Pin Current: 1200 mA max',
      powerDissipation: 'SOP-8 Power Dissipation: 1.45 W with thermal pad soldered',
      operatingTemp: '-40°C to +85°C junction temperature',
      storageTemp: '-65°C to +125°C',
    },
    inputOutputCharacteristics: 'Regulation Voltage: 4.158V min, 4.200V typ, 4.242V max | Trickle Charge Threshold: 2.9V (charges deep-discharged cells at 1/10th current) | C/10 Termination: Shuts off when current drops to 10% of programmed value',
    communicationInterfaces: 'Open-drain status pins (/CHRG, /STDBY) for LED indicators or MCU polling',
    electricalCharacteristics: {
      'Charging Algorithm': 'Complete CC/CV 2-Stage Profile with Trickle Pre-charge',
      'Current Programming Formula': 'I_bat = (1200 / R_prog) Amperes',
      'Default Rprog (1.2 kΩ)': '1000 mA charge current',
      'Optional Rprog (2.4 kΩ)': '500 mA charge current (ideal for small 500mAh LiPo cells)',
      'Onboard Protection (DW01A)': 'Overcharge cutoff (4.3V), Overdischarge cutoff (2.4V), Overcurrent trip (3A)',
    },
    typicalApplications: [
      'USB battery charging for handheld ESP32 IoT projects and portable dataloggers',
      '18650 lithium-ion power banks and solar-powered rechargeable nodes',
      'Safe DIY LiPo battery charging stations',
    ],
    compatibleBoards: ['18650 Li-Ion Cells', '3.7V Lithium-Polymer (LiPo) Pouches', 'ESP32 Battery Nodes', 'Arduino Nano'],
    wiringInstructions: [
      'Connect USB 5V to the input USB-C or Micro-USB port.',
      'Connect B+ terminal to Battery (+) and B- terminal to Battery (-).',
      'Connect OUT+ and OUT- to your circuit load (e.g. boost converter or MCU).',
      'NEVER connect the load to B+ and B- directly: connecting load to OUT+ and OUT- ensures the DW01A protection IC cuts off power if battery drops below 2.4V!',
    ],
    exampleCircuit: 'Portable Solar ESP32 Node: 5V solar panel / USB into TP4056 input. 3.7V 18650 cell connected to B+/B-. OUT+/OUT- connected to an MT3608 boost converter stepping 3.7V up to 5V (or down to 3.3V via LDO) powering the ESP32.',
    beginnerExplanation: 'Lithium batteries are volatile and will catch fire or explode if overcharged past 4.2V. The TP4056 is your battery safety guard: it pumps in electricity fast while the battery is empty, slows down as it fills up, and stops completely the moment it hits 4.20 volts.',
    commonMistakes: [
      { mistake: 'Charging a small 100mAh or 300mAh drone battery with a stock 1A TP4056 module', cause: 'Standard module has 1.2kΩ resistor for 1000mA (1A). Charging a 300mAh battery at 1A exceeds the safe 1C charge rate and swells the battery', fix: 'Desolder R3 (1.2k) and replace with a 4.7kΩ resistor to lower charge current to a safe 250mA for small batteries.' },
      { mistake: 'Connecting battery with reversed polarity (B+ to Negative, B- to Positive)', cause: 'Standard TP4056 has no reverse polarity protection; chip burns out instantly with smoke', fix: 'Double-check red (+) and black (-) leads with a digital multimeter before soldering.' },
    ],
    safetyPrecautions: [
      'LITHIUM FIRE HAZARD: Always charge lithium batteries in a fire-safe location. Never charge damaged or swollen packs.',
      'During 1A charging from a 5V adapter, the TP4056 drops (5V - 3.7V) * 1A = 1.3W as heat; the small SOP-8 IC will get warm (~65°C), which is normal thermal dissipation.',
    ],
    datasheetUrl: 'https://dlnmh9ip6v2uc.cloudfront.net/datasheets/Prototyping/TP4056.pdf',
    manufacturerUrl: 'http://www.tp-asic.com/',
    sourceUrls: [
      { label: 'NanJing Top Power ASIC Official TP4056 Datasheet', url: 'https://dlnmh9ip6v2uc.cloudfront.net/datasheets/Prototyping/TP4056.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'Datasheets.com Verified Battery Charger Specs', url: 'https://www.datasheets.com/part-details/tp4056-nanjing-top-power-asic-419820', sourceType: 'Datasheets.com' },
      { label: 'LCSC TP4056 Component Information', url: 'https://www.lcsc.com/product-detail/Battery-Management-ICs_NanJing-Top-Power-ASIC-TP4056_C16581.html', sourceType: 'LCSC' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Beginner',
    packageTypes: ['SOP-8 with exposed bottom thermal heatsink pad (eSOP-8)', 'Pre-assembled Breakout Board with DW01A Protection'],
    advantages: [
      'Complete autonomous CC/CV charging algorithm with zero microcontroller programming required',
      'Dual LED indicators clearly show Charging (Red) vs Complete (Green/Blue)',
      'Extremely affordable and standard across all consumer electronics prototyping',
    ],
    limitations: [
      'Linear topology means excess voltage is converted into heat (charging a 3.0V battery from 5.5V generates 2.5W heat)',
      'Designed exclusively for single 1S (3.7V nominal, 4.2V max) lithium cells; cannot charge 2S (7.4V) or 3S packs',
    ],
    relatedComponentIds: ['comp-lm7805ct', 'comp-esp32-wroom-32', 'comp-irfz44n'],
    approxPriceInr: 30,
  },

  {
    id: 'comp-lm2596s',
    name: 'LM2596S-ADJ 3A Step-Down (Buck) Switching Voltage Regulator',
    partNumber: 'LM2596S-ADJ',
    manufacturer: 'Texas Instruments / Onsemi',
    category: 'Power Electronics',
    subcategory: 'DC-DC Converters (Switching Regulators)',
    shortDescription: 'Monolithic high-efficiency 150kHz step-down switching buck regulator capable of driving up to 3.0A loads with excellent line and load regulation, converting high DC voltages (up to 40V) down to 1.23V-37V with over 80-90% efficiency.',
    operatingPrinciple: 'High-frequency buck converter topology: an internal 3A DMOS switch pulses at 150kHz. During ON-time, energy is stored in an external inductor and charges the output capacitor. During OFF-time, a fast Schottky diode recirculates inductor current, delivering high power with minimal thermal loss.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'VIN', pinFunction: 'Unregulated DC Input', pinType: 'Power', description: '+4.5V to +40.0V DC input supply' },
      { pinNumber: 2, pinName: 'OUTPUT (SW)', pinFunction: 'Switch Output Pin', pinType: 'Output', description: 'Pulses at 150kHz between Vin and -0.5V into external inductor and catch diode' },
      { pinNumber: 3, pinName: 'GROUND (GND)', pinFunction: 'Ground Reference', pinType: 'Ground', description: '0V circuit ground (connected to metal thermal tab)' },
      { pinNumber: 4, pinName: 'FEEDBACK (FB)', pinFunction: 'Output Feedback Voltage Sense', pinType: 'Input', description: 'Regulates this pin to internal 1.230V reference via voltage divider' },
      { pinNumber: 5, pinName: '/ON_OFF', pinFunction: 'Shutdown Control (Active Low)', pinType: 'Input', description: 'Tie to GND to turn regulator ON; pull HIGH (>1.3V) for 80µA standby shutdown' },
    ],
    operatingVoltage: 'Input: +4.5V to +40.0V DC (Up to 60V on HV version) | Output: Adjustable from +1.23V to +37.0V DC',
    supplyVoltage: 'Input must be at least 1.5V higher than desired output voltage',
    operatingCurrent: 'Output Current: 3.0A continuous (with heatsink) | Quiescent Standby Current: 80 µA',
    absoluteMaxRatings: {
      maxVoltage: 'Max Supply Voltage (Vin): 45V | Feedback Pin Voltage: -0.3V to +25V',
      maxCurrent: 'Internal Switch Current Limit: 4.5A min, 6.5A max',
      powerDissipation: 'Internally Limited (typically 20W with heatsink)',
      operatingTemp: '-40°C to +125°C junction temperature',
      storageTemp: '-65°C to +150°C',
    },
    inputOutputCharacteristics: 'Reference Voltage: 1.230V ±2% | Switching Frequency: 150 kHz ±15% | Efficiency: 80% to 92% (depending on Vin and Vout) | Output Ripple: ~30 mV pk-pk',
    communicationInterfaces: 'None (Hardware switching regulator; output set by trimpot or feedback resistors)',
    electricalCharacteristics: {
      'Conversion Topology': 'Non-Synchronous Step-Down Buck Converter',
      'Internal Switch Current Limit': '4.5 A',
      'Switching Frequency': '150 kHz (allows smaller inductors than older 52kHz LM2576)',
      'Feedback Threshold': '1.23 V',
    },
    typicalApplications: [
      'Stepping down 24V or 12V industrial power supplies to 5.0V for microcontrollers and servo motor rails',
      'High-efficiency automotive battery step-down power supplies (12V/24V to 5V 3A)',
      'Battery-powered robotics high-current servo power buses',
      'Pre-regulator stage for linear benchtop power supplies',
    ],
    compatibleBoards: ['Arduino Uno', 'ESP32', 'Raspberry Pi 4 / 5', 'High-Torque Servo Motor Rails'],
    wiringInstructions: [
      'Connect DC Input (e.g. 12V or 24V from battery/adapter) to IN+ and IN-.',
      'BEFORE CONNECTING YOUR MICROCONTROLLER: Use a small screwdriver to turn the brass screw on the blue potentiometer counter-clockwise while measuring OUT+ with a multimeter until output measures exactly 5.00V!',
      'Connect OUT+ and OUT- to your microcontroller or servo motors.',
    ],
    exampleCircuit: 'High-Power Robotics Power Rail: 12V 3S LiPo battery into LM2596 buck module adjusted to 5.0V output. Powers 4x SG90 servo motors and an Arduino Uno with zero overheating compared to linear regulators.',
    beginnerExplanation: 'If you use a linear regulator to drop 12V to 5V at 2A, it burns 14 Watts of electricity as frying heat. The LM2596 buck converter acts like a super-fast electronic switch flipping 150,000 times a second, delivering 90% of the energy straight to your motor with almost no wasted heat.',
    commonMistakes: [
      { mistake: 'Connecting a 5V Arduino directly to a new LM2596 module straight out of the package', cause: 'Factory potentiometer is often set to deliver 12V or maximum Vin on first power-up, which instantly destroys a 5V microcontroller', fix: 'Always meter the output with a digital multimeter and dial it down to 5.0V before connecting any loads.' },
      { mistake: 'Turning the brass potentiometer screw 2 times and assuming it is broken', cause: 'The 3296 multi-turn potentiometer requires 10 to 15 full counter-clockwise turns before the output voltage begins to drop', fix: 'Keep turning counter-clockwise 10-15 rotations until the multimeter voltage drops.' },
    ],
    safetyPrecautions: [
      'Do not reverse input polarity; standard module will short-circuit through the Schottky diode and burn input traces.',
      'Provide airflow or attach an adhesive aluminum heatsink to the LM2596 IC tab when running continuous loads above 2.0 Amperes.',
    ],
    datasheetUrl: 'https://www.ti.com/lit/ds/symlink/lm2596.pdf',
    manufacturerUrl: 'https://www.ti.com/product/LM2596',
    sourceUrls: [
      { label: 'Texas Instruments Official LM2596 SIMPLE SWITCHER Datasheet', url: 'https://www.ti.com/lit/ds/symlink/lm2596.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'DigiKey LM2596S-ADJ Catalog Data', url: 'https://www.digikey.com/en/products/detail/texas-instruments/LM2596S-ADJ-NOPB/363863', sourceType: 'DigiKey' },
      { label: 'Datasheets.com Verified Buck Regulator Profile', url: 'https://www.datasheets.com/part-details/lm2596s-adj-nopb-texas-instruments-256560', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Intermediate',
    packageTypes: ['TO-263 / D2PAK (5-Lead Surface Mount)', 'TO-220 (5-Lead Through-Hole)', 'Pre-assembled Buck Converter Module with Inductor & Trimpot'],
    advantages: [
      'High conversion efficiency (80% to 92%) prevents wasted battery energy and excessive heat',
      'Heavy 3.0A output current capacity easily runs Raspberry Pi and multi-servo robotics projects',
      'Wide input voltage range from 4.5V up to 40V DC',
    ],
    limitations: [
      'Step-down ONLY: cannot boost voltage (Vin must be at least 1.5V higher than Vout)',
      '150kHz switching introduces ~30mV high-frequency ripple on power rail (not ideal for ultra-low-noise audio preamps without extra LC filtering)',
    ],
    relatedComponentIds: ['comp-lm7805ct', 'comp-tp4056', 'comp-irfz44n'],
    approxPriceInr: 95,
  },

  // ==========================================
  // 8. PROTOTYPING & ACCESSORIES
  // ==========================================
  {
    id: 'comp-mb102',
    name: 'MB102 Breadboard 3.3V / 5.0V Dual-Rail Regulated Power Supply Module',
    partNumber: 'MB102',
    manufacturer: 'Standard Laboratory Spec / YwRobot',
    category: 'Prototyping & Accessories',
    subcategory: 'Breadboard Power Supplies',
    shortDescription: 'Plug-in dual-voltage power supply module custom-engineered to mount directly onto standard 830-point and 400-point solderless breadboard power buses, providing selectable 3.3V, 5.0V, or OFF states per rail.',
    operatingPrinciple: 'Accepts 6.5V to 12V DC input from a barrel jack or 5V USB. Uses dual low-dropout AMS1117 linear voltage regulators to produce independent, filtered 3.3V and 5.0V output rails with latching push-button power control.',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'DC Barrel Jack', pinFunction: '6.5V to 12V DC Input', pinType: 'Power', description: 'Standard 5.5mm x 2.1mm center-positive DC power plug' },
      { pinNumber: 2, pinName: 'USB Type-A Port', pinFunction: '5V DC Power Input / Output', pinType: 'Power', description: 'Can supply 5V to external USB devices or receive 5V power' },
      { pinNumber: 3, pinName: 'Left Jumper Select', pinFunction: 'Left Rail Voltage Selector', pinType: 'Passive', description: 'Jumper sets Left breadboard bus to 3.3V, 5V, or OFF' },
      { pinNumber: 4, pinName: 'Right Jumper Select', pinFunction: 'Right Rail Voltage Selector', pinType: 'Passive', description: 'Jumper sets Right breadboard bus to 3.3V, 5V, or OFF' },
      { pinNumber: 5, pinName: 'Breadboard Header Pins', pinFunction: 'Direct Bus Contact Pins', pinType: 'Power', description: 'Plugs directly into the (+) and (-) side rails of an 830-point breadboard' },
    ],
    operatingVoltage: 'Input: 6.5V to 12.0V DC (via 2.1mm DC barrel jack) or 5.0V DC via USB',
    supplyVoltage: 'Input: 6.5V to 12.0V DC | Output: Switchable 3.3V / 5.0V DC per rail',
    operatingCurrent: 'Maximum Output Current: 700 mA cumulative across both rails',
    absoluteMaxRatings: {
      maxVoltage: 'Max Input Voltage: 12V DC',
      maxCurrent: 'Max Output Current: 800 mA peak (recommended ≤500mA continuous)',
      powerDissipation: 'Thermal limit of onboard AMS1117 SOT-223 regulators (~1.2W)',
      operatingTemp: '-20°C to +65°C',
      storageTemp: '-40°C to +85°C',
    },
    inputOutputCharacteristics: 'Output Voltage Accuracy: 3.3V ±2% / 5.0V ±2% | Power ON Indicator: Green LED | Switch: Latching push-button power toggle',
    communicationInterfaces: 'None (Passive lab power supply accessory)',
    electricalCharacteristics: {
      'Voltage Regulators': 'Two AMS1117 Low Dropout Regulators (AMS1117-3.3 and AMS1117-5.0)',
      'Dropout Voltage': '1.1 V typ at 500mA',
      'Dual Bus Independent Routing': 'Allows simultaneous 3.3V for ESP32 on one rail and 5V for sensors on the other',
    },
    typicalApplications: [
      'Powering solderless breadboards during university electronics laboratory exercises',
      'Mixed-voltage prototyping where an ESP32 (3.3V) and Arduino sensors (5V) share a common breadboard',
      'Benchtop circuit testing with dedicated latching power ON/OFF switch',
    ],
    compatibleBoards: ['Standard 830-Point Breadboard (MB-102)', 'Standard 400-Point Half Breadboard', 'All Microcontrollers'],
    wiringInstructions: [
      'Align the male header pins underneath the module with the (+) red and (-) blue power buses of your 830-point breadboard, and firmly push into place.',
      'Check that the (+) red trace on the breadboard matches the (+) header on the module.',
      'Plug in a 9V or 12V DC power adapter into the barrel jack.',
      'Set the yellow jumper caps to desired voltage (3.3V or 5V) for each side independently.',
      'Press the latching power button: the green indicator LED will light up.',
    ],
    exampleCircuit: 'Mixed-Voltage IoT Breadboard: Left rail jumper set to 3.3V (powering ESP32-WROOM development board). Right rail jumper set to 5.0V (powering 5V ultrasonic sensor and relay module). Both rails share a common 0V ground.',
    beginnerExplanation: 'Instead of tangling messy jumper wires from your Arduino to power breadboard rails, this module clicks directly onto the end of your breadboard and gives you clean, switchable 3.3V and 5V rails with a push-button on/off switch.',
    commonMistakes: [
      { mistake: 'Plugging the module into the breadboard backwards', cause: 'Reverses the (+) red rail and (-) blue rail polarity, feeding reverse voltage to all connected breadboard ICs', fix: 'Look at the silkscreen labels (+ and -) printed on the module corners and verify they align with the red (+) and blue (-) lines on the breadboard.' },
      { mistake: 'Trying to power high-torque servo motors or heaters directly from this module', cause: 'The small AMS1117 regulator can only deliver 700mA; high motor loads cause thermal shutdown and voltage drop', fix: 'Power motors from a separate external power supply (like LM2596 buck converter).' },
    ],
    safetyPrecautions: [
      'Do not supply more than 12V DC to the barrel jack, as the linear AMS1117 regulators will overheat.',
      'Always verify output rail polarity with a digital multimeter before inserting expensive microcontrollers.',
    ],
    datasheetUrl: 'https://datasheetspdf.com/pdf-file/946358/YwRobot/MB-102/1',
    manufacturerUrl: 'https://datasheets.com/',
    sourceUrls: [
      { label: 'MB102 Breadboard Power Supply Module Specification', url: 'https://datasheetspdf.com/pdf-file/946358/YwRobot/MB-102/1', sourceType: 'Manufacturer Datasheet' },
      { label: 'Datasheets.com Verified Prototyping Module Reference', url: 'https://www.datasheets.com/part-details/mb102-ywrobot-394812', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_OFFICIAL_DOCS',
    learningLevel: 'Beginner',
    packageTypes: ['Custom PCB with Dual Dual-Pin Breadboard Pitch Headers, DC Jack & USB port'],
    advantages: [
      'Dual independent rails allow 3.3V on one side and 5.0V on the other side of the breadboard',
      'Convenient latching push-button lets you cut circuit power instantly without pulling out wires',
      'Plugs directly into standard breadboards with zero loose jumper wires',
    ],
    limitations: [
      'Linear regulator architecture limits continuous current to ~500mA without overheating',
      'Cannot step-up voltage: requires an external DC source of at least 6.5V for 5V regulation',
    ],
    relatedComponentIds: ['comp-lm7805ct', 'comp-esp32-wroom-32', 'comp-atmega328p'],
    approxPriceInr: 110,
  },

  {
    id: 'comp-ch340g',
    name: 'CH340G USB to Serial UART Bridge Converter IC',
    partNumber: 'CH340G',
    manufacturer: 'Jiangsu Qinheng Microelectronics (WCH)',
    category: 'Prototyping & Accessories',
    subcategory: 'Programmers & Serial Bridges',
    shortDescription: 'Full-speed USB 2.0 to serial UART interface bridge chip, standard serial communication IC used across millions of Arduino Nano, NodeMCU ESP8266, and ESP32 programming boards worldwide.',
    operatingPrinciple: 'Hardware bridge that enumerates as a standard Virtual COM Port (VCP) on host operating systems, converting bidirectional USB serial packets into full-duplex asynchronous serial UART signals (TXD/RXD) with hardware handshaking lines (DTR/RTS).',
    pinConfiguration: [
      { pinNumber: 1, pinName: 'GND', pinFunction: 'Ground Reference', pinType: 'Ground', description: '0V ground' },
      { pinNumber: 2, pinName: 'TXD', pinFunction: 'Serial Data Transmit', pinType: 'Output', description: 'Transmits UART data to MCU RX pin' },
      { pinNumber: 3, pinName: 'RXD', pinFunction: 'Serial Data Receive', pinType: 'Input', description: 'Receives UART data from MCU TX pin (5V/3.3V tolerant)' },
      { pinNumber: 4, pinName: 'V3', pinFunction: 'Internal 3.3V Regulator Decoupling', pinType: 'Power', description: 'When powered at 5V, decouple to GND with 100nF capacitor. When powered at 3.3V, tie directly to VCC.' },
      { pinNumber: 5, pinName: 'UD+', pinFunction: 'USB Data Plus (D+)', pinType: 'Bidirectional', description: 'Connects to USB cable D+ pin' },
      { pinNumber: 6, pinName: 'UD-', pinFunction: 'USB Data Minus (D-)', pinType: 'Bidirectional', description: 'Connects to USB cable D- pin' },
      { pinNumber: 7, pinName: 'XI', pinFunction: 'Crystal Oscillator Input', pinType: 'Input', description: 'Connects to 12.000 MHz crystal with 22pF cap to GND' },
      { pinNumber: 8, pinName: 'XO', pinFunction: 'Crystal Oscillator Output', pinType: 'Output', description: 'Connects to 12.000 MHz crystal with 22pF cap to GND' },
      { pinNumber: 9, pinName: '/CTS', pinFunction: 'Clear to Send', pinType: 'Input', description: 'Hardware flow control' },
      { pinNumber: 10, pinName: '/DSR', pinFunction: 'Data Set Ready', pinType: 'Input', description: 'Modem status input' },
      { pinNumber: 11, pinName: '/RI', pinFunction: 'Ring Indicator', pinType: 'Input', description: 'Modem status input' },
      { pinNumber: 12, pinName: '/DCD', pinFunction: 'Data Carrier Detect', pinType: 'Input', description: 'Modem status input' },
      { pinNumber: 13, pinName: '/DTR', pinFunction: 'Data Terminal Ready', pinType: 'Output', description: 'Connected via 100nF cap to MCU /RESET pin for automatic sketch flashing' },
      { pinNumber: 14, pinName: '/RTS', pinFunction: 'Request to Send', pinType: 'Output', description: 'Hardware handshaking line' },
      { pinNumber: 15, pinName: 'R232', pinFunction: 'RS232 Auxiliary Input', pinType: 'Input', description: 'Tie to GND for standard TTL mode' },
      { pinNumber: 16, pinName: 'VCC', pinFunction: 'Power Supply Input (+3.3V or +5.0V)', pinType: 'Power', description: '3.3V or 5.0V DC power' },
    ],
    operatingVoltage: '3.3V or 5.0V DC (Supports dual voltage operation)',
    supplyVoltage: '3.3V to 5.0V DC',
    operatingCurrent: 'Working Current: ~12 mA typ | USB Suspend Current: < 100 µA',
    absoluteMaxRatings: {
      maxVoltage: 'Supply Voltage Vcc: 6.0V max | Voltage on any I/O pin: -0.5V to Vcc + 0.5V',
      maxCurrent: 'Max pin sink/source: 25 mA',
      powerDissipation: 'SOP-16 Power Dissipation: 400 mW',
      operatingTemp: '-40°C to +85°C industrial temperature range',
      storageTemp: '-55°C to +125°C',
    },
    inputOutputCharacteristics: 'Baud Rates: 50 bps to 2 Mbps | Full-Speed USB 2.0 Compatible (12 Mbps) | Hardware Flow Control: CTS/RTS | Transmit FIFO: 128 bytes | Receive FIFO: 128 bytes',
    communicationInterfaces: 'USB 2.0 full-speed to Asynchronous UART Serial Interface',
    electricalCharacteristics: {
      'Oscillator Requirement': 'External 12.000 MHz quartz crystal (CH340C and CH340N have internal oscillators)',
      'Baud Rate Error': '< 1.5% at standard baud rates (9600 to 115200 baud)',
      'Logic Level Compatibility': 'Compatible with 5V TTL and 3.3V CMOS microcontrollers',
    },
    typicalApplications: [
      'Firmware programming and serial debugging interface for Arduino Nano and ESP8266 boards',
      'USB-to-TTL serial converter dongles for GPS, GSM, and Bluetooth module configuration',
      'Industrial microcontroller RS485 and RS232 communication interfaces',
    ],
    compatibleBoards: ['Arduino Nano', 'Arduino Pro Mini', 'NodeMCU ESP8266', 'ESP32', 'Custom Microcontroller PCBs'],
    wiringInstructions: [
      'For 5V Operation: Connect VCC (Pin 16) to +5V USB. Connect a 100nF ceramic cap between Pin 4 (V3) and GND.',
      'Connect UD+ (Pin 5) to USB D+, UD- (Pin 6) to USB D-.',
      'Connect a 12.000 MHz crystal across Pin 7 (XI) and Pin 8 (XO) with two 22pF caps to GND.',
      'Connect TXD (Pin 2) to microcontroller RX pin.',
      'Connect RXD (Pin 3) to microcontroller TX pin.',
      'Connect /DTR (Pin 13) through a 100nF ceramic capacitor to microcontroller /RESET pin for 1-click automatic Arduino IDE upload.',
    ],
    exampleCircuit: 'Standalone Arduino Pro Mini USB Programmer: CH340G breakout connected via USB. TXD connected to Pro Mini RXI, RXD to TXO, 5V to VCC, GND to GND, and DTR to DTR pin. Allows compiling and flashing sketches directly from Arduino IDE.',
    beginnerExplanation: 'Computers today only talk modern USB, while microcontrollers like the ATmega328P only speak old-fashioned Serial UART. The CH340G acts as a high-speed translator that sits between your computer’s USB cable and the microcontroller’s serial pins.',
    commonMistakes: [
      { mistake: 'Connecting TXD to MCU TX, and RXD to MCU RX', cause: 'Serial communication requires crossed lines: Transmitter must talk to Receiver', fix: 'Always cross serial lines: CH340 TXD ➔ MCU RX, and CH340 RXD ➔ MCU TX.' },
      { mistake: 'Arduino IDE reporting "avrdude: stk500_getsync() not in sync: resp=0x00" on clone boards', cause: 'Missing CH340 driver on Windows/macOS, or DTR capacitor missing so board cannot auto-reset into bootloader', fix: 'Install the official WCH CH340 driver (CH341SER.EXE), and ensure DTR has a 100nF series capacitor to the reset pin.' },
    ],
    safetyPrecautions: [
      'Ensure 12MHz crystal traces are routed compactly to prevent RF interference with USB data lines.',
    ],
    datasheetUrl: 'https://www.mpja.com/download/35227cpdata.pdf',
    manufacturerUrl: 'http://www.wch-ic.com/',
    sourceUrls: [
      { label: 'WCH Official CH340 USB to Serial Interface Datasheet', url: 'https://www.mpja.com/download/35227cpdata.pdf', sourceType: 'Manufacturer Datasheet' },
      { label: 'LCSC CH340G Component Specifications & Footprint', url: 'https://www.lcsc.com/product-detail/USB-Chips_WCH-Jiangsu-Qinheng-Micro-CH340G_C9567.html', sourceType: 'LCSC' },
      { label: 'Datasheets.com Verified USB Bridge Profile', url: 'https://www.datasheets.com/part-details/ch340g-wch-jiangsu-qinheng-microelectronics-281920', sourceType: 'Datasheets.com' },
    ],
    lastVerified: '2026-10-23T06:00:00Z',
    verifiedStatus: 'VERIFIED_MANUFACTURER_DATASHEET',
    learningLevel: 'Intermediate',
    packageTypes: ['SOP-16 (Standard 16-pin Surface Mount)'],
    advantages: [
      'Massively lower cost than proprietary FTDI FT232RL or CP2102 chips',
      'Full hardware DTR signal support enables seamless 1-click Arduino IDE sketch uploads',
      'Supports high baud rates up to 2,000,000 baud with low CPU overhead',
    ],
    limitations: [
      'Requires external 12MHz crystal (use CH340C or CH340N if internal oscillator is required)',
      'Requires driver installation on older operating systems (modern Linux and macOS kernels include built-in drivers)',
    ],
    relatedComponentIds: ['comp-atmega328p', 'comp-esp32-wroom-32', 'comp-mb102'],
    approxPriceInr: 28,
  },
];
