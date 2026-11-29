import React from 'react';
import { createElement } from 'react';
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

function createItem(icon, customTitle) {
  return {
    title: customTitle || icon.title,
    color: getContrastColor(icon.hex),
    path: icon.path
  };
}

/**
 * Helper to convert items array into LogoLoop items { node, title }
 */
export function toLogoItems(items) {
  return items.map((item) => ({
    title: item.title,
    node: createElement(
      'svg',
      {
        viewBox: '0 0 24 24',
        width: '100%',
        height: '100%',
        style: {
          width: 'var(--logoloop-logoHeight, 1em)',
          height: 'var(--logoloop-logoHeight, 1em)',
          display: 'block'
        },
        fill: item.color,
        role: 'img',
        'aria-hidden': 'true'
      },
      createElement('path', { d: item.path })
    )
  }));
}

/**
 * SKILL_GROUPS: 3 distinct functional tiers
 * (This is the primary data structure for editing skills)
 */
export const SKILL_GROUPS = [
  {
    id: 'build',
    title: 'Languages & frameworks',
    direction: 'left',
    speed: 60,
    items: [
      createItem(siJavascript, 'JavaScript'),
      // TypeScript: createItem(siTypescript, 'TypeScript'),
      createItem(siPython, 'Python'),
      createItem(siNodedotjs, 'Node.js'),
      createItem(siExpress, 'Express'),
      createItem(siFastify, 'Fastify'),
      createItem(siFlask, 'Flask'),
      createItem(siReact, 'React'),
      createItem(siNextdotjs, 'Next.js')
    ]
  },
  {
    id: 'data',
    title: 'Databases',
    direction: 'right',
    speed: 54,
    items: [
      createItem(siMongodb, 'MongoDB'),
      createItem(siPostgresql, 'PostgreSQL'),
      createItem(siMysql, 'MySQL'),
      createItem(siRedis, 'Redis'),
      createItem(siSupabase, 'Supabase'),
      createItem(siPrisma, 'Prisma')
    ]
  },
  {
    id: 'ship',
    title: 'DevOps, tools & AI',
    direction: 'left',
    speed: 66,
    items: [
      createItem(siDocker, 'Docker'),
      createItem(siKubernetes, 'Kubernetes'),
      createItem(siJenkins, 'Jenkins'),
      createItem(siCloudflare, 'Cloudflare'),
      createItem(siSentry, 'Sentry'),
      createItem(siPostman, 'Postman'),
      createItem(siGit, 'Git'),
      createItem(siGithub, 'GitHub'),
      createItem(siHuggingface, 'Hugging Face'),
      createItem(siOllama, 'Ollama')
    ]
  }
];
