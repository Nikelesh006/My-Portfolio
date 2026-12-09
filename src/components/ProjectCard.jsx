import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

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
  const [imgFailed, setImgFailed] = useState(false);

  const indexStr = String(index + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');
  const domainLabel = getDomainLabel(project.links?.live);

  return (
    <article
      ref={cardRef}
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
      {/* Top 2px lighting line */}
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
            {!imgFailed && project.image ? (
              <img
                src={project.image}
                alt={`${project.title} preview`}
                loading={index < 2 ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover block"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center relative"
                style={{
                  background: `linear-gradient(135deg, ${project.accent} 0%, color-mix(in srgb, ${project.accent} 30%, #05060a) 100%)`
                }}
              >
                <span
                  className="font-bold tracking-tight text-white/60 select-none"
                  style={{ fontSize: 'clamp(48px, 6vw, 88px)' }}
                  aria-hidden="true"
                >
                  {project.title.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Metadata + Content */}
        <div className="px-1.5 pb-1 flex flex-col gap-1.5 sm:gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[12px] uppercase tracking-wider text-[#a3abbd] truncate">
              {project.kind}
            </span>
            <span
              className="font-mono text-[12px] font-semibold shrink-0"
              style={{ color: project.accent }}
            >
              {indexStr} / {totalStr}
            </span>
          </div>

          <h3
            className="font-bold tracking-tight text-[#f4f5f8] leading-tight"
            style={{ fontSize: 'clamp(22px, 2.6vw, 38px)' }}
          >
            {project.title}
          </h3>

          <p className="text-[13.5px] sm:text-[15px] text-[#a3abbd] leading-snug line-clamp-2">
            {project.summary}
          </p>

          {project.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.14] font-mono text-[12px] text-[#dfe3ee]"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: project.accent }}
                    aria-hidden="true"
                  />
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
            {project.links?.live && (
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 sm:py-2 rounded-full bg-white text-[#05060a] text-xs sm:text-sm font-semibold hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                <span>View live</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={(e) => onOpenDetails(project, e.currentTarget)}
              className="inline-flex items-center justify-center px-4 py-1.5 sm:py-2 rounded-full border border-white/30 bg-transparent text-[#f4f5f8] text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer"
            >
              Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
