import { ArrowUpRight } from 'lucide-react';

export function getDomainLabel(liveUrl) {
  if (!liveUrl) return 'private project';
  try {
    return new URL(liveUrl).hostname.replace(/^www\./, '');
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
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-white/[0.06] border border-white/[0.14] text-[#dfe3ee]"
        >
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
          {tag}
        </span>
      ))}
    </div>
  );
}

export function CardButtons({ project, onOpenDetails, compact = false }) {
  const padClass = compact ? 'px-3.5 py-1.5 text-xs' : 'px-4 py-1.5 sm:py-2 text-xs sm:text-sm';
  return (
    <div className="flex items-center gap-2.5 flex-wrap">
      {project.links?.live && (
        <a
          href={project.links.live}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-full bg-white text-[#05060a] font-semibold hover:bg-neutral-200 transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${padClass}`}
        >
          <span>View live</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      )}

      <button
        type="button"
        onClick={(e) => onOpenDetails?.(project, e.currentTarget)}
        className={`inline-flex items-center gap-1.5 rounded-full border border-white/30 text-[#f4f5f8] font-medium hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${padClass}`}
      >
        Details
      </button>
    </div>
  );
}
