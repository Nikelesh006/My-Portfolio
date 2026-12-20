import { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowUpRight, Mail, FileText, Menu, X } from 'lucide-react';
import AboutSection from '../components/AboutSection';
import SkillsSection from '../components/SkillsSection';
import ProjectsSection from '../components/ProjectsSection';
import DhoniSection from '../components/DhoniSection';
import ExperienceSection from '../components/ExperienceSection';
import ContactSection from '../components/ContactSection';
import AnimatedHeading from '../components/AnimatedHeading';
import GooeyNav from '../components/GooeyNav';
import { playClickSound } from '../lib/navigation';
import portraitUrl from '../assets/me.png';

const HERO_PAD_X = 'clamp(20px, 2.7vw, 56px)';
const NAME_BLEED = true;
const HERO_FRAME = false;
const HEADROOM_FRACTION = 0.004;
const EMAIL_HREF = 'mailto:nikelesh2006@gmail.com';

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' }
];
const PILL_COLOR = undefined;
const GOOEY_COLORS = [];
const NAV_FLOATING = true;

function getInitialNavIndex() {
  if (typeof window === 'undefined') return 0;
  const hash = window.location.hash?.replace('#', '').toLowerCase();
  const path = window.location.pathname?.replace('/', '').toLowerCase();
  const target = hash || path;
  const idx = NAV_ITEMS.findIndex((item) => item.href.slice(1) === target);
  return idx >= 0 ? idx : 0;
}

function extractHeroBodyContour(img) {
  const sampleW = 220;
  const sampleH = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * sampleW));
  const off = document.createElement('canvas');
  off.width = sampleW;
  off.height = sampleH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
  const isOpaque = (x, y) => data[(y * sampleW + x) * 4 + 3] > 64;

  const leftPts = [];
  const rightPts = [];
  for (let y = 0; y < sampleH; y++) {
    let lx = -1;
    let rx = -1;
    for (let x = 0; x < sampleW; x++) {
      if (isOpaque(x, y)) {
        lx = x;
        break;
      }
    }
    if (lx !== -1) {
      for (let x = sampleW - 1; x >= lx; x--) {
        if (isOpaque(x, y)) {
          rx = x;
          break;
        }
      }
      leftPts.push([lx / sampleW, y / sampleH]);
      rightPts.push([rx / sampleW, y / sampleH]);
    }
  }

  if (rightPts.length < 10) return [];

  // Gentle 1-pass 3-tap smooth so the glowing border hugs hair, ears, neck & shoulders tightly
  const smoothSide = (arr) => {
    const step = Math.max(1, Math.floor(arr.length / 150));
    const pts = arr.filter((_, i) => i % step === 0);
    const lastOrig = arr[arr.length - 1];
    if (pts[pts.length - 1] !== lastOrig) pts.push(lastOrig);

    const n = pts.length;
    return pts.map((pt, i) => {
      if (i === 0 || i >= n - 1) return pt;
      const p0 = pts[i - 1];
      const p2 = pts[i + 1];
      return [(p0[0] + pt[0] + p2[0]) / 3, (p0[1] + pt[1] + p2[1]) / 3];
    });
  };

  const smoothRight = smoothSide(rightPts);
  const smoothLeft = smoothSide(leftPts);

  return [...smoothLeft.reverse(), ...smoothRight];
}

function GithubIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}

function LinkedinIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => getInitialNavIndex());
  const [isDesktopNav, setIsDesktopNav] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 900px)').matches : true
  );
  const [isWideEnoughForRightPills, setIsWideEnoughForRightPills] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1300 : true
  );
  const [isAboutOverNav, setIsAboutOverNav] = useState(false);
  const [isSkillsOverNav, setIsSkillsOverNav] = useState(false);
  const [isProjectsOverNav, setIsProjectsOverNav] = useState(false);
  const [isDhoniOverNav, setIsDhoniOverNav] = useState(false);
  const [isExperienceOverNav, setIsExperienceOverNav] = useState(false);
  const [isContactOverNav, setIsContactOverNav] = useState(false);
  const isDarkNav =
    isSkillsOverNav ||
    isProjectsOverNav ||
    isDhoniOverNav ||
    isExperienceOverNav ||
    isContactOverNav;
  const cardRef = useRef(null);
  const navLockRef = useRef(false);
  const navLockCleanupRef = useRef(null);

  const activeSection = NAV_ITEMS[activeIndex]?.href.slice(1) || 'home';

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(min-width: 900px)');
    const mqWide = window.matchMedia('(min-width: 1300px)');
    const update = () => {
      setIsDesktopNav(mq.matches);
      setIsWideEnoughForRightPills(mqWide.matches);
    };
    update();
    mq.addEventListener('change', update);
    mqWide.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      mqWide.removeEventListener('change', update);
    };
  }, []);

  // Prevent background scrolling when mobile menu modal is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Handle escape key to close mobile menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Handle external auth errors in URL query params
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err) {
      setAuthError(
        err === 'auth_failed'
          ? 'Authentication failed. Please verify your credentials or login provider.'
          : `Authentication error: ${err}`
      );
      const cleanUrl = window.location.pathname + window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
      const timer = setTimeout(() => setAuthError(null), 6000);
      return () => clearTimeout(timer);
    }
  }, []);

  const detectActiveSectionIndex = useCallback(() => {
    if (typeof window === 'undefined') return 0;
    const contactEl = document.getElementById('contact');
    const projectsEl = document.getElementById('projects');
    const skillsEl = document.getElementById('skills');
    const aboutEl = document.getElementById('about');

    if (contactEl && contactEl.getBoundingClientRect().top <= window.innerHeight * 0.45) {
      return 4;
    }
    if (projectsEl && projectsEl.getBoundingClientRect().top <= window.innerHeight * 0.45) {
      return 3;
    }
    if (skillsEl && skillsEl.getBoundingClientRect().top <= window.innerHeight * 0.45) {
      return 2;
    }
    if (aboutEl && aboutEl.getBoundingClientRect().top <= window.innerHeight * 0.45) {
      return 1;
    }
    return 0;
  }, []);

  const startNavLock = useCallback(() => {
    if (typeof window === 'undefined') return;
    navLockCleanupRef.current?.();
    navLockRef.current = true;

    let lastY = window.scrollY;
    let idleTimer = null;
    let maxTimer = null;

    const release = () => {
      if (!navLockRef.current) return;
      navLockRef.current = false;
      cleanup();
      const idx = detectActiveSectionIndex();
      setActiveIndex((prev) => (prev === idx ? prev : idx));
    };

    const resetIdle = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(release, 160);
    };

    const onScroll = () => {
      if (window.scrollY !== lastY) {
        lastY = window.scrollY;
        resetIdle();
      }
    };

    const onScrollEnd = () => release();
    const onManualInput = () => release();
    const onKeyDown = (e) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === ' '
      ) {
        release();
      }
    };

    function cleanup() {
      if (idleTimer) clearTimeout(idleTimer);
      if (maxTimer) clearTimeout(maxTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('wheel', onManualInput);
      window.removeEventListener('touchstart', onManualInput);
      window.removeEventListener('keydown', onKeyDown);
      navLockCleanupRef.current = null;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', onScrollEnd, { once: true });
    window.addEventListener('wheel', onManualInput, { passive: true, once: true });
    window.addEventListener('touchstart', onManualInput, { passive: true, once: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });

    resetIdle();
    maxTimer = setTimeout(release, 1500);
    navLockCleanupRef.current = cleanup;
  }, [detectActiveSectionIndex]);

  useEffect(() => () => navLockCleanupRef.current?.(), []);

  // Smooth scroll handler with prefers-reduced-motion check
  const scrollToSection = (id) => {
    if (id === 'home' && typeof window !== 'undefined' && window.scrollY <= 10) {
      return; // A "Home" click while already at the top does nothing
    }

    const el = document.getElementById(id);
    if (el) {
      playClickSound();
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

      const idx = NAV_ITEMS.findIndex((item) => item.href.slice(1) === id);
      if (idx >= 0) {
        setActiveIndex((prev) => (prev === idx ? prev : idx));
      }

      if (!prefersReducedMotion) {
        startNavLock();
      }

      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });

      window.history.replaceState(null, '', `#${id}`);
    }
  };

  const handleGooeyChange = useCallback(
    (index) => {
      setActiveIndex((prev) => (prev === index ? prev : index));
      startNavLock();
    },
    [startNavLock]
  );

  const handleGooeyNavClickCapture = (e) => {
    const link = e.target.closest?.('a[href^="#"]');
    if (!link) return;
    e.preventDefault();
    const id = link.getAttribute('href').slice(1);
    scrollToSection(id);
  };

  const handleGooeyNavKeyDownCapture = (e) => {
    if (e.key === ' ') {
      const link = e.target.closest?.('a[href^="#"]');
      if (link) {
        e.preventDefault();
        link.click();
      }
    }
  };

  const handleContact = useCallback(() => {
    playClickSound();
    window.location.href = EMAIL_HREF;
  }, []);

  // Measure fixed navbar height and store in CSS variable --nav-h
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateNavH = () => {
      const headerEl = document.querySelector('header');
      if (headerEl) {
        const h = Math.round(headerEl.getBoundingClientRect().height);
        document.documentElement.style.setProperty('--nav-h', `${h}px`);
      }
    };
    updateNavH();
    window.addEventListener('resize', updateNavH);
    return () => window.removeEventListener('resize', updateNavH);
  }, []);

  // Scroll listener for translucent navbar transition (> 80px) and active section tracking
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 80);

      if (navLockRef.current) return;

      const nextIndex = detectActiveSectionIndex();
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
      const nextId = NAV_ITEMS[nextIndex]?.href.slice(1) || 'home';

      if (nextId !== 'home') {
        if (window.location.hash !== `#${nextId}`) {
          window.history.replaceState(null, '', `#${nextId}`);
        }
      } else if (
        window.location.hash === '#about' ||
        window.location.hash === '#skills' ||
        window.location.hash === '#projects' ||
        window.location.hash === '#experience'
      ) {
        window.history.replaceState(null, '', '#home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [detectActiveSectionIndex]);

  // Switch navbar to dark theme via IntersectionObserver when About, Projects, or Dhoni covers the navbar area
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const aboutEl = document.getElementById('about');
    const skillsEl = document.getElementById('skills');
    const projectsEl = document.getElementById('projects');
    const dhoniEl = document.getElementById('dhoni');
    const expEl = document.getElementById('experience');
    const contactEl = document.getElementById('contact');
    if (!aboutEl && !skillsEl && !projectsEl && !dhoniEl && !expEl && !contactEl) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === aboutEl) setIsAboutOverNav(entry.isIntersecting);
          if (entry.target === skillsEl) setIsSkillsOverNav(entry.isIntersecting);
          if (entry.target === projectsEl) setIsProjectsOverNav(entry.isIntersecting);
          if (entry.target === dhoniEl) setIsDhoniOverNav(entry.isIntersecting);
          if (entry.target === expEl) setIsExperienceOverNav(entry.isIntersecting);
          if (entry.target === contactEl) setIsContactOverNav(entry.isIntersecting);
        }
      },
      {
        rootMargin: '0px 0px -92% 0px',
        threshold: 0
      }
    );
    if (aboutEl) observer.observe(aboutEl);
    if (skillsEl) observer.observe(skillsEl);
    if (projectsEl) observer.observe(projectsEl);
    if (dhoniEl) observer.observe(dhoniEl);
    if (expEl) observer.observe(expEl);
    if (contactEl) observer.observe(contactEl);
    return () => observer.disconnect();
  }, []);

  // Handle direct loads to /#about, /#skills or corresponding paths
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();

    if (path === '/about' || path === '/about/') {
      window.history.replaceState(null, '', '/#about');
    } else if (path === '/skills' || path === '/skills/') {
      window.history.replaceState(null, '', '/#skills');
    } else if (path === '/projects' || path === '/projects/') {
      window.history.replaceState(null, '', '/#projects');
    }

    if (hash === '#projects' || path === '/projects' || path === '/projects/') {
      setActiveSection('projects');
      const scrollToProjects = () => {
        const el = document.getElementById('projects');
        if (el) el.scrollIntoView({ behavior: 'auto' });
      };
      const t1 = setTimeout(scrollToProjects, 60);
      const t2 = setTimeout(scrollToProjects, 250);
      const t3 = setTimeout(scrollToProjects, 600);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else if (hash === '#skills' || path === '/skills' || path === '/skills/') {
      setActiveSection('skills');
      const scrollToSkills = () => {
        const el = document.getElementById('skills');
        if (el) el.scrollIntoView({ behavior: 'auto' });
      };
      const t1 = setTimeout(scrollToSkills, 60);
      const t2 = setTimeout(scrollToSkills, 250);
      const t3 = setTimeout(scrollToSkills, 600);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else if (hash === '#about' || path === '/about' || path === '/about/') {
      setActiveSection('about');
      const scrollToAbout = () => {
        const el = document.getElementById('about');
        if (el) el.scrollIntoView({ behavior: 'auto' });
      };
      const t1 = setTimeout(scrollToAbout, 60);
      const t2 = setTimeout(scrollToAbout, 250);
      const t3 = setTimeout(scrollToAbout, 600);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#projects') {
        const el = document.getElementById('projects');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (hash === '#skills') {
        const el = document.getElementById('skills');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (hash === '#about') {
        const el = document.getElementById('about');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (hash === '#home' || !hash) {
        const el = document.getElementById('home');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Responsive viewport width tracker for mobile GPU optimizations (< 640px)
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 640;
  });

  // Track Anton font readiness
  const [fontLoaded, setFontLoaded] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.fonts) {
      Promise.all([
        document.fonts.load('400 100px Anton'),
        document.fonts.load('400 100px "Bebas Neue"'),
        document.fonts.ready
      ])
        .then(() => setFontLoaded(true))
        .catch(() => setFontLoaded(true));
    } else {
      setFontLoaded(true);
    }
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const socialLinks = [
    {
      name: 'GitHub',
      href: 'https://github.com/Nikelesh006',
      icon: GithubIcon,
      isExternal: true
    },
    {
      name: 'LinkedIn',
      href: 'https://www.linkedin.com/in/nikel2006',
      icon: LinkedinIcon,
      isExternal: true
    },
    {
      name: 'Email',
      href: EMAIL_HREF,
      icon: Mail,
      isExternal: false
    },
    {
      name: 'Resume',
      href: '#resume',
      icon: FileText,
      isExternal: false
    }
  ];

  // Alpha hit-test on portrait body + star glowing border around image on body hover
  const portraitImgRef = useRef(null);
  const starCanvasRef = useRef(null);
  const portraitAlphaRef = useRef(null);
  const isBodyHoveredRef = useRef(false);
  const [isBodyHovered, setIsBodyHovered] = useState(false);

  const handlePortraitLoad = useCallback((e) => {
    const img = e.currentTarget;
    if (!img.naturalWidth || !img.naturalHeight) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      portraitAlphaRef.current = {
        width: canvas.width,
        height: canvas.height,
        data
      };
    } catch {
      portraitAlphaRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const isPointOnPortraitBody = (clientX, clientY) => {
      const img = portraitImgRef.current;
      const alphaMap = portraitAlphaRef.current;
      if (!img) return false;
      const rect = img.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return false;
      }
      if (!alphaMap) return true;
      const u = (clientX - rect.left) / rect.width;
      const v = (clientY - rect.top) / rect.height;
      const px = Math.min(alphaMap.width - 1, Math.max(0, Math.floor(u * alphaMap.width)));
      const py = Math.min(alphaMap.height - 1, Math.max(0, Math.floor(v * alphaMap.height)));
      const alpha = alphaMap.data[(py * alphaMap.width + px) * 4 + 3];
      return alpha > 24;
    };

    const handlePointerMove = (e) => {
      if (window.innerWidth < 900) return;
      const onBody = isPointOnPortraitBody(e.clientX, e.clientY);
      if (isBodyHoveredRef.current !== onBody) {
        isBodyHoveredRef.current = onBody;
        setIsBodyHovered(onBody);
      }
    };

    const handlePointerLeave = () => {
      if (isBodyHoveredRef.current) {
        isBodyHoveredRef.current = false;
        setIsBodyHovered(false);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  // Static glowing border around hero portrait when cursor is on body
  useEffect(() => {
    const img = portraitImgRef.current;
    const canvas = starCanvasRef.current;
    if (!img || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let contour = [];

    const drawStaticGlow = () => {
      const rect = img.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (!w || !h) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pad = 28;
      const targetW = Math.round((w + pad * 2) * dpr);
      const targetH = Math.round((h + pad * 2) * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
      ctx.clearRect(-pad, -pad, w + pad * 2, h + pad * 2);

      if (!isBodyHovered || contour.length <= 4) return;

      const n = contour.length;
      for (let i = 0; i < n - 1; i++) {
        const yNorm = contour[i][1];
        const bottomFade = yNorm > 0.88 ? Math.max(0, 1 - (yNorm - 0.88) / 0.12) : 1;
        if (bottomFade <= 0.02) continue;

        ctx.beginPath();
        ctx.moveTo(contour[i][0] * w, contour[i][1] * h);
        ctx.lineTo(contour[i + 1][0] * w, contour[i + 1][1] * h);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.82 * bottomFade).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
        ctx.shadowBlur = 12;
        ctx.stroke();
      }
    };

    const initContour = () => {
      if (!img.complete || !img.naturalWidth) return;
      contour = extractHeroBodyContour(img);
      drawStaticGlow();
    };

    if (img.complete && img.naturalWidth) {
      initContour();
    } else {
      img.addEventListener('load', initContour, { once: true });
    }

    const ro = new ResizeObserver(drawStaticGlow);
    ro.observe(img);

    return () => {
      ro.disconnect();
      img.removeEventListener('load', initContour);
    };
  }, [isBodyHovered]);

  return (
    <main className="w-full min-h-screen bg-[#c6cbd4] flex flex-col items-center font-['Manrope',sans-serif] selection:bg-[#0a0a0e] selection:text-white overflow-x-clip relative">
      {/* Auth Error Notification Toast */}
      {authError && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] max-w-md w-[calc(100%-32px)] bg-neutral-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-neutral-700/80 flex items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 animate-pulse" />
            <span className="font-medium text-neutral-200">{authError}</span>
          </div>
          <button
            type="button"
            onClick={() => setAuthError(null)}
            className="text-neutral-400 hover:text-white transition-colors p-1"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ================= 1. FIXED TOP NAVBAR ================= */}
      <header
        data-theme={isDarkNav ? 'dark' : undefined}
        data-scrolled={
          isScrolled || activeSection === 'about' || activeSection === 'skills' || activeSection === 'projects'
            ? 'true'
            : undefined
        }
        data-floating={NAV_FLOATING ? 'true' : undefined}
        className={`portfolio-navbar fixed top-0 left-0 right-0 z-40 w-full px-4 sm:px-6 min-[900px]:px-[4vw] grid grid-cols-[1fr_auto_1fr] items-center transition-[padding] duration-[250ms] min-h-[clamp(60px,7.5vh,80px)] ${isScrolled || activeSection === 'about' || activeSection === 'skills' || activeSection === 'projects'
          ? 'py-3 sm:py-3.5'
          : 'py-[clamp(16px,2.5vh,28px)]'
          }`}
      >
        {/* Left: Spacer to keep center nav optically centered */}
        <div className="flex items-center justify-self-start" aria-hidden="true" />

        {/* Center: GooeyNav (Desktop >= 900px) */}
        <div
          className="justify-self-center flex items-center"
          onClickCapture={handleGooeyNavClickCapture}
          onKeyDownCapture={handleGooeyNavKeyDownCapture}
        >
          {isDesktopNav && (
            <GooeyNav
              items={NAV_ITEMS}
              activeIndex={activeIndex}
              onChange={handleGooeyChange}
              theme={isDarkNav ? 'dark' : 'light'}
              color={PILL_COLOR}
              colors={GOOEY_COLORS}
              size="md"
              frame
              particleCount={14}
              spread={52}
              animationTime={560}
              timeVariance={260}
              gooeyness={0.55}
              wobble={0.5}
              hoverEffect
            />
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0 justify-self-end">
          {/* Mobile Menu Button (< 900px) */}
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            className="navbar-menu-btn min-[900px]:hidden flex items-center justify-center w-8 h-8 rounded-full transition-colors duration-[250ms] shrink-0 bg-neutral-100/90 hover:bg-neutral-200 text-neutral-800"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* ================= MOBILE NAVIGATION MODAL (< 900px) ================= */}
      {mobileMenuOpen && (
        <div className="min-[900px]:hidden fixed inset-0 z-50 flex flex-col justify-between bg-white/98 backdrop-blur-xl p-6 transition-all duration-300">
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
            <span className="text-xs font-bold tracking-wider uppercase text-neutral-900">
              Menu
            </span>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-col gap-5 py-6">
            {[
              { label: 'Home', id: 'home', active: activeSection === 'home' },
              { label: 'About', id: 'about', active: activeSection === 'about' },
              { label: 'Skills', id: 'skills', active: activeSection === 'skills' },
              { label: 'Projects', id: 'projects', active: activeSection === 'projects' },
              { label: 'Contact', id: 'contact', active: activeSection === 'contact' }
            ].map((item) =>
              item.href ? (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => {
                    playClickSound();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-between text-2xl font-bold tracking-tight text-left transition-colors cursor-pointer text-neutral-500 hover:text-black"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-5 h-5 text-neutral-400" />
                </a>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    scrollToSection(item.id);
                  }}
                  className={`flex items-center justify-between text-2xl font-bold tracking-tight text-left transition-colors cursor-pointer ${item.active ? 'text-black' : 'text-neutral-500 hover:text-black'
                    }`}
                >
                  <span>{item.label}</span>
                  {item.count ? (
                    <span className="text-sm font-mono text-neutral-400 font-normal">[{item.count}]</span>
                  ) : (
                    <ArrowUpRight className="w-5 h-5 text-neutral-400" />
                  )}
                </button>
              )
            )}
          </nav>

          {/* Modal Footer / CTAs & Socials */}
          <div className="flex flex-col gap-4 border-t border-neutral-100 pt-5">
            <a
              href="mailto:nikelesh2006@gmail.com"
              onClick={() => {
                playClickSound();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-[#0a0a0a] text-white font-semibold text-sm hover:bg-neutral-800 transition-all shadow-xs"
            >
              <span>Let's Talk</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target={item.isExternal ? '_blank' : undefined}
                    rel={item.isExternal ? 'noopener noreferrer' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200/80 text-xs font-semibold text-neutral-700 hover:text-black hover:bg-neutral-100 transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5 text-neutral-500" />
                    <span>{item.name}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= SECTION 1: HOME HERO ================= */}
      <div
        className={`w-full ${
          HERO_FRAME ? 'p-3 bg-[#c6cbd4]' : ''
        }`}
      >
        <section
          id="home"
          ref={cardRef}
          style={{
            '--hero-pad-x': HERO_PAD_X,
            '--hero-pad-top': 'calc(var(--nav-h, 72px) + clamp(8px, 2vh, 24px))',
            '--hero-content-h': HERO_FRAME
              ? 'calc(100dvh - 24px - var(--hero-pad-top))'
              : 'calc(100dvh - var(--hero-pad-top))',
            '--portrait-h': `calc((0.88 * var(--hero-content-h)) / ${1 - HEADROOM_FRACTION})`
          }}
          className={`hero-editorial relative w-full min-h-[100dvh] bg-[#c6cbd4] text-[#0a0a0e] box-border ${
            HERO_FRAME
              ? 'hero-editorial--framed rounded-[28px] overflow-hidden border border-black/[0.08]'
              : 'overflow-hidden'
          }`}
        >
          {/* 1) Outlined Giant Name (decorative layer) */}
          <div
            aria-hidden="true"
            className={`hero-name-outline pointer-events-none select-none z-[1] ${
              NAME_BLEED ? 'hero-name-outline--bleed' : 'hero-name-outline--fit'
            }`}
          >
            <span className="hero-name-outline__text">NIKELESHWARAN</span>
          </div>

          {/* 2) Left Portrait (full color; star glowing border appears around body on hover) */}
          <div className="hero-portrait-anchor z-[2] pointer-events-none">
            <div className="relative inline-block">
              <img
                ref={portraitImgRef}
                src={portraitUrl}
                alt="Nikeleshwaran"
                width={453}
                height={500}
                loading="eager"
                decoding="async"
                draggable={false}
                onLoad={handlePortraitLoad}
                className="hero-portrait-img select-none"
              />
              <canvas
                ref={starCanvasRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[28px] w-[calc(100%+56px)] h-[calc(100%+56px)] z-10 transition-opacity duration-300"
                style={{ opacity: isBodyHovered ? 1 : 0 }}
              />
            </div>
          </div>

          {/* 4b) Headline Block (right of portrait) */}
          <div className="hero-headline-col z-[4]">
            <AnimatedHeading
              as="h1"
              text="HI - I'M NIKELESH, A FULL STACK DEVELOPER, CO-FOUNDER AND DEVOPS ENGINEER."
              splitBy="words"
              className="hero-headline"
            />

            <div className="mt-[40px] flex flex-wrap items-center gap-6">
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  playClickSound();
                  document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="hero-learn-more-btn"
              >
                LEARN MORE
              </a>
            </div>

            {/* Inline Social Row for <1100px viewports */}
            <div className="hero-social-row min-[1100px]:hidden" aria-label="Social links">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target={item.isExternal ? '_blank' : undefined}
                    rel={item.isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={item.name}
                    className="hero-social-link"
                  >
                    <Icon className="w-[22px] h-[22px]" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* 4c) Vertical Social Column (right edge, >=1100px) */}
          <div className="hero-social-col hidden min-[1100px]:flex z-[4]" aria-label="Social links">
            {socialLinks.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  target={item.isExternal ? '_blank' : undefined}
                  rel={item.isExternal ? 'noopener noreferrer' : undefined}
                  aria-label={item.name}
                  className="hero-social-link group"
                >
                  <Icon className="w-[22px] h-[22px]" />
                  <span aria-hidden="true" className="hero-social-tooltip">
                    {item.name}
                  </span>
                </a>
              );
            })}
          </div>

          {/* 4d) Scroll Cue (bottom center) */}
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              playClickSound();
              document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="hero-scroll-cue z-[4]"
            aria-label="Scroll to About section"
          >
            <span className="hero-scroll-cue__label">SCROLL</span>
            <span className="hero-scroll-cue__line" aria-hidden="true" />
          </a>
        </section>
      </div>

      {/* ================= SECTION 2: ABOUT ================= */}
      <AboutSection />

      {/* ================= SECTION 3: SKILLS ================= */}
      <SkillsSection />

      {/* ================= SECTION 4: PROJECTS ================= */}
      <ProjectsSection />

      {/* ================= SECTION 5: MS DHONI ================= */}
      <DhoniSection />

      {/* ================= SECTION 6: EXPERIENCE ================= */}
      <ExperienceSection />

      {/* ================= SECTION 7: CONTACT ================= */}
      <ContactSection />
    </main>
  );
}
