import ProjectImage from './ProjectImage';
import CardButton from './projectCards/CardButton';
import { CARD_TOKENS } from './projectCards/cardTokens';
import { renderRichWords } from '../utils/renderRich';

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="flex-none opacity-75"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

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
      {/* Top 2px accent lighting line */}
      <span
        className="absolute top-0 left-[22px] right-[22px] h-[2px] rounded-b-full pointer-events-none z-[4]"
        style={{ backgroundColor: 'color-mix(in srgb, var(--accent) 70%, white)' }}
        aria-hidden="true"
      />

      {/* Floor glow under active card (replaces upside-down box-reflect) */}
      {!isListMode && <span className="project-card-floor-glow" aria-hidden="true" />}

      {/* Inner cursor-tilt wrapper */}
      <div
        ref={tiltRef}
        className={`project-card-tilt relative z-[1] w-full h-full grid ${
          isListMode
            ? 'grid-cols-1 gap-4 p-3 sm:p-4'
            : 'grid-cols-1 min-[900px]:grid-cols-[52fr_48fr] gap-5 min-[900px]:gap-[28px] p-3.5 sm:p-5'
        }`}
      >
        {/* Subtle hover glare BELOW content */}
        {!isListMode && (
          <div
            ref={glareRef}
            className="project-card-glare pointer-events-none absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-200 z-0"
            aria-hidden="true"
          />
        )}

        {/* Left column (52%): 40px browser bar + stable screenshot frame */}
        <div className="relative z-[2] flex flex-col min-h-0 w-full rounded-[14px] overflow-hidden border border-white/10 bg-black/30">
          <div className="h-[40px] shrink-0 px-3.5 flex items-center gap-3 border-b border-white/10 bg-white/[0.04]">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-[9px] h-[9px] rounded-full bg-white/[0.28]" />
              <span className="w-[9px] h-[9px] rounded-full bg-white/[0.28]" />
              <span className="w-[9px] h-[9px] rounded-full bg-white/[0.28]" />
            </div>

            <div className="h-[26px] px-3 rounded-full bg-white/[0.06] inline-flex items-center gap-1.5 max-w-[75%] min-w-0">
              <span className="text-white/70 inline-flex items-center">
                <LockIcon />
              </span>
              <span className="font-mono text-[12px] text-white/70 truncate">
                {domainLabel}
              </span>
            </div>
          </div>

          <div className="relative flex-1 min-h-0 w-full aspect-[16/10] min-[900px]:aspect-auto overflow-hidden bg-[#0a0d18]">
            <ProjectImage
              src={project.image}
              alt={`${project.title} project screenshot`}
              title={project.title}
              accent={project.accent}
              focus={project.focus || 'center top'}
              fit={project.fit || 'cover'}
              eager={index < 2}
              roundedClass="rounded-none"
              showBorder={false}
            />
          </div>
        </div>

        {/* Right column (48%): Flex column with shared tokens & bottom-pinned buttons */}
        <div
          className="relative z-[2] flex flex-col min-w-0 min-h-0"
          style={isListMode ? { padding: '8px 6px' } : { padding: CARD_TOKENS.spacing.textPadding }}
        >
          {/* Top row: Kind + Index */}
          <div className="flex items-center justify-between gap-2 shrink-0">
            <span style={CARD_TOKENS.kind} className="truncate">
              {project.kind}
            </span>
            <span style={{ ...CARD_TOKENS.index, color: project.accent }} className="shrink-0">
              {indexStr} / {totalStr}
            </span>
          </div>

          {/* Middle group: Title, Summary, Chips */}
          <div style={{ marginTop: CARD_TOKENS.spacing.labelToTitle }}>
            <h3 id={titleId} style={CARD_TOKENS.title}>
              {project.title}
            </h3>

            <p
              className="project-card-body line-clamp-4"
              style={{
                ...CARD_TOKENS.summary,
                marginTop: CARD_TOKENS.spacing.titleToSummary
              }}
            >
              {renderRichWords(project.summary)}
            </p>

            {project.tags?.length > 0 && (
              <div
                className="flex flex-wrap gap-1.5"
                style={{ marginTop: CARD_TOKENS.spacing.summaryToChips }}
                aria-label="Technologies used"
              >
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full"
                    style={CARD_TOKENS.chip}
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
          </div>

          {/* Bottom-pinned button row (above glare/sheen) */}
          <div
            className="mt-auto flex items-center flex-wrap relative z-[3] isolate"
            style={{
              paddingTop: CARD_TOKENS.spacing.chipsToButtons,
              gap: CARD_TOKENS.spacing.buttonGap
            }}
          >
            {project.links?.live && (
              <CardButton
                variant="primary"
                icon="arrow-up-right"
                href={project.links.live}
              >
                View live
              </CardButton>
            )}
            <CardButton
              variant="secondary"
              icon="none"
              ariaHaspopup="dialog"
              onClick={(e) => onOpenDetails?.(project, e.currentTarget)}
            >
              Details
            </CardButton>
          </div>
        </div>
      </div>
    </article>
  );
}
