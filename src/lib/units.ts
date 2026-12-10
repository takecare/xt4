export type Units = 'metric' | 'imperial';

const FT_PER_M = 3.28084;

/** Format a distance in metres for display. */
export function formatDistance(m: number, units: Units = 'metric'): string {
  if (m === Infinity) return '∞';
  if (!Number.isFinite(m) || m < 0) return '—';
  if (units === 'imperial') {
    const ft = m * FT_PER_M;
    if (ft < 10) return `${ft.toFixed(1)} ft`;
    if (ft < 1000) return `${Math.round(ft)} ft`;
    return `${(ft / 5280).toFixed(1)} mi`;
  }
  if (m < 0.1) return `${(m * 100).toFixed(1)} cm`;
  if (m < 1) return `${Math.round(m * 100)} cm`;
  if (m < 10) return `${m.toFixed(2)} m`;
  if (m < 100) return `${m.toFixed(1)} m`;
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(1)} km`;
}
