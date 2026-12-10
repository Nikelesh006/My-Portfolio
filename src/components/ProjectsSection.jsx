import { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import SectionHeading from './SectionHeading';
import ProjectCard from './ProjectCard';
import ProjectDetailsDrawer from './ProjectDetailsDrawer';
import DominoLettering from './DominoLettering';
import StarBorder from './StarBorder';
import MarqueeScene from './MarqueeScene';
import { PROJECTS } from '../data/projects';

export const THEME = {
  bg: '#000000',
  text: '#f4f5f8',
  muted: '#a3abbd',
  violet: '#8b7bff',
  cyan: '#38bdf8',
  line: 'rgba(255,255,255,0.14)'
};

// 3D Corridor layout constants
export const DEPTH = 760;
export const SIDE = 26; // vw
export const TILT = 16; // deg
export const CARD_W = 'clamp(320px, 46vw, 760px)';

// Single source of truth for corridor & list scene order
export const SCENES = [
  { type: 'intro', label: 'Intro' },
  ...PROJECTS.filter((p) => p.id !== 'dhoni').map((p, idx) => ({
    type: 'project',
    id: p.id,
    label: p.title,
    project: p,
    projectIndex: idx
  })),
  { type: 'marquee', label: '3D skills' },
  { type: 'dhoni', label: 'Dhoni gallery' }
];

const PROJECT_SCENES = SCENES.filter((s) => s.type === 'project');

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function IntroPanel({
  introRef,
  visionDominoRef,
  shouldPlayIntro,
  canPrev,
  canNext,
  onPrev,
  onNext,
  isListMode = false
}) {
  return (
    <div
      ref={introRef}
      className={`projects-intro-panel flex flex-col items-center justify-center text-center px-4 ${
        isListMode ? 'py-8 sm:py-12' : 'w-full h-full'
      }`}
    >
      <div
        aria-label="Coding the logic, animating the vision"
        className="flex flex-col items-center justify-center gap-2 sm:gap-3 max-w-[92vw] py-3 px-4 overflow-visible"
      >
        <DominoLettering
          ref={visionDominoRef}
          text="Coding the logic,"
          color="#ffffff"
          fall="side"
          direction="right"
          trigger="mount"
          intro={shouldPlayIntro}
          delay={0.05}
          stagger={0.02}
          chain
          clickTopple
          loop={false}
          push={1.8}
          toppleAt={20}
          area="self"
          uppercase
          className="overflow-visible"
          style={{
            fontSize: 'clamp(2.6rem, min(7.4vw, 9.6vh), 7rem)',
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: '0.015em'
          }}
        />
        <DominoLettering
          text="animating the vision"
          color="#c4b5fd"
          fall="side"
          direction="right"
          trigger="mount"
          intro={shouldPlayIntro}
          delay={0.05}
          stagger={0.02}
          chain
          clickTopple
          loop={false}
          push={1.8}
          toppleAt={20}
          area="self"
          uppercase
          className="overflow-visible"
          style={{
            fontSize: 'clamp(2.6rem, min(7.4vw, 9.6vh), 7rem)',
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: '0.015em'
          }}
        />

        {/* Left & Right arrow controls below the intro text */}
        {!isListMode && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onPrev}
              disabled={!canPrev}
              aria-label="Previous scene"
              className="w-11 h-11 rounded-full border border-white/25 bg-white/[0.06] text-white flex items-center justify-center hover:bg-white/15 hover:border-white/45 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!canNext}
              aria-label="Next scene"
              className="w-11 h-11 rounded-full border border-white/25 bg-white/[0.06] text-white flex items-center justify-center hover:bg-white/15 hover:border-white/45 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function DhoniPanel({ dhoniRef, onPrev, isListMode = false }) {
  return (
    <div
      ref={dhoniRef}
      className={
        isListMode
          ? 'flex flex-col items-center justify-center gap-4 py-6'
          : 'flex flex-col items-center justify-center gap-4'
      }
    >
      <StarBorder
        as="div"
        color="#ffffff"
        trailColor="#ffffff"
        duration={4}
        direction="clockwise"
        stars={2}
        trailLength={0.35}
        thickness={1.5}
        radius={24}
        glow={0.85}
        sparkle
        hover="brighten"
        clickPulse
        theme="dark"
        backgroundColor="#05060a"
        borderColor="rgba(255, 255, 255, 0.16)"
        className="px-3 pt-3 pb-0 sm:px-4 sm:pt-4 sm:pb-0 flex items-end justify-center"
      >
        <img
          src="/projects/dhoni.png"
          alt="MS Dhoni"
          loading="lazy"
          decoding="async"
          draggable={false}
          className={
            isListMode
              ? 'max-h-[42vh] md:max-h-[50vh] w-auto object-contain select-none block'
              : 'max-h-[54vh] w-auto max-w-[40vw] object-contain select-none block'
          }
          style={{
            filter: 'drop-shadow(0 18px 36px rgba(0, 0, 0, 0.78))'
          }}
        />
      </StarBorder>

      {!isListMode && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous scene"
            className="w-11 h-11 rounded-full border border-white/25 bg-white/[0.06] text-white flex items-center justify-center hover:bg-white/15 hover:border-white/45 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled
            aria-label="Next scene"
            className="w-11 h-11 rounded-full border border-white/25 bg-white/[0.06] text-white flex items-center justify-center opacity-35 cursor-not-allowed focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

function useCorridorEnvironment() {
  const [env, setEnv] = useState(() => {
    if (typeof window === 'undefined') {
      return { useCorridor: false, isTouch: false, reducedMotion: false };
    }
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
    const isTouch = window.matchMedia?.('(hover: none) and (pointer: coarse)')?.matches ?? false;
    const supports3D =
      typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
        ? CSS.supports('transform-style', 'preserve-3d') && CSS.supports('perspective', '1500px')
        : true;
    return {
      useCorridor: window.innerWidth >= 900 && !reducedMotion && supports3D,
      isTouch,
      reducedMotion
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mediaMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const mediaTouchOnly = window.matchMedia?.('(hover: none) and (pointer: coarse)');

    const update = () => {
      const reducedMotion = mediaMotion?.matches ?? false;
      const isTouch = mediaTouchOnly?.matches ?? false;
      const supports3D =
        typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
          ? CSS.supports('transform-style', 'preserve-3d') && CSS.supports('perspective', '1500px')
          : true;
      setEnv({
        useCorridor: window.innerWidth >= 900 && !reducedMotion && supports3D,
        isTouch,
        reducedMotion
      });
    };

    window.addEventListener('resize', update, { passive: true });
    mediaMotion?.addEventListener?.('change', update);
    mediaTouchOnly?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      mediaMotion?.removeEventListener?.('change', update);
      mediaTouchOnly?.removeEventListener?.('change', update);
    };
  }, []);

  return env;
}

export default function ProjectsSection({ className = '' }) {
  const { useCorridor, isTouch, reducedMotion } = useCorridorEnvironment();
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [shouldPlayIntro, setShouldPlayIntro] = useState(false);

  const sectionRef = useRef(null);
  const openerRef = useRef(null);
  const introPlayedRef = useRef(false);
  const visionDominoRef = useRef(null);

  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const introLayerRef = useRef(null);
  const marqueeLayerRef = useRef(null);
  const marqueeRowARef = useRef(null);
  const marqueeRowBRef = useRef(null);
  const marqueeAnimsRef = useRef({ animA: null, animB: null });
  const dhoniLayerRef = useRef(null);

  const cardRefs = useRef([]);
  const tiltRefs = useRef([]);
  const glareRefs = useRef([]);
  const dotRefs = useRef([]);
  const counterRef = useRef(null);
  const listCardRefs = useRef([]);

  const activeSceneRef = useRef(0);
  const activeProjectRef = useRef(0);
  const tiltStateRef = useRef(
    PROJECT_SCENES.map(() => ({ rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50, hover: false }))
  );

  // Trigger intro entrance once when #projects enters viewport
  useEffect(() => {
    if (reducedMotion) {
      introPlayedRef.current = true;
      setShouldPlayIntro(false);
      return undefined;
    }

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      if (!introPlayedRef.current) {
        introPlayedRef.current = true;
        setShouldPlayIntro(true);
      }
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !introPlayedRef.current) {
          introPlayedRef.current = true;
          setShouldPlayIntro(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const handleOpenDetails = useCallback((project, triggerEl) => {
    openerRef.current = triggerEl || null;
    setSelectedProject(project);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const scrollToScene = useCallback(
    (sceneIndex) => {
      const track = trackRef.current;
      if (!track) return;
      const clampedIdx = clamp(sceneIndex, 0, SCENES.length - 1);
      const vh = window.innerHeight || 900;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(1, (track.offsetHeight || (SCENES.length + 1) * vh) - vh);
      const targetY = trackTop + (clampedIdx / Math.max(1, SCENES.length - 1)) * maxScroll;
      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });
    },
    [reducedMotion]
  );

  const handleFocusCard = useCallback(
    (projectIdx) => {
      if (useCorridor) {
        scrollToScene(projectIdx + 1);
      }
    },
    [useCorridor, scrollToScene]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (selectedProject || !useCorridor) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        scrollToScene(activeSceneRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        scrollToScene(activeSceneRef.current - 1);
      }
    },
    [selectedProject, useCorridor, scrollToScene]
  );

  const kickRafRef = useRef(null);

  const handleTiltMove = useCallback(
    (index, e) => {
      if (!useCorridor || isTouch || reducedMotion) return;
      if (activeProjectRef.current !== index) return;
      const card = cardRefs.current[index];
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const st = tiltStateRef.current[index];
      if (!st) return;
      st.tx = -ny * 5;
      st.ty = nx * 5;
      st.gx = ((e.clientX - rect.left) / rect.width) * 100;
      st.gy = ((e.clientY - rect.top) / rect.height) * 100;
      st.hover = true;
      kickRafRef.current?.();
    },
    [useCorridor, isTouch, reducedMotion]
  );

  const handleTiltLeave = useCallback((index) => {
    const st = tiltStateRef.current[index];
    if (!st) return;
    st.tx = 0;
    st.ty = 0;
    st.hover = false;
    kickRafRef.current?.();
  }, []);

  // 3D Corridor scroll + single rAF loop
  useEffect(() => {
    if (!useCorridor) return undefined;

    const track = trackRef.current;
    if (!track) return undefined;

    let isVisible = true;
    let rafId = 0;
    let currentP = 0;
    let targetP = 0;
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let velocity = 0;
    let marqueeRate = 1;
    let marqueePaused = false;

    const computeTargetP = () => {
      const vh = window.innerHeight || 900;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const trackHeight = track.offsetHeight || (SCENES.length + 1) * vh;
      const maxScroll = Math.max(1, trackHeight - vh);
      const raw = clamp(window.scrollY - trackTop, 0, maxScroll);
      return (raw / maxScroll) * Math.max(1, SCENES.length - 1);
    };

    const renderFrame = () => {
      rafId = 0;
      currentP += (targetP - currentP) * 0.14;
      if (Math.abs(targetP - currentP) < 0.0005) currentP = targetP;

      velocity *= 0.86;
      if (Math.abs(velocity) < 5) velocity = 0;

      // Nearest scene index
      const nearestScene = clamp(Math.round(currentP), 0, SCENES.length - 1);
      if (nearestScene !== activeSceneRef.current) {
        activeSceneRef.current = nearestScene;
        setActiveSceneIdx(nearestScene);
      }

      // 1. INTRO SCENE (index 0)
      if (introLayerRef.current) {
        const d = 0 - currentP;
        const z = -d * DEPTH;
        const scale = d < 0 ? 1 + clamp(-d, 0, 1) * 0.14 : 1 - clamp(d, 0, 1) * 0.12;
        const opacity = d >= -0.15 ? 1 : clamp(1 - (-d - 0.15) / 0.75, 0, 1);
        const hidden = opacity <= 0.005;
        introLayerRef.current.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(4)})`;
        introLayerRef.current.style.opacity = opacity.toFixed(3);
        introLayerRef.current.style.visibility = hidden ? 'hidden' : 'visible';
        introLayerRef.current.style.pointerEvents = Math.abs(d) < 0.45 ? 'auto' : 'none';
      }

      // 2. PROJECT SCENES (indices 1..PROJECT_SCENES.length)
      let nearestProjIdx = 0;
      let nearestProjDist = Infinity;

      for (let i = 0; i < PROJECT_SCENES.length; i++) {
        const sceneIdx = i + 1;
        const el = cardRefs.current[i];
        if (!el) continue;

        const d = sceneIdx - currentP;
        const absD = Math.abs(d);
        if (absD < nearestProjDist) {
          nearestProjDist = absD;
          nearestProjIdx = i;
        }

        const side = i % 2 === 0 ? -1 : 1;
        const isActive = d >= -0.5 && d <= 0.5;
        const centerEase = clamp(1 - absD / 0.5, 0, 1);

        const z = -d * DEPTH;
        const spreadX = side * SIDE * clamp(absD, 0, 1.6);
        const x = spreadX * (1 - centerEase);
        const y = -1.2 * d;
        const rotY = -side * TILT * clamp(d, 0, 1.4) * (1 - centerEase);
        const scale = 0.86 + 0.14 * centerEase;

        let opacity = 1;
        let blurPx = 0;
        if (d < -0.15) {
          opacity = clamp(1 - (-d - 0.15) / 0.75, 0, 1);
        } else if (d > 0.25) {
          // Distant cards sit softly blurred like mist/dew behind the intro & active card,
          // then sharpen and clear one by one as the user scrolls into them.
          const distT = clamp((d - 0.25) / 0.75, 0, 1);
          opacity = clamp(1 - distT * 0.72 - Math.max(0, d - 1.2) * 0.14, 0.08, 1);
          blurPx = clamp((d - 0.25) * 18, 0, 22);
        }

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}vw), calc(-50% + ${y.toFixed(2)}vh), ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blurPx > 0.4 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
        el.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';
        el.style.zIndex = String(Math.round(1000 - d * 10));
        el.style.willChange = absD < 3.5 ? 'transform, opacity' : 'auto';
        el.style.pointerEvents = isActive ? 'auto' : 'none';
        el.setAttribute('data-active', isActive ? 'true' : 'false');
      }

      activeProjectRef.current = nearestProjIdx;

      // Project counter (only visible on project scenes)
      if (counterRef.current) {
        const isProjScene = SCENES[nearestScene]?.type === 'project';
        const idxStr = String(nearestProjIdx + 1).padStart(2, '0');
        const totStr = String(PROJECT_SCENES.length).padStart(2, '0');
        counterRef.current.textContent = `${idxStr} / ${totStr}`;
        counterRef.current.style.opacity = isProjScene ? '1' : '0';
      }

      // 3. MARQUEE SCENE (index PROJECT_SCENES.length + 1)
      const marqueeIdx = PROJECT_SCENES.length + 1;
      const dMarquee = marqueeIdx - currentP;
      if (marqueeLayerRef.current) {
        const z = -dMarquee * DEPTH;
        const scale = dMarquee < 0 ? 1 + clamp(-dMarquee, 0, 1) * 0.1 : 1 - clamp(dMarquee, 0, 1) * 0.12;
        let opacity = 1;
        if (dMarquee < -0.15) {
          opacity = clamp(1 - (-dMarquee - 0.15) / 0.75, 0, 1);
        } else if (dMarquee > 1.0) {
          opacity = clamp(1 - (dMarquee - 1.0) / 1.2, 0, 1);
        }
        marqueeLayerRef.current.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(4)})`;
        marqueeLayerRef.current.style.opacity = opacity.toFixed(3);
        marqueeLayerRef.current.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';
        marqueeLayerRef.current.style.pointerEvents = Math.abs(dMarquee) < 0.5 ? 'auto' : 'none';

        const enterT = clamp(1 - Math.abs(dMarquee) / 1.2, 0, 1);
        if (marqueeRowARef.current) {
          marqueeRowARef.current.style.transform = `translateX(${((1 - enterT) * -8).toFixed(2)}vw)`;
          marqueeRowARef.current.style.opacity = enterT.toFixed(3);
        }
        if (marqueeRowBRef.current) {
          marqueeRowBRef.current.style.transform = `translateX(${((1 - enterT) * 8).toFixed(2)}vw)`;
          marqueeRowBRef.current.style.opacity = (0.7 * enterT).toFixed(3);
        }
      }

      // Web Animations API playback rate + pause/resume when |d| > 1.4
      const { animA, animB } = marqueeAnimsRef.current;
      if (animA && animB) {
        if (Math.abs(dMarquee) > 1.4) {
          if (!marqueePaused) {
            animA.pause();
            animB.pause();
            marqueePaused = true;
          }
        } else {
          if (marqueePaused) {
            animA.play();
            animB.play();
            marqueePaused = false;
          }
          const targetRate = 1 + Math.min(Math.abs(velocity) / 1400, 3.5);
          marqueeRate += (targetRate - marqueeRate) * 0.12;
          if (Math.abs(marqueeRate - 1) < 0.01 && targetRate === 1) marqueeRate = 1;
          animA.updatePlaybackRate?.(marqueeRate);
          animB.updatePlaybackRate?.(marqueeRate);
        }
      }

      // 4. DHONI SCENE (last index SCENES.length - 1)
      const dhoniIdx = SCENES.length - 1;
      if (dhoniLayerRef.current) {
        const dDhoni = dhoniIdx - currentP;
        const z = -dDhoni * DEPTH;
        const scale = dDhoni < 0 ? 1 + clamp(-dDhoni, 0, 1) * 0.1 : 1 - clamp(dDhoni, 0, 1) * 0.12;
        let opacity = 1;
        if (dDhoni < -0.15) {
          opacity = clamp(1 - (-dDhoni - 0.15) / 0.75, 0, 1);
        } else if (dDhoni > 0.25) {
          opacity = clamp(1 - (dDhoni - 0.25) / 0.5, 0, 1);
        }
        dhoniLayerRef.current.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(4)})`;
        dhoniLayerRef.current.style.opacity = opacity.toFixed(3);
        dhoniLayerRef.current.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';
        dhoniLayerRef.current.style.pointerEvents = Math.abs(dDhoni) < 0.5 ? 'auto' : 'none';
      }

      // 5. PROGRESS RAIL DOTS (one per scene)
      for (let i = 0; i < SCENES.length; i++) {
        const dot = dotRefs.current[i];
        if (!dot) continue;
        const isDotActive = i === nearestScene;
        dot.style.transform = isDotActive ? 'scale(1.5)' : 'scale(1)';
        dot.style.backgroundColor = isDotActive ? '#ffffff' : 'rgba(255, 255, 255, 0.28)';
        dot.style.boxShadow = isDotActive ? '0 0 12px rgba(255, 255, 255, 0.65)' : 'none';
        dot.setAttribute('aria-current', isDotActive ? 'true' : 'false');
      }

      // 6. CURSOR TILT ON ACTIVE PROJECT CARD
      let tiltMoving = false;
      for (let i = 0; i < PROJECT_SCENES.length; i++) {
        const st = tiltStateRef.current[i];
        const tiltEl = tiltRefs.current[i];
        const glareEl = glareRefs.current[i];
        if (!st) continue;
        if (i !== nearestProjIdx || SCENES[nearestScene]?.type !== 'project') {
          st.tx = 0;
          st.ty = 0;
          st.hover = false;
        }
        st.rx += (st.tx - st.rx) * 0.16;
        st.ry += (st.ty - st.ry) * 0.16;
        if (Math.abs(st.tx - st.rx) > 0.01 || Math.abs(st.ty - st.ry) > 0.01) {
          tiltMoving = true;
        } else {
          st.rx = st.tx;
          st.ry = st.ty;
        }
        if (tiltEl) {
          tiltEl.style.transform =
            Math.abs(st.rx) > 0.01 || Math.abs(st.ry) > 0.01
              ? `perspective(1000px) rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(2)}deg)`
              : '';
        }
        if (glareEl) {
          glareEl.style.opacity = st.hover ? '0.65' : '0';
          if (st.hover) {
            glareEl.style.background = `radial-gradient(circle at ${st.gx.toFixed(1)}% ${st.gy.toFixed(1)}%, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0) 55%)`;
          }
        }
      }

      const stillChanging =
        Math.abs(targetP - currentP) > 0.0005 ||
        Math.abs(velocity) > 5 ||
        tiltMoving ||
        Math.abs(marqueeRate - 1) > 0.02;

      if (isVisible && stillChanging) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const kickRaf = () => {
      if (!rafId && isVisible) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    kickRafRef.current = kickRaf;

    const handleScroll = () => {
      const now = performance.now();
      const dt = Math.max(8, now - lastScrollTime) / 1000;
      const dy = window.scrollY - lastScrollY;
      velocity = dy / dt;
      lastScrollY = window.scrollY;
      lastScrollTime = now;
      targetP = computeTargetP();
      kickRaf();
    };

    const handleResize = () => {
      targetP = computeTargetP();
      kickRaf();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) {
          targetP = computeTargetP();
          kickRaf();
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(track);

    targetP = computeTargetP();
    currentP = targetP;
    renderFrame();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [useCorridor]);

  // Fallback list card fade-up observer
  useEffect(() => {
    if (useCorridor || reducedMotion) return undefined;
    const cards = listCardRefs.current.filter(Boolean);
    if (!cards.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-entered', 'true');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    cards.forEach((c) => observer.observe(c));
    return () => observer.disconnect();
  }, [useCorridor, reducedMotion]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      role="region"
      aria-label="Projects"
      onKeyDown={handleKeyDown}
      style={{ backgroundColor: THEME.bg, color: THEME.text }}
      className={`relative w-full ${className}`}
    >
      {/* Visually hidden full project list for screen readers and SEO */}
      <ul className="sr-only">
        {PROJECT_SCENES.map(({ project: p }) => (
          <li key={p.id}>
            <span>{p.title}</span> — <span>{p.kind}</span>: <span>{p.summary}</span>
            {p.links?.live && (
              <a href={p.links.live} target="_blank" rel="noopener noreferrer">
                {p.links.live}
              </a>
            )}
          </li>
        ))}
      </ul>

      {useCorridor ? (
        /* ================= 3D SCROLL-DRIVEN CORRIDOR ================= */
        <div
          ref={trackRef}
          style={{ height: `${(SCENES.length + 1) * 100}vh` }}
          className="relative w-full"
        >
          <div
            ref={stageRef}
            className="sticky top-0 w-full h-[100dvh] overflow-hidden flex flex-col"
            style={{ paddingTop: 'calc(var(--nav-h, 72px) + 2vh)' }}
          >
            {/* Heading + Project Counter */}
            <div className="projects-heading-wrap relative z-30 shrink-0 flex flex-col items-center">
              <SectionHeading text="Projects" />
              <span
                ref={counterRef}
                className="font-mono text-xs tracking-widest text-[#a1a1aa] mt-1 transition-opacity duration-200"
              >
                01 / {String(PROJECT_SCENES.length).padStart(2, '0')}
              </span>
            </div>

            {/* 3D Corridor Viewport */}
            <div className="projects-corridor-viewport relative flex-1 min-h-0 w-full">
              <div className="projects-world relative w-full h-full">
                {/* Scene 0: Intro ("CODING THE LOGIC, ANIMATING THE VISION") */}
                <div
                  ref={introLayerRef}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ zIndex: 1100, willChange: 'transform, opacity' }}
                >
                  <IntroPanel
                    visionDominoRef={visionDominoRef}
                    shouldPlayIntro={shouldPlayIntro}
                    canPrev={activeSceneIdx > 0}
                    canNext={activeSceneIdx < SCENES.length - 1}
                    onPrev={() => scrollToScene(activeSceneRef.current - 1)}
                    onNext={() => scrollToScene(activeSceneRef.current + 1)}
                  />
                </div>

                {/* Scenes 1..N: Project Cards */}
                {PROJECT_SCENES.map(({ project }, index) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={index}
                    total={PROJECT_SCENES.length}
                    cardRef={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    tiltRef={(el) => {
                      tiltRefs.current[index] = el;
                    }}
                    glareRef={(el) => {
                      glareRefs.current[index] = el;
                    }}
                    onOpenDetails={handleOpenDetails}
                    onFocusCard={handleFocusCard}
                    onTiltMove={handleTiltMove}
                    onTiltLeave={handleTiltLeave}
                    className="absolute left-1/2 top-[50%]"
                    style={{ width: CARD_W }}
                  />
                ))}

                {/* Scene N+1: Marquee ("Explore my Three.js animation skills") */}
                <div
                  ref={marqueeLayerRef}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ zIndex: 900, willChange: 'transform, opacity' }}
                >
                  <MarqueeScene
                    rowARef={marqueeRowARef}
                    rowBRef={marqueeRowBRef}
                    animationsRef={marqueeAnimsRef}
                    reducedMotion={reducedMotion}
                  />
                </div>

                {/* Scene N+2: Dhoni (last) */}
                <div
                  ref={dhoniLayerRef}
                  className="absolute inset-0 flex items-center justify-start pl-[7vw] lg:pl-[9vw]"
                  style={{ zIndex: 850, willChange: 'transform, opacity' }}
                >
                  <DhoniPanel onPrev={() => scrollToScene(SCENES.length - 2)} />
                </div>
              </div>
            </div>

            {/* Right Progress Rail (one dot per scene in SCENES) */}
            <nav
              aria-label="Project progress"
              className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col items-end gap-3"
            >
              {SCENES.map((scene, index) => (
                <button
                  key={`${scene.type}-${scene.id || index}`}
                  type="button"
                  onClick={() => scrollToScene(index)}
                  aria-label={`Jump to ${scene.label}`}
                  className="group flex items-center gap-2.5 py-1 px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 rounded-full"
                >
                  <span className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 font-mono text-[11px] bg-neutral-900/95 border border-white/15 px-2 py-0.5 rounded-full text-white shadow-xs whitespace-nowrap pointer-events-none">
                    {scene.label}
                  </span>
                  <span
                    ref={(el) => {
                      dotRefs.current[index] = el;
                    }}
                    className="w-2.5 h-2.5 rounded-full transition-transform duration-200 block"
                    style={{
                      backgroundColor:
                        index === 0 ? '#ffffff' : 'rgba(255, 255, 255, 0.28)',
                      boxShadow: index === 0 ? '0 0 12px rgba(255, 255, 255, 0.65)' : 'none',
                      transform: index === 0 ? 'scale(1.5)' : 'scale(1)'
                    }}
                  />
                </button>
              ))}
            </nav>
          </div>
        </div>
      ) : (
        /* ================= FALLBACK VERTICAL LIST (<900px, reduced motion, or no 3D) ================= */
        <div
          className="w-full max-w-[min(92vw,1120px)] mx-auto pb-12 overflow-x-clip"
          style={{ paddingTop: 'calc(var(--nav-h, 64px) + 2vh)' }}
        >
          <div className="projects-heading-wrap mb-4 sm:mb-6">
            <SectionHeading text="Projects" />
          </div>

          {/* 1. Intro */}
          <IntroPanel
            visionDominoRef={visionDominoRef}
            shouldPlayIntro={shouldPlayIntro && !reducedMotion}
            isListMode
          />

          {/* 2. Project Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mt-4">
            {PROJECT_SCENES.map(({ project }, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                total={PROJECT_SCENES.length}
                cardRef={(el) => {
                  listCardRefs.current[index] = el;
                }}
                onOpenDetails={handleOpenDetails}
                isListMode
                className="project-list-card w-full"
              />
            ))}
          </div>

          {/* 3. Marquee */}
          <div className="my-12 sm:my-16 overflow-hidden">
            <MarqueeScene reducedMotion={reducedMotion} isMobile />
          </div>

          {/* 4. Dhoni */}
          <div className="mt-8 mb-4">
            <DhoniPanel isListMode />
          </div>
        </div>
      )}

      {/* Details Slide-over Drawer */}
      <ProjectDetailsDrawer
        project={selectedProject}
        onClose={handleCloseDetails}
        returnFocusRef={openerRef}
      />
    </section>
  );
}
