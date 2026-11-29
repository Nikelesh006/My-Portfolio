import { useState, useEffect } from 'react';
import SectionHeading from './SectionHeading';
import LogoLoop from './LogoLoop';
import { SKILL_GROUPS, toLogoItems } from '../data/skillsLogos';

export const LAYOUT = 'line';
export const GALLERY_URL = '';

/**
 * useLogoSize: computes responsive logo height clamped between 34px and 64px
 * - under 640px width: 34px
 * - desktop: clamp(round(window.innerHeight * 0.06), 34, 64)
 * - debounced 150ms on resize
 */
export function useLogoSize() {
  const [logoSize, setLogoSize] = useState(() => {
    if (typeof window === 'undefined') return 48;
    if (window.innerWidth < 640) return 34;
    return Math.min(64, Math.max(34, Math.round(window.innerHeight * 0.06)));
  });

  useEffect(() => {
    let timeoutId;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (window.innerWidth < 640) {
          setLogoSize(34);
        } else {
          setLogoSize(Math.min(64, Math.max(34, Math.round(window.innerHeight * 0.06))));
        }
      }, 150);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return logoSize;
}

export default function SkillsSection({ className = '' }) {
  const logoSize = useLogoSize();

  return (
    <section
      id="skills"
      className={`skills-section-container relative w-full bg-white select-none overflow-hidden flex flex-col justify-between ${className}`}
      style={{
        scrollMarginTop: 0,
        paddingTop: 'calc(var(--nav-h, 72px) + 2vh)',
        paddingBottom: '4vh'
      }}
    >
      {/* 1. Shared Display Heading */}
      <div className="w-full shrink-0 mb-[1.5vh]">
        <SectionHeading text="Skills" />
      </div>

      {/* 2. Accessible Visually Hidden Description for Screen Readers & SEO */}
      <p className="sr-only">
        Skills and technologies overview.
        Languages and frameworks: JavaScript, Python, Node.js, Express, Fastify, Flask, React, Next.js.
        Databases: MongoDB, PostgreSQL, MySQL, Redis, Supabase, Prisma.
        DevOps, tools and AI: Docker, Kubernetes, Jenkins, Cloudflare, Sentry, Postman, Git, GitHub, Hugging Face, Ollama.
      </p>

      {/* 3. Three Functional LogoLoop Tiers (flex: 1, justify-evenly) */}
      <div className="w-full flex-1 min-h-0 flex flex-col justify-evenly skills-groups-wrapper">
        {SKILL_GROUPS.map((group) => {
          const reservedRowHeight = logoSize + 28;

          return (
            <div key={group.id} className="w-full flex flex-col items-center">
              {/* Caption Row: Title with 1px border rule on each side */}
              <div className="w-full max-w-5xl px-6 sm:px-12 flex items-center gap-4 mb-1.5 sm:mb-2.5">
                <div className="flex-1 h-[1px] bg-[#e3e5ea]" />
                <span
                  className="font-mono uppercase font-semibold text-[#6b7280] tracking-[0.08em] select-none text-center whitespace-nowrap"
                  style={{ fontSize: 'clamp(11px, 1.4vh, 14px)' }}
                >
                  {group.title}
                </span>
                <div className="flex-1 h-[1px] bg-[#e3e5ea]" />
              </div>

              {/* LogoLoop Row: Spanning Full Viewport Width */}
              <div
                className="w-full overflow-hidden flex items-center justify-center"
                style={{ minHeight: `${reservedRowHeight}px` }}
              >
                <LogoLoop
                  logos={toLogoItems(group.items)}
                  logoHeight={logoSize}
                  gap={logoSize * 1.4}
                  direction={group.direction}
                  speed={group.speed}
                  hoverSpeed={0}
                  fadeOut
                  fadeOutWidth={0.1}
                  scaleOnHover
                  muted={0.55}
                  labels="below"
                  draggable
                  scrollBoost={0.2}
                  intro
                  layout={LAYOUT}
                  bend={0.35}
                  ariaLabel={`${group.title} I work with`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Optional Gallery Link if GALLERY_URL is defined and non-empty */}
      {GALLERY_URL && (
        <div className="w-full text-center shrink-0 mt-2">
          <a
            href={GALLERY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-[#6b7280] hover:text-black hover:underline transition-colors"
          >
            Explore my 3D gallery ↗
          </a>
        </div>
      )}
    </section>
  );
}
