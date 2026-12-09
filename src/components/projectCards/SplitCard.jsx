import ProjectImage from '../ProjectImage';
import { renderRichWords } from '../../utils/renderRich';
import { CardButtons, CardTags } from './CardMeta';

export default function SplitCard({
  project,
  index,
  titleId,
  tiltRef,
  glareRef,
  onOpenDetails,
  isListMode = false
}) {
  const indexStr = String(index + 1).padStart(2, '0');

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

      {!isListMode && (
        <div
          ref={glareRef}
          className="pointer-events-none absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-200 z-[3]"
          aria-hidden="true"
        />
      )}

      <div className="relative z-[1] flex-1 min-h-0 p-3.5 sm:p-5 grid grid-cols-1 sm:grid-cols-[46fr_54fr] gap-4 sm:gap-5 items-stretch">
        {/* Text column (second on mobile, first on >=640px) */}
        <div className="order-2 sm:order-1 flex flex-col justify-between min-h-0 gap-2">
          <div className="flex flex-col gap-1.5">
            <span
              aria-hidden="true"
              className="font-bold leading-none select-none tracking-tight"
              style={{
                fontSize: 'clamp(48px, 7vw, 120px)',
                color: 'transparent',
                WebkitTextStroke: `1px ${project.accent}`
              }}
            >
              {indexStr}
            </span>

            <span className="font-mono text-[11px] sm:text-xs uppercase tracking-wider text-[#a3abbd]">
              {project.kind}
            </span>

            <h3 id={titleId} className="project-card-title">
              {project.title}
            </h3>

            <p className="project-card-body">{renderRichWords(project.summary)}</p>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <CardTags tags={project.tags} accent={project.accent} />
            <CardButtons project={project} onOpenDetails={onOpenDetails} compact />
          </div>
        </div>

        {/* Device frame column (first on mobile, second on >=640px) */}
        <div className="order-1 sm:order-2 flex items-center justify-center min-h-0">
          <div
            className={`relative w-full flex flex-col bg-[#080a12] p-[6px] rounded-[28px] ${
              isListMode ? 'aspect-[16/10] sm:aspect-auto sm:h-full' : 'h-full min-h-[180px]'
            }`}
            style={{
              boxShadow: `0 0 0 1px color-mix(in srgb, ${project.accent} 40%, transparent), 0 16px 38px color-mix(in srgb, ${project.accent} 20%, transparent)`
            }}
          >
            {/* Device notch bar */}
            <div
              className="absolute top-[12px] left-1/2 -translate-x-1/2 w-16 h-1.5 rounded-full bg-black/75 border border-white/15 z-[3] pointer-events-none"
              aria-hidden="true"
            />
            <div className="flex-1 min-h-0 w-full rounded-[22px] overflow-hidden">
              <ProjectImage
                src={project.image}
                alt={`${project.title} project screenshot`}
                title={project.title}
                accent={project.accent}
                focus={project.focus || 'center top'}
                fit={project.fit || 'auto'}
                eager={index < 2}
                roundedClass="rounded-[22px]"
                showBorder={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
