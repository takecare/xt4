import { formatDistance, type Units } from '../../lib/units';

const LO = 0.2;
const HI = 200;
/** Fraction of the bar width used for finite distances; the rest is the ∞ zone. */
const FINITE = 0.9;
const TICKS = [0.5, 1, 2, 5, 10, 20, 50, 100];

function pos(m: number): number {
  if (m === Infinity) return 1;
  const t = Math.log(Math.max(LO, Math.min(HI, m)) / LO) / Math.log(HI / LO);
  return t * FINITE;
}

/** Horizontal log-distance bar: sharp zone shaded, subject marked. */
export function DofBar({
  near,
  far,
  subject,
  hyperfocal,
  units,
}: {
  near: number;
  far: number;
  subject: number;
  hyperfocal: number;
  units: Units;
}) {
  const W = 340;
  const x = (m: number) => 10 + pos(m) * (W - 20);
  const label = `Sharp from ${formatDistance(near, units)} to ${formatDistance(far, units)}, subject at ${formatDistance(subject, units)}`;
  return (
    <svg viewBox={`0 0 ${W} 64`} className="w-full" role="img" aria-label={label}>
      <rect x="10" y="22" width={W - 20} height="14" rx="7" fill="var(--surface-2)" />
      <rect
        x={x(near)}
        y="22"
        width={Math.max(3, x(far) - x(near))}
        height="14"
        rx="7"
        fill="var(--accent)"
        opacity="0.85"
      />
      {/* hyperfocal tick */}
      {hyperfocal < HI && (
        <g>
          <line x1={x(hyperfocal)} x2={x(hyperfocal)} y1="16" y2="42" stroke="var(--muted)" strokeDasharray="2 2" />
          <text x={x(hyperfocal)} y="12" fontSize="9" textAnchor="middle" fill="var(--muted)">
            H
          </text>
        </g>
      )}
      {/* subject marker */}
      <g>
        <polygon
          points={`${x(subject) - 6},8 ${x(subject) + 6},8 ${x(subject)},18`}
          fill="var(--fg)"
        />
        <line x1={x(subject)} x2={x(subject)} y1="18" y2="40" stroke="var(--fg)" strokeWidth="2" />
      </g>
      {TICKS.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1="38" y2="44" stroke="var(--muted)" />
          <text x={x(t)} y="56" fontSize="9" textAnchor="middle" fill="var(--muted)">
            {units === 'imperial' ? Math.round(t * 3.28) : t}
          </text>
        </g>
      ))}
      <text x={x(Infinity) - 4} y="56" fontSize="11" textAnchor="middle" fill="var(--muted)">
        ∞
      </text>
      <text x="10" y="56" fontSize="9" fill="var(--muted)">
        {units === 'imperial' ? 'ft' : 'm'}
      </text>
    </svg>
  );
}
