import { useState, useRef, useEffect } from 'react';

export default function ExperienceHeading({ className = '' }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  useEffect(() => {
    const section = document.getElementById('experience');
    const target = section || containerRef.current;
    if (!target) return;

    const handleMouseMove = (e) => {
      const rect = target.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setMousePos({ x, y });
    };

    const handleMouseLeave = () => {
      setMousePos({ x: 0, y: 0 });
    };

    target.addEventListener('mousemove', handleMouseMove);
    target.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      target.removeEventListener('mousemove', handleMouseMove);
      target.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div ref={containerRef} className={`w-full overflow-visible m-0 p-0 ${className}`}>
      <div className="inline-block relative">
        <div
          className="cursor-default select-none py-0.5 px-1 sm:px-3 inline-block transition-transform duration-300 ease-out will-change-transform"
          style={{
            transform: `translate3d(${mousePos.x * 8}px, ${mousePos.y * 5}px, 0)`
          }}
        >
          <h2 className="about-display-word">Experience</h2>
        </div>
      </div>
    </div>
  );
}
