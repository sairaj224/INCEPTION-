import React, { useState } from 'react';
import { Project } from '../types';
import { ArrowRight, Layers, Clock, Heart, Image as ImageIcon } from 'lucide-react';
import { OptimizedImage } from './OptimizedImage';
import { ImageChangeModal } from './ImageChangeModal';

interface ProjectCardProps {
  project: Project;
  onSelectProject: (project: Project) => void;
  ownedProductsCount: number;
  isWatched?: boolean;
  onToggleWatchlist?: (projectId: string) => void;
  onChangePhoto?: (projectId: string, newPhotoUrl: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onSelectProject,
  ownedProductsCount,
  isWatched = false,
  onToggleWatchlist,
  onChangePhoto,
}) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const totalBomProducts = project.bom.length;

  return (
    <div
      onClick={() => onSelectProject(project)}
      className="group relative bg-white dark:bg-[#10131a] border border-zinc-200 dark:border-zinc-800/90 hover:border-amber-500/50 dark:hover:border-amber-400/40 rounded-xl overflow-hidden transition-all duration-200 flex flex-col cursor-pointer tactile-surface hover:-translate-y-0.5 hover:shadow-lg"
    >
      {/* Visual Media Viewport */}
      <div className="relative h-44 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800/80">
        <OptimizedImage
          src={project.heroImage}
          alt={project.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

        {/* Change Photo Overlay Button */}
        {onChangePhoto && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsModalOpen(true);
            }}
            className="absolute bottom-2.5 left-2.5 px-2 py-1 rounded-md bg-black/75 hover:bg-black text-zinc-100 font-mono text-[10px] uppercase tracking-wider border border-white/15 flex items-center space-x-1.5 z-10 transition-colors cursor-pointer"
            title="Change Project Photo"
          >
            <ImageIcon className="w-3 h-3 text-amber-400" />
            <span>Photo</span>
          </button>
        )}

        {/* Difficulty Badge */}
        <span
          className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold uppercase tracking-wider border backdrop-blur ${
            project.difficulty === 'Beginner'
              ? 'bg-emerald-950/75 text-emerald-300 border-emerald-500/40'
              : project.difficulty === 'Intermediate'
              ? 'bg-amber-950/75 text-amber-300 border-amber-500/40'
              : 'bg-zinc-900/80 text-zinc-200 border-zinc-600/60'
          }`}
        >
          {project.difficulty}
        </span>

        {/* Bookmark Trigger */}
        {onToggleWatchlist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(project.id);
            }}
            className={`absolute top-2.5 right-2.5 p-1.5 rounded-md transition-all z-10 border cursor-pointer backdrop-blur ${
              isWatched
                ? 'bg-amber-400 text-zinc-950 border-amber-300'
                : 'bg-black/60 text-zinc-200 hover:text-white border-white/15'
            }`}
            title={isWatched ? 'Remove from Watchlist' : 'Add to Watchlist'}
          >
            <Heart className={`w-3.5 h-3.5 ${isWatched ? 'fill-zinc-950' : ''}`} />
          </button>
        )}

        {/* Price Tag Overlay at Bottom Right */}
        <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur border border-white/15 text-white font-mono text-xs font-bold tabular-nums">
          ₹{project.estimatedBudget.toLocaleString('en-IN')}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <span className="text-amber-600 dark:text-amber-400 font-semibold">{project.domain}</span>
            <span>·</span>
            <span className="tabular-nums">{project.estimatedHours}h build</span>
          </div>

          <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1 tracking-tight">
            {project.title}
          </h3>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {project.subtitle}
          </p>
        </div>

        {/* Technical BOM Specs Strip */}
        <div className="flex items-center justify-between text-[11px] py-2 border-t border-zinc-200 dark:border-zinc-800/80 text-zinc-500 dark:text-zinc-400 font-mono">
          <div className="flex items-center space-x-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span className="tabular-nums">{totalBomProducts} BOM parts</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span className="tabular-nums">{project.quiz.length} checks</span>
          </div>
        </div>

        {/* Owned Items Discount Callout */}
        {ownedProductsCount > 0 && (
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-mono">
            <span className="text-emerald-700 dark:text-emerald-300 font-semibold tabular-nums">
              {ownedProductsCount} owned in your lab
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 uppercase text-[10px] tracking-wider">
              Deducted
            </span>
          </div>
        )}

        {/* Bottom Action Line */}
        <div className="flex items-center justify-between pt-1 font-mono text-xs">
          <span className="text-zinc-400 dark:text-zinc-500 text-[10px]">
            {project.id.slice(0, 14)}
          </span>
          <div className="flex items-center space-x-1 text-amber-600 dark:text-amber-400 group-hover:translate-x-0.5 transition-transform font-semibold">
            <span>View Blueprint</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Image Change Modal */}
      {isModalOpen && onChangePhoto && (
        <ImageChangeModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={`Update Schematic Asset: ${project.title}`}
          currentImageUrl={project.heroImage}
          onSaveImage={(newUrl) => {
            onChangePhoto(project.id, newUrl);
            setIsModalOpen(false);
          }}
        />
      )}
    </div>
  );
};
