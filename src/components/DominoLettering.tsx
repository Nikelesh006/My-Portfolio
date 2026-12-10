import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState
} from 'react';

export type DominoTag = 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

export interface DominoLetteringHandle {
  rise: () => void;
  topple: () => void;
}

export interface DominoLetteringProps {
  text?: string;
  as?: DominoTag;
  color?: string;
  fall?: 'side' | 'back';
  direction?: 'right' | 'left';
  intro?: boolean;
  trigger?: 'view' | 'mount';
  delay?: number;
  stagger?: number;
  gravity?: number;
  lean?: number;
  stiffness?: number;
  damping?: number;
  hold?: number;
  push?: number;
  toppleAt?: number;
  chain?: boolean;
  clickTopple?: boolean;
  shade?: number;
  loop?: boolean;
  loopDelay?: number;
  area?: 'parent' | 'self';
  paused?: boolean;
  uppercase?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

interface LetterState {
  angle: number;
  vel: number;
  target: number;
  opacity: number;
  mode: 'waiting' | 'rising' | 'falling' | 'fallen' | 'idle';
  delayLeft: number;
  holdLeft: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const DominoLettering = forwardRef<DominoLetteringHandle, DominoLetteringProps>(
  (
    {
      text = 'One good move',
      as: Component = 'span',
      color = 'currentColor',
      fall = 'side',
      direction = 'right',
      intro = true,
      trigger = 'view',
      delay = 0.2,
      stagger = 0.03,
      gravity = 1,
      lean = 58,
      stiffness = 1,
      damping = 0.55,
      hold = 1.2,
      push = 1,
      toppleAt = 30,
      chain = true,
      clickTopple = true,
      shade = 0.6,
      loop = false,
      loopDelay = 8,
      area = 'parent',
      paused = false,
      uppercase = false,
      className = '',
      style
    },
    ref
  ) => {
    const rootRef = useRef<HTMLElement | null>(null);
    const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const statesRef = useRef<LetterState[]>([]);
    const rafRef = useRef<number>(0);
    const lastTimeRef = useRef<number>(0);
    const hasTriggeredIntroRef = useRef<boolean>(false);
    const pointerRef = useRef<{ x: number; y: number; vx: number; vy: number; active: boolean }>({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      active: false
    });

    const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
      if (typeof window === 'undefined') return false;
      return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
    });

    useEffect(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return undefined;
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const onChange = () => setReducedMotion(mq.matches);
      onChange();
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }, []);

    const isStatic = paused || reducedMotion;
    const displayText = uppercase ? String(text).toUpperCase() : String(text);

    // Split text into word and whitespace tokens so words never break mid-word
    const { tokens, totalLetters } = useMemo(() => {
      const parts = displayText.split(/(\s+)/);
      let letterIdx = 0;
      const mapped = parts.map((part, pIdx) => {
        if (/^\s+$/.test(part)) {
          return { type: 'space' as const, key: `sp-${pIdx}`, text: part };
        }
        const chars = Array.from(part).map((ch) => ({
          ch,
          idx: letterIdx++
        }));
        return { type: 'word' as const, key: `wd-${pIdx}`, chars };
      });
      return { tokens: mapped, totalLetters: letterIdx };
    }, [displayText]);

    const applyLetterDOM = useCallback(
      (idx: number, st: LetterState) => {
        const el = letterRefs.current[idx];
        if (!el) return;

        if (isStatic) {
          el.style.transform = 'none';
          el.style.opacity = '1';
          el.style.filter = 'none';
          return;
        }

        const absAngle = Math.abs(st.angle);
        if (fall === 'back') {
          el.style.transformOrigin = '50% 88%';
          el.style.transform = `rotateX(${(-absAngle).toFixed(2)}deg)`;
        } else {
          el.style.transformOrigin = st.angle >= 0 ? '92% 92%' : '8% 92%';
          el.style.transform = `rotateZ(${st.angle.toFixed(2)}deg)`;
        }

        const dimFactor = clamp((absAngle / 90) * clamp(shade, 0, 1), 0, 0.88);
        el.style.opacity = st.opacity.toFixed(3);
        el.style.filter = dimFactor > 0.01 ? `brightness(${(1 - dimFactor).toFixed(3)})` : 'none';
      },
      [fall, isStatic, shade]
    );

    const getRestAngle = useCallback(
      (idx: number, fallDir: 1 | -1) => {
        const isFinalInDir =
          fallDir === 1 ? idx === totalLetters - 1 : idx === 0;
        const mag = isFinalInDir ? 90 : clamp(lean, 10, 90);
        return fallDir * mag;
      },
      [lean, totalLetters]
    );

    const triggerTopple = useCallback(
      (originIdx?: number, explicitDir?: 1 | -1) => {
        if (isStatic || totalLetters === 0) return;
        const states = statesRef.current;
        const defaultDir: 1 | -1 = explicitDir ?? (direction === 'right' ? 1 : -1);

        if (typeof originIdx === 'number' && originIdx >= 0 && originIdx < totalLetters) {
          if (explicitDir) {
            // Directional chain from the touched letter in the pointer's movement direction
            for (let i = 0; i < totalLetters; i++) {
              const st = states[i];
              if (!st) continue;
              if (explicitDir === 1 && i < originIdx) continue;
              if (explicitDir === -1 && i > originIdx) continue;
              if (!chain && i !== originIdx) continue;
              const dist = Math.abs(i - originIdx);
              st.mode = 'falling';
              st.target = getRestAngle(i, explicitDir);
              st.delayLeft = dist * clamp(stagger, 0, 0.25);
              st.holdLeft = hold;
              st.opacity = 1;
            }
          } else {
            // Knock outward from clicked letter
            for (let i = 0; i < totalLetters; i++) {
              const st = states[i];
              if (!st) continue;
              if (!chain && i !== originIdx) continue;
              const dist = Math.abs(i - originIdx);
              const fallDir: 1 | -1 =
                i === originIdx ? defaultDir : i > originIdx ? 1 : -1;
              st.mode = 'falling';
              st.target = getRestAngle(i, fallDir);
              st.delayLeft = dist * clamp(stagger, 0, 0.25);
              st.holdLeft = hold;
              st.opacity = 1;
            }
          }
        } else {
          // Programmatic / loop topple in configured direction
          for (let i = 0; i < totalLetters; i++) {
            const st = states[i];
            if (!st) continue;
            const order = defaultDir === 1 ? i : totalLetters - 1 - i;
            if (!chain && order > 0) continue;
            st.mode = 'falling';
            st.target = getRestAngle(i, defaultDir);
            st.delayLeft = order * clamp(stagger, 0, 0.25);
            st.holdLeft = hold;
            st.opacity = 1;
          }
        }
      },
      [chain, direction, getRestAngle, hold, isStatic, stagger, totalLetters]
    );

    const triggerRise = useCallback(
      (useIntroStagger = true) => {
        const states = statesRef.current;
        const fallDir: 1 | -1 = direction === 'right' ? 1 : -1;
        for (let i = 0; i < totalLetters; i++) {
          const order = direction === 'right' ? i : totalLetters - 1 - i;
          const st = states[i];
          if (!st) continue;
          if (isStatic) {
            st.angle = 0;
            st.vel = 0;
            st.target = 0;
            st.opacity = 1;
            st.mode = 'idle';
            st.delayLeft = 0;
            st.holdLeft = 0;
            applyLetterDOM(i, st);
          } else {
            if (useIntroStagger && intro) {
              st.angle = getRestAngle(i, fallDir);
              st.vel = 0;
              st.opacity = 0;
              st.delayLeft = Math.max(0, delay) + order * Math.max(0, stagger);
            } else {
              st.delayLeft = order * Math.max(0, stagger * 0.65);
            }
            st.target = 0;
            st.mode = 'rising';
            st.holdLeft = 0;
          }
        }
      },
      [applyLetterDOM, delay, direction, getRestAngle, intro, isStatic, stagger, totalLetters]
    );

    useImperativeHandle(
      ref,
      () => ({
        rise: () => triggerRise(false),
        topple: () => triggerTopple()
      }),
      [triggerRise, triggerTopple]
    );

    // Initialize letter states
    useEffect(() => {
      const fallDir: 1 | -1 = direction === 'right' ? 1 : -1;
      const startDown = intro && !isStatic;
      statesRef.current = Array.from({ length: totalLetters }, (_, i) => {
        const order = direction === 'right' ? i : totalLetters - 1 - i;
        return {
          angle: startDown ? getRestAngle(i, fallDir) : 0,
          vel: 0,
          target: 0,
          opacity: startDown ? 0 : 1,
          mode: startDown ? 'waiting' : 'idle',
          delayLeft: startDown ? Math.max(0, delay) + order * Math.max(0, stagger) : 0,
          holdLeft: 0
        };
      });

      for (let i = 0; i < totalLetters; i++) {
        applyLetterDOM(i, statesRef.current[i]);
      }
      hasTriggeredIntroRef.current = false;
    }, [applyLetterDOM, delay, direction, getRestAngle, intro, isStatic, stagger, totalLetters]);

    // Trigger intro on mount or IntersectionObserver view
    useEffect(() => {
      if (isStatic) return undefined;

      const startIntro = () => {
        if (hasTriggeredIntroRef.current) return;
        hasTriggeredIntroRef.current = true;
        if (intro) {
          triggerRise(true);
        }
      };

      if (trigger === 'mount') {
        startIntro();
        return undefined;
      }

      const el = rootRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') {
        startIntro();
        return undefined;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            startIntro();
            observer.disconnect();
          }
        },
        { threshold: 0.15 }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, [intro, isStatic, trigger, triggerRise]);

    // Automatic loop timer
    useEffect(() => {
      if (!loop || isStatic) return undefined;
      const intervalMs = Math.max(1000, loopDelay * 1000);
      const id = window.setInterval(() => {
        triggerTopple();
      }, intervalMs);
      return () => window.clearInterval(id);
    }, [isStatic, loop, loopDelay, triggerTopple]);

    // Pointer velocity nudging
    useEffect(() => {
      if (isStatic || push <= 0) return undefined;
      const targetEl =
        area === 'parent' ? rootRef.current?.parentElement || rootRef.current : rootRef.current;
      if (!targetEl) return undefined;

      let prevX = 0;
      let prevY = 0;
      let prevT = performance.now();
      let hasPrev = false;

      const onMove = (e: PointerEvent) => {
        const now = performance.now();
        const dt = Math.max(8, now - prevT) / 1000;
        if (hasPrev) {
          pointerRef.current.vx = (e.clientX - prevX) / dt;
          pointerRef.current.vy = (e.clientY - prevY) / dt;
        }
        prevX = e.clientX;
        prevY = e.clientY;
        prevT = now;
        hasPrev = true;
        pointerRef.current.x = e.clientX;
        pointerRef.current.y = e.clientY;
        pointerRef.current.active = true;

        const speed = clamp(pointerRef.current.vx * 0.085 * push, -520, 520);
        if (Math.abs(speed) < 6) return;
        const moveDir: 1 | -1 = pointerRef.current.vx >= 0 ? 1 : -1;

        const states = statesRef.current;
        for (let i = 0; i < totalLetters; i++) {
          const el = letterRefs.current[i];
          const st = states[i];
          if (!el || !st || st.mode === 'waiting' || st.mode === 'falling' || st.mode === 'fallen') {
            continue;
          }
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.5;
          const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
          const radius = Math.max(r.width * 1.6, 44);
          const insideLetter =
            e.clientX >= r.left - 4 &&
            e.clientX <= r.right + 4 &&
            e.clientY >= r.top - 6 &&
            e.clientY <= r.bottom + 6;

          if (insideLetter && toppleAt < 90 && Math.abs(pointerRef.current.vx) > 35) {
            triggerTopple(i, moveDir);
            break;
          }

          if (dist < radius) {
            const influence = 1 - dist / radius;
            st.vel += speed * influence * 0.6;
            if (toppleAt < 90 && Math.abs(st.angle) >= toppleAt) {
              triggerTopple(i, moveDir);
              break;
            }
          }
        }
      };

      const onLeave = () => {
        hasPrev = false;
        pointerRef.current.active = false;
      };

      targetEl.addEventListener('pointermove', onMove, { passive: true });
      targetEl.addEventListener('pointerleave', onLeave);
      return () => {
        targetEl.removeEventListener('pointermove', onMove);
        targetEl.removeEventListener('pointerleave', onLeave);
      };
    }, [area, isStatic, push, toppleAt, totalLetters, triggerTopple]);

    // Main requestAnimationFrame physics loop
    useEffect(() => {
      if (isStatic) {
        for (let i = 0; i < totalLetters; i++) {
          const st = statesRef.current[i];
          if (st) {
            st.angle = 0;
            st.vel = 0;
            st.opacity = 1;
            applyLetterDOM(i, st);
          }
        }
        return undefined;
      }

      lastTimeRef.current = performance.now();

      const tick = (now: number) => {
        const dt = clamp((now - lastTimeRef.current) / 1000, 0.001, 0.05);
        lastTimeRef.current = now;

        const states = statesRef.current;
        const springK = 160 * Math.max(0.15, stiffness);
        const springC = 18 * clamp(damping, 0.1, 1.5) * Math.sqrt(Math.max(0.15, stiffness));
        const gravAccel = 980 * Math.max(0.2, gravity);

        for (let i = 0; i < totalLetters; i++) {
          const st = states[i];
          if (!st) continue;

          if (st.mode === 'waiting') {
            continue;
          }

          if (st.delayLeft > 0) {
            st.delayLeft -= dt;
            if (st.delayLeft > 0) {
              applyLetterDOM(i, st);
              continue;
            }
            st.delayLeft = 0;
          }

          if (st.mode === 'rising' || st.mode === 'idle') {
            const disp = st.angle - st.target;
            const accel = -springK * disp - springC * st.vel;
            st.vel += accel * dt;
            st.angle += st.vel * dt;
            st.opacity = Math.min(1, st.opacity + dt * 5.5);

            if (st.mode === 'rising' && Math.abs(disp) < 0.25 && Math.abs(st.vel) < 1.5) {
              st.angle = 0;
              st.vel = 0;
              st.mode = 'idle';
            }

            if (toppleAt < 90 && Math.abs(st.angle) >= toppleAt && st.mode === 'idle') {
              triggerTopple(i);
            }
          } else if (st.mode === 'falling') {
            const dirSign = st.target >= 0 ? 1 : -1;
            st.vel += dirSign * gravAccel * dt;
            st.angle += st.vel * dt;

            const reached =
              dirSign > 0 ? st.angle >= st.target : st.angle <= st.target;
            if (reached) {
              st.angle = st.target;
              st.vel = 0;
              st.mode = 'fallen';
              st.holdLeft = hold;
            }
          } else if (st.mode === 'fallen') {
            if (hold < 30) {
              st.holdLeft -= dt;
              if (st.holdLeft <= 0) {
                st.mode = 'rising';
                st.target = 0;
                const order = direction === 'right' ? i : totalLetters - 1 - i;
                st.delayLeft = order * Math.max(0, stagger * 0.6);
              }
            }
          }

          applyLetterDOM(i, st);
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafRef.current);
    }, [
      applyLetterDOM,
      damping,
      direction,
      gravity,
      hold,
      isStatic,
      stagger,
      stiffness,
      toppleAt,
      totalLetters,
      triggerTopple
    ]);

    const RootTag = Component as React.ElementType;

    return (
      <RootTag
        ref={rootRef}
        className={`inline-block select-none ${className}`}
        style={{
          color,
          perspective: fall === 'back' ? '900px' : undefined,
          ...style
        }}
        aria-label={displayText}
      >
        <span className="sr-only">{displayText}</span>
        {tokens.map((tok) => {
          if (tok.type === 'space') {
            return (
              <span key={tok.key} aria-hidden="true">
                {tok.text}
              </span>
            );
          }
          return (
            <span
              key={tok.key}
              aria-hidden="true"
              className="inline-flex items-baseline whitespace-nowrap"
            >
              {tok.chars.map(({ ch, idx }) => (
                <span
                  key={idx}
                  ref={(el) => {
                    letterRefs.current[idx] = el;
                  }}
                  onClick={
                    clickTopple && !isStatic
                      ? (e) => {
                          e.stopPropagation();
                          triggerTopple(idx);
                        }
                      : undefined
                  }
                  className={`inline-block will-change-transform ${
                    clickTopple && !isStatic ? 'cursor-pointer' : ''
                  }`}
                >
                  {ch}
                </span>
              ))}
            </span>
          );
        })}
      </RootTag>
    );
  }
);

DominoLettering.displayName = 'DominoLettering';

export default DominoLettering;
