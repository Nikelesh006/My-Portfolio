import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const wrapOffset = (offset, total) => {
  if (total <= 0) return offset;
  let o = ((offset % total) + total) % total;
  if (o > total / 2) o -= total;
  return o;
};

export default function TumbleCarousel({
  items = [],
  cardWidth = 240,
  cardHeight,
  rotation = 30,
  verticalOffset = 50,
  inactiveScale = 0.6,
  visibleRange = 2.4,
  borderRadius = 16,
  titleBlur = 2,
  speed = 1,
  autoplay = true,
  autoplayDelay = 3000,
  loop = true,
  showTitles = false,
  showControls = true,
  showCounter = true,
  enableDrag = true,
  mistBlur = 8,
  externalTargetRef = null,
  onStepRequest = null,
  className = ''
}) {
  const count = items.length;
  const height = cardHeight ?? Math.round(cardWidth * 1.2);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const titleRefs = useRef([]);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startTarget: 0, moved: false });
  const rafRef = useRef(0);

  const goTo = useCallback(
    (next) => {
      if (count <= 0) return;
      let target = next;
      if (!loop) {
        target = clamp(next, 0, count - 1);
      }
      if (onStepRequest) {
        const clamped = clamp(Math.round(target), 0, count - 1);
        onStepRequest(clamped);
        return;
      }
      targetRef.current = target;
      const normalized = ((Math.round(target) % count) + count) % count;
      setActiveIndex(normalized);
    },
    [count, loop, onStepRequest]
  );

  const step = useCallback(
    (delta) => {
      goTo(Math.round(targetRef.current) + delta);
    },
    [goTo]
  );

  // Autoplay timer
  useEffect(() => {
    if (!autoplay || externalTargetRef || paused || count <= 1) return undefined;
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;

    const id = window.setInterval(() => {
      step(1);
    }, Math.max(800, autoplayDelay));
    return () => window.clearInterval(id);
  }, [autoplay, autoplayDelay, paused, count, step]);

  // Smooth rAF tumble loop
  useEffect(() => {
    if (count <= 0) return undefined;
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let alive = true;
    let last = performance.now();

    const render = (now) => {
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (externalTargetRef) {
        targetRef.current = externalTargetRef.current;
        const rounded = clamp(Math.round(targetRef.current), 0, count - 1);
        setActiveIndex((prev) => (prev === rounded ? prev : rounded));
      }

      if (reduce) {
        currentRef.current = targetRef.current;
      } else {
        const easeFactor = 1 - Math.exp(-8.5 * clamp(speed, 0.2, 3) * dt);
        currentRef.current += (targetRef.current - currentRef.current) * easeFactor;
        if (Math.abs(targetRef.current - currentRef.current) < 0.0005) {
          currentRef.current = targetRef.current;
        }
      }

      const stageW = stageRef.current?.clientWidth || 900;
      const spacing = Math.min(cardWidth * 1.15, stageW * 0.24);

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const rawOffset = i - currentRef.current;
        const offset = loop ? wrapOffset(rawOffset, count) : rawOffset;
        const absOffset = Math.abs(offset);

        const x = offset * spacing;
        const y = offset * verticalOffset;
        const rot = offset * rotation;
        const tScale = clamp(absOffset, 0, 1);
        const scale = 1 - (1 - inactiveScale) * tScale - Math.max(0, absOffset - 1) * 0.08;

        // Subtle mist / fog opacity + gentle blur on distant cards
        let opacity = clamp(1 - Math.max(0, absOffset - 0.18) * 0.18, 0.22, 1);
        if (absOffset > visibleRange - 0.55) {
          opacity = clamp(1 - (absOffset - (visibleRange - 0.55)) / 0.55, 0, 1);
        }
        const blurAmt =
          mistBlur > 0 && absOffset > 0.25
            ? clamp((absOffset - 0.25) * mistBlur, 0, 6)
            : 0;

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${y.toFixed(2)}px), 0) rotate(${rot.toFixed(2)}deg) scale(${Math.max(0.1, scale).toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blurAmt > 0.2 ? `blur(${blurAmt.toFixed(1)}px)` : 'none';
        el.style.zIndex = String(Math.round(100 - absOffset * 10));
        el.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';

        const titleEl = titleRefs.current[i];
        if (titleEl) {
          const blurAmt = clamp(absOffset * titleBlur, 0, 8);
          titleEl.style.filter = blurAmt > 0.2 ? `blur(${blurAmt.toFixed(1)}px)` : 'none';
          titleEl.style.opacity = clamp(1 - absOffset * 0.85, 0, 1).toFixed(3);
        }
      }

      rafRef.current = window.requestAnimationFrame(render);
    };

    rafRef.current = window.requestAnimationFrame(render);
    return () => {
      alive = false;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [
    count,
    cardWidth,
    rotation,
    verticalOffset,
    inactiveScale,
    visibleRange,
    titleBlur,
    speed,
    loop,
    mistBlur,
    externalTargetRef
  ]);

  const handlePointerDown = (e) => {
    if (!enableDrag || count <= 1) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startTarget: targetRef.current,
      moved: false
    };
    setPaused(true);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    const nextTarget = dragRef.current.startTarget - dx / (cardWidth * 0.9);
    targetRef.current = loop ? nextTarget : clamp(nextTarget, 0, count - 1);
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    goTo(Math.round(targetRef.current));
    setPaused(false);
  };

  const pad2 = (n) => String(n).padStart(2, '0');

  return (
    <div
      className={`relative w-full select-none flex flex-col items-center ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        if (dragRef.current.active) handlePointerUp();
        setPaused(false);
      }}
    >
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-full overflow-hidden touch-pan-y ${enableDrag ? 'cursor-grab active:cursor-grabbing' : ''}`}
        style={{ height: `${Math.max(height + Math.abs(verticalOffset) * 2.4, 340)}px` }}
      >
        {items.map((item, i) => (
          <div
            key={`${item.image}-${i}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            onClick={() => {
              if (dragRef.current.moved) return;
              const rawOffset = i - targetRef.current;
              const offset = loop ? wrapOffset(rawOffset, count) : rawOffset;
              if (Math.abs(offset) > 0.2) {
                goTo(targetRef.current + offset);
              }
            }}
            className="absolute left-1/2 top-1/2 overflow-hidden shadow-[0_22px_50px_rgba(0,0,0,0.65)] border border-white/15 bg-neutral-900 will-change-transform"
            style={{
              width: `${cardWidth}px`,
              height: `${height}px`,
              borderRadius: `${borderRadius}px`
            }}
          >
            <img
              src={item.image}
              alt={item.title || `Gallery image ${i + 1}`}
              draggable={false}
              className="w-full h-full object-cover object-top block select-none pointer-events-none"
            />
            {showTitles && item.title && (
              <div
                ref={(el) => {
                  titleRefs.current[i] = el;
                }}
                className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
              >
                <span className="text-white text-sm font-semibold tracking-tight block truncate">
                  {item.title}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {(showControls || showCounter) && count > 1 && (
        <div className="mt-2 flex items-center gap-4 text-white/75 font-mono text-xs tracking-widest">
          {showControls && (
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {showCounter && (
            <span className="tabular-nums">
              <strong className="text-white font-semibold">{pad2(activeIndex + 1)}</strong>
              <span className="text-white/40 mx-1.5">/</span>
              <span className="text-white/50">{pad2(count)}</span>
            </span>
          )}
          {showControls && (
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
