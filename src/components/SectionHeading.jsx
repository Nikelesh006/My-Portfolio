import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

/**
 * SectionHeading: Shared editorial display heading with GSAP masked split-character
 * scroll reveal, subtle hover wave, and cursor parallax across all sections.
 */
export default function SectionHeading({ text = 'Skills', className = '' }) {
  const containerRef = useRef(null);
  const charRefs = useRef([]);
  const hasAnimatedRef = useRef(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const chars = Array.from(text);

  useEffect(() => {
    const el = containerRef.current;
    const nodes = charRefs.current.filter(Boolean);
    if (!el || !nodes.length) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      gsap.set(nodes, { yPercent: 0, opacity: 1, rotateX: 0 });
      hasAnimatedRef.current = true;
      return;
    }

    gsap.set(nodes, {
      yPercent: 115,
      opacity: 0,
      rotateX: -38,
      transformOrigin: '50% 100%'
    });

    const playReveal = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      gsap.to(nodes, {
        yPercent: 0,
        opacity: 1,
        rotateX: 0,
        duration: 0.85,
        stagger: 0.036,
        ease: 'power4.out',
        clearProps: 'transform'
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          playReveal();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      gsap.killTweensOf(nodes);
    };
  }, [text]);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
    setHoveredIdx(null);
  };

  const getCharHoverTransform = (idx) => {
    if (hoveredIdx === null) return undefined;
    const dist = Math.abs(idx - hoveredIdx);
    if (dist === 0) return 'translateY(-6px) scale(1.06)';
    if (dist === 1) return 'translateY(-3px) scale(1.02)';
    return undefined;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`w-full text-center relative z-10 shrink-0 ${className}`}
    >
      <div className="inline-block relative" style={{ perspective: '900px' }}>
        <div
          className="cursor-default select-none py-0.5 px-3 inline-block transition-transform duration-300 ease-out will-change-transform"
          style={{
            transform: `translate3d(${mousePos.x * 8}px, ${mousePos.y * 5}px, 0)`
          }}
        >
          <h2 className="about-display-word about-display-word--split" aria-label={text}>
            {chars.map((char, idx) => (
              <span
                key={`${idx}-${char}`}
                aria-hidden="true"
                className="inline-block overflow-hidden align-bottom py-[0.06em] -my-[0.06em]"
                onMouseEnter={() => setHoveredIdx(idx)}
              >
                <span
                  ref={(node) => {
                    charRefs.current[idx] = node;
                  }}
                  className="about-display-char"
                  style={{
                    transform: getCharHoverTransform(idx)
                  }}
                >
                  {char === ' ' ? '\u00A0' : char}
                </span>
              </span>
            ))}
          </h2>
        </div>
      </div>
    </div>
  );
}
