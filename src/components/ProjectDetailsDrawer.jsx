import { useEffect, useRef, useState } from 'react';
import { X, ArrowUpRight, Code2 } from 'lucide-react';
import ProjectImage from './ProjectImage';
import { renderRich } from '../utils/renderRich';

export default function ProjectDetailsDrawer({ project, onClose, returnFocusRef }) {
  const closeBtnRef = useRef(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!project) return undefined;

    const raf = requestAnimationFrame(() => setEntered(true));

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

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
        className={`fixed inset-0 bg-black/60 backdrop-blur-[3px] transition-opacity duration-300 ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Right-side Dark Smoked Glass Panel */}
      <aside
        className={`project-details-drawer relative z-10 w-full max-w-[460px] h-full text-[#f4f5f8] shadow-2xl border-l border-white/15 flex flex-col overflow-y-auto ${
          entered ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{
          background:
            'linear-gradient(180deg, rgba(20, 24, 38, 0.96) 0%, rgba(10, 13, 24, 0.96) 100%)',
          boxShadow: `0 0 0 1px color-mix(in srgb, ${project.accent} 25%, transparent), -24px 0 64px rgba(0, 0, 0, 0.65)`
        }}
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
              <p className="font-mono text-xs uppercase tracking-wider text-[#a3abbd] mb-1.5">
                {project.kind}
              </p>
              <h3
                id="project-drawer-title"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f4f5f8]"
              >
                {project.title}
              </h3>
              {project.role && (
                <p className="text-sm text-[#a3abbd] mt-1 font-medium">
                  Role: <span className="text-[#f4f5f8]">{project.role}</span>
                </p>
              )}
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="shrink-0 w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-[#f4f5f8] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Fitted 16:10 Project Image */}
          <div className="w-full aspect-[16/10] shrink-0">
            <ProjectImage
              src={project.image}
              alt={`${project.title} project screenshot`}
              title={project.title}
              accent={project.accent}
              focus={project.focus || 'center top'}
              fit={project.fit || 'auto'}
              eager
              roundedClass="rounded-[14px]"
            />
          </div>

          {/* Summary (About-style rich text) */}
          <p className="text-[15px] leading-[1.45] font-normal tracking-tight text-white/[0.62]">
            {renderRich(project.summary)}
          </p>

          {/* Details List */}
          {project.details?.length > 0 && (
            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-[#a3abbd] mb-3">
                Highlights
              </h4>
              <ul className="space-y-2.5 text-[15px] font-normal tracking-tight text-white/[0.62] leading-[1.45]">
                {project.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                      style={{ backgroundColor: project.accent }}
                      aria-hidden="true"
                    />
                    <span>{renderRich(detail)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tags */}
          {project.tags?.length > 0 && (
            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-[#a3abbd] mb-2.5">
                Stack
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.14] font-mono text-xs text-[#dfe3ee]"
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
            </div>
          )}

          {/* Links */}
          {(hasLive || hasCode) && (
            <div className="mt-auto pt-4 border-t border-white/10 flex flex-wrap gap-3">
              {hasLive && (
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-[#05060a] text-sm font-semibold hover:bg-neutral-200 transition-colors"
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
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/30 bg-transparent text-[#f4f5f8] text-sm font-semibold hover:bg-white/10 transition-colors"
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
