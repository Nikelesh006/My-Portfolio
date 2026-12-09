import ProjectImage from '../ProjectImage';
import { renderRichWords } from '../../utils/renderRich';
import { CardButtons, CardTags } from './CardMeta';

export default function StackCard({
  project,
  index,
  titleId,
  tiltRef,
  glareRef,
  onOpenDetails,
  isListMode = false
}) {
  const indexStr = String(index + 1).padStart(2, '0');
  const offset1 = isListMode ? '6px' : '10px';
  const offset2 = isListMode ? '11px' : '18px';

  return (
    <div ref={tiltRef} className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
      {/* Back sheet 2 (farthest) */}
      <div
        aria-hidden="true"
        className="project-card-glass glass-surface absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.35,
          transform: `translateY(${offset2}) scale(0.92) rotate(2.5deg)`,
          zIndex: 0
        }}
      />

      {/* Back sheet 1 */}
      <div
        aria-hidden="true"
        className="project-card-glass glass-surface absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.55,
          transform: `translateY(${offset1}) scale(0.96) rotate(-3deg)`,
          zIndex: 1
        }}
      />

      {/* Main foreground card */}
      <div className="project-card-glass glass-surface relative z-[2] w-full h-full flex flex-col overflow-hidden">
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

        <div className="relative z-[1] flex-1 min-h-0 p-3.5 sm:p-5 flex flex-col gap-2.5">
          {/* Top row: date-style index block + taped photo frame */}
          <div className="flex-1 min-h-0 flex items-stretch gap-4">
            {/* Date-style block */}
            <div
              className="shrink-0 flex flex-col items-start justify-start pt-1 select-none"
              aria-hidden="true"
            >
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#a3abbd]">
                PROJECT
              </span>
              <span
                className="font-bold leading-none tracking-tight mt-0.5"
                style={{
                  fontSize: 'clamp(34px, 4.2vw, 60px)',
                  color: project.accent
                }}
              >
                {indexStr}
              </span>
            </div>

            {/* Taped photo */}
            <div className="relative flex-1 min-h-0 flex items-center justify-center pt-2">
              <div
                className={`relative w-full ${
                  isListMode ? 'aspect-[16/10]' : 'h-full min-h-[140px]'
                } p-[6px] bg-white rounded-[12px] shadow-xl`}
                style={{ transform: 'rotate(-1.5deg)' }}
              >
                {/* Translucent tape strip */}
                <span
                  aria-hidden="true"
                  className="absolute -top-[8px] left-1/2 -translate-x-1/2 w-[56px] h-[16px] pointer-events-none z-[3]"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.35)',
                    transform: 'rotate(-5deg)',
                    borderRadius: '2px'
                  }}
                />
                <ProjectImage
                  src={project.image}
                  alt={`${project.title} project screenshot`}
                  title={project.title}
                  accent={project.accent}
                  focus={project.focus || 'center top'}
                  fit={project.fit || 'auto'}
                  eager={index < 2}
                  roundedClass="rounded-[7px]"
                  showBorder={false}
                />
              </div>
            </div>
          </div>

          {/* Bottom text block */}
          <div className="shrink-0 flex flex-col gap-1.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] sm:text-xs uppercase tracking-wider text-[#a3abbd]">
                {project.kind}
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
    </div>
  );
}
