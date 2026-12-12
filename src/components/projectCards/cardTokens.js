/**
 * Shared typography, chip, and spacing tokens for all Projects card designs,
 * list fallback cards, and the Details drawer.
 */
export const CARD_TOKENS = {
  kind: {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    fontSize: 'clamp(11px, 0.72vw, 13px)',
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: 'rgba(255, 255, 255, 0.55)'
  },
  index: {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    fontSize: 'clamp(11px, 0.72vw, 13px)',
    letterSpacing: '0.14em',
    textTransform: 'uppercase'
  },
  title: {
    fontSize: 'clamp(26px, 2.2vw, 38px)',
    fontWeight: 700,
    letterSpacing: '-0.015em',
    lineHeight: 1.1,
    color: '#ffffff'
  },
  summary: {
    fontSize: 'clamp(14px, 1.02vw, 17px)',
    lineHeight: 1.6,
    fontWeight: 300,
    color: 'rgba(255, 255, 255, 0.68)',
    maxWidth: '46ch'
  },
  chip: {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    fontSize: 'clamp(11px, 0.7vw, 12.5px)',
    height: '28px',
    padding: '0 12px',
    gap: '6px',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    color: 'rgba(255, 255, 255, 0.86)'
  },
  spacing: {
    textPadding: 'clamp(22px, 2vw, 34px)',
    labelToTitle: '14px',
    titleToSummary: '10px',
    summaryToChips: '16px',
    chipsToButtons: '20px',
    buttonGap: '12px'
  }
};
