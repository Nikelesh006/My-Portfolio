import { useState, useRef } from 'react';

/**
 * SectionHeading: Shared display heading matching AboutSection (.about-display-word)
 */
export default function SectionHeading({ text = 'Skills', className = '' }) {
  const containerRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`w-full text-center relative z-10 shrink-0 ${className}`}
    >
      <div className="inline-block relative">
        <div
          className="cursor-default select-none py-0.5 px-3 inline-block transition-transform duration-300 ease-out will-change-transform"
          style={{
            transform: `translate3d(${mousePos.x * 8}px, ${mousePos.y * 5}px, 0)`
          }}
        >
          <h2 className="about-display-word">{text}</h2>
        </div>
      </div>
    </div>
  );
}
