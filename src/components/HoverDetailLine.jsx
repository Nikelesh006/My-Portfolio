import React from 'react';
import { useActiveSkill } from '../context/SkillsContext';

export default function HoverDetailLine({ hoverColor = false, className = '' }) {
  const activeTool = useActiveSkill();

  return (
    <div
      aria-live="polite"
      className={`hover-detail-container w-full mx-auto flex items-center justify-center text-center px-4 shrink-0 select-none ${className}`}
      style={{
        maxWidth: 'min(88vw, 820px)',
        minHeight: 'clamp(40px, 4.8vh, 52px)'
      }}
    >
      {activeTool ? (
        <div className="hover-detail-content flex items-center justify-center flex-wrap gap-x-2 gap-y-1 text-[clamp(13px,1.4vh,15px)] leading-relaxed animate-fade-in">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: hoverColor ? (activeTool.color || '#0a0a0a') : '#0a0a0a' }}
            aria-hidden="true"
          />
          <span className="font-semibold text-[#0a0a0a]">{activeTool.name}</span>
          <span className="text-[#6b7280]">— {activeTool.description}</span>
        </div>
      ) : (
        <p className="hover-detail-default text-[clamp(13px,1.4vh,15px)] text-[#6b7280] font-normal tracking-wide">
          Hover a tool to see how I use it.
        </p>
      )}
    </div>
  );
}
