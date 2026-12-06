import React, { memo } from 'react';
import StarBorder from './StarBorder';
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
    <StarBorder
      as="div"
      role="group"
      tabIndex={0}
      aria-label={item.title}
      data-light-brand={item.isLightBrand ? 'true' : undefined}
      onMouseEnter={handleActivate}
      onMouseLeave={deactivateTool}
      onPointerEnter={handleActivate}
      onPointerLeave={deactivateTool}
      onFocus={handleActivate}
      onBlur={deactivateTool}
      onClick={handleActivate}
      className={`skill-tile flex flex-col items-center justify-center select-none cursor-pointer ${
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
      color="#ffffff"
      trailColor="#ffffff"
      duration={4}
      direction="clockwise"
      stars={1}
      trailLength={0.3}
      thickness={1}
      radius={18}
      glow={0.6}
      hover="lap"
      sparkle={false}
      clickPulse
      backgroundColor="#ffffff"
      borderColor="rgba(10, 10, 10, 0.08)"
      textColor="#374151"
    >
      {/* SVG Icon: explicit pixel size = iconSize, single ink color #111111 */}
      <svg
        viewBox="0 0 24 24"
        width={iconSize}
        height={iconSize}
        fill="#111111"
        role="img"
        aria-hidden="true"
        className="relative z-[2] transition-[fill,filter] duration-300"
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
        className="skill-tile-name relative z-[2] font-medium tracking-tight whitespace-nowrap text-ellipsis overflow-hidden max-w-full transition-colors duration-200"
        style={{
          fontSize: 'clamp(12px, 1.5vh, 15px)',
          color: '#374151'
        }}
      >
        {item.title}
      </span>
    </StarBorder>
  );
});

export default SkillTile;
