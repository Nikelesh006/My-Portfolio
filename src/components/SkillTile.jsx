import React, { memo } from 'react';
import { useSkillsActions, useSkillCategory } from '../context/SkillsContext';
import { getSkillDescription } from '../data/skillDescriptions';

const SkillTile = memo(function SkillTile({ item, iconSize = 48, hoverColor = false }) {
  const { activateTool, deactivateTool } = useSkillsActions();
  const activeCategory = useSkillCategory();

  const tileWidth = Math.round(iconSize * 2.6);
  const minTileHeight = Math.round(iconSize * 2.2);

  const isDimmed = activeCategory !== 'all' && activeCategory !== item.category;

  const handleActivate = () => {
    activateTool({
      name: item.title,
      color: item.color,
      description: getSkillDescription(item.title)
    });
  };

  return (
    <div
      role="group"
      tabIndex={0}
      aria-label={item.title}
      onMouseEnter={handleActivate}
      onMouseLeave={deactivateTool}
      onPointerEnter={handleActivate}
      onPointerLeave={deactivateTool}
      onFocus={handleActivate}
      onBlur={deactivateTool}
      onClick={handleActivate}
      className={`skill-tile relative flex flex-col items-center justify-center select-none cursor-pointer ${
        isDimmed ? 'skill-tile--dimmed' : ''
      }`}
      style={{
        width: `${tileWidth}px`,
        minHeight: `${minTileHeight}px`,
        boxSizing: 'border-box',
        padding: 'clamp(12px, 1.6vh, 18px)',
        gap: 'clamp(6px, 1vh, 10px)',
        '--brand': item.color
      }}
    >
      {/* 2px top accent line (in #0a0a0a by default, or brand color if hoverColor=true) */}
      <span
        className="skill-tile-accent-line absolute top-0 left-0 right-0 h-[2px] rounded-t-[16px] pointer-events-none transition-opacity duration-200"
        style={{
          backgroundColor: hoverColor ? item.color : '#0a0a0a'
        }}
      />

      {/* SVG Icon: explicit pixel size = iconSize, single ink color #111111 */}
      <svg
        viewBox="0 0 24 24"
        width={iconSize}
        height={iconSize}
        fill="#111111"
        role="img"
        aria-hidden="true"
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

      {/* Tool Name: max 1 line, nowrap, text-ellipsis */}
      <span
        className="skill-tile-name font-medium tracking-tight whitespace-nowrap text-ellipsis overflow-hidden max-w-full transition-colors duration-200"
        style={{
          fontSize: 'clamp(12px, 1.5vh, 15px)',
          color: '#374151'
        }}
      >
        {item.title}
      </span>
    </div>
  );
});

export default SkillTile;
