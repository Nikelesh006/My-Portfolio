import React, { memo } from 'react';
import { useSkillsActions, useSkillCategory } from '../context/SkillsContext';
import { getSkillDescription } from '../data/skillDescriptions';

export const GLASS_STYLE = 'clear'; // 'clear' | 'smoked'

const SkillTile = memo(function SkillTile({
  item,
  iconSize = 48,
  glassStyle = GLASS_STYLE
}) {
  const { activateTool, deactivateTool } = useSkillsActions();
  const activeCategory = useSkillCategory();

  const tileSize = Math.round(iconSize * 2.2);

  const isDimmed = activeCategory !== 'all' && activeCategory !== item.category;
  const isSmoked = glassStyle === 'smoked';

  const handleActivate = () => {
    activateTool({
      name: item.title,
      color: item.color,
      description: getSkillDescription(item.title)
    });
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    e.currentTarget.style.setProperty('--streak-x', `${(normX * 6).toFixed(2)}%`);
  };

  const handleDeactivate = (e) => {
    e.currentTarget.style.removeProperty('--streak-x');
    deactivateTool();
  };

  return (
    <div className="skill-tile-wrap group relative inline-flex">
      <div
        role="group"
        tabIndex={0}
        aria-label={item.title}
        data-glass-style={glassStyle}
        data-light-brand={item.isLightBrand ? 'true' : undefined}
        data-dark-brand={item.isDarkBrand ? 'true' : undefined}
        onMouseEnter={handleActivate}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleDeactivate}
        onPointerEnter={handleActivate}
        onPointerLeave={handleDeactivate}
        onFocus={handleActivate}
        onBlur={deactivateTool}
        onClick={handleActivate}
        className={`skill-tile glass-surface relative flex items-center justify-center select-none cursor-pointer ${
          isSmoked ? 'skill-tile--smoked' : ''
        } ${isDimmed ? 'skill-tile--dimmed' : ''}`}
        style={{
          width: `${tileSize}px`,
          height: `${tileSize}px`,
          boxSizing: 'border-box',
          padding: 'clamp(10px, 1.4vh, 16px)',
          '--brand': item.color
        }}
      >
        {/* SVG Icon: explicit pixel size = iconSize, sits above glass layers */}
        <svg
          viewBox="0 0 24 24"
          width={iconSize}
          height={iconSize}
          role="img"
          aria-hidden="true"
          className="skill-tile-icon relative z-[1]"
          style={{
            display: 'block',
            width: iconSize,
            height: iconSize,
            maxWidth: 'none',
            flex: 'none'
          }}
        >
          <path d={item.path} />
        </svg>
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 translate-y-1 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 px-2.5 py-1 rounded-full bg-[#0a0a0a] text-white text-[11px] font-semibold tracking-wide whitespace-nowrap shadow-sm border border-white/20 z-20"
      >
        {item.title}
      </span>
    </div>
  );
});

export default SkillTile;
