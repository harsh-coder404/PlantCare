/**
 * Formatting helpers for dates, confidence scores, and labels.
 */

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Formats confidence (either 0..1 float or 0..100 number) into a readable percentage string.
 */
export function formatConfidence(confidence) {
  if (confidence === null || confidence === undefined || Number.isNaN(Number(confidence))) {
    return '—';
  }
  const numeric = Number(confidence);
  const pct = numeric <= 1 ? numeric * 100 : numeric;
  return `${pct.toFixed(1)}%`;
}

export function toConfidencePercent(confidence) {
  if (confidence === null || confidence === undefined || Number.isNaN(Number(confidence))) {
    return 0;
  }
  const numeric = Number(confidence);
  return Number((numeric <= 1 ? numeric * 100 : numeric).toFixed(1));
}

export function isHealthyStatus(diseaseOrStatus) {
  if (!diseaseOrStatus) return false;
  return String(diseaseOrStatus).toLowerCase().includes('healthy');
}
