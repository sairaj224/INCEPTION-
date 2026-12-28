import React, { useState } from 'react';
import { Award, CheckCircle2, ChevronRight, HelpCircle, Zap, Cpu, Activity, Layers, Radio, Wifi, BookOpen, Sparkles, Check, ArrowRight, Play, Clock } from 'lucide-react';
import { LearningPathStage, VideoLesson } from '../../types';
import { LEARNING_PATH_STAGES } from '../../data/learningPathData';

interface LearningPathViewProps {
  onOpenVideoModal?: (video: VideoLesson) => void;
}

export const LearningPathView: React.FC<LearningPathViewProps> = ({ onOpenVideoModal }) => {
  const [activeStageId, setActiveStageId] = useState<string>(LEARNING_PATH_STAGES[0].id);
  const [completedStages, setCompletedStages] = useState<Record<string, boolean>>({
    'stage-1-basics': true,
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number | null>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  const activeStage = LEARNING_PATH_STAGES.find((s) => s.id === activeStageId) || LEARNING_PATH_STAGES[0];

  const handleSelectQuizOption = (stageId: string, optionIndex: number) => {
    if (quizSubmitted[stageId]) return;
    setQuizAnswers((prev) => ({ ...prev, [stageId]: optionIndex }));
  };

  const handleSubmitQuiz = (stage: LearningPathStage) => {
    const chosenIndex = quizAnswers[stage.id];
    if (chosenIndex === undefined || chosenIndex === null) return;
    
    setQuizSubmitted((prev) => ({ ...prev, [stage.id]: true }));
    if (chosenIndex === stage.quiz.correctIndex) {
      setCompletedStages((prev) => ({ ...prev, [stage.id]: true }));
    }
  };

  const getStageIcon = (stageNumber: number) => {
    switch (stageNumber) {
      case 1: return Zap;
      case 2: return Cpu;
      case 3: return Activity;
      case 4: return Layers;
      case 5: return Radio;
      case 6: return Wifi;
      case 7: return Award;
      default: return BookOpen;
    }
  };

  const completedCount = Object.values(completedStages).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / LEARNING_PATH_STAGES.length) * 100);

  return (
    <div className="space-y-6">
      
      {/* Top Hero Banner */}
      <div className="rounded-2xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 p-6 sm:p-8 text-zinc-900 dark:text-zinc-100 space-y-5 tactile-surface">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-mono text-[11px] uppercase tracking-wider font-semibold">
              <Award className="w-3.5 h-3.5" />
              <span>7-Stage Engineering Curriculum</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              From Circuit Basics to Production IoT Systems
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Structured roadmap covering fundamentals, components, sensors, microcontrollers, communication protocols, cloud IoT, and full project builds. Pass each quiz to earn stage badges.
            </p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 text-center shrink-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Completion</div>
            <div className="text-2xl font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">{progressPercent}%</div>
            <div className="text-[10px] font-mono text-zinc-500 tabular-nums">{completedCount}/{LEARNING_PATH_STAGES.length} mastered</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="w-full h-2.5 bg-zinc-200 dark:bg-zinc-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* 7-Stage Interactive Progression Timeline */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {LEARNING_PATH_STAGES.map((stage) => {
          const Icon = getStageIcon(stage.stageNumber);
          const isSelected = stage.id === activeStage.id;
          const isDone = completedStages[stage.id];

          return (
            <button
              key={stage.id}
              onClick={() => setActiveStageId(stage.id)}
              className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between space-y-2.5 cursor-pointer ${
                isSelected
                  ? 'bg-white dark:bg-[#141923] border-amber-500 dark:border-amber-400 text-zinc-900 dark:text-white shadow-md ring-1 ring-amber-500/20'
                  : isDone
                  ? 'bg-white dark:bg-[#10131a] border-emerald-500/40 text-zinc-800 dark:text-zinc-200 hover:border-emerald-500/60'
                  : 'bg-white/80 dark:bg-[#10131a] border-zinc-200 dark:border-zinc-800/90 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono font-bold ${
                  isSelected
                    ? 'bg-amber-400 text-zinc-950'
                    : isDone
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400'
                }`}>
                  {stage.stageNumber}
                </span>
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <span className="text-[10px] text-zinc-400 font-mono tabular-nums">{stage.estimatedMinutes}m</span>
                )}
              </div>
              <div className="min-w-0">
                <h4 className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 truncate font-mono uppercase tracking-wider">{stage.badgeName}</h4>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate block mt-0.5">{stage.title.split('. ')[1]}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Stage Detailed Master Content */}
      <div className="rounded-2xl bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 p-6 sm:p-8 space-y-6 text-zinc-800 dark:text-zinc-200 tactile-surface">
        
        {/* Stage Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2 font-mono">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider">
                STAGE {activeStage.stageNumber} OF {LEARNING_PATH_STAGES.length}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 inline-flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{activeStage.estimatedMinutes} mins</span>
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
              {activeStage.title}
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              {activeStage.shortSummary}
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-zinc-50 dark:bg-[#090b10] px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 shrink-0">
            <Award className="w-6 h-6 text-amber-500 shrink-0" />
            <div className="text-left font-mono">
              <span className="text-[10px] uppercase text-zinc-500 font-bold block">Stage Reward</span>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">{activeStage.badgeName} Badge</span>
            </div>
          </div>
        </div>

        {/* Learning Objectives */}
        <div className="space-y-2.5">
          <h4 className="font-mono font-semibold text-zinc-500 dark:text-zinc-400 text-[11px] uppercase tracking-wider">
            Key Learning Outcomes
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {activeStage.learningObjectives.map((obj, i) => (
              <div key={i} className="flex items-center space-x-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{obj}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Core Concepts Breakdown */}
        <div className="space-y-4 pt-2">
          <h4 className="font-mono font-semibold text-zinc-500 dark:text-zinc-400 text-[11px] uppercase tracking-wider">
            In-Depth Engineering Concepts
          </h4>

          <div className="space-y-4">
            {activeStage.keyConcepts.map((concept, i) => (
              <div key={i} className="p-5 rounded-xl bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 space-y-3">
                <h5 className="font-bold text-amber-600 dark:text-amber-400 text-sm">
                  {i + 1}. {concept.heading}
                </h5>
                <p className="text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                  {concept.explanation}
                </p>
                <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-zinc-700 dark:text-zinc-200 text-xs flex items-start space-x-2.5">
                  <Sparkles className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong className="text-emerald-700 dark:text-emerald-300 font-mono uppercase text-[11px]">Practical Rule:</strong> {concept.practicalTakeaway}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Video Tutorial for this stage */}
        {activeStage.videos && activeStage.videos.length > 0 && (
          <div className="space-y-3 pt-2">
            <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider flex items-center space-x-2">
              <Play className="w-4 h-4 text-amber-600 dark:text-amber-400 fill-amber-400" />
              <span>Recommended Video Lesson for Stage {activeStage.stageNumber}</span>
            </h4>

            <div className="space-y-2">
              {activeStage.videos.map((vid) => (
                <div
                  key={vid.id}
                  className="p-4 sm:p-5 rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded-sm bg-white dark:bg-[#0e1118] text-amber-600 dark:text-amber-400 border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono font-bold uppercase tracking-wider">
                        {vid.category}
                      </span>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-zinc-500 dark:text-zinc-400" />
                        <span>{vid.duration}</span>
                      </span>
                    </div>
                    <h5 className="font-bold text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm">{vid.title}</h5>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">{vid.summary}</p>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                      Channel: <span className="text-zinc-800 dark:text-zinc-200">{vid.channel}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenVideoModal && onOpenVideoModal(vid)}
                    className="px-4 py-2 rounded-sm bg-amber-400 hover:bg-amber-300 text-zinc-950 font-mono text-xs uppercase tracking-wider font-bold flex items-center space-x-2 shrink-0 transition-all cursor-pointer shadow-xs active:scale-98"
                  >
                    <Play className="w-4 h-4 fill-neutral-950" />
                    <span>Watch Lesson</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Knowledge Check Quiz */}
        <div className="rounded-md bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
          <div className="flex items-center space-x-2">
            <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h4 className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider">
              Stage Knowledge Check Quiz
            </h4>
          </div>

          <p className="text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-200 font-sans">
            {activeStage.quiz.question}
          </p>

          {/* Options */}
          <div className="space-y-2">
            {activeStage.quiz.options.map((opt, optIdx) => {
              const isSelected = quizAnswers[activeStage.id] === optIdx;
              const isSubmitted = quizSubmitted[activeStage.id];
              const isCorrect = optIdx === activeStage.quiz.correctIndex;

              let btnStyle = 'bg-white dark:bg-[#10131a] hover:bg-zinc-200 dark:hover:bg-[#141821] border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300';
              if (isSubmitted) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-950/40 border-emerald-500 text-emerald-300 font-bold';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-950/40 border-rose-500 text-rose-300';
                }
              } else if (isSelected) {
                btnStyle = 'bg-zinc-200 dark:bg-[#141821] border-amber-400 text-zinc-900 dark:text-zinc-100 font-bold';
              }

              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelectQuizOption(activeStage.id, optIdx)}
                  disabled={isSubmitted}
                  className={`w-full text-left p-3 rounded-sm border text-xs font-sans transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {isSubmitted && isCorrect && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                </button>
              );
            })}
          </div>

          {/* Submit / Result Action */}
          {!quizSubmitted[activeStage.id] ? (
            <button
              onClick={() => handleSubmitQuiz(activeStage)}
              disabled={quizAnswers[activeStage.id] === undefined || quizAnswers[activeStage.id] === null}
              className="w-full sm:w-auto px-5 py-2.5 rounded-sm bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-zinc-950 font-mono text-xs uppercase tracking-wider font-bold shadow-xs transition-all cursor-pointer"
            >
              Submit Answer & Unlock Stage
            </button>
          ) : (
            <div className="p-3 rounded-sm bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">Explanation:</span>
              <p className="text-zinc-600 dark:text-zinc-300 text-[11px] leading-relaxed font-sans">
                {activeStage.quiz.explanation}
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
