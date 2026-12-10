import type { OverlayId } from '../../content/composition';

/** SVG overlays drawn over the 300×200 sample frames. */
export function Overlay({ id }: { id: OverlayId }) {
  const line = { stroke: '#ffd166', strokeWidth: 1.5, fill: 'none' } as const;
  const soft = { stroke: '#ffd166', strokeWidth: 1, strokeDasharray: '4 3', fill: 'none' } as const;
  switch (id) {
    case 'thirds':
      return (
        <g>
          <path d="M100 0V200M200 0V200M0 66.7H300M0 133.3H300" {...line} />
          {[100, 200].map((x) => [66.7, 133.3].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill="#ffd166" />))}
        </g>
      );
    case 'leading':
      return (
        <g>
          <path d="M70 200L201 101M0 200L200 100M0 0L200 92M300 0L205 92M300 200L203 102M180 200L203 102" {...line} />
          <circle cx="201" cy="98" r="9" {...line} strokeWidth={2} />
        </g>
      );
    case 'symmetry':
      return (
        <g>
          <path d="M150 0V200" {...line} strokeWidth={2} />
          <path d="M60 30V200M240 30V200" {...soft} />
          <path d="M140 12l-10 4 10 4M160 12l10 4-10 4" {...line} />
        </g>
      );
    case 'framing':
      return (
        <g>
          <path d="M60 200V90A90 80 0 0 1 240 90V200" {...line} strokeWidth={2.5} />
          <rect x="125" y="110" width="50" height="45" {...soft} />
        </g>
      );
    case 'negative':
      return (
        <g>
          <rect x="4" y="4" width="160" height="192" fill="#ffd166" opacity="0.18" />
          <text x="84" y="100" fontSize="12" textAnchor="middle" fill="#ffd166">
            space
          </text>
          <rect x="185" y="126" width="30" height="46" {...line} />
        </g>
      );
    case 'layers':
      return (
        <g fontSize="10" fill="#ffd166">
          <rect x="6" y="80" width="70" height="116" {...line} />
          <text x="10" y="76">1 foreground</text>
          <rect x="112" y="116" width="36" height="52" {...line} />
          <text x="104" y="112">2 middle</text>
          <rect x="216" y="120" width="28" height="32" {...line} />
          <text x="206" y="116">3 back</text>
        </g>
      );
    case 'verticals':
      return (
        <g>
          <path d="M60 30V200M240 30V200" {...line} strokeWidth={2} />
          <path d="M60 200L90 30M240 200L210 30" stroke="#ef476f" strokeWidth={1.5} strokeDasharray="5 4" fill="none" />
          <text x="150" y="196" fontSize="9" textAnchor="middle" fill="#ffd166">
            level camera: parallel
          </text>
          <text x="150" y="24" fontSize="9" textAnchor="middle" fill="#ef476f">
            tilted up: keystone
          </text>
        </g>
      );
    case 'level':
      return (
        <g>
          <path d="M40 100H130M170 100H260" stroke="#06d6a0" strokeWidth={2.5} />
          <circle cx="150" cy="100" r="6" stroke="#06d6a0" strokeWidth={2} fill="none" />
          <path d="M40 112L260 88" stroke="#ef476f" strokeWidth={1.2} strokeDasharray="5 4" />
          <path d="M0 140H300" {...soft} />
        </g>
      );
    case 'light':
      return (
        <g fontSize="9" fill="#ffd166">
          <path d="M230 128L170 200M230 128L120 200" {...soft} />
          <text x="10" y="18">Blue hour: sky top</text>
          <text x="196" y="112">Golden hour: low sun</text>
        </g>
      );
  }
}
