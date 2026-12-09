import React from 'react';

/**
 * Strips **double-asterisk** markers to produce plain accessible text.
 */
export function stripRich(text = '') {
  return String(text).replace(/\*\*/g, '');
}

/**
 * Splits a string on **double-asterisk** markup and returns React nodes
 * with <strong> for highlighted segments. Never uses dangerouslySetInnerHTML.
 */
export function renderRich(text = '') {
  const parts = String(text).split('**');
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <strong key={idx} className="project-rich-strong">
        {part}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

/**
 * Renders **double-asterisk** markup as staggered word spans matching About's
 * word-by-word typography and reveal cadence (18ms stagger, 400ms color transition).
 */
export function renderRichWords(text = '') {
  const parts = String(text).split('**');
  const items = [];

  parts.forEach((part, segIdx) => {
    const isStrong = segIdx % 2 === 1;
    if (!part) return;

    // If a non-strong segment begins directly with punctuation (e.g. "**megasifi.shop**."),
    // attach the leading punctuation to the previous word so no space appears before it.
    let remainder = part;
    if (!isStrong && items.length > 0) {
      const punctMatch = remainder.match(/^([.,!?;:]+)/);
      if (punctMatch) {
        items[items.length - 1].trailingPunct =
          (items[items.length - 1].trailingPunct || '') + punctMatch[1];
        remainder = remainder.slice(punctMatch[1].length);
      }
    }

    const tokens = remainder.split(/\s+/).filter(Boolean);
    tokens.forEach((word) => {
      items.push({ word, isStrong, trailingPunct: '' });
    });
  });

  return (
    <>
      <span className="sr-only">{stripRich(text)}</span>
      {items.map((item, i) =>
        item.trailingPunct ? (
          <span key={i} className="inline-block mr-[0.26em]" aria-hidden="true">
            <span
              className={`project-rich-word !mr-0 ${
                item.isStrong ? 'project-rich-word--strong' : ''
              }`}
              style={{ '--word-i': i }}
            >
              {item.word}
            </span>
            <span className="project-rich-word !mr-0" style={{ '--word-i': i }}>
              {item.trailingPunct}
            </span>
          </span>
        ) : (
          <span
            key={i}
            className={`project-rich-word ${item.isStrong ? 'project-rich-word--strong' : ''}`}
            style={{ '--word-i': i }}
            aria-hidden="true"
          >
            {item.word}
          </span>
        )
      )}
    </>
  );
}
