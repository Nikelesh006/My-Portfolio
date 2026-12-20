import { useEffect, useState } from 'react';

/**
 * NameRevealPreloader: Lenis-style masked letter-by-letter preloader with
 * progress bar and upward clip-path curtain reveal.
 */
export default function NameRevealPreloader({ name = 'NIKELESH' }) {
  const [phase, setPhase] = useState('loading'); // 'loading' | 'done' | 'removed'

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setPhase('removed');
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let cancelled = false;
    let removeTimer = 0;

    const minDelay = new Promise((resolve) => {
      window.setTimeout(resolve, 1800);
    });

    const pageLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => {
            window.addEventListener('load', resolve, { once: true });
          });

    Promise.all([minDelay, pageLoaded]).then(() => {
      if (cancelled) return;
      setPhase('done');
      document.body.style.overflow = prevOverflow;
      removeTimer = window.setTimeout(() => {
        if (!cancelled) setPhase('removed');
      }, 1050);
    });

    return () => {
      cancelled = true;
      if (removeTimer) window.clearTimeout(removeTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === 'removed') return null;

  return (
    <div
      className={`name-preloader ${phase === 'done' ? 'is-done' : ''}`}
      role="status"
      aria-label={`Loading ${name}`}
    >
      <div className="name-preloader__brand" aria-hidden="true">
        {Array.from(name).map((char, i) => (
          <span key={`${i}-${char}`}>
            <i style={{ animationDelay: `${0.15 + i * 0.08}s` }}>
              {char === ' ' ? '\u00A0' : char}
            </i>
          </span>
        ))}
      </div>
      <div className="name-preloader__bar" aria-hidden="true" />
    </div>
  );
}
