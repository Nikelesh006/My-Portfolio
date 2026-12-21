import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import SectionHeading from './SectionHeading';
import AnimatedHeading from './AnimatedHeading';

const KEY_ROWS = [14, 14, 13, 12, 9];

export default function ExperienceSection() {
  const laptopRef = useRef(null);
  const [lockedOpen, setLockedOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 });

  const isOpen = hovered || lockedOpen;

  const handlePointerMove = (e) => {
    const box = laptopRef.current?.getBoundingClientRect();
    if (!box || !box.width || !box.height) return;
    const nx = (e.clientX - box.left) / box.width - 0.5;
    const ny = (e.clientY - box.top) / box.height - 0.5;
    setTilt({
      rx: -ny * 9,
      ry: nx * 8,
      gx: ((e.clientX - box.left) / box.width) * 100,
      gy: ((e.clientY - box.top) / box.height) * 100
    });
  };

  const handlePointerEnter = () => setHovered(true);
  const handlePointerLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });
  };

  const baseRx = isOpen ? 6 : -6;
  const baseRy = isOpen ? 5 : -10;
  const baseY = isOpen ? 28 : -10;
  const liftY = baseY + (hovered ? -6 : 0);
  const scale = hovered ? 1.03 : 1;

  return (
    <section
      id="experience"
      aria-label="Experience"
      className="relative w-full min-h-[100dvh] bg-black text-white flex flex-col items-center justify-between px-[6vw] lg:px-[8vw] pt-[calc(var(--nav-h,72px)+3vh)] pb-12 overflow-hidden"
    >
      <SectionHeading text="Experience" />

      <div className="flex-1 w-full max-w-[1320px] grid grid-cols-1 lg:grid-cols-[auto_minmax(0,1fr)] items-center gap-12 lg:gap-24 xl:gap-28 my-auto py-6">
        {/* LEFT COLUMN: Compact 3D Silver MacBook (Closed by default with Apple logo, opens on hover/click) */}
        <div className="flex flex-col items-start justify-center lg:pr-4">
          <div
            ref={laptopRef}
            role="button"
            tabIndex={0}
            aria-pressed={isOpen}
            aria-label={isOpen ? 'Close laptop' : 'Open laptop'}
            onClick={() => setLockedOpen((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setLockedOpen((v) => !v);
              }
            }}
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="exp-stage relative w-[min(68vw,300px)] sm:w-[min(28vw,340px)] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-8 rounded-2xl"
          >
            {/* Ambient glow under laptop on hover */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-full blur-3xl transition-opacity duration-500"
              style={{
                opacity: hovered ? 0.55 : 0.14,
                background:
                  'radial-gradient(circle at 50% 60%, rgba(255,255,255,0.20), rgba(139,123,255,0.14) 45%, transparent 72%)'
              }}
            />

            {/* 3D Laptop Assembly */}
            <div
              className="exp-assembly relative w-full"
              style={{
                transform: `translate3d(0, ${liftY}px, 0) scale(${scale}) rotateX(${(baseRx + tilt.rx).toFixed(2)}deg) rotateY(${(baseRy + tilt.ry).toFixed(2)}deg)`
              }}
            >
              {/* HINGED LID */}
              <div
                className="exp-lid relative w-full aspect-[16/10]"
                style={{
                  transform: isOpen ? 'rotateX(0deg)' : 'rotateX(-112deg)'
                }}
              >
                {/* Front of Lid: Bezel + Code Craft Screen */}
                <div className="exp-lid-front absolute inset-0 rounded-t-[14px] sm:rounded-t-[18px] rounded-b-[4px] bg-[#0b0c10] p-[2.4%] pb-[3.4%] shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.16)] border border-[#d1d5db]">
                  {/* Webcam Notch */}
                  <div
                    aria-hidden="true"
                    className="absolute top-[2.2%] left-1/2 -translate-x-1/2 w-[10%] h-[3.4%] bg-[#0b0c10] rounded-b-md z-20 flex items-center justify-center"
                  >
                    <span className="w-1 h-1 rounded-full bg-neutral-700 ring-1 ring-neutral-600/60" />
                  </div>

                  {/* Screen Content: Code Craft */}
                  <div className="relative w-full h-full rounded-[5px] sm:rounded-[7px] overflow-hidden bg-[#05060a]">
                    <img
                      src="/projects/codecraft-screen.jpg"
                      alt="Code Craft website on laptop screen"
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-contain object-center block select-none"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                      style={{
                        opacity: hovered ? 0.85 : 0.2,
                        background: `radial-gradient(320px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.18), transparent 60%)`
                      }}
                    />
                  </div>

                  {/* Lower silver chin bar */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-0 h-[3%] bg-gradient-to-b from-[#e5e7eb] to-[#cbd5e1] rounded-b-[3px]"
                  />
                </div>

                {/* Back of Lid: Brushed Silver Aluminum + Apple Logo (visible when closed) */}
                <div
                  aria-hidden="true"
                  className="exp-lid-back absolute inset-0 rounded-t-[14px] sm:rounded-t-[18px] rounded-b-[6px] border border-neutral-300/80 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] overflow-hidden"
                  style={{
                    background: 'linear-gradient(145deg, #f8fafc 0%, #e2e8f0 48%, #cbd5e1 100%)'
                  }}
                >
                  {/* Subtle metallic sheen on lid */}
                  <div
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: hovered ? 0.75 : 0.35,
                      background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.65), transparent 60%)`
                    }}
                  />
                  {/* Apple Logo */}
                  <svg
                    viewBox="0 0 384 512"
                    className="w-9 h-11 sm:w-11 sm:h-13 drop-shadow-[0_1px_1px_rgba(255,255,255,0.7)]"
                    fill="#1f2937"
                    opacity="0.82"
                  >
                    <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
                  </svg>
                </div>
              </div>

              {/* HINGE BAR */}
              <div
                aria-hidden="true"
                className="mx-auto w-[68%] h-[4px] sm:h-[5px] bg-gradient-to-b from-neutral-700 via-neutral-800 to-neutral-950 rounded-b-sm"
              />

              {/* BASE / KEYBOARD DECK */}
              <div aria-hidden="true" className="exp-base relative w-full aspect-[16/10] origin-top">
                <div
                  className="w-full h-full rounded-b-[14px] sm:rounded-b-[16px] rounded-t-[4px] border border-neutral-400/70 px-[7%] pt-[5%] pb-[6%] flex flex-col justify-between shadow-[0_14px_30px_rgba(0,0,0,0.45)]"
                  style={{
                    background: 'linear-gradient(180deg, #eef0f3 0%, #dde1e7 70%, #cfd4dc 100%)'
                  }}
                >
                  <div className="flex items-stretch gap-[2.5%]">
                    <div className="hidden sm:block w-[4.5%] rounded-sm opacity-35 bg-[radial-gradient(#475569_0.7px,transparent_0.7px)] [background-size:3px_3px]" />
                    <div className="flex-1 rounded-[5px] bg-[#d1d5db]/75 p-[1.6%] border border-neutral-400/35 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] flex flex-col gap-[2px] sm:gap-[3px]">
                      {KEY_ROWS.map((count, rIdx) => (
                        <div key={rIdx} className="flex gap-[2px] sm:gap-[3px]">
                          {Array.from({ length: count }).map((_, kIdx) => {
                            const isSpace = rIdx === 4 && kIdx === 4;
                            return (
                              <span
                                key={kIdx}
                                className={`h-[5px] sm:h-[7px] rounded-[1.5px] bg-[#262930] border-b border-black/50 ${
                                  isSpace ? 'flex-[4.5]' : 'flex-1'
                                }`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                    <div className="hidden sm:block w-[4.5%] rounded-sm opacity-35 bg-[radial-gradient(#475569_0.7px,transparent_0.7px)] [background-size:3px_3px]" />
                  </div>

                  {/* Trackpad */}
                  <div className="mx-auto w-[36%] h-[30%] rounded-[6px] border border-neutral-400/45 bg-gradient-to-b from-[#e5e7eb] to-[#dce0e6]" />
                </div>

                {/* Front aluminum lip thickness */}
                <div
                  className="mx-auto w-[98.5%] h-[6px] sm:h-[8px] rounded-b-[12px] border-x border-b border-neutral-400/50 flex items-start justify-center"
                  style={{
                    background: 'linear-gradient(180deg, #d1d5db 0%, #9ca3af 100%)'
                  }}
                >
                  <div className="w-[15%] h-[2.5px] rounded-b-full bg-neutral-500/70" />
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: Code Craft Full Stack & DevOps Experience */}
        <div className="w-full flex flex-col items-start text-left gap-4">
          <div className="flex items-center gap-2.5 text-[11px] sm:text-xs font-mono uppercase tracking-[0.18em] text-[#8b7bff]">
            <span className="inline-block w-5 h-[1px] bg-[#8b7bff]/75" aria-hidden="true" />
            <span>Full Stack Developer &amp; Co-Founder</span>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <AnimatedHeading
              as="h3"
              text="Code Craft"
              splitBy="chars"
              className="font-black uppercase tracking-[-0.025em] leading-[0.98]"
              spanClassName="bg-gradient-to-b from-white via-white to-white/55 bg-clip-text text-transparent"
              style={{ fontSize: 'clamp(34px, 4.2vw, 66px)' }}
            />
            <a
              href="https://www.codecraftnet.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-white/[0.08] border border-white/20 text-xs font-medium text-white/90 hover:bg-white hover:text-black transition-colors"
            >
              <span>Visit</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div
            className="flex flex-col gap-4 font-normal leading-[1.75] text-white/85"
            style={{ fontSize: 'clamp(14.5px, 1.05vw, 17px)' }}
          >
            <p>
              As{' '}
              <strong className="font-semibold text-white">
                Full Stack Developer &amp; Co-Founder
              </strong>{' '}
              at Code Craft, I build end-to-end web platforms—crafting{' '}
              <strong className="font-semibold text-white">
                interactive React interfaces
              </strong>{' '}
              alongside scalable{' '}
              <strong className="font-semibold text-white">
                Node.js &amp; Express
              </strong>{' '}
              backend services.
            </p>
            <p>
              I architect{' '}
              <strong className="font-semibold text-white">
                REST APIs, auth &amp; database schemas
              </strong>{' '}
              across MongoDB, PostgreSQL, and Redis, while hardening deployments
              with{' '}
              <strong className="font-semibold text-white">
                Cloudflare WAF &amp; SSL/TLS security
              </strong>{' '}
              and automating delivery through{' '}
              <strong className="font-semibold text-white">
                Docker, Jenkins CI/CD, and Linux orchestration
              </strong>
              .
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .exp-stage {
          perspective: 1500px;
          perspective-origin: 50% 42%;
        }
        .exp-assembly {
          transform-style: preserve-3d;
          transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }
        .exp-lid {
          transform-style: preserve-3d;
          transform-origin: bottom center;
          transition: transform 850ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }
        .exp-lid-front {
          backface-visibility: hidden;
          transform: translateZ(0.5px);
        }
        .exp-lid-back {
          backface-visibility: hidden;
          transform: rotateX(180deg) translateZ(3px);
        }
        .exp-base {
          transform: rotateX(70deg) translateZ(-5px);
          transform-style: preserve-3d;
        }
        @media (prefers-reduced-motion: reduce) {
          .exp-assembly,
          .exp-lid {
            transition: none !important;
            will-change: auto;
          }
        }
      `}</style>
    </section>
  );
}
