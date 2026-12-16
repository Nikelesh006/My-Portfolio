import { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowUpRight, Mail, FileText, Menu, X } from 'lucide-react';
import TechText from '../components/TechText';
import GhostType from '../components/GhostType';
import FluxLines from '../components/FluxLines';
import ProfileCard from '../components/ProfileCard';
import AboutSection from '../components/AboutSection';
import SkillsSection from '../components/SkillsSection';
import ProjectsSection from '../components/ProjectsSection';
import DhoniSection from '../components/DhoniSection';
import ExperienceSection from '../components/ExperienceSection';
import GooeyNav from '../components/GooeyNav';
import { playClickSound } from '../lib/navigation';
import portraitUrl from '../assets/me.png';
import patternUrl from '../assets/profile-pattern.svg';

const PROFILE = {
  name: '',
  title: 'Full Stack Developer',
  handle: 'Nikelesh006',
  status: 'Available',
  statusColor: '#22c55e',
  contactText: 'Contact'
};
const CARD_THEME = 'dark';
const BACKDROP = '#1b1733';
const PHOTO_POSITION = 'center bottom';
const PHOTO_MODE = 'color-on-hover';
const HERO_PAD_X = 'clamp(20px, 2.4vw, 56px)';
const HERO_PAD_B = 'clamp(20px, 3.4vh, 44px)';
const CARD_MAX = 378;
const SOCIAL_PLACEMENT = 'right';
const EMAIL_HREF = 'mailto:nikelesh2006@gmail.com';

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: 'mailto:nikelesh2006@gmail.com' }
];
const PILL_COLOR = undefined;
const GOOEY_COLORS = [];
const NAV_FLOATING = false;

function getInitialNavIndex() {
  if (typeof window === 'undefined') return 0;
  const hash = window.location.hash?.replace('#', '').toLowerCase();
  const path = window.location.pathname?.replace('/', '').toLowerCase();
  const target = hash || path;
  const idx = NAV_ITEMS.findIndex((item) => item.href.slice(1) === target);
  return idx >= 0 ? idx : 0;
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
  const [isProjectsOverNav, setIsProjectsOverNav] = useState(false);
  const [isDhoniOverNav, setIsDhoniOverNav] = useState(false);
  const [isExperienceOverNav, setIsExperienceOverNav] = useState(false);
  const isDarkNav = isAboutOverNav || isProjectsOverNav || isDhoniOverNav || isExperienceOverNav;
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

  const effectiveSocialPlacement =
    SOCIAL_PLACEMENT === 'right' && isDesktopNav && isWideEnoughForRightPills ? 'right' : 'left-row';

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
    const projectsEl = document.getElementById('projects');
    const skillsEl = document.getElementById('skills');
    const aboutEl = document.getElementById('about');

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
    const projectsEl = document.getElementById('projects');
    const dhoniEl = document.getElementById('dhoni');
    const expEl = document.getElementById('experience');
    if (!aboutEl && !projectsEl && !dhoniEl && !expEl) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === aboutEl) setIsAboutOverNav(entry.isIntersecting);
          if (entry.target === projectsEl) setIsProjectsOverNav(entry.isIntersecting);
          if (entry.target === dhoniEl) setIsDhoniOverNav(entry.isIntersecting);
          if (entry.target === expEl) setIsExperienceOverNav(entry.isIntersecting);
        }
      },
      {
        rootMargin: '0px 0px -92% 0px',
        threshold: 0
      }
    );
    if (aboutEl) observer.observe(aboutEl);
    if (projectsEl) observer.observe(projectsEl);
    if (dhoniEl) observer.observe(dhoniEl);
    if (expEl) observer.observe(expEl);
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

  return (
    <main className="w-full min-h-screen bg-white flex flex-col items-center font-['Manrope',sans-serif] selection:bg-neutral-900 selection:text-white overflow-x-clip relative">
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
        className={`portfolio-navbar fixed top-0 left-0 right-0 z-40 w-full px-4 sm:px-6 min-[900px]:px-[4vw] grid grid-cols-[1fr_auto_1fr] items-center transition-[padding] duration-[250ms] min-h-[clamp(60px,7.5vh,80px)] ${
          isScrolled || activeSection === 'about' || activeSection === 'skills' || activeSection === 'projects'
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
              { label: 'Contact', href: 'mailto:nikelesh2006@gmail.com', active: false }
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
                  className={`flex items-center justify-between text-2xl font-bold tracking-tight text-left transition-colors cursor-pointer ${
                    item.active ? 'text-black' : 'text-neutral-500 hover:text-black'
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
      <section
        id="home"
        ref={cardRef}
        style={{
          '--hero-pad-x': HERO_PAD_X,
          '--hero-pad-b': HERO_PAD_B,
          '--card-max': `${CARD_MAX}px`
        }}
        className="hero-section relative w-full min-h-[100dvh] min-[900px]:h-[100dvh] overflow-x-hidden min-[900px]:overflow-hidden bg-white box-border"
      >
        {/* FluxLines Background (z-0) */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }} aria-hidden="true">
          <FluxLines
            lightMode
            transparent
            colors={['#111111', '#7c8cff', '#2dd4bf']}
            glow={2}
            rimWidth={0.2}
            lineWidth={1}
            flowDirection="down"
            mouseInteraction
            clickSwirl
            opacity={0.5}
            dpr={isMobile ? 1 : undefined}
          />
        </div>

        {/* Two-Column Hero Grid */}
        <div className="hero-grid">
          {/* LEFT COLUMN: Name (Top) + Title Block (Bottom) */}
          <div className="hero-left-col">
            <div className="hero-name-wrapper overflow-hidden">
              <TechText
                key={fontLoaded ? 'anton-loaded' : 'anton-loading'}
                text="NIKELESHWARAN"
                fontFamily="Anton, sans-serif"
                fontWeight={400}
                fontSize={400}
                letterSpacing={0.06}
                align="left"
                color="#0a0a0a"
                accentColor="#0a0a0a"
                reveal="letter"
                dashLength={4}
                dashGap={2}
                specks={15}
                intro="type"
                introDuration={2}
                clickKick
                guides={false}
              />
            </div>

            <div className="hero-left-bottom">
              <div className="hero-title-block w-full max-w-[min(100%,580px)] pointer-events-auto">
                <div className="min-h-[clamp(54px,5.8vw,115px)] flex items-start">
                  <GhostType
                    as="h2"
                    className="hero-ghost-title"
                    text="Full Stack Developer"
                    completions={[
                      ', DevOps Engineer',
                      ', Cloud Architect',
                      ', AI Architect',
                      ', Backend Engineer'
                    ]}
                    fontWeight={700}
                    textColor="#0a0a0a"
                    accentColor="#0a0a0a"
                    ghostOpacity={0.4}
                    align="left"
                    typeSpeed={45}
                    holdDelay={1800}
                    loop
                    startOnView
                    pauseOnHover
                    clickToAccept
                    hint
                    hintLabel="Tab"
                    caret="bar"
                    style={{
                      fontSize: 'clamp(24px, 2.6vw, 52px)',
                      fontWeight: 700,
                      letterSpacing: '0.01em',
                      lineHeight: 1.1,
                      textTransform: 'uppercase'
                    }}
                  />
                </div>

                <p className="text-neutral-500 font-normal leading-relaxed text-[clamp(14px,1.1vw,18px)] mt-[clamp(8px,1.5vh,16px)] max-w-[46ch]">
                  I build and ship full-stack products, from backend APIs to deployment pipelines.
                </p>

                <div className="flex items-center gap-3 mt-[clamp(12px,2vh,20px)]">
                  <a
                    href={EMAIL_HREF}
                    className="inline-flex items-center gap-2 px-[clamp(20px,1.8vw,32px)] h-[clamp(44px,5vh,60px)] rounded-full bg-[#0a0a0a] text-white text-[clamp(14px,1.1vw,18px)] font-semibold hover:bg-neutral-800 transition-all shadow-xs shrink-0"
                  >
                    <span>Let's collaborate</span>
                    <ArrowUpRight className="w-[clamp(14px,1.1vw,18px)] h-[clamp(14px,1.1vw,18px)]" />
                  </a>
                  <a
                    href="#resume"
                    className="inline-flex sm:hidden items-center gap-1.5 px-4 h-[clamp(44px,5vh,60px)] rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-[clamp(14px,1.1vw,18px)] font-semibold transition-colors shrink-0"
                  >
                    <FileText className="w-4 h-4 text-neutral-600" />
                    <span>Resume</span>
                  </a>
                </div>
              </div>

              <div className="hero-social-pills hero-social-pills--icons" aria-label="Social links">
                {socialLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.name}
                      href={item.href}
                      target={item.isExternal ? '_blank' : undefined}
                      rel={item.isExternal ? 'noopener noreferrer' : undefined}
                      aria-label={item.name}
                      className="group relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0a0a0a] border border-[#0a0a0a] shadow-xs text-white hover:bg-neutral-800 hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <Icon className="w-[18px] h-[18px] shrink-0 transition-colors" />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 translate-y-1 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-200 px-2.5 py-1 rounded-full bg-[#0a0a0a] text-white text-[11px] font-semibold tracking-wide whitespace-nowrap shadow-sm border border-white/15 z-20"
                      >
                        {item.name}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: ProfileCard */}
          <div className="hero-right-col" style={{ '--photo-pos': PHOTO_POSITION }}>
            <ProfileCard
              className={`hero-profile ${PHOTO_MODE === 'color-on-hover' ? 'hero-profile--bw-hover' : ''}`}
              avatarUrl={portraitUrl}
              miniAvatarUrl={portraitUrl}
              iconUrl={patternUrl}
              name={PROFILE.name}
              title={PROFILE.title}
              handle={PROFILE.handle}
              status={PROFILE.status}
              statusColor={PROFILE.statusColor}
              contactText={PROFILE.contactText}
              theme={CARD_THEME}
              backdropColor={BACKDROP}
              holo={0.8}
              glare={0.55}
              tiltStrength={10}
              parallax={8}
              radius={18}
              enableTilt
              intro
              showUserInfo
              enableMobileTilt={false}
              onContactClick={handleContact}
            />
          </div>
        </div>
      </section>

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
    </main>
  );
}
