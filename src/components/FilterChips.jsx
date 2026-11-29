import React from 'react';
import { useSkillCategory, useSkillsActions } from '../context/SkillsContext';

const CHIPS = [
  { id: 'all', label: 'All' },
  { id: 'backend', label: 'Backend' },
  { id: 'data', label: 'Data' },
  { id: 'devops', label: 'DevOps' },
  { id: 'ai', label: 'AI' }
];

export default function FilterChips({ className = '' }) {
  const activeCategory = useSkillCategory();
  const { setActiveCategory } = useSkillsActions();

  return (
    <div
      role="toolbar"
      aria-label="Filter skills by category"
      className={`filter-chips-row flex items-center justify-center flex-wrap gap-2 px-4 shrink-0 select-none ${className}`}
    >
      {CHIPS.map((chip) => {
        const isActive = activeCategory === chip.id;
        return (
          <button
            key={chip.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => setActiveCategory(chip.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
              isActive
                ? 'bg-[#0a0a0a] text-white shadow-xs border border-[#0a0a0a]'
                : 'bg-white text-[#374151] border border-[#e6e8ec] hover:border-[#b8bcc6] hover:text-[#0a0a0a]'
            }`}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
