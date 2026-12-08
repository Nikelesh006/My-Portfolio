import { useEffect, useRef, useState } from 'react';
import { X, ArrowUpRight, Code2 } from 'lucide-react';

export default function ProjectDetailsDrawer({ project, onClose, returnFocusRef }) {
  const closeBtnRef = useRef(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!project) return undefined;

    // Trigger slide-in on next frame
    const raf = requestAnimationFrame(() => setEntered(true));

    // Lock body scroll and compensate for scrollbar width to avoid layout shift
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    // Move focus to close button
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      returnFocusRef?.current?.focus?.();
    };
  }, [project, onClose, returnFocusRef]);

  if (!project) return null;

  const hasLive = Boolean(project.links?.live);
  const hasCode = Boolean(project.links?.code);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-drawer-title"
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity duration-300 ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Right-side Slide Panel */}
      <aside
        className={`project-details-drawer relative z-10 w-full max-w-[460px] h-full bg-white text-[#0a0a0a] shadow-2xl border-l border-neutral-200 flex flex-col overflow-y-auto ${
          entered ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Accent top bar */}
        <div
          className="h-[3px] w-full shrink-0"
          style={{ backgroundColor: project.accent }}
          aria-hidden="true"
        />

        <div className="p-6 sm:p-8 flex-1 flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#6b7280] mb-1.5">
                {project.kind}
              </p>
              <h3
                id="project-drawer-title"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0a0a0a]"
              >
                {project.title}
              </h3>
              {project.role && (
                <p className="text-sm text-[#4b5563] mt-1 font-medium">
                  Role: <span className="text-[#0a0a0a]">{project.role}</span>
                </p>
              )}
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="shrink-0 w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 hover:text-black transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0a0a0a] focus-visible:outline-offset-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Summary */}
          <p className="text-[15px] leading-relaxed text-[#4b5563]">{project.summary}</p>

          {/* Details List */}
          {project.details?.length > 0 && (
            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-[#6b7280] mb-3">
                Highlights
              </h4>
              <ul className="space-y-2.5 text-sm text-[#374151] leading-relaxed">
                {project.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                      style={{ backgroundColor: project.accent }}
                      aria-hidden="true"
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tags */}
          {project.tags?.length > 0 && (
            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-[#6b7280] mb-2.5">
                Stack
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full bg-white border border-[#e6e8ec] font-mono text-xs text-[#374151]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Links */}
          {(hasLive || hasCode) && (
            <div className="mt-auto pt-4 border-t border-neutral-100 flex flex-wrap gap-3">
              {hasLive && (
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0a0a0a] text-white text-sm font-semibold hover:bg-neutral-800 transition-colors"
                >
                  <span>View live</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {hasCode && (
                <a
                  href={project.links.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-neutral-300 bg-white text-[#0a0a0a] text-sm font-semibold hover:bg-neutral-50 transition-colors"
                >
                  <Code2 className="w-4 h-4" />
                  <span>Source</span>
                </a>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
