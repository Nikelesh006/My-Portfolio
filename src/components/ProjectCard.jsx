import { ArrowUpRight } from 'lucide-react';
import ProjectImage from './ProjectImage';
import { renderRichWords } from '../utils/renderRich';

function getDomainLabel(liveUrl) {
  if (!liveUrl) return 'private project';
  try {
    return new URL(liveUrl).hostname;
  } catch {
    return liveUrl;
  }
}

export default function ProjectCard({
  project,
  index,
  total,
  cardRef,
  tiltRef,
  glareRef,
  onOpenDetails,
  onFocusCard,
  onTiltMove,
  onTiltLeave,
  style,
  className = '',
  isListMode = false
}) {
  const indexStr = String(index + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');
  const domainLabel = getDomainLabel(project.links?.live);
  const titleId = `project-card-title-${project.id}`;

  return (
    <article
      ref={cardRef}
      aria-labelledby={titleId}
      style={{
        '--accent': project.accent,
        ...style
      }}
      data-project-index={index}
      onFocusCapture={onFocusCard ? () => onFocusCard(index) : undefined}
      onMouseMove={onTiltMove ? (e) => onTiltMove(index, e) : undefined}
      onMouseLeave={onTiltLeave ? () => onTiltLeave(index) : undefined}
      className={`project-card glass-surface select-none ${className}`}
    >
      {/* Top 2px uniform cool-white lighting line */}
      <span
        className="absolute top-0 left-[22px] right-[22px] h-[2px] rounded-b-full pointer-events-none z-[2]"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.55)' }}
        aria-hidden="true"
      />

      {/* Inner cursor-tilt wrapper */}
      <div
        ref={tiltRef}
        className="relative z-[1] p-[10px] sm:p-[14px] flex flex-col gap-2.5 sm:gap-3"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Soft glare layer for active card cursor tilt */}
        {!isListMode && (
          <div
            ref={glareRef}
            className="pointer-events-none absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-200 z-[3]"
            aria-hidden="true"
          />
        )}

        {/* Thin browser-bar strip + 16:10 screenshot area */}
        <div className="rounded-[14px] overflow-hidden border border-white/10 bg-black/30">
          <div className="h-6 px-3 flex items-center gap-2 border-b border-white/10 bg-white/[0.06]">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-[#a3abbd]/50" />
              <span className="w-2 h-2 rounded-full bg-[#a3abbd]/50" />
              <span className="w-2 h-2 rounded-full bg-[#a3abbd]/50" />
            </div>
            <span className="font-mono text-[11px] text-[#a3abbd] truncate">
              {domainLabel}
            </span>
          </div>

          <div className="relative w-full aspect-[16/10] overflow-hidden bg-[#0a0d18]">
            <ProjectImage
              src={project.image}
              alt={`${project.title} project screenshot`}
              title={project.title}
              accent={project.accent}
              focus={project.focus || 'center top'}
              fit="cover"
              eager={index < 2}
              roundedClass="rounded-none"
              showBorder={false}
            />
          </div>
        </div>

        {/* Meta row: kind label + index */}
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="font-mono text-[11px] sm:text-xs uppercase tracking-wider text-[#a3abbd] truncate">
            {project.kind}
          </span>
          <span className="font-mono text-[11px] sm:text-xs font-medium shrink-0 text-[#d4d8e2]">
            {indexStr} / {totalStr}
          </span>
        </div>

        {/* Title */}
        <h3
          id={titleId}
          className="px-1 font-bold tracking-tight text-[#f4f5f8] leading-tight"
          style={{ fontSize: 'clamp(20px, 2.2vw, 34px)' }}
        >
          {project.title}
        </h3>

        {/* One-line summary */}
        <p className="px-1 project-card-body">{renderRichWords(project.summary)}</p>

        {/* Tag chips */}
        {project.tags?.length > 0 && (
          <div className="px-1 flex flex-wrap gap-1.5" aria-label="Technologies used">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-white/[0.06] border border-white/[0.14] text-[#dfe3ee]"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0 bg-white/70"
                  aria-hidden="true"
                />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Action buttons */}
        <div className="px-1 pt-1 flex items-center gap-2.5 flex-wrap">
          {project.links?.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 sm:py-2 rounded-full bg-white text-[#05060a] text-xs sm:text-sm font-semibold hover:bg-neutral-200 transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <span>View live</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            onClick={(e) => onOpenDetails?.(project, e.currentTarget)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 sm:py-2 rounded-full border border-white/30 text-[#f4f5f8] text-xs sm:text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
