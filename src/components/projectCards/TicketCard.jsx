import ProjectImage from '../ProjectImage';
import { renderRichWords } from '../../utils/renderRich';
import { CardButtons, CardTags } from './CardMeta';

export default function TicketCard({
  project,
  index,
  titleId,
  tiltRef,
  glareRef,
  onOpenDetails,
  isListMode = false
}) {
  const indexStr = String(index + 1).padStart(2, '0');
  const ticketId = `TX-${indexStr}`;

  return (
    <div ref={tiltRef} className="project-ticket-outer relative w-full h-full">
      <div className="project-ticket-body project-card-glass glass-surface relative w-full h-full flex flex-col overflow-hidden">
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

        {/* Dashed perforation line across the 64% notch */}
        <div
          className="absolute left-[14px] right-[14px] top-[64%] border-t border-dashed border-white/[0.28] pointer-events-none z-[2]"
          aria-hidden="true"
        />

        {/* Top 64%: ticket meta + image frame with crop marks */}
        <div className="relative z-[1] basis-[64%] min-h-0 p-3 sm:p-4 pb-2.5 flex flex-col gap-2">
          <div className="shrink-0 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#a3abbd]">
            <div className="flex items-center gap-2.5 truncate">
              <span className="text-[#f4f5f8] font-semibold">{ticketId}</span>
              {project.role && <span className="truncate">· {project.role}</span>}
            </div>

            {project.status && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/15 text-[#f4f5f8] shrink-0">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: project.accent }}
                  aria-hidden="true"
                />
                {project.status}
              </span>
            )}
          </div>

          <div
            className={`relative w-full flex-1 min-h-0 p-1.5 ${
              isListMode ? 'aspect-[16/10]' : 'min-h-[120px]'
            }`}
          >
            {/* Corner crop marks */}
            <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-white/40 pointer-events-none" aria-hidden="true" />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-white/40 pointer-events-none" aria-hidden="true" />
            <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l border-white/40 pointer-events-none" aria-hidden="true" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-white/40 pointer-events-none" aria-hidden="true" />

            <ProjectImage
              src={project.image}
              alt={`${project.title} project screenshot`}
              title={project.title}
              accent={project.accent}
              focus={project.focus || 'center top'}
              fit={project.fit || 'auto'}
              eager={index < 2}
              roundedClass="rounded-[10px]"
            />
          </div>
        </div>

        {/* Bottom 36%: title, rich summary, chips, buttons + barcode */}
        <div className="relative z-[1] basis-[36%] min-h-0 px-3.5 sm:px-5 pt-2.5 pb-3 flex flex-col justify-between gap-2">
          <div className="flex flex-col gap-1 min-w-0">
            <h3 id={titleId} className="project-card-title">
              {project.title}
            </h3>
            <p className="project-card-body">{renderRichWords(project.summary)}</p>
          </div>

          <div className="flex items-end justify-between gap-3 flex-wrap">
            <div className="flex flex-col gap-1.5">
              <CardTags tags={project.tags} accent={project.accent} />
              <CardButtons project={project} onOpenDetails={onOpenDetails} compact />
            </div>

            {/* Barcode strip */}
            <div className="hidden sm:flex flex-col items-end gap-1 shrink-0" aria-hidden="true">
              <div className="project-ticket-barcode w-[104px] h-[22px] opacity-85" />
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#a3abbd] uppercase">
                {project.id}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
