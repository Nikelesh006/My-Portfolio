import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

/**
 * AnimatedHeading: GSAP masked split-text scroll reveal matching SectionHeading.
 * Supports splitting by 'words' (preserves natural wrapping for multi-line headlines)
 * or 'chars' (character-by-character reveal for short section titles).
 */
export default function AnimatedHeading({
  as: Tag = 'h2',
  text,
  splitBy = 'words',
  className = '',
  style,
  spanClassName = '',
  stagger,
  delay = 0
}) {
  const containerRef = useRef(null);
  const itemRefs = useRef([]);
  const hasAnimatedRef = useRef(false);

  const tokens = splitBy === 'chars' ? Array.from(text) : text.split(' ');
  const resolvedStagger = stagger ?? (splitBy === 'chars' ? 0.036 : 0.055);

  useEffect(() => {
    const el = containerRef.current;
    const nodes = itemRefs.current.filter(Boolean);
    if (!el || !nodes.length) return;

    hasAnimatedRef.current = false;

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
        delay,
        stagger: resolvedStagger,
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
  }, [text, splitBy, resolvedStagger, delay]);

  return (
    <Tag
      ref={containerRef}
      className={className}
      style={{ perspective: '900px', ...style }}
      aria-label={text}
    >
      {tokens.map((token, idx) => (
        <span key={`${idx}-${token}`} aria-hidden="true" className="inline">
          <span className="inline-block overflow-hidden align-bottom py-[0.06em] -my-[0.06em]">
            <span
              ref={(node) => {
                itemRefs.current[idx] = node;
              }}
              className={`inline-block ${spanClassName}`}
            >
              {splitBy === 'chars' && token === ' ' ? '\u00A0' : token}
            </span>
          </span>
          {splitBy === 'words' && idx < tokens.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
}
