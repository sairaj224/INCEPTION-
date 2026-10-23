import { TutorialGuide } from '../types';

export const TUTORIAL_GUIDES: TutorialGuide[] = [
  {
    id: 'esp32-max30102-pulse-oximeter-heart-rate',
    title: 'ESP32 with MAX30102: Pulse Oximeter and Heart Rate Sensor (Arduino IDE)',
    subtitle: 'Step-by-step engineering tutorial to interface the MAX30102 optical sensor with the ESP32. Read heart rate (BPM), blood oxygen saturation (SpO2), and body temperature via I2C without ads.',
    category: 'Sensors & Bio-Medical IoT',
    difficulty: 'Intermediate',
    timeCommitment: '35 - 45 mins',
    boardTarget: 'ESP32 DevKit V1 / ESP32-S3',
    sensorTarget: 'MAX30102 / GY-MAX30102',
    heroImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
    publishedDate: 'October 2026 (InspectionLabs Clean Edition)',
    overview: 'This comprehensive lab guide walks you through connecting and programming the MAX30102 high-sensitivity pulse oximeter and heart rate sensor with the ESP32 microcontroller using Arduino IDE. You will learn how photoplethysmography works, wire the I2C bus correctly, install the SparkFun library, and implement 3 distinct production sketches for Heart Rate (BPM), Blood Oxygen (SpO2), and Die Temperature calibration.',
    tableOfContents: [
      { id: 'intro', label: '1. Introducing MAX30102 Sensor' },
      { id: 'how-it-works', label: '2. How Does MAX30102 Work? (PPG Physics)' },
      { id: 'components', label: '3. Required Hardware Components' },
      { id: 'wiring', label: '4. Wiring MAX30102 to ESP32' },
      { id: 'library-install', label: '5. Installing SparkFun MAX3010x Library' },
      { id: 'code-heart-rate', label: '6. Code 1: Measure Heart Rate (BPM)' },
      { id: 'code-spo2', label: '7. Code 2: Measure Oxygen Saturation (SpO2)' },
      { id: 'code-temperature', label: '8. Code 3: Measure Sensor Temperature' },
      { id: 'code-anatomy', label: '9. How the Code Works (Step-by-Step)' },
      { id: 'demo-simulator', label: '10. Live Serial Monitor & Waveform Simulator' },
      { id: 'troubleshooting', label: '11. Troubleshooting & Pro Tips' },
      { id: 'next-steps', label: '12. Project Next Steps & Expansions' },
    ],
    workingPrinciple: {
      title: 'Photoplethysmography (PPG) & Dual-Wavelength Hemoglobin Absorption',
      description: 'The MAX30102 module combines two high-efficiency light-emitting diodes (a 660nm Red LED and an 880nm Infrared LED) with an ultra-sensitive optical photodetector. It measures volumetric variations in arterial blood flow through the skin capillaries in a non-invasive process known as photoplethysmography.',
      scienceDetails: [
        'Light Emission: The red (660nm) and infrared (880nm) LEDs illuminate the finger tissue sequentially. Each wavelength penetrates human skin, muscle, and arterial blood vessels.',
        'Hemoglobin Differential Absorption: Oxygenated hemoglobin (HbO2) preferentially absorbs more Infrared light (880nm) and allows more Red light (660nm) to pass through. Deoxygenated hemoglobin (RHb) absorbs more Red light and allows Infrared light to pass.',
        'Cardiac Pulsatile Flow (AC vs DC): With every heartbeat, a pressure wave forces a pulse of arterial blood into the finger capillary bed, momentarily increasing light absorption. Between beats (diastole), blood volume decreases and light transmission increases.',
        'SpO2 Calculation: The internal algorithm calculates the "Ratio of Ratios" (R = [AC_red/DC_red] / [AC_ir/DC_ir]). The microcontroller converts this calibrated ratio into a precise blood oxygen percentage (SpO2 %).',
        'BPM Detection: By timing the duration between successive systolic peaks in the infrared photodetector signal, the software calculates instantaneous Heart Rate in Beats Per Minute (BPM).'
      ],
      diagramNote: 'Sensor placement: Light is reflected off subcutaneous tissue back onto the photodetector (reflectance pulse oximetry).'
    },
    componentsNeeded: [
      {
        name: 'ESP32 DevKit V1 (30 or 38 Pin)',
        quantity: 1,
        description: '240MHz dual-core microcontroller with onboard 3.3V LDO regulator and I2C hardware controllers.',
        storeProductId: 'prod-esp32',
        approxPriceInr: 350,
      },
      {
        name: 'MAX30102 Pulse Oximeter & Heart Rate Module',
        quantity: 1,
        description: 'Optical biosensor module with integrated 660nm Red LED, 880nm IR LED, and 18-bit ADC.',
        storeProductId: 'prod-max30102',
        approxPriceInr: 280,
      },
      {
        name: 'Solderless Breadboard (400 or 830 Points)',
        quantity: 1,
        description: 'For firm, solder-free wiring connection between ESP32 and sensor header.',
        storeProductId: 'prod-breadboard',
        approxPriceInr: 120,
      },
      {
        name: 'Female-to-Male / Male-to-Male Jumper Wires',
        quantity: 4,
        description: '4 jumper wires for VIN (3.3V/5V), GND, SCL (GPIO 22), and SDA (GPIO 21).',
        storeProductId: 'prod-jumpers',
        approxPriceInr: 80,
      },
      {
        name: 'Elastic Rubber Band or Velcro Strap',
        quantity: 1,
        description: 'Secures your finger gently against the sensor surface to maintain steady optical pressure without blanching capillaries.',
        approxPriceInr: 10,
      },
    ],
    pinoutTable: [
      {
        pinName: 'VIN',
        sensorPin: 'Pin 1',
        esp32Pin: '3.3V or VIN (5V)',
        esp32S3Pin: '3.3V or 5V',
        arduinoPin: '5V or 3.3V',
        description: 'Power supply input. The GY-MAX30102 breakout includes an onboard regulator accepting 3.3V to 5V.',
        wireColor: 'Red',
      },
      {
        pinName: 'GND',
        sensorPin: 'Pin 2',
        esp32Pin: 'GND',
        esp32S3Pin: 'GND',
        arduinoPin: 'GND',
        description: 'Common electrical ground reference (0V).',
        wireColor: 'Black',
      },
      {
        pinName: 'SCL',
        sensorPin: 'Pin 3',
        esp32Pin: 'GPIO 22',
        esp32S3Pin: 'GPIO 9',
        arduinoPin: 'A5 (or SCL)',
        description: 'I2C Serial Clock bus line. Pulls up to 3.3V logic.',
        wireColor: 'Yellow',
      },
      {
        pinName: 'SDA',
        sensorPin: 'Pin 4',
        esp32Pin: 'GPIO 21',
        esp32S3Pin: 'GPIO 8',
        arduinoPin: 'A4 (or SDA)',
        description: 'I2C Serial Data bus line. Carries bi-directional optical sample packets.',
        wireColor: 'Blue',
      },
      {
        pinName: 'INT',
        sensorPin: 'Pin 5',
        esp32Pin: 'GPIO 19 (Optional)',
        esp32S3Pin: 'GPIO 10 (Optional)',
        arduinoPin: 'Pin 2 (Optional)',
        description: 'Active-low hardware interrupt pin. Can be left disconnected for polled I2C mode.',
        wireColor: 'Purple',
      },
    ],
    wiringNotes: [
      'The MAX30102 communicates strictly over the standard I2C protocol at hardware address 0x57.',
      'On standard ESP32 boards (DOIT DevKit V1), default hardware I2C pins are SDA = GPIO 21 and SCL = GPIO 22.',
      'On newer ESP32-S3 boards, default I2C pins are SDA = GPIO 8 and SCL = GPIO 9.',
      'Power: You can safely power the breakout using either the ESP32 3.3V pin or the VIN 5V pin, as modern modules incorporate dual low-dropout voltage regulation.',
      'Make sure your jumper wires are firmly seated; loose I2C lines will cause "MAX30102 was not found. Please check wiring" in the Serial Monitor.'
    ],
    librarySetup: {
      libraryName: 'SparkFun MAX3010x Pulse and Proximity Sensor Library',
      author: 'SparkFun Electronics',
      instructions: [
        'Open Arduino IDE (version 1.8.x or 2.x).',
        'Go to Tools > Manage Libraries... (or press Ctrl + Shift + I).',
        'In the search bar, type "SparkFun MAX3010x".',
        'Locate the library titled "SparkFun MAX3010x Pulse and Proximity Sensor Library by SparkFun".',
        'Click Install to download and include all header files (<MAX30105.h>, "heartRate.h", and "spo2_algorithm.h").'
      ],
    },
    codeSnippets: [
      {
        id: 'code-bpm',
        title: '1) ESP32 with MAX30102: Get Heart Rate (BPM) - Code',
        description: 'Detects each heartbeat using the infrared photodetector signal and calculates rolling average Beats Per Minute (BPM) output over the serial monitor.',
        filename: 'ESP32_MAX30102_HeartRate.ino',
        libraries: ['Wire.h', 'MAX30105.h', 'heartRate.h'],
        code: `/*
  ESP32 with MAX30102: Heart Rate (BPM) Monitor
  Clean, ad-free implementation using SparkFun MAX3010x library.
  Wiring:
    MAX30102 VIN -> ESP32 3.3V (or 5V)
    MAX30102 GND -> ESP32 GND
    MAX30102 SCL -> ESP32 GPIO 22
    MAX30102 SDA -> ESP32 GPIO 21
*/

#include <Wire.h>
#include "MAX30105.h"
#include "heartRate.h"

MAX30105 particleSensor;

const byte RATE_SIZE = 5; // Array size for rolling heart rate averaging
byte rates[RATE_SIZE];     // Circular buffer of beat interval rates
byte rateSpot = 0;
long lastBeat = 0;         // Timestamp of when the last heartbeat occurred

float beatsPerMinute;
int beatAvg;

const float MIN_BPM = 45;
const float MAX_BPM = 180;

unsigned long lastPrint = 0;

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\\n=== InceptionLabs: ESP32 + MAX30102 Heart Rate Initializing ===");

  // Initialize I2C communication on standard pins (SDA=21, SCL=22)
  Wire.begin();

  // Initialize sensor at standard I2C address 0x57
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("❌ MAX30102 was not found. Please check I2C wiring (SDA/SCL) and power!");
    while (1) { delay(100); }
  }

  Serial.println("✓ MAX30102 Sensor detected successfully.");
  Serial.println("Place your index finger on the sensor with steady, gentle pressure...\\n");

  // Configure sensor settings for Heart Rate mode
  // Turn off red LED to prevent heating; only use IR LED
  particleSensor.setup();
  particleSensor.setPulseAmplitudeRed(0x00); // 0 = Red LED OFF
  particleSensor.setPulseAmplitudeGreen(0x00); // 0 = Green LED OFF
}

void loop() {
  long irValue = particleSensor.getIR();

  // Check if a systolic heartbeat wave was detected
  if (checkForBeat(irValue) == true) {
    long delta = millis() - lastBeat;
    lastBeat = millis();

    beatsPerMinute = 60.0 / (delta / 1000.0);

    // Filter out motion artifacts and unrealistic values
    if (beatsPerMinute >= MIN_BPM && beatsPerMinute <= MAX_BPM) {
      rates[rateSpot++] = (byte)beatsPerMinute; // Store this reading in circular buffer
      rateSpot %= RATE_SIZE;                    // Wrap spot counter back to 0

      // Calculate rolling average BPM
      beatAvg = 0;
      for (byte x = 0; x < RATE_SIZE; x++) {
        beatAvg += rates[x];
      }
      beatAvg /= RATE_SIZE;
    }
  }

  // Print diagnostics to Serial Monitor every 1 second
  if (millis() - lastPrint >= 1000) {
    lastPrint = millis();

    if (irValue < 50000) {
      Serial.println("⚠️ Waiting for finger... (IR amplitude: " + String(irValue) + ")");
    } else if (beatAvg == 0) {
      Serial.println("⏳ Finger detected. Measuring pulse... keep finger still!");
    } else {
      Serial.print("❤️ Heart Rate: ");
      Serial.print(beatAvg);
      Serial.print(" BPM | Instantaneous: ");
      Serial.print((int)beatsPerMinute);
      Serial.print(" BPM | IR: ");
      Serial.println(irValue);
    }
  }
}`,
        explanationSteps: [
          {
            title: 'Circular Rate Averaging Buffer',
            content: 'The RATE_SIZE constant (set to 5) defines how many valid beat intervals we average. This prevents a single stray muscle twitch from throwing off the displayed pulse.'
          },
          {
            title: 'Infrared Amplitude Finger Threshold (< 50,000)',
            content: 'When no finger is present, ambient infrared reflection yields low readings (<50,000 counts). When a finger touches the sensor, reading jumps to 100,000–200,000 counts, triggering active beat tracking.'
          },
          {
            title: 'checkForBeat() Algorithm',
            content: 'Included in SparkFun\'s "heartRate.h", this function detects positive slope inflections in the raw PPG signal to pinpoint systolic peaks in blood pressure.'
          }
        ],
        expectedOutput: `=== InceptionLabs: ESP32 + MAX30102 Heart Rate Initializing ===
✓ MAX30102 Sensor detected successfully.
Place your index finger on the sensor with steady, gentle pressure...

⚠️ Waiting for finger... (IR amplitude: 1240)
⏳ Finger detected. Measuring pulse... keep finger still!
❤️ Heart Rate: 74 BPM | Instantaneous: 75 BPM | IR: 154230
❤️ Heart Rate: 76 BPM | Instantaneous: 78 BPM | IR: 155100
❤️ Heart Rate: 76 BPM | Instantaneous: 76 BPM | IR: 154980`,
      },
      {
        id: 'code-spo2',
        title: '2) ESP32 with MAX30102: Get Oxygen Saturation (SpO2) - Code',
        description: 'Samples both Red and IR LED wavelengths across a 100-sample buffer and invokes the Maxim integrated algorithm to compute accurate blood oxygen saturation % (SpO2).',
        filename: 'ESP32_MAX30102_SpO2.ino',
        libraries: ['Wire.h', 'MAX30105.h', 'spo2_algorithm.h'],
        code: `/*
  ESP32 with MAX30102: Blood Oxygen Saturation (SpO2) & Pulse
  Collects 100 dual-wavelength samples and computes SpO2 percentage.
*/

#include <Wire.h>
#include "MAX30105.h"
#include "spo2_algorithm.h"

MAX30105 particleSensor;

#define BUFFER_SIZE 100 // 100 samples taken at 25sps ~ 4 seconds of data

uint32_t irBuffer[BUFFER_SIZE];  // Infrared LED sensor data buffer
uint32_t redBuffer[BUFFER_SIZE]; // Red LED sensor data buffer

int32_t spo2;           // Calculated SpO2 percentage
int8_t validSPO2;       // 1 if SpO2 calculation is valid, 0 otherwise
int32_t heartRate;      // Calculated Heart Rate BPM
int8_t validHeartRate;  // 1 if Heart Rate calculation is valid

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\\n=== ESP32 MAX30102: Blood Oxygen Saturation (SpO2) Monitor ===");

  Wire.begin();

  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("❌ MAX30102 was not found. Please verify connections!");
    while (1) { delay(100); }
  }

  Serial.println("✓ MAX30102 Initialized. Place your finger firmly on sensor.");

  // Recommended parameters for SpO2 calculation:
  byte ledBrightness = 60;  // Options: 0=Off to 255=50mA (60 is ~12mA)
  byte sampleAverage = 4;   // Average 4 internal ADC samples per reading
  byte ledMode = 2;         // 2 = Dual Mode (Red + Infrared LEDs active)
  byte sampleRate = 100;    // Options: 50, 100, 200, 400, 800, 1000, 1600, 3200
  int pulseWidth = 411;     // Options: 69, 118, 215, 411 (411 gives highest 18-bit resolution)
  int adcRange = 4096;      // Options: 2048, 4096, 8192, 16384

  particleSensor.setup(ledBrightness, sampleAverage, ledMode, sampleRate, pulseWidth, adcRange);
}

void loop() {
  Serial.println("\\n[Sampling 100 optical frames... please remain still]");

  // Collect initial 100 samples
  for (byte i = 0; i < BUFFER_SIZE; i++) {
    while (particleSensor.available() == false) {
      particleSensor.check(); // Check sensor FIFO buffer for new data
    }

    redBuffer[i] = particleSensor.getRed();
    irBuffer[i] = particleSensor.getIR();
    particleSensor.nextSample(); // Advance FIFO read pointer
  }

  // Calculate heart rate and SpO2 using Maxim algorithm
  maxim_heart_rate_and_oxygen_saturation(
    irBuffer,
    BUFFER_SIZE,
    redBuffer,
    &spo2,
    &validSPO2,
    &heartRate,
    &validHeartRate
  );

  // Print results
  if (validSPO2 == 1 && spo2 > 80 && spo2 <= 100) {
    Serial.print("🫁 Oxygen Saturation (SpO2): ");
    Serial.print(spo2);
    Serial.print(" %");

    if (validHeartRate == 1) {
      Serial.print(" | Heart Rate: ");
      Serial.print(heartRate);
      Serial.print(" BPM");
    }
    Serial.println(" [Status: VALID]");
  } else {
    Serial.println("⚠️ Measuring... keep finger steady with constant pressure.");
  }
}`,
        explanationSteps: [
          {
            title: '100-Sample Rolling Frame (BUFFER_SIZE)',
            content: 'The Maxim pulse oximetry algorithm requires at least 100 dual-wavelength samples to separate the AC pulsatile wave from the static DC tissue absorption floor.'
          },
          {
            title: 'ledMode = 2 (Dual Color)',
            content: 'Unlike heart-rate-only mode which uses only Infrared, SpO2 requires both Red (660nm) and IR (880nm) LEDs firing alternately at 100Hz.'
          },
          {
            title: 'Validity Flag Check',
            content: 'The algorithm returns validSPO2 = 1 only when clean photoplethysmography waveform peaks with proper signal-to-noise ratio are recognized.'
          }
        ],
        expectedOutput: `=== ESP32 MAX30102: Blood Oxygen Saturation (SpO2) Monitor ===
✓ MAX30102 Initialized. Place your finger firmly on sensor.

[Sampling 100 optical frames... please remain still]
🫁 Oxygen Saturation (SpO2): 99 % | Heart Rate: 76 BPM [Status: VALID]
🫁 Oxygen Saturation (SpO2): 98 % | Heart Rate: 75 BPM [Status: VALID]
🫁 Oxygen Saturation (SpO2): 99 % | Heart Rate: 77 BPM [Status: VALID]`,
      },
      {
        id: 'code-temp',
        title: '3) ESP32 with MAX30102: Read Die Temperature - Code',
        description: 'Accesses the integrated on-chip die temperature sensor inside the MAX30102 used for temperature compensation and surface fingertip thermal monitoring.',
        filename: 'ESP32_MAX30102_Temperature.ino',
        libraries: ['Wire.h', 'MAX30105.h'],
        code: `/*
  ESP32 with MAX30102: On-chip Temperature Sensor Readout
  Reads sensor die temperature in Celsius and Fahrenheit every second.
*/

#include <Wire.h>
#include "MAX30105.h"

MAX30105 particleSensor;

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\\n=== ESP32 MAX30102: Internal Temperature Sensor ===");

  Wire.begin();

  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("❌ MAX30102 initialization failed! Check wiring.");
    while (1) { delay(100); }
  }

  // Turn off LEDs so self-heating does not skew ambient temperature reading
  particleSensor.setup(0); // 0 = Turn LEDs OFF
  particleSensor.enableDIETEMPRDY(); // Enable temperature ready interrupt register
  Serial.println("✓ Temperature sensor calibrated and ready.\\n");
}

void loop() {
  // Read on-chip die temperature in Celsius
  float tempC = particleSensor.readTemperature();
  float tempF = particleSensor.readTemperatureF();

  Serial.print("🌡️ Fingertip / Die Temperature: ");
  Serial.print(tempC, 2);
  Serial.print(" °C  |  ");
  Serial.print(tempF, 2);
  Serial.println(" °F");

  delay(1000); // Sample once per second
}`,
        explanationSteps: [
          {
            title: 'LED Power Down (setup(0))',
            content: 'Turning off the Red and IR LEDs prevents optical diode self-heating from artifically elevating the temperature reading.'
          },
          {
            title: 'Internal Fractional ADC',
            content: 'The MAX30102 includes an internal fractional temperature register with 0.0625°C step resolution used to compensate optical semiconductor wavelength drift.'
          }
        ],
        expectedOutput: `=== ESP32 MAX30102: Internal Temperature Sensor ===
✓ Temperature sensor calibrated and ready.

🌡️ Fingertip / Die Temperature: 34.75 °C  |  94.55 °F
🌡️ Fingertip / Die Temperature: 34.81 °C  |  94.66 °F
🌡️ Fingertip / Die Temperature: 34.88 °C  |  94.78 °F`,
      },
    ],
    demonstration: {
      title: 'Real-Time Hardware Demonstration & Serial Output',
      instructions: [
        'Upload your sketch to the ESP32 using the Arduino IDE.',
        'Open the Arduino Serial Monitor at 115200 baud.',
        'Attach the MAX30102 module to the pad of your index finger using a rubber band.',
        'Do not press down excessively hard—over-pressing collapses capillaries and prevents arterial blood from pulsing through.',
        'Wait 3 to 5 seconds for the circular buffer to fill; the Serial Monitor will output clean BPM and SpO2 telemetry.'
      ],
      simulatedBpm: 76,
      simulatedSpo2: 99,
      simulatedTempC: 34.82,
    },
    troubleshootingTips: [
      {
        issue: 'Serial Monitor displays "MAX30102 was not found. Please check wiring"',
        cause: 'Loose jumper wires, SCL/SDA pins swapped, or sensor board lacking pull-up voltage.',
        solution: 'Confirm SCL goes to ESP32 GPIO 22 and SDA goes to GPIO 21. Upload an I2C scanner sketch to verify device answers at address 0x57.'
      },
      {
        issue: 'BPM values fluctuate wildly between 30 and 190 BPM',
        cause: 'Finger motion artifacts, unsteady pressure, or light leakage around the sensor edges.',
        solution: 'Use a rubber band or Velcro strap to hold the sensor firmly against your finger pad. Keep your hand completely still on the desk.'
      },
      {
        issue: 'Serial Monitor stuck at "Waiting for finger..." even when touching sensor',
        cause: 'IR value is below the 50,000 threshold because the finger is not resting directly over the tiny glass window.',
        solution: 'Center your finger pad squarely over the central optical chip. Observe that the red glow passes through the nail.'
      },
      {
        issue: 'SpO2 calculation returns invalid (validSPO2 = 0) or 0%',
        cause: 'Poor signal-to-noise ratio in the 100-sample buffer, usually caused by ambient fluorescent lighting.',
        solution: 'Cover the sensor and finger with an opaque black cloth or your other hand to shield it from ambient room lighting.'
      }
    ],
    nextProjectIdeas: [
      {
        title: 'Wearable Fitness Smartwatch with 0.96" I2C OLED Display',
        description: 'Connect a 128x64 SSD1306 OLED display on the same I2C bus (address 0x3C) to render live pulsating heart icons, BPM bar graphs, and SpO2 meters.'
      },
      {
        title: 'Bluetooth Low Energy (BLE) Health Telemetry to Mobile App',
        description: 'Use the ESP32\'s integrated BLE radio to broadcast Heart Rate Measurement Service (UUID 0x180D) directly to standard smartphone health apps like nRF Connect or Strava.'
      },
      {
        title: 'Emergency Cloud Health Monitor with Wi-Fi & Buzzer Alarms',
        description: 'Connect ESP32 to campus Wi-Fi; automatically beep a buzzer and send an emergency SMS alert if blood oxygen saturation drops below 92%.'
      }
    ]
  },
  {
    id: 'esp32-dht22-web-server',
    title: 'ESP32 with DHT22: Temperature & Humidity Web Server',
    subtitle: 'Build a standalone responsive asynchronous web server on ESP32 to display real-time climate telemetry with auto-refreshing gauges.',
    category: 'IoT & Web Servers',
    difficulty: 'Beginner',
    timeCommitment: '25 mins',
    boardTarget: 'ESP32 DevKit V1',
    sensorTarget: 'DHT22 (AM2302)',
    heroImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    publishedDate: 'October 2026',
    overview: 'Learn how to configure an ESP32 as an asynchronous HTTP web server serving HTML, CSS, and dynamic JSON endpoints to monitor ambient room temperature and relative humidity from any smartphone or laptop on your local Wi-Fi.',
    tableOfContents: [
      { id: 'intro', label: '1. Project Overview' },
      { id: 'wiring', label: '2. Wiring DHT22 to ESP32' },
      { id: 'code-heart-rate', label: '3. Arduino Web Server Code' },
      { id: 'troubleshooting', label: '4. Troubleshooting' }
    ],
    workingPrinciple: {
      title: 'Single-Bus Digital Humidity & Capacitive Sensing',
      description: 'The DHT22 uses an NTC thermistor for temperature and a moisture-holding substrate between two electrodes to measure relative humidity via capacitance changes.',
      scienceDetails: [
        'Data line idle state is held HIGH with a 10kΩ pull-up resistor.',
        'MCU sends an 18ms LOW start signal to wake the sensor.',
        'DHT22 transmits 40 digital bits: 16 bits humidity, 16 bits temperature, 8 bits parity checksum.'
      ]
    },
    componentsNeeded: [
      { name: 'ESP32 DevKit V1', quantity: 1, description: 'Microcontroller running AsyncWebServer', storeProductId: 'prod-esp32', approxPriceInr: 350 },
      { name: 'DHT22 Sensor Module', quantity: 1, description: 'Digital temperature & humidity sensor', approxPriceInr: 180 },
      { name: '10kΩ Resistor & Jumper Wires', quantity: 1, description: 'Pull-up resistor for data line', approxPriceInr: 40 },
    ],
    pinoutTable: [
      { pinName: 'VCC', sensorPin: 'Pin 1', esp32Pin: '3.3V', description: 'Power supply', wireColor: 'Red' },
      { pinName: 'DATA', sensorPin: 'Pin 2', esp32Pin: 'GPIO 4', description: 'Single-wire bidirectional data bus', wireColor: 'Yellow' },
      { pinName: 'GND', sensorPin: 'Pin 4', esp32Pin: 'GND', description: 'Ground', wireColor: 'Black' },
    ],
    wiringNotes: ['Always connect a 4.7kΩ–10kΩ pull-up resistor between VCC and DATA.'],
    librarySetup: {
      libraryName: 'Adafruit DHT Sensor Library & ESPAsyncWebServer',
      author: 'Adafruit & Me-No-Dev',
      instructions: ['Install DHT sensor library by Adafruit and ESPAsyncWebServer in Arduino IDE.']
    },
    codeSnippets: [
      {
        id: 'code-dht-server',
        title: 'ESP32 Asynchronous Web Server with DHT22',
        description: 'Serves an HTML dashboard with auto-updating temperature and humidity values.',
        filename: 'ESP32_DHT22_Server.ino',
        libraries: ['WiFi.h', 'ESPAsyncWebServer.h', 'DHT.h'],
        code: `#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include "DHT.h"

#define DHTPIN 4
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);
AsyncWebServer server(80);

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\\nWiFi Connected! IP Address: " + WiFi.localIP().toString());

  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    String html = "<html><head><meta http-equiv='refresh' content='2'><title>ESP32 Weather</title></head>";
    html += "<body style='font-family:sans-serif;text-align:center;padding:50px;'>";
    html += "<h1>InceptionLabs Climate Node</h1>";
    html += "<h2>Temperature: " + String(t, 1) + " &deg;C</h2>";
    html += "<h2>Humidity: " + String(h, 1) + " % RH</h2>";
    html += "</body></html>";
    request->send(200, "text/html", html);
  });

  server.begin();
}

void loop() {}`,
        explanationSteps: [
          { title: 'Non-blocking Async Server', content: 'Handles web requests asynchronously without stalling sensor reading loops.' }
        ],
        expectedOutput: `WiFi Connected! IP Address: 192.168.1.104
Web server running at http://192.168.1.104/`,
      }
    ],
    demonstration: {
      title: 'Web Server Live Browser View',
      instructions: ['Open your phone or laptop browser and navigate to the IP address printed on Serial Monitor.'],
      simulatedBpm: 0,
      simulatedSpo2: 0,
      simulatedTempC: 26.4,
    },
    troubleshootingTips: [
      { issue: 'Web page shows NaN °C', cause: 'Reading DHT22 faster than 0.5Hz or missing pull-up resistor.', solution: 'Add 10kΩ pull-up between DATA and 3.3V.' }
    ],
    nextProjectIdeas: [
      { title: 'MQTT Telemetry to Home Assistant', description: 'Publish sensor payloads to a Raspberry Pi MQTT broker.' }
    ]
  }
];
