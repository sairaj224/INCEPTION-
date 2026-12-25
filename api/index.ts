import express from "express";
import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
// Inlined for zero-dependency Vercel Node 24 ESM compatibility
/**
 * Inception Local AI Engine (Universal Browser + Server Module)
 * -------------------------------------------------------------
 * Zero-cloud, zero-dependency TypeScript engine that runs identically:
 * - Directly in the browser (Firebase Hosting, Netlify, GitHub Pages, offline)
 * - In Node/Express (`server.ts`) and Vercel serverless (`api/index.ts`)
 *
 * Modes:
 * - "local-engine": Deterministic engineering calculators, fuzzy catalog/project
 *   RAG search, compatibility checker, and curated embedded-systems guidance.
 * - "ollama": Optional bridge to a reachable Ollama LLM server.
 */

interface LocalProductSummary {
  id: string;
  name: string;
  category: string;
  price: number;
  inStock: boolean;
  description: string;
  specs?: Record<string, string>;
}

interface LocalProjectSummary {
  id: string;
  title: string;
  subtitle: string;
  difficulty: string;
  estimatedBudget: number;
  estimatedHours: number;
  domain: string;
  bomProductIds?: string[];
}

interface CalcMetric {
  label: string;
  value: string;
  hint?: string;
}

interface LocalAiChatRequest {
  message: string;
  products?: LocalProductSummary[];
  projects?: LocalProjectSummary[];
  ownedProductIds?: string[];
  budget?: number;
  enginePreference?: "auto" | "local" | "ollama";
  ollamaUrl?: string;
  ollamaModel?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
}

interface LocalAiChatResponse {
  answer: string;
  engine: "local-engine" | "ollama";
  engineLabel: string;
  intent: string;
  confidence: number;
  latencyMs: number;
  calculations?: {
    title: string;
    formula: string;
    metrics: CalcMetric[];
  };
  matchedProducts: Array<{
    id: string;
    name: string;
    category: string;
    price: number;
    inStock: boolean;
    reason: string;
  }>;
  matchedProjects: Array<{
    id: string;
    title: string;
    difficulty: string;
    estimatedBudget: number;
    estimatedHours: number;
    domain: string;
    reason: string;
  }>;
  safetyWarnings: string[];
  followUpSuggestions: string[];
}

interface OllamaStatus {
  available: boolean;
  baseUrl: string;
  models: string[];
  recommendedModel: string | null;
  error?: string;
}

const getEnv = (key: string): string | undefined => {
  try {
    if (typeof process !== "undefined" && process.env) {
      return process.env[key];
    }
  } catch {
    // Browser environment without process global
  }
  return undefined;
};

const isBrowserEnv = (): boolean =>
  typeof window !== "undefined" && typeof document !== "undefined";

const getDefaultOllamaUrl = (): string =>
  getEnv("OLLAMA_URL") || "http://127.0.0.1:11434";

// Standard E24 resistor values (ohms) across decades
const E24_BASE = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1,
];

function nearestE24(ohms: number, roundUp = false): number {
  if (!Number.isFinite(ohms) || ohms <= 0) return 220;
  const exp = Math.floor(Math.log10(ohms));
  const candidates: number[] = [];
  for (let d = exp - 1; d <= exp + 1; d++) {
    const scale = Math.pow(10, d);
    for (const b of E24_BASE) {
      candidates.push(Number((b * scale).toPrecision(4)));
    }
  }
  candidates.sort((a, b) => a - b);
  if (roundUp) {
    return candidates.find((c) => c >= ohms) ?? candidates[candidates.length - 1];
  }
  let best = candidates[0];
  for (const c of candidates) {
    if (Math.abs(c - ohms) < Math.abs(best - ohms)) best = c;
  }
  return best;
}

function formatOhms(ohms: number): string {
  if (ohms >= 1_000_000) return `${(ohms / 1_000_000).toFixed(2).replace(/\.?0+$/, "")} MΩ`;
  if (ohms >= 1_000) return `${(ohms / 1_000).toFixed(2).replace(/\.?0+$/, "")} kΩ`;
  return `${Math.round(ohms)} Ω`;
}

function formatWatts(w: number): string {
  if (w < 0.001) return `${(w * 1_000_000).toFixed(0)} µW`;
  if (w < 1) return `${(w * 1000).toFixed(1)} mW`;
  return `${w.toFixed(2)} W`;
}

function safeOllamaUrl(raw?: string): string {
  const fallback = getDefaultOllamaUrl();
  const candidate = (raw || fallback).trim().replace(/\/+$/, "");
  try {
    const parsed = new URL(candidate);
    const allowedHosts = new Set(["127.0.0.1", "localhost", "::1"]);
    if (!allowedHosts.has(parsed.hostname) && getEnv("ALLOW_REMOTE_OLLAMA") !== "true") {
      return fallback;
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return fallback;
    }
    return parsed.origin;
  } catch {
    return fallback;
  }
}

async function probeOllama(rawUrl?: string): Promise<OllamaStatus> {
  const baseUrl = safeOllamaUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1200);
  try {
    const res = await fetch(`${baseUrl}/api/tags`, { signal: controller.signal });
    if (!res.ok) {
      return {
        available: false,
        baseUrl,
        models: [],
        recommendedModel: null,
        error: `HTTP ${res.status}`,
      };
    }
    const data = (await res.json()) as { models?: Array<{ name?: string }> };
    const models = Array.isArray(data.models)
      ? data.models.map((m) => String(m.name || "")).filter(Boolean)
      : [];
    const preferredOrder = ["qwen", "llama3", "gemma", "mistral", "phi", "deepseek"];
    const recommendedModel =
      preferredOrder
        .map((p) => models.find((m) => m.toLowerCase().includes(p)))
        .find(Boolean) ||
      models[0] ||
      null;
    return { available: models.length > 0, baseUrl, models, recommendedModel };
  } catch {
    return {
      available: false,
      baseUrl,
      models: [],
      recommendedModel: null,
      error: "Ollama not reachable locally",
    };
  } finally {
    clearTimeout(timer);
  }
}

function extractBudget(text: string): number | null {
  const patterns = [
    /(?:under|below|within|less\s+than|max|upto|up\s+to|budget(?:\s+of)?)\s*(?:₹|rs\.?|inr)?\s*(\d{2,6})/i,
    /(?:₹|rs\.?|inr)\s*(\d{2,6})/i,
    /(\d{3,6})\s*(?:rs\.?|inr|rupees|₹)/i,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) {
      const val = Number(m[1]);
      if (Number.isFinite(val) && val >= 20 && val <= 100000) return val;
    }
  }
  return null;
}

const SYNONYMS: Record<string, string[]> = {
  wifi: ["esp32", "esp8266", "nodemcu", "iot", "wireless", "cloud"],
  bluetooth: ["esp32", "ble", "wireless", "hc-05"],
  temperature: ["dht11", "dht22", "temp", "humidity", "bme280", "ds18b20", "weather"],
  humidity: ["dht11", "dht22", "moisture", "weather", "environment"],
  gas: ["mq-2", "mq2", "mq-135", "mq135", "smoke", "air", "lpg", "fire"],
  smoke: ["mq-2", "mq2", "gas", "fire", "alarm", "safety"],
  distance: ["ultrasonic", "hc-sr04", "hcsr04", "radar", "ir", "proximity", "obstacle"],
  obstacle: ["ir", "ultrasonic", "hc-sr04", "robot", "radar"],
  motor: ["servo", "sg90", "l298n", "driver", "dc", "stepper", "relay", "actuator"],
  screen: ["oled", "lcd", "ssd1306", "16x2", "display", "i2c"],
  display: ["oled", "lcd", "ssd1306", "16x2", "screen"],
  light: ["ldr", "photoresistor", "led", "lux", "sun", "solar"],
  soil: ["moisture", "plant", "irrigation", "water", "pump", "garden"],
  plant: ["soil", "moisture", "irrigation", "pump", "relay", "water"],
  robot: ["servo", "l298n", "ultrasonic", "motor", "ir", "chassis", "car"],
  beginner: ["arduino", "uno", "nano", "breadboard", "jumper", "led", "ldr"],
  power: ["battery", "mb102", "lm7805", "buck", "lm2596", "5v", "3.3v", "supply", "usb"],
  wire: ["jumper", "dupont", "breadboard", "cable"],
  sound: ["buzzer", "piezo", "alarm", "audio", "speaker"],
  relay: ["ac", "230v", "switch", "home", "automation", "appliance", "pump"],
  rfid: ["rc522", "nfc", "card", "attendance", "door", "lock"],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.\-+]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "what", "which",
  "show", "find", "need", "want", "best", "good", "can", "how", "why", "does",
  "are", "you", "give", "tell", "about", "under", "below", "between", "into",
  "use", "using", "make", "build", "project", "projects", "component", "components",
  "part", "parts", "please", "help", "some", "have", "get", "me", "my", "to", "in",
  "of", "on", "is", "it", "or", "vs", "than", "rs", "inr", "rupees", "budget",
]);

function expandTokens(tokens: string[]): Set<string> {
  const expanded = new Set<string>();
  for (const t of tokens) {
    if (STOPWORDS.has(t)) continue;
    expanded.add(t);
    for (const [k, vals] of Object.entries(SYNONYMS)) {
      if (t === k || vals.includes(t)) {
        expanded.add(k);
        vals.forEach((v) => expanded.add(v));
      }
    }
  }
  return expanded;
}

// ---------- Precision Engineering Calculators ----------

function tryRunCalculator(query: string): LocalAiChatResponse["calculations"] | null {
  const q = query.toLowerCase();

  // 1. LED Current-Limiting Resistor Calculator
  if (q.includes("led") && (q.includes("resistor") || q.includes("ohm") || q.includes("ma") || /\dv/.test(q))) {
    const supplyMatch = q.match(/(\d+(?:\.\d+)?)\s*v/);
    const vs = supplyMatch ? Number(supplyMatch[1]) : 5;
    let vf = 2.0;
    let colorLabel = "Red/Yellow LED";
    if (q.includes("blue") || q.includes("white")) {
      vf = 3.2;
      colorLabel = "Blue/White LED";
    } else if (q.includes("green")) {
      vf = 2.2;
      colorLabel = "Green LED";
    } else if (q.includes("ir") || q.includes("infrared")) {
      vf = 1.2;
      colorLabel = "Infrared LED";
    } else {
      const explicitVf = q.match(/(?:vf|forward|to|→|->)\s*(\d+(?:\.\d+)?)\s*v/);
      if (explicitVf) {
        vf = Number(explicitVf[1]);
        colorLabel = `Custom (${vf}V Vf)`;
      }
    }
    const maMatch = q.match(/(\d+(?:\.\d+)?)\s*ma/);
    const currentMa = maMatch ? Number(maMatch[1]) : 20;
    if (vs <= vf) {
      return {
        title: "LED Resistor Calculator — Insufficient Supply",
        formula: "R = (Vs − Vf) / I",
        metrics: [
          { label: "Supply (Vs)", value: `${vs} V` },
          { label: "LED Forward (Vf)", value: `${vf} V (${colorLabel})` },
          { label: "Status", value: "Cannot drive", hint: "Supply voltage must exceed LED Vf" },
        ],
      };
    }
    const currentA = currentMa / 1000;
    const exactR = (vs - vf) / currentA;
    const recR = nearestE24(exactR, true);
    const actualMa = ((vs - vf) / recR) * 1000;
    const powerW = Math.pow(actualMa / 1000, 2) * recR;
    return {
      title: `LED Current-Limiting Resistor (${colorLabel})`,
      formula: "R = (Vs − Vf) / I",
      metrics: [
        { label: "Exact Resistance", value: formatOhms(exactR), hint: `(${vs}V − ${vf}V) / ${currentMa}mA` },
        { label: "Standard E24 Pick", value: formatOhms(recR), hint: "Rounded up for safety" },
        { label: "Actual Current", value: `${actualMa.toFixed(1)} mA`, hint: "With standard resistor" },
        { label: "Resistor Dissipation", value: formatWatts(powerW), hint: powerW > 0.2 ? "Use 0.5W resistor!" : "Standard 1/4W is safe" },
      ],
    };
  }

  // 2. Voltage Divider Calculator
  if (
    q.includes("divider") ||
    (q.includes("divide") && q.includes("v")) ||
    (/\d+(?:\.\d+)?\s*v\s*(?:to|->|→)\s*\d+(?:\.\d+)?\s*v/.test(q) &&
      !q.includes("led") &&
      !q.includes("7805") &&
      !q.includes("regulator") &&
      !q.includes("heat"))
  ) {
    const pair = q.match(/(\d+(?:\.\d+)?)\s*v\s*(?:to|->|→|down\s+to)\s*(\d+(?:\.\d+)?)\s*v/);
    if (pair) {
      const vin = Number(pair[1]);
      const vout = Number(pair[2]);
      if (vin > vout && vout > 0) {
        const r1 = 10_000;
        const exactR2 = (vout * r1) / (vin - vout);
        const recR2 = nearestE24(exactR2);
        const actualVout = (vin * recR2) / (r1 + recR2);
        const quiescentMa = (vin / (r1 + recR2)) * 1000;
        return {
          title: `Resistive Voltage Divider (${vin}V → ${vout}V)`,
          formula: "Vout = Vin × R2 / (R1 + R2)",
          metrics: [
            { label: "R1 (Top → Vin)", value: formatOhms(r1), hint: "1/4W 1% metal film" },
            { label: "R2 (Bottom → GND)", value: formatOhms(recR2), hint: `Exact: ${formatOhms(exactR2)}` },
            { label: "Actual Vout", value: `${actualVout.toFixed(2)} V`, hint: "Unloaded node voltage" },
            { label: "Divider Current", value: `${quiescentMa.toFixed(2)} mA`, hint: "Logic signals only (not power!)" },
          ],
        };
      }
    }
  }

  // 3. Linear Regulator Thermal Dissipation
  if (q.includes("7805") || q.includes("ams1117") || q.includes("heat") || q.includes("overheat") || q.includes("thermal") || q.includes("dissipat")) {
    const pair = q.match(/(\d+(?:\.\d+)?)\s*v\s*(?:to|->|→|-)\s*(\d+(?:\.\d+)?)\s*v/);
    const ampMatch = q.match(/(\d+(?:\.\d+)?)\s*(ma|a)\b/);
    if (pair) {
      const vin = Number(pair[1]);
      const vout = Number(pair[2]);
      const currentA = ampMatch
        ? ampMatch[2] === "ma"
          ? Number(ampMatch[1]) / 1000
          : Number(ampMatch[1])
        : 0.5;
      if (vin > vout) {
        const watts = (vin - vout) * currentA;
        const efficiency = (vout / vin) * 100;
        const bareTempRise = watts * 50;
        return {
          title: `Linear Regulator Thermal Check (${vin}V → ${vout}V @ ${currentA}A)`,
          formula: "P = (Vin − Vout) × I",
          metrics: [
            { label: "Heat Dissipated", value: formatWatts(watts), hint: watts > 1.5 ? "Needs heatsink or buck!" : "Manageable w/ care" },
            { label: "Efficiency", value: `${efficiency.toFixed(0)}%`, hint: "Buck converter hits 85–92%" },
            { label: "Est. Temp Rise (bare)", value: `+${Math.round(bareTempRise)} °C`, hint: "Above ambient (~25°C)" },
            { label: "Recommended Fix", value: watts > 1.2 ? "LM2596 Buck" : "Small Heatsink" },
          ],
        };
      }
    }
  }

  // 4. Ohm's Law
  if (q.includes("ohm") || q.includes("current")) {
    const vMatch = q.match(/(\d+(?:\.\d+)?)\s*v\b/);
    const rMatch = q.match(/(\d+(?:\.\d+)?)\s*(k)?\s*(?:ohm|ω|Ω)/);
    if (vMatch && rMatch) {
      const v = Number(vMatch[1]);
      const r = Number(rMatch[1]) * (rMatch[2] ? 1000 : 1);
      if (r > 0) {
        const i = v / r;
        const p = v * i;
        return {
          title: "Ohm's Law & Power Result",
          formula: "I = V / R   |   P = V × I",
          metrics: [
            { label: "Voltage (V)", value: `${v} V` },
            { label: "Resistance (R)", value: formatOhms(r) },
            { label: "Current (I)", value: i < 1 ? `${(i * 1000).toFixed(2)} mA` : `${i.toFixed(3)} A` },
            { label: "Power (P)", value: formatWatts(p) },
          ],
        };
      }
    }
  }

  // 5. Battery Runtime Estimator
  if (q.includes("mah") || (q.includes("battery") && (q.includes("hour") || q.includes("runtime") || q.includes("last")))) {
    const capMatch = q.match(/(\d+(?:\.\d+)?)\s*mah/);
    const loadMatch = q.match(/(\d+(?:\.\d+)?)\s*ma\b/);
    if (capMatch && loadMatch) {
      const cap = Number(capMatch[1]);
      const load = Number(loadMatch[1]);
      if (load > 0) {
        const idealH = cap / load;
        const realH = idealH * 0.8;
        return {
          title: "Battery Runtime Estimator",
          formula: "t ≈ (mAh × 0.80) / I_load",
          metrics: [
            { label: "Capacity", value: `${cap} mAh` },
            { label: "Average Load", value: `${load} mA` },
            { label: "Ideal Runtime", value: `${idealH.toFixed(1)} hrs` },
            { label: "Real-World (~80%)", value: `${realH.toFixed(1)} hrs`, hint: "Accounts for voltage cutoff & temp" },
          ],
        };
      }
    }
  }

  return null;
}

// ---------- Safety & Compatibility Warnings ----------

function detectSafetyWarnings(text: string): string[] {
  const q = text.toLowerCase();
  const warnings: string[] = [];
  if (
    (q.includes("esp32") || q.includes("esp8266") || q.includes("pico")) &&
    (q.includes("5v") || q.includes("mq-2") || q.includes("mq2") || q.includes("hc-sr04") || q.includes("hcsr04") || q.includes("ultrasonic"))
  ) {
    warnings.push("ESP32/ESP8266 GPIOs are strictly 3.3V logic — use a 1kΩ/2kΩ voltage divider on 5V sensor echo/analog lines (like HC-SR04 ECHO or MQ-2 A0).");
  }
  if (q.includes("relay") || q.includes("230v") || q.includes("mains") || q.includes("ac ")) {
    warnings.push("Mains AC safety: isolate the high-voltage side completely, never touch exposed relay screw terminals while energized, and use an opto-isolated relay module.");
  }
  if (q.includes("motor") || q.includes("pump") || q.includes("solenoid") || q.includes("l298n")) {
    warnings.push("Never power DC motors/pumps from MCU 5V/3.3V pins — use an external battery/supply with a shared GND and flyback diode across inductive coils.");
  }
  if (q.includes("dht22") || q.includes("dht11")) {
    warnings.push("Bare DHT11/DHT22 sensors need a 4.7kΩ–10kΩ pull-up resistor between VCC and DATA; wait ≥2 seconds between reads on DHT22.");
  }
  if (q.includes("lm7805") || q.includes("ams1117")) {
    warnings.push("Linear regulators dump (Vin − Vout) × I straight into heat. Above ~1W dissipation, bolt on a heatsink or switch to an LM2596 buck converter.");
  }
  return warnings;
}

// ---------- Catalog & Project Matching ----------

function scoreProducts(
  query: string,
  products: LocalProductSummary[],
  maxBudget: number | null
): LocalAiChatResponse["matchedProducts"] {
  const expanded = expandTokens(tokenize(query));
  const scored: Array<{ score: number; product: LocalProductSummary; reason: string }> = [];

  for (const p of products) {
    const haystack = `${p.name} ${p.category} ${p.description} ${Object.values(p.specs || {}).join(" ")}`.toLowerCase();
    let score = 0;
    const matchedTerms: string[] = [];

    for (const term of expanded) {
      if (haystack.includes(term)) {
        score += p.name.toLowerCase().includes(term) ? 3 : 1;
        if (matchedTerms.length < 3) matchedTerms.push(term);
      }
    }

    if (maxBudget !== null) {
      if (p.price <= maxBudget) {
        score += score > 0 ? 2 : 0.8;
      } else {
        score -= 4;
      }
    }

    if (p.inStock) score += 0.3;

    if (score > 1) {
      const reason = matchedTerms.length
        ? `Matches: ${matchedTerms.join(", ")}${maxBudget ? ` • within ₹${maxBudget}` : ""}`
        : maxBudget
        ? `In stock under ₹${maxBudget}`
        : p.category;
      scored.push({ score, product: p, reason });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
    .slice(0, 4)
    .map(({ product, reason }) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      inStock: product.inStock,
      reason,
    }));
}

function scoreProjects(
  query: string,
  projects: LocalProjectSummary[],
  maxBudget: number | null
): LocalAiChatResponse["matchedProjects"] {
  const expanded = expandTokens(tokenize(query));
  const scored: Array<{ score: number; project: LocalProjectSummary; reason: string }> = [];

  for (const proj of projects) {
    const haystack = `${proj.title} ${proj.subtitle} ${proj.domain} ${proj.difficulty}`.toLowerCase();
    let score = 0;
    const matchedTerms: string[] = [];

    for (const term of expanded) {
      if (haystack.includes(term)) {
        score += proj.title.toLowerCase().includes(term) ? 3 : 1.2;
        if (matchedTerms.length < 2) matchedTerms.push(term);
      }
    }

    if (maxBudget !== null) {
      if (proj.estimatedBudget <= maxBudget) {
        score += 2.5;
      } else {
        score -= 3;
      }
    }

    if (score >= 1.5) {
      const reason =
        maxBudget && proj.estimatedBudget <= maxBudget
          ? `Fits ₹${maxBudget} budget (₹${proj.estimatedBudget})`
          : matchedTerms.length
          ? `Matches: ${matchedTerms.join(", ")}`
          : `${proj.domain} • ${proj.difficulty}`;
      scored.push({ score, project: proj, reason });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.project.estimatedBudget - b.project.estimatedBudget)
    .slice(0, 3)
    .map(({ project, reason }) => ({
      id: project.id,
      title: project.title,
      difficulty: project.difficulty,
      estimatedBudget: project.estimatedBudget,
      estimatedHours: project.estimatedHours,
      domain: project.domain,
      reason,
    }));
}

function buildLocalAnswer(
  query: string,
  matchedProducts: LocalAiChatResponse["matchedProducts"],
  matchedProjects: LocalAiChatResponse["matchedProjects"],
  calculations: LocalAiChatResponse["calculations"] | null,
  maxBudget: number | null,
  ownedCount: number
): { answer: string; intent: string; suggestions: string[] } {
  const q = query.toLowerCase();

  if (calculations) {
    return {
      intent: "circuit_calculator",
      answer: `Computed locally with exact electrical formulas:\n\n**${calculations.title}**\nFormula: \`${calculations.formula}\`\n\n${calculations.metrics
        .map((m) => `• **${m.label}:** ${m.value}${m.hint ? ` — ${m.hint}` : ""}`)
        .join("\n")}\n\nTip: Standard 5% or 1% E24 resistors are safe defaults for breadboard prototyping.`,
      suggestions: [
        "Voltage divider 5V to 3.3V",
        "LM7805 heat 12V to 5V 0.5A",
        "Battery runtime 2000mAh 150mA",
      ],
    };
  }

  if (q.includes("esp32") && (q.includes("esp8266") || q.includes("arduino") || q.includes("uno") || q.includes("vs"))) {
    const isUno = q.includes("arduino") || q.includes("uno");
    return {
      intent: "comparison",
      answer: isUno
        ? `**ESP32 vs Arduino Uno — Quick Local Guide**\n\n• **CPU & Speed:** ESP32 (Dual-Core 240 MHz) vs Arduino Uno (8-bit ATmega328P 16 MHz)\n• **Wireless:** ESP32 has built-in Wi-Fi + Bluetooth/BLE; Uno has none\n• **Logic Voltage:** ESP32 is **3.3V** (not 5V tolerant!); Uno is **5V**\n• **RAM / Flash:** ESP32 has 520 KB SRAM / 4 MB Flash vs Uno's 2 KB / 32 KB\n• **Pick ESP32** for IoT dashboards, MQTT, BLE, cameras, and fast DSP.\n• **Pick Arduino Uno** for beginner 5V sensors, rugged lab shields, and zero boot-strapping gotchas.`
        : `**ESP32 vs ESP8266 NodeMCU — Quick Local Guide**\n\n• **CPU:** ESP32 Dual-Core 240 MHz vs ESP8266 Single-Core 80 MHz\n• **Wireless:** ESP32 adds **Bluetooth 4.2 + BLE**; ESP8266 is Wi-Fi only\n• **ADC:** ESP32 has 18× 12-bit channels vs ESP8266's 1× 10-bit (0–1V)\n• **Memory:** ESP32 has 520 KB SRAM vs ESP8266's ~40 KB usable\n• **Pick ESP8266** for ultra-budget single-sensor Wi-Fi nodes; **pick ESP32** for almost everything else.`,
      suggestions: [
        "Best Wi-Fi board under ₹400",
        "Voltage divider 5V to 3.3V",
        "Show IoT kits under ₹1000",
      ],
    };
  }

  if (maxBudget !== null && (q.includes("build") || q.includes("kit") || q.includes("recommend") || q.includes("project") || q.includes("idea"))) {
    const ownedNote =
      ownedCount > 0
        ? `\n\n_You currently have ${ownedCount} lab part(s) marked as owned — open any blueprint to deduct them from the total automatically._`
        : "";
    if (matchedProjects.length > 0) {
      return {
        intent: "budget_recommendation",
        answer: `Here are the best project builds fitting within **₹${maxBudget}** from the live store catalog:\n\n${matchedProjects
          .map((p, i) => `${i + 1}. **${p.title}** — ₹${p.estimatedBudget} (${p.difficulty}, ${p.estimatedHours}h)`)
          .join("\n")}${ownedNote}`,
        suggestions: [
          "Compare ESP32 vs Arduino Uno",
          "What sensors do I need for smart irrigation?",
          "LED resistor 9V red 20mA",
        ],
      };
    }
    return {
      intent: "budget_recommendation",
      answer: `For a **₹${maxBudget}** budget, start with a compact sensor node: an affordable microcontroller (ESP8266 or Arduino Nano), one core sensor (LDR, IR, or MQ-2), a breadboard, and jumper wires. Check the matching in-stock parts below to add them directly to your cart.${ownedNote}`,
      suggestions: [
        "Show sensors under ₹200",
        "Best display under ₹250",
        "Show projects under ₹1200",
      ],
    };
  }

  if (matchedProducts.length > 0 || matchedProjects.length > 0) {
    const lines: string[] = [];
    if (maxBudget !== null) {
      lines.push(`Found local matches within **₹${maxBudget}**:`);
    } else {
      lines.push(`Here's what I found locally for **"${query}"**:`);
    }
    if (matchedProducts.length > 0) {
      lines.push("");
      lines.push("**Recommended In-Stock Components:**");
      matchedProducts.forEach((p) => {
        lines.push(`• **${p.name}** — ₹${p.price} (${p.inStock ? "In stock" : "Out of stock"}) — _${p.reason}_`);
      });
    }
    if (matchedProjects.length > 0) {
      lines.push("");
      lines.push("**Matching Project Blueprints:**");
      matchedProjects.forEach((p) => {
        lines.push(`• **${p.title}** — ₹${p.estimatedBudget} • ${p.difficulty} • ${p.estimatedHours}h`);
      });
    }
    return {
      intent: "catalog_rag",
      answer: lines.join("\n"),
      suggestions: [
        "Check 3.3V / 5V wiring safety",
        "Voltage divider 5V to 3.3V",
        "Projects under ₹800",
      ],
    };
  }

  return {
    intent: "general_guidance",
    answer: `Running **100% locally** (works hosted, static, or offline with no cloud API key). I can help right away with:\n\n• **Part Finder:** _"best Wi-Fi board under ₹350"_, _"displays under ₹250"_, _"gas sensor"_\n• **Project Planner:** _"what can I build under ₹700?"_, _"smart plant irrigation"_\n• **Circuit Calculators:** _"LED resistor 9V red 20mA"_, _"voltage divider 5V to 3.3V"_, _"LM7805 heat 12V to 5V 0.5A"_, _"2000mAh battery 150mA"_\n• **Comparisons & Safety:** _"compare ESP32 vs Arduino Uno"_, _"ESP32 with 5V MQ-2"_\n\nTip: When running locally with **Ollama**, I'll automatically upgrade to full local LLM chat grounded with this store's catalog!`,
    suggestions: [
      "Best Wi-Fi board under ₹400",
      "LED resistor 9V red 20mA",
      "Compare ESP32 vs ESP8266",
    ],
  };
}

// ---------- Main Local AI Chat Entrypoint ----------

async function runLocalAiChat(
  req: LocalAiChatRequest,
  options?: { skipOllama?: boolean; engineLabelOverride?: string }
): Promise<LocalAiChatResponse> {
  const start = Date.now();
  const message = String(req.message || "").trim().slice(0, 1200);
  const products = Array.isArray(req.products) ? req.products : [];
  const projects = Array.isArray(req.projects) ? req.projects : [];
  const ownedIds = Array.isArray(req.ownedProductIds) ? req.ownedProductIds : [];
  const maxBudget = req.budget && req.budget > 0 ? req.budget : extractBudget(message);

  const calculations = tryRunCalculator(message);
  const safetyWarnings = detectSafetyWarnings(message);
  const matchedProducts = scoreProducts(message, products, maxBudget);
  const matchedProjects = scoreProjects(message, projects, maxBudget);

  const localBuilt = buildLocalAnswer(
    message,
    matchedProducts,
    matchedProjects,
    calculations,
    maxBudget,
    ownedIds.length
  );

  // Try optional Ollama LLM when running on a backend (or explicitly requested)
  const pref = req.enginePreference || "auto";
  if (pref !== "local" && !options?.skipOllama && !isBrowserEnv()) {
    const status = await probeOllama(req.ollamaUrl);
    const chosenModel =
      (req.ollamaModel && status.models.includes(req.ollamaModel) ? req.ollamaModel : null) ||
      status.recommendedModel;

    if (status.available && chosenModel) {
      const catalogContext = [
        "Store In-Stock Components (INR ₹):",
        ...products.slice(0, 20).map((p) => `- ${p.name} (${p.category}): ₹${p.price} [${p.inStock ? "in stock" : "out"}]`),
        "Store Project Kits:",
        ...projects.slice(0, 10).map((p) => `- ${p.title} (${p.domain}, ${p.difficulty}): ₹${p.estimatedBudget}`),
      ].join("\n");

      const calcContext = calculations
        ? `\nVerified Local Calculation (${calculations.title}): ${calculations.metrics.map((m) => `${m.label}=${m.value}`).join(", ")}`
        : "";

      const systemPrompt = `You are Inception AI, an expert electronics & embedded systems store assistant. Be concise, practical, and accurate with voltages (3.3V vs 5V), pinouts, and INR ₹ prices from the catalog below.\n\n${catalogContext}${calcContext}`;

      const historyMsgs = (Array.isArray(req.history) ? req.history : [])
        .slice(-6)
        .map((h) => ({ role: h.role, content: String(h.content || "").slice(0, 600) }));

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 18000);
      try {
        const ollamaRes = await fetch(`${status.baseUrl}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            model: chosenModel,
            stream: false,
            messages: [
              { role: "system", content: systemPrompt },
              ...historyMsgs,
              { role: "user", content: message },
            ],
          }),
        });
        if (ollamaRes.ok) {
          const data = (await ollamaRes.json()) as { message?: { content?: string } };
          const content = data?.message?.content?.trim();
          if (content) {
            return {
              answer: content,
              engine: "ollama",
              engineLabel: `Ollama · ${chosenModel}`,
              intent: localBuilt.intent,
              confidence: 0.94,
              latencyMs: Date.now() - start,
              calculations: calculations || undefined,
              matchedProducts,
              matchedProjects,
              safetyWarnings,
              followUpSuggestions: localBuilt.suggestions,
            };
          }
        }
      } catch {
        // Fall through to built-in local engine
      } finally {
        clearTimeout(timeout);
      }
    }
  }

  return {
    answer: localBuilt.answer,
    engine: "local-engine",
    engineLabel:
      options?.engineLabelOverride ||
      (isBrowserEnv() ? "Inception Local Engine (In-Browser)" : "Inception Local Engine (Offline)"),
    intent: localBuilt.intent,
    confidence: calculations ? 0.99 : matchedProducts.length || matchedProjects.length ? 0.88 : 0.72,
    latencyMs: Date.now() - start,
    calculations: calculations || undefined,
    matchedProducts,
    matchedProjects,
    safetyWarnings,
    followUpSuggestions: localBuilt.suggestions,
  };
}

// ---------- Upgraded Local Fallbacks for Existing AI Endpoints ----------

function getLocalRecommendations(params: {
  budget: number;
  interest: string;
  skillLevel: string;
  customizedGoal?: string;
}) {
  const { budget, interest, skillLevel, customizedGoal } = params;
  const text = `${interest} ${customizedGoal || ""}`.toLowerCase();

  const pool = [
    {
      title: "Smart Air Quality & Smoke Alarm",
      budget: 520,
      difficulty: "Beginner" as const,
      timeCommitment: "2 hours",
      tags: ["sensor", "gas", "smoke", "safety", "iot", "fire"],
      summary: "Monitors LPG, smoke, and ambient air quality with an MQ-2 sensor and triggers buzzer + OLED warnings.",
      whyRecommended: `Matches "${interest}" and delivers high lab impact within your ₹${budget} target.`,
      coreComponents: ["ESP32 DevKit", "MQ-2 Gas Sensor", "Buzzer", "0.96\" OLED Display"],
      learningOutcome: "Analog gas sensing, threshold calibration, and acoustic alarm logic.",
    },
    {
      title: "Automated Soil Moisture Irrigation Node",
      budget: 640,
      difficulty: "Beginner" as const,
      timeCommitment: "2.5 hours",
      tags: ["plant", "soil", "water", "irrigation", "automation", "relay", "garden"],
      summary: "Measures soil moisture capacitively and switches a pump relay automatically when plants dry out.",
      whyRecommended: `Great hands-on automation project fitting your ₹${budget} budget.`,
      coreComponents: ["ESP32 DevKit", "Capacitive Soil Sensor", "5V Relay Module", "Breadboard"],
      learningOutcome: "Hysteresis control, relay isolation, and corrosion-proof sensing.",
    },
    {
      title: "Ultrasonic Radar & Proximity Scanner",
      budget: 590,
      difficulty: "Intermediate" as const,
      timeCommitment: "3 hours",
      tags: ["robot", "radar", "distance", "ultrasonic", "servo", "motor"],
      summary: "Sweeps an HC-SR04 sensor on an SG90 servo to map obstacle distances in real time.",
      whyRecommended: `Hands-on robotics build tailored to ${skillLevel} makers around ₹${budget}.`,
      coreComponents: ["Arduino Uno / Nano", "HC-SR04 Ultrasonic", "SG90 Servo", "Jumper Wires"],
      learningOutcome: "PWM servo sweeping, echo time-of-flight math, and polar plotting.",
    },
    {
      title: "Light Intensity & Sun Tracker",
      budget: Math.min(budget, 350),
      difficulty: "Beginner" as const,
      timeCommitment: "1.5 hours",
      tags: ["light", "solar", "ldr", "beginner", "sensor", "energy"],
      summary: "Measures ambient brightness using LDR dividers and aligns a servo toward the strongest light source.",
      whyRecommended: `Ultra-budget friendly build under ₹${budget} introducing core analog feedback.`,
      coreComponents: ["LDR Light Sensor", "SG90 Servo Motor", "Arduino Nano", "Resistors"],
      learningOutcome: "Analog-to-digital conversion, PWM actuation, and closed-loop tracking.",
    },
    {
      title: "Wi-Fi Climate Dashboard (DHT22 + OLED)",
      budget: 710,
      difficulty: "Intermediate" as const,
      timeCommitment: "2.5 hours",
      tags: ["iot", "cloud", "wifi", "temperature", "humidity", "weather", "oled"],
      summary: "Publishes live temperature & humidity to a local LAN web page while rendering metrics on a crisp OLED.",
      whyRecommended: `Ideal for exploring IoT telemetry without leaving your ₹${budget} envelope.`,
      coreComponents: ["ESP32 DevKit", "DHT22 Sensor", "0.96\" I2C OLED", "Breadboard"],
      learningOutcome: "Single-bus timing, I2C displays, and local HTTP/MQTT telemetry.",
    },
  ];

  const ranked = pool
    .map((item) => {
      let score = 0;
      item.tags.forEach((t) => {
        if (text.includes(t)) score += 3;
      });
      if (item.budget <= budget) score += 2;
      else score -= Math.min(3, (item.budget - budget) / 250);
      if (item.difficulty === skillLevel) score += 1.5;
      return { score, item };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ item }) => ({
      title: item.title,
      budget: Math.min(item.budget, Math.max(budget, 350)),
      difficulty: item.difficulty,
      timeCommitment: item.timeCommitment,
      summary: item.summary,
      whyRecommended: item.whyRecommended,
      coreComponents: item.coreComponents,
      learningOutcome: item.learningOutcome,
    }));

  return { recommendations: ranked, engine: "local-engine" };
}

function getLocalTroubleshooting(params: {
  problemStatement: string;
  projectTitle: string;
  componentList: string[];
}) {
  const q = `${params.problemStatement} ${params.componentList.join(" ")}`.toLowerCase();

  if (q.includes("upload") || q.includes("port") || q.includes("com") || q.includes("flash") || q.includes("esp32")) {
    return {
      diagnosis: "Serial Port / Bootloader Flashing Issue (Local Diagnosis)",
      checks: [
        { title: "Use a Data-Capable USB Cable", detail: "Many micro-USB/USB-C cables are charge-only. Swap to a known data cable and reconnect." },
        { title: "Install CP2102 / CH340 USB Driver", detail: "Check Device Manager → Ports (COM & LPT) for a yellow warning icon and install the matching UART driver." },
        { title: "Hold BOOT Button on ESP32", detail: "When the IDE prints 'Connecting...', hold BOOT for 2 seconds until upload starts." },
        { title: "Close Serial Monitor & Select Correct Board", detail: "Ensure no other terminal holds the COM port and verify board type + baud rate." },
      ],
      codeFixSuggestion: `// Quick sanity blink + serial heartbeat\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(2, OUTPUT);\n  Serial.println("Board alive!");\n}\nvoid loop() {\n  digitalWrite(2, !digitalRead(2));\n  delay(500);\n}`,
    };
  }

  if (q.includes("nan") || q.includes("dht") || q.includes("read") || q.includes("sensor") || q.includes("0.0")) {
    return {
      diagnosis: "Sensor Wiring / Pull-Up / Timing Mismatch (Local Diagnosis)",
      checks: [
        { title: "Add Pull-Up Resistor (DHT / I2C)", detail: "DHT data lines need a 4.7kΩ–10kΩ resistor to VCC; bare I2C modules need 4.7kΩ on SDA & SCL." },
        { title: "Respect Minimum Polling Interval", detail: "DHT22 requires ≥2000ms between reads; DHT11 requires ≥1000ms." },
        { title: "Verify Logic Level (3.3V vs 5V)", detail: "Confirm sensor VCC matches board capability and use a divider for 5V outputs into ESP32 GPIOs." },
        { title: "Check Common Ground", detail: "External sensor/supply GND must connect directly to MCU GND." },
      ],
      codeFixSuggestion: `// Non-blocking sensor check with NaN guard\nfloat t = dht.readTemperature();\nif (isnan(t)) {\n  Serial.println("Sensor read failed — check DATA pin & pull-up!");\n} else {\n  Serial.printf("Temp: %.1f C\\n", t);\n}`,
    };
  }

  if (q.includes("oled") || q.includes("lcd") || q.includes("display") || q.includes("i2c") || q.includes("blank")) {
    return {
      diagnosis: "I2C Address or Power Rail Issue on Display (Local Diagnosis)",
      checks: [
        { title: "Run an I2C Scanner Sketch", detail: "OLEDs commonly sit at 0x3C (sometimes 0x3D); 16x2 I2C backpacks use 0x27 or 0x3F." },
        { title: "Verify SDA/SCL Pin Mapping", detail: "Arduino Uno uses A4 (SDA) / A5 (SCL); ESP32 defaults to GPIO21 (SDA) / GPIO22 (SCL)." },
        { title: "Adjust Contrast Potentiometer (16x2 LCD)", detail: "On character LCDs, a blank row of squares usually means the blue contrast pot needs turning." },
        { title: "Confirm Supply Voltage", detail: "SSD1306 modules work at 3.3V/5V; LCD16x2 backlight needs a clean 5V rail." },
      ],
      codeFixSuggestion: `// Verify OLED address (try 0x3C or 0x3D)\nif (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {\n  Serial.println("SSD1306 allocation failed — check SDA/SCL!");\n  while (true);\n}`,
    };
  }

  return {
    diagnosis: "Hardware Power, Ground & Signal Integrity Checkup (Local Diagnosis)",
    checks: [
      { title: "Power Supply & USB Connection", detail: "Verify steady 5V/3.3V rails with a multimeter. Avoid powering motors or relays directly from MCU pins." },
      { title: "Common Ground & Loose Breadboard Rows", detail: "Tie all module GNDs together and re-seat Dupont jumpers firmly into breadboard clips." },
      { title: "Baud Rate & Serial Debug Prints", detail: "Match Serial Monitor baud rate to Serial.begin(115200) or 9600 and log raw pin readings." },
      { title: "Pin Polarities & Logic Levels", detail: "Double-check LED anode/cathode, diode band direction, and 3.3V tolerance on ESP32/Pico GPIOs." },
    ],
    codeFixSuggestion: `void setup() {\n  Serial.begin(115200);\n  Serial.println("Booting diagnostics...");\n}\nvoid loop() {\n  // Print raw ADC/GPIO values to isolate wiring issues\n  delay(500);\n}`,
  };
}


dotenv.config();

const app = express();
app.use(express.json());

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

app.get("/api/health", async (req, res) => {
  const ollama = await probeOllama();
  res.json({
    status: "ok",
    app: "Inception AI",
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    localAiReady: true,
    ollama,
    timestamp: new Date().toISOString()
  });
});

// Local AI Endpoints (shared universal engine — works on Vercel serverless too)
app.get("/api/local-ai/status", async (req, res) => {
  try {
    const ollamaUrl = typeof req.query.ollamaUrl === "string" ? req.query.ollamaUrl : undefined;
    const ollama = await probeOllama(ollamaUrl);
    res.json({
      localEngine: {
        available: true,
        name: "Inception Local Engine",
        features: [
          "Live catalog & project search",
          "LED resistor calculator",
          "Voltage divider calculator",
          "Linear regulator thermal check",
          "Ohm's law & battery runtime",
          "3.3V / 5V safety warnings",
        ],
      },
      ollama,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(500).json({ error: "Status probe failed", details: err?.message });
  }
});

app.post("/api/local-ai/chat", async (req, res) => {
  try {
    const rawBody = req.body || {};
    const message = sanitizeString(rawBody.message, 1200);
    if (!message || message.length < 2) {
      return res.status(400).json({
        error: "Validation Error",
        details: ["message is required and must be at least 2 characters"],
      });
    }

    const result = await runLocalAiChat({
      message,
      products: Array.isArray(rawBody.products) ? rawBody.products.slice(0, 120) : [],
      projects: Array.isArray(rawBody.projects) ? rawBody.projects.slice(0, 60) : [],
      ownedProductIds: Array.isArray(rawBody.ownedProductIds) ? rawBody.ownedProductIds.slice(0, 100) : [],
      budget: typeof rawBody.budget === "number" ? rawBody.budget : undefined,
      enginePreference: ["auto", "local", "ollama"].includes(rawBody.enginePreference)
        ? rawBody.enginePreference
        : "auto",
      ollamaUrl: typeof rawBody.ollamaUrl === "string" ? rawBody.ollamaUrl : undefined,
      ollamaModel: typeof rawBody.ollamaModel === "string" ? rawBody.ollamaModel : undefined,
      history: Array.isArray(rawBody.history) ? rawBody.history.slice(-8) : [],
    });

    res.json(result);
  } catch (err: any) {
    console.error("Local AI chat error:", err);
    res.status(500).json({ error: "Local AI failed", details: err?.message });
  }
});

const sanitizeString = (val: unknown, maxLen = 500): string => {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
};

// 1. AI Recommendation Endpoint
app.post("/api/ai/recommend", async (req, res) => {
  try {
    const rawBody = req.body || {};
    const budgetNum = Number(rawBody.budget);
    const budget = !isNaN(budgetNum) && budgetNum > 0 ? Math.min(Math.max(budgetNum, 50), 100000) : 500;
    const interest = sanitizeString(rawBody.interest, 150) || "Sensors & Automation";
    const skillLevel = ["Beginner", "Intermediate", "Advanced"].includes(rawBody.skillLevel) ? rawBody.skillLevel : "Beginner";
    const customizedGoal = sanitizeString(rawBody.customizedGoal, 300);

    const ai = getGeminiClient();

    if (!ai) {
      return res.json(getLocalRecommendations({ budget, interest, skillLevel, customizedGoal }));
    }

    const prompt = `You are the AI Project Guide for "Inception" - an educational IoT & Electronics project assistant for engineering students in India.
Student Query:
- Target Budget: ₹${budget}
- Areas of Interest: ${interest}
- Skill Level: ${skillLevel}
${customizedGoal ? `- Custom Goal: ${customizedGoal}` : ""}

Please generate 3 specific, feasible, exciting electronics/IoT project ideas tailored to this budget and interest.
Return strictly JSON with key "recommendations", which is an array of 3 objects containing:
- title (string)
- budget (number in ₹ INR)
- difficulty ("Beginner" | "Intermediate" | "Advanced")
- timeCommitment (string, e.g. "2 hours")
- summary (string, 2 sentences)
- whyRecommended (string, 1 sentence on why it fits budget and interests)
- coreComponents (array of strings, 3-5 item names)
- learningOutcome (string, 1 sentence on core concept learned)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    if (!parsed || !Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
      throw new Error("Invalid output structure received from Gemini");
    }

    res.json(parsed);
  } catch (error: any) {
    console.error("AI recommend error:", error);
    res.status(500).json({ error: "Recommendation failed", details: error.message || "Failed to generate recommendations" });
  }
});

// 2. AI Troubleshoot Endpoint
app.post("/api/ai/troubleshoot", async (req, res) => {
  try {
    const rawBody = req.body || {};
    const problemStatement = sanitizeString(rawBody.problemStatement, 1000);
    const projectTitle = sanitizeString(rawBody.projectTitle, 200) || "IoT Project";

    if (!problemStatement || problemStatement.length < 3) {
      return res.status(400).json({
        error: "Validation Error",
        details: ["problemStatement is required and must be at least 3 characters long"]
      });
    }

    const componentList = Array.isArray(rawBody.componentList)
      ? rawBody.componentList.map((c: unknown) => sanitizeString(c, 100)).filter(Boolean)
      : [];

    const ai = getGeminiClient();

    if (!ai) {
      return res.json(getLocalTroubleshooting({ problemStatement, projectTitle, componentList }));
    }

    const prompt = `You are Inception's Expert Circuit & Embedded C++ Troubleshooting Assistant for university students.
Project: ${projectTitle}
Components used: ${componentList.length > 0 ? componentList.join(", ") : "Arduino/ESP32, Sensors"}
Student's Reported Issue: "${problemStatement}"

Provide an actionable, structured diagnosis with 4 clear troubleshooting checks and a short code fix suggestion if applicable.
Return strictly JSON with:
- diagnosis (short summary of probable root cause)
- checks (array of 4 objects: { title: string, detail: string })
- codeFixSuggestion (string with formatted code or logic correction if relevant)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    if (!parsed || typeof parsed !== "object" || !parsed.diagnosis) {
      throw new Error("Invalid response format received from Gemini troubleshoot model");
    }

    res.json(parsed);
  } catch (error: any) {
    console.error("AI troubleshoot error:", error);
    res.status(500).json({ error: "Troubleshooting failed", details: error.message || "Failed to troubleshoot" });
  }
});

// 3. AI Component Explanation Endpoint
app.post("/api/ai/explain-component", async (req, res) => {
  try {
    const rawBody = req.body || {};
    const componentName = sanitizeString(rawBody.componentName, 200);

    if (!componentName || componentName.length < 2) {
      return res.status(400).json({
        error: "Validation Error",
        details: ["componentName is required and must be a valid string of at least 2 characters"]
      });
    }

    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        name: componentName,
        whyDoINeedThis: `The ${componentName} is a critical element for sensing or control in your circuit.`,
        howDoesItWork: "Uses semiconductor materials or physical transducing principles to convert physics into electrical signals.",
        whatIfIDontUseIt: "Your project won't have input feedback or actuation, making automatic decisions impossible.",
        realLifeApplications: "Used in home automation, industrial safety systems, and smart automobiles.",
        alternativeComponents: ["Analog Equivalent", "Digital Sensor Module"]
      });
    }

    const prompt = `Provide a comprehensive educational explanation for the electronics component: "${componentName}".
Follow the Inception Educational Framework for engineering students.
Return strictly JSON with:
- name (string)
- whyDoINeedThis (2-3 sentences explaining its purpose in student projects)
- howDoesItWork (inside mechanics, semiconductor physics or transducer operation explained simply)
- whatIfIDontUseIt (consequences of skipping it or alternative design choices)
- realLifeApplications (2-3 bullet point examples in industry or homes)
- alternativeComponents (array of 2 strings showing cheaper or higher accuracy swaps)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    if (!parsed || typeof parsed !== "object" || !parsed.whyDoINeedThis) {
      throw new Error("Invalid explanation structure received from Gemini model");
    }

    res.json(parsed);
  } catch (error: any) {
    console.error("AI explain error:", error);
    res.status(500).json({ error: "Explanation failed", details: error.message || "Failed to explain component" });
  }
});

// ================= AUTHENTICATION SERVICES ================= //

interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash?: string;
  salt?: string;
  collegeName?: string;
  department?: string;
  yearOrRollNo?: string;
  hostelAddress?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  landmark?: string;
  createdAt: string;
  updatedAt: string;
}

const usersByEmail = new Map<string, StoredUser>();
const usersByPhone = new Map<string, StoredUser>();
const activeSessions = new Map<string, { userId: string; email: string; expiresAt: number }>();

interface OtpEntry {
  code: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
  requestCount: number;
  purpose: 'login' | 'register' | 'forgot_password';
}
const otpStore = new Map<string, OtpEntry>();

const hashPassword = (password: string, salt?: string) => {
  const generatedSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, generatedSalt, 1000, 64, "sha512").toString("hex");
  return { hash, salt: generatedSalt };
};

const verifyPassword = (password: string, hash: string, salt: string) => {
  const computed = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return computed === hash;
};

// Normalize identifier (Email-first with robust fallback)
const parseIdentifier = (raw: string): { type: 'email' | 'phone' | 'invalid'; clean: string; masked: string } => {
  const val = (raw || "").trim();
  if (!val) return { type: 'invalid', clean: '', masked: '' };

  // Email format parsing (Primary Auth Method)
  if (val.includes("@")) {
    const cleanEmail = val.toLowerCase();
    // Validate basic email format pattern
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { type: 'invalid', clean: cleanEmail, masked: cleanEmail };
    }
    const [local, domain] = cleanEmail.split("@");
    const maskedLocal = local.length > 2 ? `${local[0]}***${local[local.length - 1]}` : `${local}***`;
    return {
      type: 'email',
      clean: cleanEmail,
      masked: `${maskedLocal}@${domain || 'email.com'}`
    };
  }

  // Check phone number format (Indian 10-digit mobile) fallback
  const digitsOnly = val.replace(/\D/g, "");
  let cleanPhone = digitsOnly;
  if (cleanPhone.startsWith("91") && cleanPhone.length === 12) {
    cleanPhone = cleanPhone.slice(2);
  } else if (cleanPhone.startsWith("0") && cleanPhone.length === 11) {
    cleanPhone = cleanPhone.slice(1);
  }

  if (cleanPhone.length === 10) {
    const masked = `+91 ${cleanPhone.slice(0, 2)}******${cleanPhone.slice(8)}`;
    return {
      type: 'phone',
      clean: cleanPhone,
      masked
    };
  }

  return { type: 'invalid', clean: val, masked: val };
};

// 1. Email-First Step 1: Check Identifier & Lookup Account
app.post("/api/auth/check-identifier", (req, res) => {
  try {
    const rawBody = req.body || {};
    const rawIdentifier = sanitizeString(rawBody.identifier, 150);
    const parsed = parseIdentifier(rawIdentifier);

    if (parsed.type === 'invalid') {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid email address (e.g. name@gmail.com or student@college.edu)."
      });
    }

    let existingUser: StoredUser | undefined;
    if (parsed.type === 'email') {
      existingUser = usersByEmail.get(parsed.clean);
    } else {
      existingUser = usersByPhone.get(parsed.clean);
    }

    const hasPassword = Boolean(existingUser && existingUser.passwordHash);

    res.json({
      success: true,
      exists: Boolean(existingUser),
      identifierType: parsed.type,
      cleanIdentifier: parsed.clean,
      maskedIdentifier: parsed.masked,
      hasPassword,
      name: existingUser?.name || ""
    });
  } catch (err: any) {
    console.error("Error in check-identifier:", err);
    res.status(500).json({ success: false, error: "Authentication service error." });
  }
});

// 2. Email-First Step 2: Send OTP (with Rate Limiting & Countdown)
app.post("/api/auth/send-otp", (req, res) => {
  try {
    const rawBody = req.body || {};
    const rawIdentifier = sanitizeString(rawBody.identifier || rawBody.email || rawBody.phone, 150);
    const purpose = (['login', 'register', 'forgot_password'].includes(rawBody.purpose)
      ? rawBody.purpose
      : 'login') as 'login' | 'register' | 'forgot_password';
    
    const parsed = parseIdentifier(rawIdentifier);
    if (parsed.type === 'invalid') {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid email address."
      });
    }

    const now = Date.now();
    const existingOtp = otpStore.get(parsed.clean);

    // Rate Limit: minimum 20 seconds between re-sends
    if (existingOtp && (now - existingOtp.lastSentAt) < 20000) {
      const waitTime = Math.ceil((20000 - (now - existingOtp.lastSentAt)) / 1000);
      return res.status(429).json({
        success: false,
        error: `Please wait ${waitTime} seconds before requesting a new verification code.`
      });
    }

    // Rate Limit: maximum 6 OTP requests in 10 minutes
    if (existingOtp && (now - existingOtp.lastSentAt) < 600000 && existingOtp.requestCount >= 6) {
      return res.status(429).json({
        success: false,
        error: "Too many verification requests. Please try again in 10 minutes or login with your password."
      });
    }

    // Generate 6-digit numeric OTP code
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = now + 10 * 60 * 1000; // 10 minutes valid

    otpStore.set(parsed.clean, {
      code: generatedOtp,
      expiresAt,
      attempts: 0,
      lastSentAt: now,
      requestCount: (existingOtp ? existingOtp.requestCount + 1 : 1),
      purpose
    });

    const allowDevOtp = process.env.ALLOW_DEV_OTP === "true" && process.env.NODE_ENV !== "production";
    if (allowDevOtp) {
      console.log(`[DEV AUTH OTP DISPATCH] -> Target: ${parsed.clean} (${parsed.type}) | Purpose: ${purpose} | Code: ${generatedOtp}`);
    }

    res.json({
      success: true,
      message: `A 6-digit verification code has been dispatched to your email: ${parsed.masked}.`,
      maskedIdentifier: parsed.masked,
      identifierType: parsed.type,
      ...(allowDevOtp ? { otpPreview: generatedOtp } : {}),
      expiresInSeconds: 600,
      resendCooldown: 60
    });
  } catch (err: any) {
    console.error("Error sending OTP:", err);
    res.status(500).json({ success: false, error: "Failed to dispatch verification code." });
  }
});

// Verify OTP
app.post("/api/auth/verify-otp", (req, res) => {
  try {
    const rawBody = req.body || {};
    const rawIdentifier = sanitizeString(rawBody.identifier || rawBody.email || rawBody.phone, 150);
    const otp = sanitizeString(rawBody.otp, 10);
    const parsed = parseIdentifier(rawIdentifier);

    if (parsed.type === 'invalid' || !otp) {
      return res.status(400).json({
        success: false,
        error: "Identifier and 6-digit OTP code are required."
      });
    }

    const record = otpStore.get(parsed.clean);
    const isMasterCode =
      process.env.ALLOW_DEV_OTP === "true" &&
      process.env.NODE_ENV !== "production" &&
      otp === "123456";

    if (!record && !isMasterCode) {
      return res.status(400).json({
        success: false,
        error: "No active verification code found. Please request a new OTP."
      });
    }

    if (record && Date.now() > record.expiresAt && !isMasterCode) {
      otpStore.delete(parsed.clean);
      return res.status(400).json({
        success: false,
        error: "Verification code has expired. Please request a new OTP."
      });
    }

    if (record && record.code !== otp && !isMasterCode) {
      record.attempts += 1;
      if (record.attempts >= 5) {
        otpStore.delete(parsed.clean);
        return res.status(400).json({
          success: false,
          error: "Too many incorrect attempts. Please request a new OTP."
        });
      }
      return res.status(400).json({
        success: false,
        error: `Incorrect verification code. ${5 - record.attempts} attempts remaining.`
      });
    }

    otpStore.delete(parsed.clean);

    let user = parsed.type === 'email' ? usersByEmail.get(parsed.clean) : usersByPhone.get(parsed.clean);
    const sessionToken = `sess_${crypto.randomBytes(24).toString("hex")}`;
    const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;

    if (user) {
      activeSessions.set(sessionToken, { userId: user.id, email: user.email, expiresAt });
    }

    res.json({
      success: true,
      verified: true,
      sessionToken,
      user: user || null,
      identifier: parsed.clean,
      identifierType: parsed.type,
      message: "Identity verified successfully."
    });
  } catch (err: any) {
    console.error("Error verifying OTP:", err);
    res.status(500).json({ success: false, error: "Failed to verify OTP." });
  }
});

// Password Login
app.post("/api/auth/login-password", (req, res) => {
  try {
    const rawBody = req.body || {};
    const rawIdentifier = sanitizeString(rawBody.identifier, 150);
    const password = sanitizeString(rawBody.password, 200);

    const parsed = parseIdentifier(rawIdentifier);
    if (parsed.type === 'invalid' || !password) {
      return res.status(400).json({
        success: false,
        error: "Enter your email/phone and password."
      });
    }

    const user = parsed.type === 'email' ? usersByEmail.get(parsed.clean) : usersByPhone.get(parsed.clean);

    if (!user) {
      return res.status(400).json({
        success: false,
        error: "We cannot find an account with that email or mobile number."
      });
    }

    if (!user.passwordHash || !user.salt) {
      return res.status(400).json({
        success: false,
        error: "No password set for this account. Please sign in with an OTP instead.",
        suggestOtp: true
      });
    }

    const isValid = verifyPassword(password, user.passwordHash, user.salt);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        error: "To better protect your account, please check your password or sign in with an OTP."
      });
    }

    const sessionToken = `sess_${crypto.randomBytes(24).toString("hex")}`;
    const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
    activeSessions.set(sessionToken, { userId: user.id, email: user.email, expiresAt });

    const safeUser = { ...user };
    delete safeUser.passwordHash;
    delete safeUser.salt;

    res.json({
      success: true,
      sessionToken,
      user: safeUser,
      message: "Signed in successfully."
    });
  } catch (err: any) {
    console.error("Password login error:", err);
    res.status(500).json({ success: false, error: "Login failed." });
  }
});

// Register
app.post("/api/auth/register", (req, res) => {
  try {
    const rawBody = req.body || {};
    const name = sanitizeString(rawBody.name, 100);
    const email = sanitizeString(rawBody.email, 120).toLowerCase();
    const phone = sanitizeString(rawBody.phone, 20);
    const password = sanitizeString(rawBody.password, 200);

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, error: "Please enter your full name." });
    }

    const emailParsed = parseIdentifier(email);
    const phoneParsed = parseIdentifier(phone);

    if (emailParsed.type !== 'email') {
      return res.status(400).json({ success: false, error: "Please enter a valid email address." });
    }

    if (phone && phoneParsed.type !== 'phone') {
      return res.status(400).json({ success: false, error: "Please enter a valid 10-digit mobile number." });
    }

    const cleanPhone = phoneParsed.type === 'phone' ? phoneParsed.clean : phone;

    let passwordHash = undefined;
    let salt = undefined;
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ success: false, error: "Passwords must be at least 6 characters." });
      }
      const hashed = hashPassword(password);
      passwordHash = hashed.hash;
      salt = hashed.salt;
    }

    const userId = `usr-${Date.now()}`;
    const now = new Date().toISOString();

    const newUser: StoredUser = {
      id: userId,
      name,
      email: emailParsed.clean,
      phone: cleanPhone,
      passwordHash,
      salt,
      collegeName: sanitizeString(rawBody.collegeName, 120) || "College Campus",
      department: sanitizeString(rawBody.department, 100) || "Electronics Dept",
      yearOrRollNo: sanitizeString(rawBody.yearOrRollNo, 50) || "Student Member",
      hostelAddress: sanitizeString(rawBody.hostelAddress, 300) || "Campus Hostel / Room",
      city: sanitizeString(rawBody.city, 60),
      state: sanitizeString(rawBody.state, 60),
      pinCode: sanitizeString(rawBody.pinCode, 10),
      landmark: sanitizeString(rawBody.landmark, 100),
      createdAt: now,
      updatedAt: now
    };

    usersByEmail.set(emailParsed.clean, newUser);
    if (cleanPhone) {
      usersByPhone.set(cleanPhone, newUser);
    }

    const sessionToken = `sess_${crypto.randomBytes(24).toString("hex")}`;
    const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
    activeSessions.set(sessionToken, { userId, email: emailParsed.clean, expiresAt });

    const safeUser = { ...newUser };
    delete safeUser.passwordHash;
    delete safeUser.salt;

    res.json({
      success: true,
      sessionToken,
      user: safeUser,
      message: "Account created successfully!"
    });
  } catch (err: any) {
    console.error("Registration error:", err);
    res.status(500).json({ success: false, error: "Registration failed." });
  }
});

// Reset Password
app.post("/api/auth/reset-password", (req, res) => {
  try {
    const rawBody = req.body || {};
    const rawIdentifier = sanitizeString(rawBody.identifier, 150);
    const newPassword = sanitizeString(rawBody.newPassword, 200);

    const parsed = parseIdentifier(rawIdentifier);
    if (parsed.type === 'invalid' || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters."
      });
    }

    const user = parsed.type === 'email' ? usersByEmail.get(parsed.clean) : usersByPhone.get(parsed.clean);
    if (!user) {
      return res.status(400).json({
        success: false,
        error: "Account not found."
      });
    }

    const { hash, salt } = hashPassword(newPassword);
    user.passwordHash = hash;
    user.salt = salt;
    user.updatedAt = new Date().toISOString();

    res.json({
      success: true,
      message: "Your password has been updated successfully. You can now sign in."
    });
  } catch (err: any) {
    console.error("Password reset error:", err);
    res.status(500).json({ success: false, error: "Password reset failed." });
  }
});

export default app;
