import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Send,
  Loader2,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  Info,
  HelpCircle,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';
import { ComponentAIQueryResponse, VerifiedComponent } from '../../types';

interface ComponentAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuestion?: string;
  activeComponentContext?: VerifiedComponent | null;
  onSelectComponentByName?: (nameOrPart: string) => void;
}

export const ComponentAssistantDrawer: React.FC<ComponentAssistantDrawerProps> = ({
  isOpen,
  onClose,
  initialQuestion = '',
  activeComponentContext = null,
  onSelectComponentByName,
}) => {
  const [question, setQuestion] = useState(initialQuestion);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ComponentAIQueryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sampleQuestions = [
    "How does the LM358 work?",
    "What is the difference between ESP32 and ESP8266?",
    "How do I connect a DHT22 to Arduino?",
    "Which sensor is suitable for detecting soil moisture?",
    "Explain the pinout of the L298N motor driver.",
    "Suggest components for an IoT project under ₹1,000.",
    "Why is my circuit overheating?",
    "Compare LM7805 vs LM2596 switching regulator.",
  ];

  const handleSubmit = async (queryText?: string) => {
    const q = (queryText || question).trim();
    if (!q) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/component-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          componentContext: activeComponentContext
            ? `${activeComponentContext.name} (${activeComponentContext.manufacturerPartNumber})`
            : undefined,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data = await res.json();
      setResponse(data);
    } catch (err: any) {
      console.error('Failed to query component assistant:', err);
      setError('Unable to fetch AI technical response. Ensure your internet connection is active.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end animate-fadeIn">
      <div 
        className="w-full max-w-xl bg-[#121212] border-l border-neutral-800 h-full flex flex-col shadow-2xl text-neutral-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 bg-[#0a0a0a] border-b border-neutral-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-sm bg-neutral-900 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-sm text-white tracking-tight">
                  Component AI Engineer
                </h3>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded-sm">
                  Datasheet Grounded
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 font-sans">
                Authoritative technical Q&A with verified specifications & source citations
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

        {/* Active Context Banner if any */}
        {activeComponentContext && (
          <div className="px-4 py-2 bg-amber-400/10 border-b border-amber-400/20 flex items-center justify-between text-xs font-mono text-amber-300 shrink-0">
            <div className="flex items-center space-x-1.5 truncate">
              <Cpu className="w-3.5 h-3.5 shrink-0" />
              <span>Inspecting: <strong className="text-white">{activeComponentContext.name}</strong> ({activeComponentContext.manufacturerPartNumber})</span>
            </div>
          </div>
        )}

        {/* Scrollable Conversation Content */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5 text-xs sm:text-sm font-sans">
          
          {/* Quick Prompts Carousel/Grid */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 font-bold flex items-center space-x-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Explore Verified Technical Questions</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuestion(q);
                    handleSubmit(q);
                  }}
                  className="p-2 text-left rounded-sm bg-[#0a0a0a] hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white font-mono text-[11px] leading-tight transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Loading Indicator */}
          {loading && (
            <div className="p-6 rounded-md bg-[#0a0a0a] border border-neutral-800 flex flex-col items-center justify-center space-y-2 text-center animate-pulse">
              <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
              <div className="font-mono text-xs text-neutral-300">
                Retrieving official manufacturer datasheets & cross-referencing parameters...
              </div>
              <p className="text-[11px] text-neutral-500 font-sans">
                Validating recommended operating conditions against absolute maximum ratings
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-3.5 rounded-md bg-rose-950/20 border border-rose-600/30 text-rose-300 text-xs flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Answer Card */}
          {response && !loading && (
            <div className="space-y-4 animate-fadeIn">
              
              {/* Main Technical Answer */}
              <div className="p-4 rounded-md bg-[#0a0a0a] border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                    <span>Verified Technical Guidance</span>
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">
                    Engineered Response
                  </span>
                </div>

                <div className="text-neutral-200 leading-relaxed font-sans whitespace-pre-line text-xs sm:text-sm">
                  {response.answer}
                </div>
              </div>

              {/* Verified Specs Table */}
              {response.verifiedSpecs && Object.keys(response.verifiedSpecs).length > 0 && (
                <div className="p-3.5 rounded-md bg-[#0a0a0a] border border-neutral-800 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider font-bold text-amber-400 flex items-center space-x-1.5">
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Verified Parameter Summary</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 font-mono text-xs">
                    {Object.entries(response.verifiedSpecs).map(([key, val], idx) => (
                      <div key={idx} className="p-2 bg-neutral-900 rounded border border-neutral-800 flex items-center justify-between">
                        <span className="text-neutral-400">{key}:</span>
                        <strong className="text-white text-right ml-2">{val}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Operating Conditions vs Absolute Max */}
              {response.operatingConditionsVsAbsoluteMax && (
                <div className="p-3.5 rounded-md bg-amber-950/20 border border-amber-600/30 space-y-2 text-xs">
                  <div className="text-[11px] font-mono uppercase tracking-wider font-bold text-amber-400 flex items-center space-x-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Safe Operation vs. Absolute Maximum Ratings</span>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-neutral-300">
                      <strong className="text-emerald-400 font-mono">Recommended: </strong>
                      {response.operatingConditionsVsAbsoluteMax.recommended}
                    </p>
                    <p className="text-neutral-300">
                      <strong className="text-rose-400 font-mono">Absolute Max: </strong>
                      {response.operatingConditionsVsAbsoluteMax.absoluteMax}
                    </p>
                  </div>
                </div>
              )}

              {/* Safety Warning */}
              {response.safetyWarning && (
                <div className="p-3 rounded-md bg-rose-950/20 border border-rose-600/30 text-xs text-rose-300 flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <div>
                    <strong className="font-mono text-[11px] uppercase block">Safety Warning:</strong>
                    <span>{response.safetyWarning}</span>
                  </div>
                </div>
              )}

              {/* Mentioned Components */}
              {response.referencedComponents && response.referencedComponents.length > 0 && (
                <div className="p-3 rounded-md bg-[#0a0a0a] border border-neutral-800 space-y-1.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                    Mentioned Components in Knowledge Base
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {response.referencedComponents.map((part, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSelectComponentByName && onSelectComponentByName(part)}
                        className="px-2 py-1 rounded-sm bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-amber-400 font-mono text-[11px] flex items-center space-x-1 cursor-pointer transition-colors"
                      >
                        <span>{part}</span>
                        <ArrowRight className="w-3 h-3 text-neutral-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Source Citations */}
              {response.sourceCitations && response.sourceCitations.length > 0 && (
                <div className="p-3.5 rounded-md bg-[#0a0a0a] border border-neutral-800 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider font-bold text-neutral-300">
                    Source Citations & Verified References
                  </div>
                  <div className="space-y-1.5">
                    {response.sourceCitations.map((src, idx) => (
                      <a
                        key={idx}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 flex items-center justify-between text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer"
                      >
                        <span className="truncate pr-2 font-mono text-[11px]">
                          {src.label}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Question Input Footer */}
        <div className="p-3 sm:p-4 bg-[#0a0a0a] border-t border-neutral-800 shrink-0 space-y-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about pins, op-amps, wiring, budgets..."
              className="flex-1 bg-neutral-900 border border-neutral-800 focus:border-amber-400 rounded-sm px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none font-sans"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="px-3 py-2 rounded-sm bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center space-x-1 cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>

          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500">
            <span>Powered by Datasheet Grounding</span>
            <span>Recommended vs Absolute Max Enforced</span>
          </div>
        </div>
      </div>
    </div>
  );
};
