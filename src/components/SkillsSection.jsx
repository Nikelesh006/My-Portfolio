import { useState, useEffect, useMemo } from 'react';
import SectionHeading from './SectionHeading';
import LogoLoop from './LogoLoop';
import SkillTile from './SkillTile';
import HoverDetailLine from './HoverDetailLine';
import FilterChips from './FilterChips';
import { SkillsProvider } from '../context/SkillsContext';
import { SKILL_GROUPS, toLogoItems } from '../data/skillsLogos';

export const SHOW_FILTERS = false;
export const HOVER_COLOR = false;
export const LAYOUT = 'line';
export const GALLERY_URL = '';

/**
 * useLogoSize: computes responsive icon and tile sizes + gap
 * - iconSize = clamp(round(window.innerHeight * 0.055), 36, 60)
 *   Under 640px wide: clamp(round(window.innerHeight * 0.045), 28, 36)
 * - tileWidth = round(iconSize * 2.6)
 * - tileHeight = round(iconSize * 2.2)
 * - minGap = round(iconSize * 0.4)
 * - targetCycle = window.innerWidth * 1.1
 * - gap = max(minGap, round(targetCycle / n - tileWidth)), with n = 8
 * - debounced 150ms on resize
 */
export function useLogoSize() {
  const compute = () => {
    if (typeof window === 'undefined') {
      return {
        iconSize: 50,
        tileWidth: 130,
        tileHeight: 110,
        gap: 50
      };
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const n = 8;
    const iconSize =
      w < 640
        ? Math.min(36, Math.max(28, Math.round(h * 0.045)))
        : Math.min(60, Math.max(36, Math.round(h * 0.055)));

    const tileWidth = Math.round(iconSize * 2.6);
    const tileHeight = Math.round(iconSize * 2.2);

    const minGap = Math.round(iconSize * 0.4);
    const targetCycle = w * 1.1;
    const gap = Math.max(minGap, Math.round(targetCycle / n - tileWidth));

    return { iconSize, tileWidth, tileHeight, gap };
  };

  const [size, setSize] = useState(compute);

  useEffect(() => {
    let timeoutId;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setSize(compute());
      }, 150);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return size;
}

function SkillsContent({ className = '' }) {
  const { iconSize, tileWidth, tileHeight, gap } = useLogoSize();
  const [fontCounter, setFontCounter] = useState(0);

  // Await document.fonts.ready and bump state counter so loops re-measure after final text dimensions
  useEffect(() => {
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready
        .then(() => setFontCounter((c) => c + 1))
        .catch(() => setFontCounter((c) => c + 1));
    }
  }, []);

  // Memoize logos arrays so their identities remain stable and LogoLoop never re-measures during hover
  const memoizedRows = useMemo(() => {
    return SKILL_GROUPS.map((group) => ({
      ...group,
      logoItems: toLogoItems(group.items, iconSize, HOVER_COLOR)
    }));
  }, [iconSize, fontCounter]);

  // Dev-only check for ?audit flag (reads visible logos in inner 80% once per second for 10s)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('audit')) return;

    let seconds = 0;
    const maxSeconds = 10;
    const allChecks = [];

    const interval = setInterval(() => {
      seconds += 1;
      const rows = Array.from(document.querySelectorAll('#skills .skills-loop-row'));
      const rowResults = rows.map((row, rowIdx) => {
        const rowRect = row.getBoundingClientRect();
        const leftBound = rowRect.left + rowRect.width * 0.1;
        const rightBound = rowRect.left + rowRect.width * 0.9;

        const items = Array.from(row.querySelectorAll('.logoloop__item'));
        const visibleIn80 = items.filter((it) => {
          const rect = it.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          return centerX >= leftBound && centerX <= rightBound;
        });

        const titles = visibleIn80.map(
          (it) => it.querySelector('.skill-tile-name')?.textContent?.trim() || it.textContent?.trim()
        );

        const seen = new Set();
        const duplicates = [];
        for (const t of titles) {
          if (seen.has(t)) duplicates.push(t);
          seen.add(t);
        }

        return {
          row: rowIdx + 1,
          visibleCount: titles.length,
          titles,
          duplicates
        };
      });

      const hasDupes = rowResults.some((r) => r.duplicates.length > 0);
      allChecks.push({ seconds, rowResults, hasDupes });

      if (seconds >= maxSeconds) {
        clearInterval(interval);
        const overallFail = allChecks.some((c) => c.hasDupes);
        window.__SKILLS_AUDIT_RESULT__ = {
          status: overallFail ? 'FAIL' : 'PASS',
          checksCount: allChecks.length,
          iconSize,
          tileWidth,
          tileHeight,
          gap,
          allChecks
        };
        console.log(
          `[SKILLS AUDIT ${overallFail ? 'FAIL' : 'PASS'}]`,
          window.__SKILLS_AUDIT_RESULT__
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [iconSize, tileWidth, tileHeight, gap]);

  return (
    <section
      id="skills"
      className={`skills-section-container relative w-full bg-white select-none overflow-hidden flex flex-col ${
        HOVER_COLOR ? 'hover-color-enabled' : ''
      } ${className}`}
      style={{
        scrollMarginTop: 0,
        paddingTop: 'calc(var(--nav-h, 72px) + 2vh)',
        paddingBottom: '3vh'
      }}
    >
      {/* 1. Shared Display Heading */}
      <div
        className="w-full shrink-0"
        style={{ marginBottom: 'clamp(8px, 2vh, 24px)' }}
      >
        <SectionHeading text="Skills" />
      </div>

      {/* 2. Optional Filter Chips row (only when SHOW_FILTERS = true) */}
      {SHOW_FILTERS && (
        <div className="w-full shrink-0 mb-[1.5vh]">
          <FilterChips />
        </div>
      )}

      {/* 3. Accessible Visually Hidden Description for Screen Readers & SEO */}
      <p className="sr-only">
        Skills and technologies overview.
        Languages and frameworks: JavaScript, Python, Node.js, Express, Fastify, Flask, React, Next.js.
        Databases and infrastructure: MongoDB, PostgreSQL, MySQL, Redis, Supabase, Prisma, Docker, Kubernetes.
        DevOps, tools and AI: Jenkins, Cloudflare, Sentry, Postman, Git, GitHub, Hugging Face, Ollama.
      </p>

      {/* 4. Three Functional LogoLoop Rows + Hover Detail Line in flex: 1 wrapper */}
      <div className="w-full flex-1 min-h-0 flex flex-col justify-evenly skills-groups-wrapper">
        {memoizedRows.map((group) => {
          const rowMinHeight = Math.round(tileHeight * 1.5);
          return (
            <div
              key={group.id}
              className="w-full flex items-center justify-center skills-loop-row"
              style={{
                minHeight: `${rowMinHeight}px`
              }}
            >
              <LogoLoop
                key={`loop-${group.id}-${fontCounter}`}
                logos={group.logoItems}
                logoHeight={tileHeight}
                gap={gap}
                direction={group.direction}
                speed={group.speed}
                hoverSpeed={0}
                focus={0.5}
                scaleOnHover
                labels="none"
                draggable
                scrollBoost={0.2}
                intro
                fadeOut
                fadeOutWidth={0.1}
                layout={LAYOUT}
                bend={0.35}
                ariaLabel={group.ariaLabel || `${group.title} I work with`}
              />
            </div>
          );
        })}

        {/* 5. Hover Detail Line ("what I used it for") */}
        <HoverDetailLine hoverColor={HOVER_COLOR} />
      </div>

      {/* 6. Optional Gallery Link if GALLERY_URL is defined and non-empty */}
      {GALLERY_URL && (
        <div className="w-full text-center shrink-0 mt-1">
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

export default function SkillsSection(props) {
  return (
    <SkillsProvider>
      <SkillsContent {...props} />
    </SkillsProvider>
  );
}
