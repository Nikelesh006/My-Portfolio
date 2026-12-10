import { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import SectionHeading from './SectionHeading';
import ProjectCard from './ProjectCard';
import ProjectDetailsDrawer from './ProjectDetailsDrawer';
import DominoLettering from './DominoLettering';
import StarBorder from './StarBorder';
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

function ClosingPanel({
  wrapRef,
  textRef,
  imgRef,
  visionDominoRef,
  onPrev,
  onNext,
  alwaysVisible = false
}) {
  return (
    <div
      ref={wrapRef}
      data-closing-active={alwaysVisible ? 'true' : 'false'}
      className={`projects-closing-panel relative w-full h-full flex items-center justify-center px-4 ${
        alwaysVisible ? 'flex-col md:flex-row gap-8 md:gap-12' : ''
      }`}
    >
      <div
        ref={textRef}
        aria-label="Coding the logic, animating the vision"
        className={`flex flex-col items-center justify-center gap-2 sm:gap-3 max-w-[92vw] py-3 px-4 overflow-visible ${
          alwaysVisible ? 'md:items-start' : ''
        }`}
        style={alwaysVisible ? undefined : { willChange: 'transform' }}
      >
        <DominoLettering
          ref={visionDominoRef}
          text="Coding the logic,"
          color="#ffffff"
          fall="side"
          direction="right"
          trigger="mount"
          intro
          chain
          clickTopple
          loop={false}
          push={1.8}
          toppleAt={20}
          area="self"
          uppercase
          className="overflow-visible"
          style={{
            fontSize: 'clamp(2rem, min(5vw, 6.8vh), 4.5rem)',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '0.02em'
          }}
        />
        <DominoLettering
          text="animating the vision"
          color="#c4b5fd"
          fall="side"
          direction="right"
          trigger="mount"
          intro
          chain
          clickTopple
          loop={false}
          push={1.8}
          toppleAt={20}
          area="self"
          uppercase
          className="overflow-visible"
          style={{
            fontSize: 'clamp(2rem, min(5vw, 6.8vh), 4.5rem)',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '0.02em'
          }}
        />

        {/* Left & Right arrow controls below the closing text */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous"
            className="w-11 h-11 rounded-full border border-white/25 bg-white/[0.06] text-white flex items-center justify-center hover:bg-white/15 hover:border-white/45 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next"
            className="w-11 h-11 rounded-full border border-white/25 bg-white/[0.06] text-white flex items-center justify-center hover:bg-white/15 hover:border-white/45 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Cutout portrait revealed on the right as the closing text shifts left */}
      <div
        ref={imgRef}
        className={
          alwaysVisible
            ? 'flex items-center justify-center shrink-0'
            : 'absolute right-[6vw] lg:right-[9vw] top-1/2 flex items-center justify-center pointer-events-auto opacity-0'
        }
        style={
          alwaysVisible
            ? undefined
            : { willChange: 'transform, opacity', transform: 'translate3d(70px, -50%, 0)' }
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
              alwaysVisible
                ? 'max-h-[40vh] md:max-h-[48vh] w-auto object-contain select-none block'
                : 'max-h-[56vh] w-auto max-w-[32vw] object-contain select-none block'
            }
            style={{
              filter: 'drop-shadow(0 18px 36px rgba(0, 0, 0, 0.78))'
            }}
          />
        </StarBorder>
      </div>
    </div>
  );
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function useCorridorEnvironment() {
  const [env, setEnv] = useState(() => {
    if (typeof window === 'undefined') {
      return { useCorridor: false, isTouch: false, reducedMotion: false };
    }
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
    const isTouch = window.matchMedia?.('(hover: none) and (pointer: coarse)')?.matches ?? false;
    const supports3D =
      typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
        ? CSS.supports('transform-style', 'preserve-3d')
        : true;
    const useCorridor = window.innerWidth >= 900 && !reducedMotion && supports3D;
    return { useCorridor, isTouch, reducedMotion };
  });

  useEffect(() => {
    const mediaMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const mediaTouchOnly = window.matchMedia?.('(hover: none) and (pointer: coarse)');
    const update = () => {
      const reducedMotion = mediaMotion?.matches ?? false;
      const isTouch = mediaTouchOnly?.matches ?? false;
      const supports3D =
        typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
          ? CSS.supports('transform-style', 'preserve-3d')
          : true;
      const useCorridor = window.innerWidth >= 900 && !reducedMotion && supports3D;
      setEnv({ useCorridor, isTouch, reducedMotion });
    };

    window.addEventListener('resize', update);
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
  const openerRef = useRef(null);
  const quoteWrapRef = useRef(null);
  const visionDominoRef = useRef(null);
  const closingTextRef = useRef(null);
  const closingImgRef = useRef(null);

  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const tiltRefs = useRef([]);
  const glareRefs = useRef([]);
  const dotRefs = useRef([]);
  const counterRef = useRef(null);
  const listCardRefs = useRef([]);

  const activeIdxRef = useRef(0);
  const tiltStateRef = useRef(
    PROJECTS.map(() => ({ tx: 0, ty: 0, rx: 0, ry: 0, gx: 50, gy: 50, hover: false }))
  );

  // Preload only the first two project images
  useEffect(() => {
    if (typeof window === 'undefined') return;
    PROJECTS.slice(0, 2).forEach((p) => {
      if (p.image) {
        const img = new window.Image();
        img.src = p.image;
      }
    });
  }, []);

  const handleOpenDetails = useCallback((project, triggerEl) => {
    openerRef.current = triggerEl;
    setSelectedProject(project);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const scrollToProject = useCallback((index) => {
    const track = trackRef.current;
    if (!track) return;
    const clampedIdx = clamp(index, 0, PROJECTS.length - 1);
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const targetY = trackTop + clampedIdx * (window.innerHeight * 0.9);
    window.scrollTo({
      top: targetY,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  }, [reducedMotion]);

  const scrollToClosingStage = useCallback(
    (direction) => {
      const track = trackRef.current;
      if (!track) {
        if (direction === 'prev') {
          const lastCard = listCardRefs.current[PROJECTS.length - 1];
          lastCard?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
        } else {
          closingImgRef.current?.scrollIntoView({
            behavior: reducedMotion ? 'auto' : 'smooth',
            block: 'center'
          });
        }
        return;
      }

      const vh = window.innerHeight || 900;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(1, (track.offsetHeight || (PROJECTS.length + 2) * vh) - vh);
      const currentP = clamp(window.scrollY - trackTop, 0, maxScroll) / (vh * 0.9);

      let targetP;
      if (direction === 'prev') {
        targetP = currentP > PROJECTS.length + 0.15 ? PROJECTS.length - 0.15 : PROJECTS.length - 1;
      } else {
        targetP = PROJECTS.length + 0.95;
      }

      const targetY = trackTop + clamp(targetP * (vh * 0.9), 0, maxScroll);
      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });
    },
    [reducedMotion]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (!useCorridor) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        scrollToProject(activeIdxRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        scrollToProject(activeIdxRef.current - 1);
      }
    },
    [useCorridor, scrollToProject]
  );

  const handleFocusCard = useCallback(
    (index) => {
      if (!useCorridor) return;
      if (activeIdxRef.current !== index) {
        scrollToProject(index);
      }
    },
    [useCorridor, scrollToProject]
  );

  const kickRafRef = useRef(null);

  const handleTiltMove = useCallback(
    (index, e) => {
      if (!useCorridor || isTouch || reducedMotion) return;
      if (activeIdxRef.current !== index) return;
      const card = cardRefs.current[index];
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 to 1
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const st = tiltStateRef.current[index];
      st.tx = -ny * 5; // rotateX
      st.ty = nx * 5; // rotateY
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

    const computeTargetP = () => {
      const vh = window.innerHeight || 900;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const trackHeight = track.offsetHeight || (PROJECTS.length + 1) * vh;
      const maxScroll = Math.max(1, trackHeight - vh);
      const raw = clamp(window.scrollY - trackTop, 0, maxScroll);
      return raw / (vh * 0.9);
    };

    targetP = computeTargetP();
    currentP = targetP;

    const renderFrame = (now) => {
      rafId = 0;

      // Smooth progress & decay velocity
      const pDiff = targetP - currentP;
      currentP += Math.abs(pDiff) < 0.0005 ? pDiff : pDiff * 0.22;
      velocity *= 0.86;
      if (Math.abs(velocity) < 5) velocity = 0;

      // Update cards directly on DOM
      let nearestIdx = 0;
      let nearestDist = Infinity;

      for (let i = 0; i < PROJECTS.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const d = i - currentP;
        const absD = Math.abs(d);
        if (absD < nearestDist) {
          nearestDist = absD;
          nearestIdx = i;
        }

        const isActive = d >= -0.5 && d <= 0.5;
        const side = i % 2 === 0 ? -1 : 1;

        // Smooth center blend: 0 when centered, 1 when |d| >= 0.5
        const centerBlend = clamp((absD - 0.1) / 0.4, 0, 1);
        const easedBlend = centerBlend * centerBlend * (3 - 2 * centerBlend);

        const xVw = side * SIDE * clamp(absD, 0, 1.6) * easedBlend;
        const yVh = -1.2 * d;
        const zPx = -d * DEPTH;
        const rotY = -side * TILT * clamp(d, 0, 1.4);
        const scale = 1 - 0.14 * easedBlend;

        let opacity = 1;
        if (d < -0.15) {
          opacity = clamp(1 - (-0.15 - d) / 0.75, 0, 1);
        } else if (d > 1.2) {
          opacity = clamp(1 - (d - 1.2) / 2.0, 0, 1);
        }

        el.style.transform = `translate3d(calc(-50% + ${xVw.toFixed(3)}vw), calc(-50% + ${yVh.toFixed(3)}vh), ${zPx.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';
        el.style.zIndex = String(Math.round(1000 - d * 10));
        el.style.willChange = absD < 3.5 ? 'transform, opacity' : 'auto';
        el.style.pointerEvents = isActive ? 'auto' : 'none';
        el.setAttribute('data-active', isActive ? 'true' : 'false');
      }

      activeIdxRef.current = nearestIdx;

      // Update mini counter, closing panel entrance & scroll-driven text->left + image->right reveal
      const closingActive = currentP >= PROJECTS.length - 0.35;
      const qOpacity = clamp((currentP - (PROJECTS.length - 0.55)) / 0.35, 0, 1);
      if (quoteWrapRef.current) {
        quoteWrapRef.current.style.opacity = qOpacity.toFixed(3);
        quoteWrapRef.current.style.pointerEvents = qOpacity > 0.2 ? 'auto' : 'none';
        quoteWrapRef.current.setAttribute('data-closing-active', closingActive ? 'true' : 'false');
      }

      const revealRaw = clamp((currentP - (PROJECTS.length + 0.05)) / 0.85, 0, 1);
      const reveal = revealRaw * revealRaw * (3 - 2 * revealRaw);
      if (closingTextRef.current) {
        closingTextRef.current.style.transform = `translate3d(${(-reveal * 18).toFixed(2)}vw, 0, 0) scale(${(1 - reveal * 0.14).toFixed(3)})`;
      }
      if (closingImgRef.current) {
        closingImgRef.current.style.opacity = reveal.toFixed(3);
        closingImgRef.current.style.transform = `translate3d(${((1 - reveal) * 70).toFixed(1)}px, calc(-50% + ${((1 - reveal) * 24).toFixed(1)}px), 0) scale(${(0.92 + reveal * 0.08).toFixed(3)})`;
      }

      if (counterRef.current) {
        const idxStr = String(nearestIdx + 1).padStart(2, '0');
        const totStr = String(PROJECTS.length).padStart(2, '0');
        counterRef.current.textContent = `${idxStr} / ${totStr}`;
        counterRef.current.style.opacity = String((1 - qOpacity).toFixed(3));
      }

      for (let i = 0; i < PROJECTS.length; i++) {
        const dot = dotRefs.current[i];
        if (!dot) continue;
        const isDotActive = i === nearestIdx;
        dot.style.transform = isDotActive ? 'scale(1.5)' : 'scale(1)';
        dot.style.backgroundColor = isDotActive ? '#ffffff' : 'rgba(255, 255, 255, 0.28)';
        dot.style.boxShadow = isDotActive ? '0 0 12px rgba(255, 255, 255, 0.65)' : 'none';
        dot.setAttribute('aria-current', isDotActive ? 'true' : 'false');
      }

      // Lerp cursor tilt & glare on active card
      let tiltMoving = false;
      for (let i = 0; i < PROJECTS.length; i++) {
        const st = tiltStateRef.current[i];
        const tiltEl = tiltRefs.current[i];
        const glareEl = glareRefs.current[i];
        if (i !== nearestIdx) {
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

      // Keep running only while changing and visible
      const stillChanging =
        Math.abs(targetP - currentP) > 0.0005 || Math.abs(velocity) > 5 || tiltMoving;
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
      const dt = Math.max(8, now - lastScrollTime);
      const dy = window.scrollY - lastScrollY;
      velocity = (dy / dt) * 1000;
      lastScrollY = window.scrollY;
      lastScrollTime = now;
      targetP = computeTargetP();
      kickRaf();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) {
          targetP = computeTargetP();
          kickRaf();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    observer.observe(track);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    // Initial render
    kickRaf();

    return () => {
      kickRafRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [useCorridor, isTouch]);

  // Fallback vertical list fade-up observer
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
      aria-label="Projects"
      onKeyDown={handleKeyDown}
      style={{ backgroundColor: THEME.bg, color: THEME.text }}
      className={`relative w-full ${className}`}
    >
      {/* Visually hidden full project list for screen readers and SEO */}
      <ul className="sr-only">
        {PROJECTS.map((p) => (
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
          style={{ height: `${(PROJECTS.length + 2) * 100}vh` }}
          className="relative w-full"
        >
          <div
            ref={stageRef}
            className="sticky top-0 w-full h-[100dvh] overflow-hidden flex flex-col"
            style={{ paddingTop: 'calc(var(--nav-h, 72px) + 2vh)' }}
          >
            {/* Heading + Mini Counter */}
            <div className="projects-heading-wrap relative z-20 shrink-0 flex flex-col items-center">
              <SectionHeading text="Projects" />
              <span
                ref={counterRef}
                className="font-mono text-xs tracking-widest text-[#a1a1aa] mt-1"
              >
                01 / {String(PROJECTS.length).padStart(2, '0')}
              </span>
            </div>

            {/* 3D Corridor Viewport */}
            <div className="projects-corridor-viewport relative flex-1 min-h-0 w-full">
              <div className="projects-world relative w-full h-full">
                {PROJECTS.map((project, index) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={index}
                    total={PROJECTS.length}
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
              </div>

              {/* Closing Text Finale (shown once all projects scroll past) */}
              <div
                ref={quoteWrapRef}
                className="projects-closing-overlay absolute inset-0 z-20 flex items-center justify-center opacity-0 pointer-events-none"
                style={{ paddingBottom: '4vh' }}
              >
                <ClosingPanel
                  textRef={closingTextRef}
                  imgRef={closingImgRef}
                  visionDominoRef={visionDominoRef}
                  onPrev={() => scrollToClosingStage('prev')}
                  onNext={() => scrollToClosingStage('next')}
                />
              </div>
            </div>

            {/* Right Progress Rail */}
            <nav
              aria-label="Project progress"
              className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col items-end gap-3"
            >
              {PROJECTS.map((project, index) => {
                const num = String(index + 1).padStart(2, '0');
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => scrollToProject(index)}
                    aria-label={`Jump to ${num} ${project.title}`}
                    className="group flex items-center gap-2.5 py-1 px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 rounded-full"
                  >
                    <span className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 font-mono text-[11px] bg-neutral-900/95 border border-white/15 px-2 py-0.5 rounded-full text-white shadow-xs whitespace-nowrap pointer-events-none">
                      {num} {project.title}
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
                );
              })}
            </nav>
          </div>
        </div>
      ) : (
        /* ================= FALLBACK VERTICAL LIST (<900px, reduced motion, or no 3D) ================= */
        <div
          className="w-full max-w-[min(92vw,1120px)] mx-auto pb-12"
          style={{ paddingTop: 'calc(var(--nav-h, 64px) + 2vh)' }}
        >
          <div className="projects-heading-wrap mb-6 sm:mb-8">
            <SectionHeading text="Projects" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {PROJECTS.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                total={PROJECTS.length}
                cardRef={(el) => {
                  listCardRefs.current[index] = el;
                }}
                onOpenDetails={handleOpenDetails}
                isListMode
                className="project-list-card w-full"
              />
            ))}
          </div>

          <div className="mt-14 sm:mt-16 mb-4 py-4">
            <ClosingPanel
              alwaysVisible
              imgRef={closingImgRef}
              visionDominoRef={visionDominoRef}
              onPrev={() => scrollToClosingStage('prev')}
              onNext={() => scrollToClosingStage('next')}
            />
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
