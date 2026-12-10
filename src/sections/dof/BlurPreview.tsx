import { useId, useState } from 'react';
import { anchorId } from '../../app/router';
import { blurDiscMm, SENSOR_WIDTH_MM } from '../../lib/dof';
import { formatDistance, type Units } from '../../lib/units';
import { Collapsible } from '../../components/Collapsible';
import { Segmented } from '../../components/Segmented';

const BACKGROUNDS = ['5', '10', '30', 'inf'] as const;
type Bg = (typeof BACKGROUNDS)[number];

/**
 * Background-blur preview: blurs a placeholder background by the computed blur disc.
 * The disc diameter on the sensor is scaled to the 300-unit-wide sample frame.
 */
export function BlurPreview({
  focal,
  aperture,
  subject,
  units,
}: {
  focal: number;
  aperture: number;
  subject: number;
  units: Units;
}) {
  const [bg, setBg] = useState<Bg>('10');
  const filterId = useId().replace(/:/g, '');
  const bgM = bg === 'inf' ? Infinity : Number(bg);
  const s = subject === Infinity ? 1e6 : subject;
  const disc = bgM <= s ? 0 : blurDiscMm(focal, aperture, s, bgM);
  const fraction = disc / SENSOR_WIDTH_MM;
  const px = Math.min(40, fraction * 300);
  // A uniform disc of diameter d looks roughly like a Gaussian with σ ≈ d / 2.5.
  const sigma = px / 2.5;

  return (
    <Collapsible title="Background blur preview" id={anchorId('dof', 'blur')}>
      <svg viewBox="0 0 300 200" className="photo w-full rounded-xl" role="img" aria-label={`Background blurred by ${(fraction * 100).toFixed(1)} percent of the frame width`}>
        <defs>
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={sigma} />
          </filter>
        </defs>
        <g filter={sigma > 0.05 ? `url(#${filterId})` : undefined}>
          <rect width="300" height="200" fill="#9cbfe0" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <g key={i}>
              <rect x={i * 44 - 4} y={40 + (i % 3) * 18} width="40" height="170" fill={i % 2 ? '#c9b89c' : '#a8978a'} />
              {[0, 1, 2, 3].map((w) => (
                <rect key={w} x={i * 44 + 6} y={60 + (i % 3) * 18 + w * 30} width="8" height="14" fill="#4f5d6a" />
              ))}
              {[0, 1, 2, 3].map((w) => (
                <rect key={`b${w}`} x={i * 44 + 20} y={60 + (i % 3) * 18 + w * 30} width="8" height="14" fill="#4f5d6a" />
              ))}
            </g>
          ))}
          {[30, 90, 150, 210, 270].map((x) => (
            <circle key={x} cx={x} cy={150} r="3" fill="#fff4c2" />
          ))}
        </g>
        {/* In-focus subject */}
        <g>
          <circle cx="150" cy="78" r="20" fill="#d9a88a" />
          <path d="M112 200 Q112 112 150 108 Q188 112 188 200Z" fill="#2f4858" />
          <path d="M131 70 Q150 48 170 70 Q168 60 150 56 Q132 60 131 70Z" fill="#3b2a20" />
        </g>
      </svg>
      <div className="mt-3">
        <Segmented
          label="Background distance"
          value={bg}
          onChange={setBg}
          options={BACKGROUNDS.map((b) => ({ value: b, label: b === 'inf' ? '∞' : formatDistance(Number(b), units) }))}
        />
      </div>
      <p className="mt-2 text-sm">
        Background blur disc: <strong>{disc.toFixed(2)} mm</strong> on the sensor, {(fraction * 100).toFixed(1)}% of
        the frame width.
      </p>
      <p className="mt-1 text-xs text-muted">
        Subject at {formatDistance(subject, units)}. Wider aperture, longer lens or closer subject = blurrier
        background. Placeholder image; the preview is a guide, not a lens render.
      </p>
    </Collapsible>
  );
}
