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
      {/* Top 2px accent line */}
      <span
        className="absolute top-0 left-[22px] right-[22px] h-[2px] rounded-b-full pointer-events-none z-[2]"
        style={{ backgroundColor: project.accent }}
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
        <div className="rounded-[14px] overflow-hidden border border-black/[0.06] bg-white/80">
          <div className="h-6 px-3 flex items-center gap-2 border-b border-black/[0.06] bg-white/70">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-neutral-300" />
              <span className="w-2 h-2 rounded-full bg-neutral-300" />
              <span className="w-2 h-2 rounded-full bg-neutral-300" />
            </div>
            <span className="font-mono text-[11px] text-[#6b7280] truncate">
              {domainLabel}
            </span>
          </div>

          <div className="relative w-full aspect-[16/10] overflow-hidden bg-neutral-100">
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
                  background: `linear-gradient(135deg, color-mix(in srgb, ${project.accent} 24%, #ffffff) 0%, color-mix(in srgb, ${project.accent} 62%, #0f172a) 100%)`
                }}
              >
                <span
                  className="font-bold tracking-tight text-white/90 select-none"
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
            <span className="font-mono text-[12px] uppercase tracking-wider text-[#6b7280] truncate">
              {project.kind}
            </span>
            <span className="font-mono text-[12px] text-[#6b7280] shrink-0">
              {indexStr} / {totalStr}
            </span>
          </div>

          <h3
            className="font-bold tracking-tight text-[#0a0a0a] leading-tight"
            style={{ fontSize: 'clamp(22px, 2.6vw, 38px)' }}
          >
            {project.title}
          </h3>

          <p className="text-[13.5px] sm:text-[15px] text-[#4b5563] leading-snug line-clamp-2">
            {project.summary}
          </p>

          {project.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-white border border-[#e6e8ec] font-mono text-[12px] text-[#374151]"
                >
                  {tag}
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
                className="inline-flex items-center gap-1.5 px-4 py-1.5 sm:py-2 rounded-full bg-[#0a0a0a] text-white text-xs sm:text-sm font-semibold hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <span>View live</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={(e) => onOpenDetails(project, e.currentTarget)}
              className="inline-flex items-center justify-center px-4 py-1.5 sm:py-2 rounded-full border border-[#d4d8e0] bg-white/90 text-[#0a0a0a] text-xs sm:text-sm font-semibold hover:bg-white hover:border-[#0a0a0a] transition-colors cursor-pointer"
            >
              Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
