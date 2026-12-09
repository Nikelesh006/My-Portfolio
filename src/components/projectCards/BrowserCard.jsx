import { Lock } from 'lucide-react';
import ProjectImage from '../ProjectImage';
import { renderRichWords } from '../../utils/renderRich';
import { CardButtons, CardTags, getDomainLabel } from './CardMeta';

export default function BrowserCard({
  project,
  index,
  total,
  titleId,
  tiltRef,
  glareRef,
  onOpenDetails,
  isListMode = false
}) {
  const indexStr = String(index + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');
  const domainLabel = getDomainLabel(project.links?.live);

  return (
    <div
      ref={tiltRef}
      className="project-card-glass glass-surface relative w-full h-full flex flex-col overflow-hidden"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Top 2px accent line */}
      <span
        className="absolute top-0 left-[22px] right-[22px] h-[2px] rounded-b-full pointer-events-none z-[4]"
        style={{ backgroundColor: project.accent }}
        aria-hidden="true"
      />

      {/* Soft cursor glare */}
      {!isListMode && (
        <div
          ref={glareRef}
          className="pointer-events-none absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-200 z-[3]"
          aria-hidden="true"
        />
      )}

      <div className="relative z-[1] flex flex-col flex-1 min-h-0 p-3 sm:p-4 gap-2.5">
        {/* Browser chrome top bar + faint accent progress line */}
        <div className="shrink-0 rounded-[12px] overflow-hidden border border-white/10 bg-white/[0.04]">
          <div className="h-7 px-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-white/30" />
              <span className="w-2 h-2 rounded-full bg-white/30" />
              <span className="w-2 h-2 rounded-full bg-white/30" />
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/40 border border-white/10 max-w-[70%]">
              <Lock className="w-2.5 h-2.5 text-[#a3abbd] shrink-0" aria-hidden="true" />
              <span className="font-mono text-[11px] text-[#cfd4e2] truncate">{domainLabel}</span>
            </div>

            <span className="font-mono text-[11px] text-[#a3abbd] shrink-0 hidden sm:inline">
              {indexStr}/{totalStr}
            </span>
          </div>
          <div
            className="h-[1.5px] w-full opacity-50"
            style={{
              background: `linear-gradient(90deg, ${project.accent} 0%, color-mix(in srgb, ${project.accent} 35%, transparent) 72%, transparent 100%)`
            }}
            aria-hidden="true"
          />
        </div>

        {/* Flexing image frame */}
        <div className={`w-full flex-1 min-h-0 ${isListMode ? 'aspect-[16/10]' : 'min-h-[140px]'}`}>
          <ProjectImage
            src={project.image}
            alt={`${project.title} project screenshot`}
            title={project.title}
            accent={project.accent}
            focus={project.focus || 'center top'}
            fit={project.fit || 'auto'}
            eager={index < 2}
            roundedClass="rounded-[12px]"
          />
        </div>

        {/* Text block */}
        <div className="shrink-0 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] sm:text-xs uppercase tracking-wider text-[#a3abbd] truncate">
              {project.kind}
            </span>
            <span
              className="font-mono text-[11px] sm:text-xs font-medium shrink-0"
              style={{ color: project.accent }}
            >
              {indexStr} / {totalStr}
            </span>
          </div>

          <h3 id={titleId} className="project-card-title">
            {project.title}
          </h3>

          <p className="project-card-body">{renderRichWords(project.summary)}</p>

          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <CardTags tags={project.tags} accent={project.accent} />
            <CardButtons project={project} onOpenDetails={onOpenDetails} compact />
          </div>
        </div>
      </div>
    </div>
  );
}
