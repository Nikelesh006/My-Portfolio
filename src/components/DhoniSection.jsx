import { useEffect, useRef, useState } from 'react';
import AnimatedHeading from './AnimatedHeading';
import CometDial from './CometDial';

const MISSION_7_URL = ''; // Add Mission 7 website URL here when live

function extractBodyContour(img) {
  const sampleW = 180;
  const sampleH = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * sampleW));
  const off = document.createElement('canvas');
  off.width = sampleW;
  off.height = sampleH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
  const isOpaque = (x, y) => data[(y * sampleW + x) * 4 + 3] > 90;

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

  // Smooth the left and right sides independently (open ends) so the bottom corners
  // stay pinned at the very bottom edge (y = 1.0) and never pull upward into the jersey.
  const smoothSide = (arr) => {
    const step = Math.max(1, Math.floor(arr.length / 100));
    let pts = arr.filter((_, i) => i % step === 0);
    // Ensure exact bottom-most point is preserved
    const lastOrig = arr[arr.length - 1];
    if (pts[pts.length - 1] !== lastOrig) pts.push(lastOrig);

    for (let pass = 0; pass < 3; pass++) {
      const n = pts.length;
      pts = pts.map((pt, i) => {
        if (i === 0 || i >= n - 2) return pt;
        let sx = 0;
        let sy = 0;
        for (let k = -2; k <= 2; k++) {
          const p = pts[Math.min(n - 1, Math.max(0, i + k))];
          sx += p[0];
          sy += p[1];
        }
        return [sx / 5, sy / 5];
      });
    }
    return pts;
  };

  const smoothRight = smoothSide(rightPts);
  const smoothLeft = smoothSide(leftPts);

  // Pin bottom edge just outside the bottom of the jersey (y = 1.003)
  const bottomRight = [smoothRight[smoothRight.length - 1][0], 1.003];
  const bottomLeft = [smoothLeft[smoothLeft.length - 1][0], 1.003];
  const bottomMidPts = [];
  const bottomSegs = 18;
  for (let i = 1; i < bottomSegs; i++) {
    const t = i / bottomSegs;
    bottomMidPts.push([
      bottomRight[0] + (bottomLeft[0] - bottomRight[0]) * t,
      1.003
    ]);
  }

  // Clockwise loop: top -> down right side -> along bottom edge -> up left side
  const loop = [
    ...smoothRight.slice(0, -1),
    bottomRight,
    ...bottomMidPts,
    bottomLeft,
    ...smoothLeft.slice(0, -1).reverse()
  ];

  // Expand slightly outward (~1.5px normalized) from centroid so the glow hugs the outer border
  return loop;
}

function drawStarFlare(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);

  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.4);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
  grad.addColorStop(0.3, 'rgba(226, 232, 240, 0.45)');
  grad.addColorStop(0.65, 'rgba(203, 213, 225, 0.12)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let axis = 0; axis < 2; axis++) {
    ctx.beginPath();
    const len = r * 2.1;
    const thick = r * 0.22;
    ctx.moveTo(0, -len);
    ctx.quadraticCurveTo(thick, -thick, len, 0);
    ctx.quadraticCurveTo(thick, thick, 0, len);
    ctx.quadraticCurveTo(-thick, thick, -len, 0);
    ctx.quadraticCurveTo(-thick, -thick, 0, -len);
    ctx.fill();
    ctx.rotate(Math.PI / 4);
    ctx.scale(0.55, 0.55);
  }

  ctx.restore();
}

export default function DhoniSection() {
  const sectionRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const [dialValue, setDialValue] = useState(1);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const redirectedRef = useRef(false);

  const handleMouseMove = (e) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  const handleDialChange = (val) => {
    setDialValue(val);
    if (val < 100) {
      redirectedRef.current = false;
    } else if (val >= 100 && MISSION_7_URL && !redirectedRef.current) {
      redirectedRef.current = true;
      window.open(MISSION_7_URL, '_blank', 'noopener,noreferrer');
    }
  };

  useEffect(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let contour = [];
    let rafId = 0;
    let alive = true;
    const startTime = performance.now();

    const syncSize = () => {
      const rect = img.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pad = 28;
      canvas.width = Math.round((rect.width + pad * 2) * dpr);
      canvas.height = Math.round((rect.height + pad * 2) * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
    };

    const initContour = () => {
      if (!img.complete || !img.naturalWidth) return;
      contour = extractBodyContour(img);
      syncSize();
    };

    if (img.complete && img.naturalWidth) {
      initContour();
    } else {
      img.addEventListener('load', initContour, { once: true });
    }

    const ro = new ResizeObserver(syncSize);
    ro.observe(img);

    const render = (now) => {
      if (!alive) return;
      const rect = img.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w > 0 && h > 0 && contour.length > 4) {
        const pad = 28;
        ctx.clearRect(-pad, -pad, w + pad * 2, h + pad * 2);

        const n = contour.length;

        // Subtle silver-white body border always lighted around outer silhouette
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const px = contour[i][0] * w;
          const py = contour[i][1] * h;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
        ctx.lineWidth = 1.4;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.restore();

        if (!reduce) {
          const elapsed = (now - startTime) / 1000;
          const duration = 5.5;
          const basePhase = (elapsed / duration) % 1;
          const starCount = 2;
          const trailSteps = Math.max(16, Math.round(n * 0.18));

          for (let s = 0; s < starCount; s++) {
            const phase = (basePhase + s / starCount) % 1;
            const headIdx = Math.floor(phase * n);

            for (let k = 0; k < trailSteps; k++) {
              const t = 1 - k / trailSteps;
              const idxA = (headIdx - k + n) % n;
              const idxB = (headIdx - k - 1 + n) % n;
              ctx.beginPath();
              ctx.moveTo(contour[idxA][0] * w, contour[idxA][1] * h);
              ctx.lineTo(contour[idxB][0] * w, contour[idxB][1] * h);
              ctx.strokeStyle = `rgba(241, 245, 249, ${(t * t * 0.52).toFixed(3)})`;
              ctx.lineWidth = 1.0 + t * 1.5;
              ctx.lineCap = 'round';
              ctx.shadowColor = 'rgba(255, 255, 255, 0.55)';
              ctx.shadowBlur = 7 * t;
              ctx.stroke();
            }

            const hx = contour[headIdx][0] * w;
            const hy = contour[headIdx][1] * h;
            drawStarFlare(ctx, hx, hy, 4.4);
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      alive = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      img.removeEventListener('load', initContour);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="dhoni"
      aria-label="MS Dhoni Inspiration"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-[100dvh] bg-black text-white flex items-center px-[6vw] lg:px-[9vw] py-20 overflow-hidden"
    >
      <div className="w-full max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-10 lg:gap-12 xl:gap-16">
        {/* Left-aligned MS Dhoni cutout with SectionHeading-style "7" behind + silver-white star glow */}
        <div className="flex justify-start">
          <div className="relative inline-block">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-[14%] left-[4%] z-0 select-none transition-transform duration-300 ease-out will-change-transform"
              style={{
                transform: `translate3d(${mousePos.x * 16}px, ${mousePos.y * 10}px, 0)`
              }}
            >
              <span
                className="block font-black leading-[0.82] select-none"
                style={{
                  fontFamily: "'Krona One', 'Clash Display', 'Space Grotesk', sans-serif",
                  fontStyle: 'normal',
                  fontSize: 'clamp(280px, 34vw, 480px)',
                  color: '#ffffff',
                  background:
                    'linear-gradient(#ffffff 0% 42%, rgba(235, 238, 245, 0.85) 72%, rgba(165, 170, 185, 0.32) 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  WebkitMaskImage: 'linear-gradient(#000000 0% 45%, rgba(0, 0, 0, 0.25) 100%)',
                  maskImage: 'linear-gradient(#000000 0% 45%, rgba(0, 0, 0, 0.25) 100%)',
                  filter: 'drop-shadow(0 4px 16px rgba(255, 255, 255, 0.08))'
                }}
              >
                7
              </span>
            </div>
            <img
              ref={imgRef}
              src="/projects/dhoni-csk.png"
              alt="MS Dhoni"
              loading="eager"
              decoding="async"
              draggable={false}
              className="relative z-10 max-h-[64vh] md:max-h-[70vh] w-auto max-w-[82vw] md:max-w-[38vw] object-contain select-none block"
              style={{ filter: 'drop-shadow(0 22px 46px rgba(0, 0, 0, 0.82))' }}
            />
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[28px] w-[calc(100%+56px)] h-[calc(100%+56px)] z-20"
            />
          </div>
        </div>

        {/* Right-side editorial text */}
        <div className="flex flex-col items-start text-left gap-4 max-w-[50ch]">
          <AnimatedHeading
            as="h2"
            text="Mission 7"
            splitBy="chars"
            className="font-black uppercase tracking-[-0.03em] leading-[0.95] whitespace-nowrap"
            spanClassName="bg-gradient-to-b from-white via-white to-white/55 bg-clip-text text-transparent"
            style={{ fontSize: 'clamp(34px, 4.4vw, 76px)' }}
          />

          <p
            className="font-normal leading-[1.65] text-white/75 max-w-[46ch]"
            style={{ fontSize: 'clamp(14.5px, 1.08vw, 17.5px)' }}
          >
            An interactive 3D tribute dedicated to MS Dhoni, blending real-time WebGL scenes with fluid scroll choreography. Built with custom Three.js camera paths, dynamic lighting, and responsive motion transitions that bring iconic moments to life as a seamless web experience.
          </p>

          <div className="flex flex-wrap gap-2 pt-0.5" aria-label="Tech stack">
            {['Three.js', 'WebGL', 'React', 'Framer Motion'].map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center h-8 px-3.5 rounded-full text-[12.5px] font-medium text-white/80 bg-white/[0.06] border border-white/15"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Right-side CometDial launcher */}
        <div className="md:col-span-2 lg:col-span-1 flex flex-col items-center justify-center gap-4">
          <CometDial
            defaultValue={1}
            min={1}
            max={100}
            step={1}
            unit=""
            label="Launch Mission 7"
            accent="#f5f5f5"
            cometColor="#ef4444"
            ink="#fdfdfd"
            size={195}
            sweep={320}
            thickness={5}
            speed={25}
            tapBounce={0.2}
            flickBounce={0.1}
            momentum={1}
            cometReach={180}
            cometWidth={12}
            trailSensitivity={3.5}
            headImage="/projects/cricket-ball.png"
            headSize={20}
            onChange={handleDialChange}
            onChangeEnd={handleDialChange}
          />
          <div className="min-h-[28px] flex items-center justify-center">
            {dialValue >= 100 ? (
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/25 font-mono text-[11.5px] tracking-[0.12em] uppercase text-white">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" aria-hidden="true" />
                {MISSION_7_URL ? 'Launching Mission 7…' : 'Under Construction — Coming Soon'}
              </span>
            ) : (
              <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/45">
                Drag dial to 100 to launch
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
