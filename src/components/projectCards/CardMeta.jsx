import CardButton from './CardButton';
import { CARD_TOKENS } from './cardTokens';

export function getDomainLabel(liveUrl) {
  if (!liveUrl) return 'private project';
  try {
    return new URL(liveUrl).hostname;
  } catch {
    return liveUrl;
  }
}

export function CardTags({ tags = [], accent }) {
  if (!tags || tags.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5" aria-label="Technologies used">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center rounded-full"
          style={CARD_TOKENS.chip}
        >
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
          <span>{tag}</span>
        </span>
      ))}
    </div>
  );
}

export function CardButtons({ project, onOpenDetails }) {
  return (
    <div
      className="flex items-center flex-wrap relative z-[3] isolate"
      style={{ gap: CARD_TOKENS.spacing.buttonGap }}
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
  );
}
