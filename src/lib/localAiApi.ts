import { Product, Project } from '../types';
import {
  runLocalAiChat,
  LocalAiChatResponse,
  OllamaStatus,
} from './localAiEngine';

export type { LocalAiChatResponse, CalcMetric as LocalAiCalcMetric } from './localAiEngine';

export interface LocalAiStatus {
  localEngine: {
    available: boolean;
    name: string;
    mode: 'server' | 'browser';
    features: string[];
  };
  ollama: OllamaStatus;
  timestamp: string;
}

const DEFAULT_FEATURES = [
  'Live catalog & project search',
  'LED resistor calculator',
  'Voltage divider calculator',
  'Linear regulator thermal check',
  "Ohm's law & battery runtime",
  '3.3V / 5V safety warnings',
];

function buildBrowserFallbackStatus(ollamaUrl?: string): LocalAiStatus {
  return {
    localEngine: {
      available: true,
      name: 'Inception Local Engine (In-Browser)',
      mode: 'browser',
      features: DEFAULT_FEATURES,
    },
    ollama: {
      available: false,
      baseUrl: ollamaUrl || 'http://127.0.0.1:11434',
      models: [],
      recommendedModel: null,
      error: 'No local backend detected — running fully in browser',
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * Probes the backend /api/local-ai/status if hosted with Express/Vercel.
 * Gracefully falls back to in-browser mode on static hosts (Firebase Hosting, Netlify, offline).
 */
export async function fetchLocalAiStatus(ollamaUrl?: string): Promise<LocalAiStatus> {
  const qs = ollamaUrl ? `?ollamaUrl=${encodeURIComponent(ollamaUrl)}` : '';
  try {
    const res = await fetch(`/api/local-ai/status${qs}`);
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return buildBrowserFallbackStatus(ollamaUrl);
    }
    const data = await res.json();
    if (!data?.localEngine) return buildBrowserFallbackStatus(ollamaUrl);
    return {
      ...data,
      localEngine: {
        ...data.localEngine,
        mode: 'server',
      },
    };
  } catch {
    return buildBrowserFallbackStatus(ollamaUrl);
  }
}

/**
 * Runs Local AI chat:
 * - When `enginePreference === 'local'`, runs 100% inside the browser (0ms network, works offline).
 * - Otherwise tries `/api/local-ai/chat` (for server-side Ollama when available),
 *   and seamlessly falls back to running the exact same engine in the browser
 *   on static hosts (Firebase Hosting, Netlify, GitHub Pages) or offline.
 */
export async function sendLocalAiMessage(params: {
  message: string;
  products: Product[];
  projects: Project[];
  ownedProductIds: Set<string>;
  budget?: number;
  enginePreference?: 'auto' | 'local' | 'ollama';
  ollamaUrl?: string;
  ollamaModel?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<LocalAiChatResponse> {
  const payload = {
    message: params.message,
    products: params.products.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      inStock: p.inStock,
      description: p.description,
      specs: p.specs,
    })),
    projects: params.projects.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      difficulty: p.difficulty,
      estimatedBudget: p.estimatedBudget,
      estimatedHours: p.estimatedHours,
      domain: p.domain,
      bomProductIds: p.bom.map((b) => b.productId),
    })),
    ownedProductIds: Array.from(params.ownedProductIds),
    budget: params.budget,
    enginePreference: params.enginePreference || 'auto',
    ollamaUrl: params.ollamaUrl,
    ollamaModel: params.ollamaModel,
    history: params.history || [],
  };

  // Pure in-browser fast path (zero network request)
  if (payload.enginePreference === 'local') {
    return runLocalAiChat(payload, {
      skipOllama: true,
      engineLabelOverride: 'Inception Local Engine (In-Browser)',
    });
  }

  // Try backend first (supports server-side Ollama on Node/self-hosted deployments)
  try {
    const res = await fetch('/api/local-ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      return (await res.json()) as LocalAiChatResponse;
    }
  } catch {
    // Fall through to in-browser engine below
  }

  // Seamless static-host / offline fallback
  return runLocalAiChat(payload, {
    skipOllama: true,
    engineLabelOverride: 'Inception Local Engine (In-Browser)',
  });
}
