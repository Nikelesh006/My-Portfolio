import ProjectImage from '../ProjectImage';
import { renderRichWords } from '../../utils/renderRich';
import { CardButtons, CardTags } from './CardMeta';

export default function PosterCard({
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

  return (
    <div
      ref={tiltRef}
      className={`project-card-glass glass-surface relative w-full overflow-hidden flex flex-col justify-end ${
        isListMode ? 'aspect-[4/5]' : 'h-full aspect-[4/5]'
      }`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Top 2px accent line */}
      <span
        className="absolute top-0 left-[22px] right-[22px] h-[2px] rounded-b-full pointer-events-none z-[5]"
        style={{ backgroundColor: project.accent }}
        aria-hidden="true"
      />

      {!isListMode && (
        <div
          ref={glareRef}
          className="pointer-events-none absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-200 z-[4]"
          aria-hidden="true"
        />
      )}

      {/* Full-bleed poster image */}
      <div className="absolute inset-0 z-0">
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

      {/* Bottom 58% gradient scrim so text always has >=4.5:1 contrast */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,6,10,0.12) 0%, rgba(5,6,10,0.08) 38%, rgba(5,6,10,0.82) 58%, rgba(5,6,10,0.96) 100%)'
        }}
        aria-hidden="true"
      />

      {/* Vertical kind label along left edge */}
      <span
        className="absolute left-3 top-5 z-[2] font-mono text-[11px] uppercase pointer-events-none select-none"
        style={{
          writingMode: 'vertical-rl',
          transform: 'rotate(180deg)',
          letterSpacing: '0.2em',
          color: project.accent
        }}
      >
        {project.kind}
      </span>

      {/* Top-right index corner tag */}
      <span className="absolute top-3.5 right-3.5 z-[2] px-2.5 py-0.5 rounded-full bg-black/55 border border-white/15 font-mono text-[11px] text-[#f4f5f8]">
        {indexStr} / {totalStr}
      </span>

      {/* Bottom text overlay */}
      <div className="relative z-[2] p-4 sm:p-5 pl-9 sm:pl-10 flex flex-col gap-2">
        <h3 id={titleId} className="project-card-title">
          {project.title}
        </h3>

        <p className="project-card-body project-card-body--contrast">
          {renderRichWords(project.summary)}
        </p>

        <CardTags tags={project.tags} accent={project.accent} />

        <div className="pt-1">
          <CardButtons project={project} onOpenDetails={onOpenDetails} compact />
        </div>
      </div>
    </div>
  );
}
