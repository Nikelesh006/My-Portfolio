import { useEffect, useRef, useState } from 'react';

const BLUR_BACKDROP = true;

export default function ProjectImage({
  src,
  alt,
  title = '',
  accent = '#8b7bff',
  focus = 'center top',
  fit = 'auto',
  eager = false,
  className = '',
  roundedClass = 'rounded-[14px]',
  showBorder = true
}) {
  const frameRef = useRef(null);
  const [frameSize, setFrameSize] = useState({ width: 0, height: 0 });
  const [natSize, setNatSize] = useState({ width: 0, height: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setNatSize({ width: 0, height: 0 });
  }, [src]);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    let rafId = 0;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setFrameSize((prev) =>
          Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1
            ? prev
            : { width, height }
        );
      });
    });

    ro.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handleLoad = (e) => {
    const img = e.currentTarget;
    if (img.naturalWidth && img.naturalHeight) {
      setNatSize({ width: img.naturalWidth, height: img.naturalHeight });
    }
  };

  const frameAspect =
    frameSize.width > 0 && frameSize.height > 0 ? frameSize.width / frameSize.height : 1.6;
  const imgAspect =
    natSize.width > 0 && natSize.height > 0 ? natSize.width / natSize.height : 1.6;

  let resolvedFit = 'cover';
  if (fit === 'cover' || fit === 'contain') {
    resolvedFit = fit;
  } else if (natSize.width > 0 && frameSize.width > 0 && frameSize.height > 0) {
    const diffRatio = Math.abs(imgAspect - frameAspect) / frameAspect;
    resolvedFit = diffRatio <= 0.18 ? 'cover' : 'contain';
  }

  return (
    <div
      ref={frameRef}
      data-fit-mode={imgFailed ? 'fallback' : resolvedFit}
      data-frame-aspect={frameAspect.toFixed(3)}
      data-img-aspect={natSize.width > 0 ? imgAspect.toFixed(3) : 'n/a'}
      className={`relative w-full h-full min-h-0 overflow-hidden bg-[#070910] ${roundedClass} ${
        showBorder ? 'border border-white/10' : ''
      } ${className}`}
    >
      {!imgFailed && src ? (
        <>
          {/* Blurred & darkened backdrop when contain leaves empty space */}
          {resolvedFit === 'contain' && BLUR_BACKDROP ? (
            <img
              src={src}
              alt=""
              aria-hidden="true"
              decoding="async"
              loading={eager ? 'eager' : 'lazy'}
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
              style={{
                objectPosition: focus,
                transform: 'scale(1.25)',
                filter: 'blur(22px) brightness(0.55) saturate(1.15)'
              }}
            />
          ) : (
            resolvedFit === 'contain' && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 35%, #05060a) 0%, #05060a 100%)`
                }}
              />
            )
          )}

          {/* Main fitted image */}
          <img
            src={src}
            alt={alt}
            width={natSize.width || undefined}
            height={natSize.height || undefined}
            decoding="async"
            loading={eager ? 'eager' : 'lazy'}
            draggable={false}
            onLoad={handleLoad}
            onError={() => setImgFailed(true)}
            className="relative z-[1] w-full h-full block select-none"
            style={{
              objectFit: resolvedFit,
              objectPosition: focus
            }}
          />
        </>
      ) : (
        <div
          className="w-full h-full flex items-center justify-center relative"
          style={{
            background: `linear-gradient(135deg, ${accent} 0%, color-mix(in srgb, ${accent} 30%, #05060a) 100%)`
          }}
        >
          <span
            className="font-bold tracking-tight text-white/60 select-none"
            style={{ fontSize: 'clamp(42px, 6vw, 88px)' }}
          >
            {title.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
    </div>
  );
}
