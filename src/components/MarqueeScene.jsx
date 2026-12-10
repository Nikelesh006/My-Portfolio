import { useEffect, useRef } from 'react';
import { ArrowDown } from 'lucide-react';

const PHRASE = 'EXPLORE MY THREE.JS ANIMATION SKILLS';
const BASE_SPEED_PX_PER_SEC = 90;

function MarqueeTrackContent({ outlined = false }) {
  const repeats = [0, 1, 2, 3];
  const renderSet = (setKey) => (
    <div key={setKey} className="inline-flex items-center shrink-0">
      {repeats.map((r) => (
        <span key={`${setKey}-${r}`} className="inline-flex items-center shrink-0">
          <span
            className={`font-extrabold uppercase whitespace-nowrap tracking-[0.01em] leading-[1.05] ${
              outlined ? 'projects-marquee-outline' : 'text-white'
            }`}
            style={{
              fontFamily: "'Space Grotesk', 'Manrope', sans-serif",
              fontSize: 'clamp(40px, 7.2vw, 132px)'
            }}
          >
            {PHRASE}
          </span>
          <span
            className="mx-[0.45em] text-[#a99bff] select-none shrink-0"
            style={{ fontSize: 'clamp(22px, 3.6vw, 64px)' }}
          >
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <>
      {renderSet('a')}
      {renderSet('b')}
    </>
  );
}

export default function MarqueeScene({
  sceneRef,
  rowARef,
  rowBRef,
  animationsRef,
  reducedMotion = false,
  isMobile = false
}) {
  const trackARef = useRef(null);
  const trackBRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return undefined;

    const trackA = trackARef.current;
    const trackB = trackBRef.current;
    if (!trackA || !trackB) return undefined;

    let animA = null;
    let animB = null;
    let cancelled = false;

    const setupAnimations = () => {
      if (cancelled) return;
      const halfWidthA = trackA.scrollWidth / 2;
      const halfWidthB = trackB.scrollWidth / 2;
      if (halfWidthA <= 0 || halfWidthB <= 0) return;

      const durA = (halfWidthA / BASE_SPEED_PX_PER_SEC) * 1000;
      const durB = (halfWidthB / BASE_SPEED_PX_PER_SEC) * 1000;

      animA?.cancel();
      animB?.cancel();

      animA = trackA.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }],
        { duration: durA, iterations: Infinity, easing: 'linear' }
      );
      animB = trackB.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }],
        { duration: durB, iterations: Infinity, easing: 'linear', direction: 'reverse' }
      );

      if (animationsRef) {
        animationsRef.current = { animA, animB };
      }
    };

    const init = async () => {
      try {
        await document.fonts?.ready;
      } catch {
        // Proceed if fonts API is unavailable
      }
      setupAnimations();
    };

    init();

    const onResize = () => setupAnimations();
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
      animA?.cancel();
      animB?.cancel();
      if (animationsRef) {
        animationsRef.current = { animA: null, animB: null };
      }
    };
  }, [animationsRef, reducedMotion]);

  if (reducedMotion) {
    return (
      <div
        ref={sceneRef}
        role="region"
        aria-label="Three.js animation skills"
        className="w-full flex flex-col items-center justify-center text-center px-4 py-8"
      >
        <p className="sr-only">Explore my Three.js animation skills</p>
        <div className="flex items-center justify-center gap-3 font-mono text-[12px] sm:text-[13px] tracking-[0.12em] uppercase text-[#a3abbd] mb-4">
          <span className="w-[28px] h-[1px] bg-white/15" aria-hidden="true" />
          <span>NEXT UP · 3D</span>
          <span className="w-[28px] h-[1px] bg-white/15" aria-hidden="true" />
        </div>
        <p
          className="font-extrabold uppercase tracking-[0.01em] leading-[1.08]"
          style={{
            fontFamily: "'Space Grotesk', 'Manrope', sans-serif",
            fontSize: 'clamp(28px, 6vw, 72px)'
          }}
        >
          <span className="block text-white">EXPLORE MY THREE.JS</span>
          <span className="block text-[#a99bff]">ANIMATION SKILLS</span>
        </p>
        <div className="mt-5 flex items-center gap-2 font-mono text-xs text-[#a3abbd]">
          <span>Scroll to enter the gallery</span>
          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={sceneRef}
      role="region"
      aria-label="Three.js animation skills"
      className="w-full flex flex-col items-center justify-center text-center overflow-visible"
    >
      <p className="sr-only">Explore my Three.js animation skills</p>

      {/* Monospace label */}
      <div className="flex items-center justify-center gap-3 font-mono text-[12px] sm:text-[13px] tracking-[0.12em] uppercase text-[#a3abbd] mb-5">
        <span className="w-[28px] h-[1px] bg-white/15" aria-hidden="true" />
        <span>NEXT UP · 3D</span>
        <span className="w-[28px] h-[1px] bg-white/15" aria-hidden="true" />
      </div>

      {/* Tilted 3D marquee wrapper */}
      <div
        aria-hidden="true"
        className="w-[100vw] flex flex-col gap-2 sm:gap-3 overflow-visible"
        style={{
          transform: isMobile
            ? 'rotate(-2deg)'
            : 'perspective(1200px) rotateX(12deg) rotateZ(-4deg)'
        }}
      >
        <div ref={rowARef} className="w-full overflow-hidden">
          <div ref={trackARef} className="inline-flex whitespace-nowrap will-change-transform">
            <MarqueeTrackContent />
          </div>
        </div>

        <div ref={rowBRef} className="w-full overflow-hidden opacity-70">
          <div ref={trackBRef} className="inline-flex whitespace-nowrap will-change-transform">
            <MarqueeTrackContent outlined />
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="mt-6 flex items-center gap-2 font-mono text-xs text-[#a3abbd]">
        <span>Scroll to enter the gallery</span>
        <ArrowDown className="w-3.5 h-3.5 projects-marquee-arrow" aria-hidden="true" />
      </div>
    </div>
  );
}
