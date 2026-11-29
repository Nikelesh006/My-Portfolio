import React from 'react';
import { createElement } from 'react';
import SkillTile from '../components/SkillTile';
import {
  siJavascript,
  siPython,
  siNodedotjs,
  siExpress,
  siFastify,
  siFlask,
  siReact,
  siNextdotjs,
  siMongodb,
  siPostgresql,
  siMysql,
  siRedis,
  siSupabase,
  siPrisma,
  siDocker,
  siKubernetes,
  siJenkins,
  siCloudflare,
  siSentry,
  siPostman,
  siGit,
  siGithub,
  siHuggingface,
  siOllama,
  // siTypescript
} from 'simple-icons';

/**
 * Calculates relative luminance for WCAG contrast.
 * Returns #111111 when luminance > 0.85 (e.g. near-white icons), otherwise brand hex.
 */
function getContrastColor(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.85 ? '#111111' : `#${clean}`;
}

function createItem(icon, customTitle, category = 'backend') {
  return {
    title: customTitle || icon.title,
    color: getContrastColor(icon.hex),
    path: icon.path,
    category
  };
}

/**
 * Helper to convert items array into LogoLoop items { node, title }
 * Renders each item as <SkillTile item={item} iconSize={iconSize} hoverColor={hoverColor} />.
 */
export function toLogoItems(items, iconSize = 48, hoverColor = false) {
  return items.map((item) => ({
    title: item.title,
    node: createElement(SkillTile, { item, iconSize, hoverColor })
  }));
}

/**
 * SKILL_GROUPS: 3 distinct functional tiers (8 logos each)
 */
export const SKILL_GROUPS = [
  {
    id: 'row-1',
    title: 'Languages and frameworks',
    ariaLabel: 'Languages and frameworks I work with',
    direction: 'left',
    speed: 60,
    items: [
      createItem(siJavascript, 'JavaScript', 'backend'),
      // TypeScript: createItem(siTypescript, 'TypeScript', 'backend'),
      createItem(siPython, 'Python', 'backend'),
      createItem(siNodedotjs, 'Node.js', 'backend'),
      createItem(siExpress, 'Express', 'backend'),
      createItem(siFastify, 'Fastify', 'backend'),
      createItem(siFlask, 'Flask', 'backend'),
      createItem(siReact, 'React', 'backend'),
      createItem(siNextdotjs, 'Next.js', 'backend')
    ]
  },
  {
    id: 'row-2',
    title: 'Databases and infrastructure',
    ariaLabel: 'Databases and infrastructure I work with',
    direction: 'right',
    speed: 54,
    items: [
      createItem(siMongodb, 'MongoDB', 'data'),
      createItem(siPostgresql, 'PostgreSQL', 'data'),
      createItem(siMysql, 'MySQL', 'data'),
      createItem(siRedis, 'Redis', 'data'),
      createItem(siSupabase, 'Supabase', 'data'),
      createItem(siPrisma, 'Prisma', 'data'),
      createItem(siDocker, 'Docker', 'devops'),
      createItem(siKubernetes, 'Kubernetes', 'devops')
    ]
  },
  {
    id: 'row-3',
    title: 'DevOps, tools and AI',
    ariaLabel: 'DevOps, tools and AI I work with',
    direction: 'left',
    speed: 66,
    items: [
      createItem(siJenkins, 'Jenkins', 'devops'),
      createItem(siCloudflare, 'Cloudflare', 'devops'),
      createItem(siSentry, 'Sentry', 'devops'),
      createItem(siPostman, 'Postman', 'devops'),
      createItem(siGit, 'Git', 'devops'),
      createItem(siGithub, 'GitHub', 'devops'),
      createItem(siHuggingface, 'Hugging Face', 'ai'),
      createItem(siOllama, 'Ollama', 'ai')
    ]
  }
];
