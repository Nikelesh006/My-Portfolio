import { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import SectionHeading from './SectionHeading';
import ProjectCard from './ProjectCard';
import ProjectDetailsDrawer from './ProjectDetailsDrawer';
import DominoLettering from './DominoLettering';
import StarBorder from './StarBorder';
import AccordionGallery from './AccordionGallery';
import TumbleCarousel from './TumbleCarousel';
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

const DHONI_TUMBLE_ITEMS = [
  { image: encodeURI('/MS Dhoni.jpg'), title: 'Captain Cool' },
  { image: encodeURI('/Dhoni behind stumps 💫💫💛💛.jpg'), title: 'Behind the Stumps' },
  { image: encodeURI('/Ms dhoni (1).jpg'), title: '07 Legacy' },
  { image: encodeURI('/Ms dhoni 🤗.jpg'), title: 'Calm Under Pressure' },
  {
    image: encodeURI(
      "/Legacies aren't gifted , They are made over countless topsy turvy nights and one such man Who epito.jpg"
    ),
    title: 'Built Over Years'
  },
  { image: encodeURI('/Ms دھونی.jpg'), title: 'Finisher' },
  { image: encodeURI('/download (1).jpg'), title: 'Match Winner' },
  { image: encodeURI('/download (2).jpg'), title: 'Inspiration' }
];

const SYNERGY_GALLERY_ITEMS = [
  {
    image: '/projects/synergy-1.jpg',
    label: 'Development Boards',
    alt: 'Synergy Tech Labs custom development boards hero'
  },
  {
    image: '/projects/synergy-2.jpg',
    label: 'IoT Controllers',
    alt: 'Synergy IoT smart board controllers catalog'
  },
  {
    image: '/projects/synergy-3.jpg',
    label: 'Tutorials & Guides',
    alt: 'Synergy hands-on embedded systems tutorials'
  },
  {
    image: '/projects/synergy-4.jpg',
    label: 'All Products',
    alt: 'Synergy Tech Labs filtered product catalog'
  }
];

const MEGASIFI_GALLERY_ITEMS = [
  {
    image: '/projects/megasifi-1.jpg',
    label: 'Storefront',
    alt: 'Megasifi homepage F1 collections hero'
  },
  {
    image: '/projects/megasifi-2.jpg',
    label: 'Popular Products',
    alt: 'Megasifi popular products catalog grid'
  },
  {
    image: '/projects/megasifi-3.jpg',
    label: 'Men Collection',
    alt: 'Megasifi men category and products'
  },
  {
    image: '/projects/megasifi-4.jpg',
    label: 'FAQ & Support',
    alt: 'Megasifi frequently asked questions page'
  }
];

const PLANET_MINI_GALLERY_ITEMS = [
  {
    image: '/projects/planet-mini-1.jpg',
    label: 'Storefront',
    alt: 'Planet Mini homepage hero banner'
  },
  {
    image: '/projects/planet-mini-2.jpg',
    label: 'Shop by Style',
    alt: 'Planet Mini shop by style categories'
  },
  {
    image: '/projects/planet-mini-3.jpg',
    label: 'Custom Gift Kit',
    alt: 'Planet Mini build your own gift kit'
  },
  {
    image: '/projects/planet-mini-4.jpg',
    label: 'Collections',
    alt: 'Planet Mini product filters and accessories'
  }
];

const GALLERY_CONFIG = {
  megasifi: {
    eyebrow: 'Live E-Commerce Platform',
    title: 'Megasifi',
    accent: '#8b7bff',
    description:
      'A sleek, high-conversion modern e-commerce storefront featuring curated style collections, category browsing, wishlist & cart flows, and real-time Node.js + MongoDB APIs.',
    tags: ['Node.js', 'Express', 'MongoDB', 'React'],
    liveUrl: 'https://www.megasifi.shop',
    items: MEGASIFI_GALLERY_ITEMS
  },
  'planet-mini': {
    eyebrow: 'Live E-Commerce Storefront',
    title: 'Planet Mini',
    accent: '#2dd4bf',
    description:
      'A soft muslin baby essentials storefront featuring custom gift kit building, Razorpay checkout, and automated WhatsApp Cloud API order alerts for both admin and customers.',
    tags: ['Node.js', 'Razorpay', 'WhatsApp Cloud API', 'React'],
    liveUrl: 'https://planetmini.in',
    items: PLANET_MINI_GALLERY_ITEMS
  },
  'synergy-tech-labs': {
    eyebrow: 'Embedded Systems & IoT Platform',
    title: 'Synergy Tech Labs',
    accent: '#f5a524',
    description:
      'A modern hardware and IoT commerce platform featuring custom development boards, faceted product filtering, hands-on tutorials, and bulk GST ordering.',
    tags: ['React', 'IoT Hardware', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://synergy-dusky-theta.vercel.app/',
    items: SYNERGY_GALLERY_ITEMS
  }
};

function ProjectGalleryBlock({ config }) {
  return (
    <div className="w-[min(90vw,1320px)] grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.85fr)] items-center gap-8 lg:gap-12">
      <div className="min-w-0">
        <AccordionGallery
          className="planet-mini-accordion"
          items={config.items}
          defaultIndex={0}
          expandRatio={0.62}
          trigger="hover"
          height={380}
          accentColor={config.accent}
          overlayColor="#050814"
        />
      </div>

      <div className="flex flex-col items-start text-left gap-4">
        <div
          className="flex items-center gap-2.5 text-[11px] sm:text-xs font-mono uppercase tracking-[0.14em]"
          style={{ color: config.accent }}
        >
          <span
            className="inline-block w-5 h-[1px] opacity-70"
            style={{ backgroundColor: config.accent }}
            aria-hidden="true"
          />
          <span>{config.eyebrow}</span>
        </div>

        <h3
          className="text-white font-bold tracking-[-0.015em] leading-[1.08]"
          style={{ fontSize: 'clamp(28px, 2.6vw, 44px)' }}
        >
          {config.title}
        </h3>

        <p
          className="font-normal leading-[1.65] text-white/75 max-w-[44ch]"
          style={{ fontSize: 'clamp(14.5px, 1.08vw, 17.5px)' }}
        >
          {config.description}
        </p>

        <div className="flex flex-wrap gap-2 pt-0.5" aria-label="Tech stack">
          {config.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center h-8 px-3.5 rounded-full text-[12.5px] font-medium text-white/80 bg-white/[0.06] border border-white/15"
            >
              {tag}
            </span>
          ))}
        </div>

        {config.liveUrl && (
          <StarBorder
            as="a"
            href={config.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            theme="light"
            backgroundColor="#ffffff"
            textColor="#0a0a0a"
            borderColor="rgba(255, 255, 255, 0.35)"
            color="#ffffff"
            trailColor={config.accent}
            radius={999}
            thickness={1.6}
            duration={3.4}
            stars={2}
            glow={0.95}
            sparkle
            className="mt-1 inline-flex items-center gap-2.5 h-11 px-6 rounded-full font-semibold text-[14px] hover:scale-[1.03] active:scale-[0.99] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <span>Live Demo</span>
            <ArrowUpRight className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
          </StarBorder>
        )}
      </div>
    </div>
  );
}

// Single source of truth for corridor & list scene order
export const SCENES = [
  { type: 'intro', label: 'Intro' },
  ...PROJECTS.filter((p) => p.id !== 'dhoni').flatMap((p, idx) => {
    const projectScene = {
      type: 'project',
      id: p.id,
      label: p.title,
      project: p,
      projectIndex: idx
    };
    if (p.id === 'megasifi') {
      return [projectScene, { type: 'megasifi-gallery', label: 'Megasifi gallery' }];
    }
    if (p.id === 'planet-mini') {
      return [projectScene, { type: 'planet-mini-gallery', label: 'Planet Mini gallery' }];
    }
    if (p.id === 'synergy-tech-labs') {
      return [projectScene, { type: 'synergy-gallery', label: 'Synergy gallery' }];
    }
    return [projectScene];
  })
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
  const megasifiGalleryLayerRef = useRef(null);
  const planetGalleryLayerRef = useRef(null);
  const synergyGalleryLayerRef = useRef(null);
  const tumbleTrackRef = useRef(null);
  const tumbleProgressRef = useRef(0);
  const tumbleStageWrapRef = useRef(null);
  const closingOverlayRef = useRef(null);
  const closingMarqueeTrackRef = useRef(null);
  const closingCharRefs = useRef([]);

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

  // Scroll-driven progress for MS Dhoni TumbleCarousel + horizontal scroll-scrubbed statement
  useEffect(() => {
    if (!useCorridor) return undefined;
    const totalCarousel = Math.max(1, DHONI_TUMBLE_ITEMS.length - 1);
    const extraSteps = 3.2;
    const totalRange = totalCarousel + extraSteps;

    const updateTumbleProgress = () => {
      const track = tumbleTrackRef.current;
      if (!track) return;
      const vh = window.innerHeight || 900;
      const vw = window.innerWidth || 1366;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(1, track.offsetHeight - vh);
      const raw = clamp(window.scrollY - trackTop, 0, maxScroll);
      const p = (raw / maxScroll) * totalRange;
      tumbleProgressRef.current = clamp(p, 0, totalCarousel);

      const fadeStart = totalCarousel + 0.05;
      const carouselT = clamp((p - fadeStart) / 0.55, 0, 1);
      if (tumbleStageWrapRef.current) {
        tumbleStageWrapRef.current.style.opacity = (1 - carouselT).toFixed(3);
        tumbleStageWrapRef.current.style.transform = `translate3d(0, ${(-carouselT * 8).toFixed(2)}vh, 0)`;
        tumbleStageWrapRef.current.style.pointerEvents = carouselT > 0.6 ? 'none' : 'auto';
      }

      const marqueeT = clamp((p - (totalCarousel + 0.18)) / (extraSteps - 0.18), 0, 1);
      if (closingOverlayRef.current) {
        closingOverlayRef.current.style.opacity = clamp(marqueeT * 8, 0, 1).toFixed(3);
        closingOverlayRef.current.style.pointerEvents = marqueeT > 0.05 ? 'auto' : 'none';
      }

      const trackEl = closingMarqueeTrackRef.current;
      if (trackEl) {
        const trackW = trackEl.scrollWidth || vw * 2;
        const startX = vw * 0.92;
        const endX = -trackW + vw * 0.18;
        const currentX = startX + (endX - startX) * marqueeT;
        trackEl.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;

        const chars = closingCharRefs.current;
        for (let i = 0; i < chars.length; i++) {
          const el = chars[i];
          if (!el) continue;
          const charScreenX = currentX + el.offsetLeft + el.offsetWidth * 0.5;
          const normX = charScreenX / vw;
          if (normX > 0.68) {
            const edgeT = clamp((normX - 0.68) / 0.34, 0, 1.4);
            const dy = -Math.pow(edgeT, 1.55) * 62;
            const rot = -edgeT * 13;
            const op = clamp(1 - Math.max(0, normX - 0.86) * 3.2, 0.35, 1);
            el.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
            el.style.opacity = op.toFixed(3);
          } else {
            el.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
            el.style.opacity = '1';
          }
        }
      }
    };
    updateTumbleProgress();
    window.addEventListener('scroll', updateTumbleProgress, { passive: true });
    window.addEventListener('resize', updateTumbleProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateTumbleProgress);
      window.removeEventListener('resize', updateTumbleProgress);
    };
  }, [useCorridor]);

  const scrollToTumbleIndex = useCallback((idx) => {
    const track = tumbleTrackRef.current;
    if (!track) return;
    const vh = window.innerHeight || 900;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const maxScroll = Math.max(1, track.offsetHeight - vh);
    const totalCarousel = Math.max(1, DHONI_TUMBLE_ITEMS.length - 1);
    const totalRange = totalCarousel + 3.2;
    const clampedIdx = clamp(idx, 0, totalCarousel);
    const targetY = trackTop + (clampedIdx / totalRange) * maxScroll;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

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
      st.tx = -ny * 4;
      st.ty = nx * 4;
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
        const sceneIdx = SCENES.findIndex(
          (s) => s.type === 'project' && s.id === PROJECT_SCENES[i].id
        );
        const el = cardRefs.current[i];
        if (!el) continue;

        const d = sceneIdx - currentP;
        const absD = Math.abs(d);
        if (absD < nearestProjDist) {
          nearestProjDist = absD;
          nearestProjIdx = i;
        }

        const projId = PROJECT_SCENES[i].id;
        const side = projId === 'megasifi' || projId === 'synergy-tech-labs' ? 1 : i % 2 === 0 ? -1 : 1;
        const isActive = d >= -0.5 && d <= 0.5;
        const centerEase = clamp(1 - absD / 0.5, 0, 1);

        const z = -d * DEPTH;
        const activeX = 18;
        const spreadX = side * SIDE * clamp(absD, 0, 1.6);
        const x = side * activeX * centerEase + spreadX * (1 - centerEase);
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

      // 2b. GALLERY SCENES (Megasifi & Planet Mini)
      const animateGalleryLayer = (layerEl, sceneType) => {
        const galleryIdx = SCENES.findIndex((s) => s.type === sceneType);
        if (!layerEl || galleryIdx === -1) return;
        const dGallery = galleryIdx - currentP;
        const z = -dGallery * DEPTH;
        const scale = dGallery < 0 ? 1 + clamp(-dGallery, 0, 1) * 0.1 : 1 - clamp(dGallery, 0, 1) * 0.12;
        let opacity = 1;
        let blurPx = 0;
        if (dGallery < -0.15) {
          opacity = clamp(1 - (-dGallery - 0.15) / 0.75, 0, 1);
        } else if (dGallery > 0.25) {
          const distT = clamp((dGallery - 0.25) / 0.75, 0, 1);
          opacity = clamp(1 - distT * 0.72 - Math.max(0, dGallery - 1.2) * 0.14, 0.08, 1);
          blurPx = clamp((dGallery - 0.25) * 18, 0, 22);
        }
        layerEl.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(4)})`;
        layerEl.style.opacity = opacity.toFixed(3);
        layerEl.style.filter = blurPx > 0.4 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
        layerEl.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';
        layerEl.style.zIndex = String(Math.round(1000 - dGallery * 10));
        layerEl.style.pointerEvents = Math.abs(dGallery) < 0.5 ? 'auto' : 'none';
      };

      animateGalleryLayer(megasifiGalleryLayerRef.current, 'megasifi-gallery');
      animateGalleryLayer(planetGalleryLayerRef.current, 'planet-mini-gallery');
      animateGalleryLayer(synergyGalleryLayerRef.current, 'synergy-gallery');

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
          glareEl.style.opacity = st.hover ? '1' : '0';
          if (st.hover) {
            glareEl.style.setProperty('--mx', `${st.gx.toFixed(1)}%`);
            glareEl.style.setProperty('--my', `${st.gy.toFixed(1)}%`);
          }
        }
      }

      const stillChanging =
        Math.abs(targetP - currentP) > 0.0005 ||
        Math.abs(velocity) > 5 ||
        tiltMoving;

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
        <>
        {/* ================= 3D SCROLL-DRIVEN CORRIDOR ================= */}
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
                    className="absolute left-1/2 top-[52%]"
                    style={{ '--card-w': CARD_W }}
                  />
                ))}

                {/* Scene: Megasifi Accordion Gallery (right after Megasifi ID card) */}
                <div
                  ref={megasifiGalleryLayerRef}
                  className="absolute inset-0 flex items-center justify-center px-[5vw]"
                  style={{ zIndex: 960, willChange: 'transform, opacity' }}
                >
                  <ProjectGalleryBlock config={GALLERY_CONFIG.megasifi} />
                </div>

                {/* Scene: Planet Mini Accordion Gallery (right after Planet Mini ID card) */}
                <div
                  ref={planetGalleryLayerRef}
                  className="absolute inset-0 flex items-center justify-center px-[5vw]"
                  style={{ zIndex: 920, willChange: 'transform, opacity' }}
                >
                  <ProjectGalleryBlock config={GALLERY_CONFIG['planet-mini']} />
                </div>

                {/* Scene: Synergy Tech Labs Accordion Gallery (right after Synergy ID card) */}
                <div
                  ref={synergyGalleryLayerRef}
                  className="absolute inset-0 flex items-center justify-center px-[5vw]"
                  style={{ zIndex: 880, willChange: 'transform, opacity' }}
                >
                  <ProjectGalleryBlock config={GALLERY_CONFIG['synergy-tech-labs']} />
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
        {/* Below corridor (still inside #projects so navbar stays on Projects) */}
        <div
          ref={tumbleTrackRef}
          style={{ height: `${(DHONI_TUMBLE_ITEMS.length + 3.2) * 55}vh` }}
          className="relative w-full bg-black"
        >
          <div
            className="sticky top-0 w-full h-[100dvh] flex flex-col items-center justify-center px-[5vw] overflow-hidden"
            style={{ paddingTop: 'calc(var(--nav-h, 72px) + 1vh)' }}
          >
            <div
              ref={tumbleStageWrapRef}
              className="w-full flex flex-col items-center justify-center will-change-transform"
            >
              <div className="flex items-center gap-3 text-[11px] sm:text-xs font-mono uppercase tracking-[0.18em] text-[#f5a524] mb-4">
                <span className="inline-block w-6 h-[1px] bg-[#f5a524]/70" aria-hidden="true" />
                <span>Inspiration · 07</span>
                <span className="inline-block w-6 h-[1px] bg-[#f5a524]/70" aria-hidden="true" />
              </div>
              <TumbleCarousel
                items={DHONI_TUMBLE_ITEMS}
                cardWidth={240}
                rotation={30}
                verticalOffset={50}
                inactiveScale={0.6}
                visibleRange={2.4}
                borderRadius={16}
                titleBlur={2}
                mistBlur={2.6}
                speed={1}
                autoplay={false}
                loop={false}
                showTitles={false}
                showControls
                showCounter
                enableDrag={false}
                externalTargetRef={tumbleProgressRef}
                onStepRequest={scrollToTumbleIndex}
              />
            </div>

            {/* Closing giant horizontal scroll-scrubbed statement */}
            <div
              ref={closingOverlayRef}
              aria-label="Motion turns words into moments"
              className="absolute inset-0 flex items-center overflow-hidden"
              style={{
                paddingTop: 'calc(var(--nav-h, 72px) + 1vh)',
                opacity: 0,
                pointerEvents: 'none'
              }}
            >
              <div
                ref={closingMarqueeTrackRef}
                className="whitespace-nowrap will-change-transform flex items-center"
                style={{
                  fontSize: 'clamp(3.6rem, 9.2vw, 9.5rem)',
                  fontWeight: 900,
                  lineHeight: 1,
                  letterSpacing: '-0.02em',
                  color: '#ffffff'
                }}
              >
                {'MOTION TURNS WORDS INTO MOMENTS'.split('').map((ch, idx) => (
                  <span
                    key={idx}
                    ref={(el) => {
                      closingCharRefs.current[idx] = el;
                    }}
                    className="inline-block will-change-transform"
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        </>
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

          {/* 2. Project Cards + Planet Mini Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mt-4">
            {PROJECT_SCENES.flatMap(({ project }, index) => {
              const card = (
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
              );
              const galleryCfg = GALLERY_CONFIG[project.id];
              if (galleryCfg) {
                return [
                  card,
                  <div key={`${project.id}-gallery`} className="md:col-span-2 my-4">
                    <ProjectGalleryBlock config={galleryCfg} />
                  </div>
                ];
              }
              return [card];
            })}
          </div>

          {/* 3. MS Dhoni Tumble Carousel */}
          <div className="mt-12 mb-4 flex flex-col items-center">
            <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.18em] text-[#f5a524] mb-3">
              <span className="inline-block w-5 h-[1px] bg-[#f5a524]/70" aria-hidden="true" />
              <span>Inspiration · 07</span>
              <span className="inline-block w-5 h-[1px] bg-[#f5a524]/70" aria-hidden="true" />
            </div>
            <TumbleCarousel
              items={DHONI_TUMBLE_ITEMS}
              cardWidth={190}
              rotation={26}
              verticalOffset={38}
              inactiveScale={0.6}
              visibleRange={2.2}
              borderRadius={16}
              mistBlur={2.6}
              speed={1}
              autoplay
              autoplayDelay={3000}
              loop
              showTitles={false}
              showControls
              showCounter
              enableDrag
            />
          </div>

          {/* 4. Closing kinetic statement */}
          <div
            aria-label="Motion turns words into moments"
            className="mt-12 mb-8 flex flex-col items-center justify-center text-center gap-2 py-6 px-2 overflow-visible"
          >
            <DominoLettering
              text="Motion turns"
              color="#ffffff"
              fall="side"
              direction="right"
              trigger="view"
              intro={!reducedMotion}
              delay={0.05}
              stagger={0.025}
              chain
              clickTopple
              loop={false}
              push={1.8}
              toppleAt={20}
              area="self"
              uppercase
              className="overflow-visible"
              style={{
                fontSize: 'clamp(2rem, 8.5vw, 4.2rem)',
                fontWeight: 900,
                lineHeight: 1.04,
                letterSpacing: '0.015em'
              }}
            />
            <DominoLettering
              text="words into moments"
              color="#f5a524"
              fall="side"
              direction="right"
              trigger="view"
              intro={!reducedMotion}
              delay={0.22}
              stagger={0.025}
              chain
              clickTopple
              loop={false}
              push={1.8}
              toppleAt={20}
              area="self"
              uppercase
              className="overflow-visible"
              style={{
                fontSize: 'clamp(2rem, 8.5vw, 4.2rem)',
                fontWeight: 900,
                lineHeight: 1.04,
                letterSpacing: '0.015em'
              }}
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
