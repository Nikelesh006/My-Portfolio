import { useEffect, useRef, useState, useCallback } from 'react';
import SectionHeading from './SectionHeading';
import ProjectCard from './ProjectCard';
import ProjectDetailsDrawer from './ProjectDetailsDrawer';
import { PROJECTS } from '../data/projects';

// 3D Corridor layout constants
export const DEPTH = 760;
export const SIDE = 26; // vw
export const TILT = 16; // deg
export const CARD_W = 'clamp(320px, 46vw, 760px)';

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

  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const tiltRefs = useRef([]);
  const glareRefs = useRef([]);
  const dotRefs = useRef([]);
  const counterRef = useRef(null);
  const floorRef = useRef(null);
  const orb1Ref = useRef(null);
  const orb2Ref = useRef(null);
  const speedLayerRef = useRef(null);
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

      // Update mini counter & progress rail dots without React re-render
      if (counterRef.current) {
        const idxStr = String(nearestIdx + 1).padStart(2, '0');
        const totStr = String(PROJECTS.length).padStart(2, '0');
        counterRef.current.textContent = `${idxStr} / ${totStr}`;
      }

      for (let i = 0; i < PROJECTS.length; i++) {
        const dot = dotRefs.current[i];
        if (!dot) continue;
        const isDotActive = i === nearestIdx;
        dot.style.transform = isDotActive ? 'scale(1.5)' : 'scale(1)';
        dot.style.backgroundColor = isDotActive ? PROJECTS[i].accent : 'rgba(255, 255, 255, 0.28)';
        dot.setAttribute('aria-current', isDotActive ? 'true' : 'false');
      }

      // Parallax background grid floor & pastel orbs
      if (floorRef.current) {
        floorRef.current.style.backgroundPosition = `0px ${(currentP * 90).toFixed(1)}px`;
      }
      if (orb1Ref.current) {
        orb1Ref.current.style.transform = `translate3d(${(-currentP * 14).toFixed(1)}px, ${(currentP * 8).toFixed(1)}px, 0)`;
      }
      if (orb2Ref.current) {
        orb2Ref.current.style.transform = `translate3d(${(currentP * 16).toFixed(1)}px, ${(-currentP * 10).toFixed(1)}px, 0)`;
      }

      // Speed lines (skip on touch)
      if (speedLayerRef.current && !isTouch) {
        const speedOpacity = clamp(Math.abs(velocity) / 2500, 0, 1) * 0.5;
        speedLayerRef.current.style.opacity = speedOpacity.toFixed(3);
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
      className={`relative w-full bg-black text-white ${className}`}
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
          style={{ height: `${(PROJECTS.length + 1) * 100}vh` }}
          className="relative w-full"
        >
          <div
            ref={stageRef}
            className="sticky top-0 w-full h-[100dvh] overflow-hidden flex flex-col"
            style={{ paddingTop: 'calc(var(--nav-h, 72px) + 2vh)' }}
          >
            {/* Background layers (grid floor, lavender & sky orbs, vanishing line, speed streaks) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
              <div
                ref={orb1Ref}
                className="absolute top-[18%] left-[14%] w-[420px] h-[420px] rounded-full opacity-[0.26]"
                style={{
                  background: 'radial-gradient(circle, #c7d2fe 0%, rgba(199, 210, 254, 0) 70%)'
                }}
              />
              <div
                ref={orb2Ref}
                className="absolute bottom-[12%] right-[14%] w-[440px] h-[440px] rounded-full opacity-[0.26]"
                style={{
                  background: 'radial-gradient(circle, #bae6fd 0%, rgba(186, 230, 253, 0) 70%)'
                }}
              />

              {/* Faint vertical light line at vanishing point */}
              <div
                className="absolute left-1/2 top-[22%] bottom-[22%] w-[1px] -translate-x-1/2"
                style={{
                  background:
                    'linear-gradient(to bottom, transparent 0%, rgba(255, 255, 255, 0.22) 50%, transparent 100%)'
                }}
              />

              {/* Perspective grid floor */}
              <div className="projects-corridor-viewport absolute inset-0">
                <div ref={floorRef} className="projects-grid-floor" />
              </div>

              {/* Speed lines (shown on high-velocity scroll on desktop) */}
              {!isTouch && (
                <div
                  ref={speedLayerRef}
                  className="absolute inset-0 opacity-0 transition-opacity duration-150"
                >
                  {[
                    { left: '6%', top: '26%', w: '14vw', rot: '-8deg' },
                    { left: '9%', top: '44%', w: '18vw', rot: '-3deg' },
                    { left: '5%', top: '64%', w: '15vw', rot: '5deg' },
                    { left: '11%', top: '78%', w: '12vw', rot: '9deg' },
                    { right: '6%', top: '28%', w: '14vw', rot: '8deg' },
                    { right: '9%', top: '48%', w: '18vw', rot: '3deg' },
                    { right: '5%', top: '66%', w: '15vw', rot: '-5deg' },
                    { right: '11%', top: '80%', w: '12vw', rot: '-9deg' },
                    { left: '16%', top: '18%', w: '10vw', rot: '-12deg' },
                    { right: '16%', top: '18%', w: '10vw', rot: '12deg' }
                  ].map((s, idx) => (
                    <span
                      key={idx}
                      className="absolute h-[1.5px] rounded-full"
                      style={{
                        left: s.left,
                        right: s.right,
                        top: s.top,
                        width: s.w,
                        transform: `rotate(${s.rot})`,
                        background:
                          'linear-gradient(90deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.72), transparent)'
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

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
                          index === 0 ? project.accent : 'rgba(255, 255, 255, 0.28)',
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
