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
      className="group relative bg-[#121212] border border-neutral-800 hover:border-neutral-700 rounded-lg overflow-hidden transition-all duration-150 flex flex-col cursor-pointer text-neutral-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
    >
      {/* Visual Media Viewport */}
      <div className="relative h-44 w-full overflow-hidden bg-neutral-900 border-b border-neutral-800/80">
        <OptimizedImage
          src={project.heroImage}
          alt={project.title}
          className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 group-hover:scale-102 transition-all duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-transparent opacity-70" />

        {/* Change Photo Overlay Button */}
        {onChangePhoto && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsModalOpen(true);
            }}
            className="absolute bottom-2.5 left-2.5 px-2 py-1 rounded-sm bg-[#0a0a0a]/90 hover:bg-[#0a0a0a] text-neutral-300 font-mono text-[10px] uppercase tracking-wider border border-neutral-700/80 flex items-center space-x-1.5 z-10 transition-colors"
            title="Change Project Photo"
          >
            <ImageIcon className="w-3 h-3 text-amber-400" />
            <span>Photo</span>
          </button>
        )}

        {/* Bookmark Trigger */}
        {onToggleWatchlist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(project.id);
            }}
            className={`absolute top-2.5 right-2.5 p-1.5 rounded-sm transition-all z-10 border ${
              isWatched
                ? 'bg-amber-400 text-neutral-950 border-amber-300'
                : 'bg-[#0a0a0a]/80 text-neutral-400 hover:text-neutral-100 border-neutral-800 hover:border-neutral-700'
            }`}
            title={isWatched ? 'Remove from Watchlist' : 'Add to Watchlist'}
          >
            <Heart className={`w-3.5 h-3.5 ${isWatched ? 'fill-neutral-950' : ''}`} />
          </button>
        )}

        {/* Price Tag Overlay at Bottom Right */}
        <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-sm bg-[#0a0a0a]/90 border border-neutral-800 text-neutral-100 font-mono text-xs font-semibold tabular-nums">
          ₹{project.estimatedBudget.toLocaleString('en-IN')}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Zero-Pill Unboxed Metadata Header */}
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-neutral-400">
            <span>{project.domain}</span>
            <span className="text-neutral-600">/</span>
            <span
              className={
                project.difficulty === 'Beginner'
                  ? 'text-emerald-400'
                  : project.difficulty === 'Intermediate'
                  ? 'text-amber-400'
                  : 'text-neutral-300'
              }
            >
              {project.difficulty}
            </span>
            <span className="text-neutral-600">·</span>
            <span className="tabular-nums">{project.estimatedHours}h build</span>
          </div>

          <h3 className="text-base font-bold text-neutral-100 group-hover:text-amber-400 transition-colors line-clamp-1 tracking-tight">
            {project.title}
          </h3>

          <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
            {project.subtitle}
          </p>
        </div>

        {/* Technical BOM Specs Strip */}
        <div className="flex items-center justify-between text-[11px] py-2 border-t border-neutral-800/80 text-neutral-400 font-mono">
          <div className="flex items-center space-x-1.5">
            <Layers className="w-3.5 h-3.5 text-neutral-500" />
            <span className="tabular-nums">{totalBomProducts} BOM components</span>
          </div>
          <div className="flex items-center space-x-1.5 text-neutral-500">
            <Clock className="w-3.5 h-3.5" />
            <span className="tabular-nums">{project.quiz.length} verified steps</span>
          </div>
        </div>

        {/* Owned Items Discount Callout */}
        {ownedProductsCount > 0 && (
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-sm bg-neutral-900 border border-neutral-800 text-[11px] font-mono">
            <span className="text-amber-400 tabular-nums">{ownedProductsCount} parts owned in lab</span>
            <span className="text-neutral-400 uppercase text-[10px] tracking-wider">Deducted</span>
          </div>
        )}

        {/* Bottom Action Line */}
        <div className="flex items-center justify-between pt-1 font-mono text-xs">
          <span className="text-neutral-500 text-[11px]">
            ID: <span className="text-neutral-400">{project.id.slice(0, 10)}</span>
          </span>
          <div className="flex items-center space-x-1 text-amber-400 group-hover:translate-x-0.5 transition-transform font-medium">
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
