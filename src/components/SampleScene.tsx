import type { ReactNode } from 'react';
import type { SceneId } from '../content/composition';

/**
 * Placeholder "photos" drawn as SVG (3:2, 300×200). Swap for real images later:
 * every scene is used through <SamplePhoto>, so replacing this one component is enough.
 */
export function SceneArt({ scene }: { scene: SceneId | 'wb' }) {
  switch (scene) {
    case 'street':
      return <Street />;
    case 'facade':
      return <Facade />;
    case 'arch':
      return <Arch />;
    case 'lone':
      return <Lone />;
    case 'layers':
      return <Layers />;
    case 'skyline':
      return <Skyline />;
    case 'wb':
      return <WbScene />;
  }
}

export function SamplePhoto({
  scene,
  label,
  children,
  filter,
  className = '',
}: {
  scene: SceneId | 'wb';
  label: string;
  children?: ReactNode;
  filter?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 300 200" role="img" aria-label={label} className={`photo block w-full rounded-xl ${className}`}>
      <g filter={filter}>
        <SceneArt scene={scene} />
      </g>
      {children}
    </svg>
  );
}

function Sky({ top = '#8fb8de', bottom = '#dfe9f2' }: { top?: string; bottom?: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`sky-${top.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="300" height="200" fill={`url(#sky-${top.slice(1)})`} />
    </>
  );
}

function Person({ x, y, h, c = '#2b2b2b' }: { x: number; y: number; h: number; c?: string }) {
  const w = h * 0.28;
  return (
    <g fill={c}>
      <circle cx={x} cy={y - h + w * 0.45} r={w * 0.42} />
      <rect x={x - w / 2} y={y - h + w * 0.95} width={w} height={h * 0.48} rx={w * 0.3} />
      <rect x={x - w / 2 + w * 0.05} y={y - h * 0.42} width={w * 0.38} height={h * 0.42} />
      <rect x={x + w * 0.07} y={y - h * 0.42} width={w * 0.38} height={h * 0.42} />
    </g>
  );
}

function Street() {
  return (
    <>
      <Sky />
      {/* buildings converging to a vanishing point at (200, 95) */}
      <polygon points="0,0 120,60 120,140 0,200" fill="#c9b79c" />
      <polygon points="300,0 230,62 230,128 300,200" fill="#9c8f80" />
      <polygon points="120,60 200,92 200,100 120,140" fill="#d8c7ad" />
      <polygon points="230,62 205,90 205,102 230,128" fill="#b1a493" />
      {[20, 45, 70, 95].map((x) => (
        <rect key={x} x={x} y={40 + x * 0.25} width="12" height={30 - x * 0.12} fill="#6d6253" opacity="0.7" />
      ))}
      <polygon points="0,200 300,200 205,102 200,100" fill="#7a7a78" />
      <polyline points="70,200 201,101" stroke="#f2f2f2" strokeWidth="2" strokeDasharray="8 6" />
      <polyline points="180,200 203,102" stroke="#e8e8e8" strokeWidth="1.5" />
      <Person x={196} y={112} h={20} />
    </>
  );
}

function Facade() {
  return (
    <>
      <Sky top="#7fa9d6" bottom="#d6e4f1" />
      <rect x="60" y="30" width="180" height="170" fill="#e2d6c3" />
      <polygon points="50,32 150,8 250,32" fill="#cbbca5" />
      <rect x="60" y="30" width="180" height="6" fill="#bfae94" />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3, 4].map((col) => (
          <rect key={`${row}-${col}`} x={78 + col * 32} y={48 + row * 32} width="16" height="22" fill="#5d6b78" />
        )),
      )}
      <rect x="135" y="160" width="30" height="40" fill="#4a3a2a" />
      <rect x="0" y="190" width="300" height="10" fill="#9a958d" />
      <Person x={150} y={198} h={18} c="#262626" />
    </>
  );
}

function Arch() {
  return (
    <>
      <Sky top="#9cc2e4" bottom="#f1e8d6" />
      <rect x="0" y="120" width="300" height="80" fill="#c4b28e" />
      <rect x="40" y="70" width="70" height="60" fill="#e0cfae" />
      <rect x="180" y="55" width="80" height="75" fill="#d4c09b" />
      <Person x={150} y={150} h={30} />
      {/* dark frame with an arched opening */}
      <path
        d="M0 0H300V200H0Z M60 200V90A90 80 0 0 1 240 90V200Z"
        fill="#2a2420"
        fillRule="evenodd"
      />
    </>
  );
}

function Lone() {
  return (
    <>
      <Sky top="#a9c6e0" bottom="#eef3f7" />
      <rect x="0" y="150" width="300" height="50" fill="#d9d4ca" />
      <line x1="0" y1="150" x2="300" y2="150" stroke="#bdb6aa" />
      <Person x={200} y={168} h={36} />
      <ellipse cx="200" cy="168" rx="10" ry="2" fill="#000" opacity="0.15" />
    </>
  );
}

function Layers() {
  return (
    <>
      <Sky top="#93b4d4" bottom="#e4ebf1" />
      <rect x="0" y="40" width="80" height="140" fill="#b9a98f" />
      <rect x="90" y="60" width="70" height="120" fill="#a39581" />
      <rect x="170" y="30" width="130" height="150" fill="#c7b9a2" />
      <rect x="0" y="150" width="300" height="50" fill="#8a8781" />
      <Person x={230} y={150} h={26} c="#4a4a4a" />
      <Person x={130} y={165} h={45} c="#333" />
      <Person x={40} y={205} h={110} c="#141414" />
    </>
  );
}

function Skyline() {
  return (
    <>
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3c5a8a" />
          <stop offset="0.6" stopColor="#e9a060" />
          <stop offset="1" stopColor="#f6d39a" />
        </linearGradient>
      </defs>
      <rect width="300" height="200" fill="url(#dusk)" />
      <circle cx="230" cy="128" r="14" fill="#fff1c9" />
      {[
        [0, 110, 40],
        [38, 90, 30],
        [66, 120, 35],
        [100, 70, 25],
        [124, 105, 40],
        [162, 95, 28],
        [188, 125, 45],
        [230, 100, 30],
        [258, 115, 42],
      ].map(([x, y, w]) => (
        <rect key={x} x={x} y={y} width={w} height={200 - y} fill="#2a2633" />
      ))}
      <rect x="0" y="140" width="300" height="60" fill="#211e29" />
    </>
  );
}

/** White balance sample: white wall, grey card, skin-ish tone, foliage and sky for judging casts. */
function WbScene() {
  return (
    <>
      <Sky top="#7ea8d8" bottom="#d5e3f1" />
      <rect x="0" y="70" width="300" height="130" fill="#ecebe7" />
      <rect x="0" y="160" width="300" height="40" fill="#8f8a82" />
      <ellipse cx="40" cy="110" rx="40" ry="45" fill="#4f7d3a" />
      <rect x="130" y="95" width="50" height="50" fill="#808080" stroke="#555" />
      <text x="155" y="125" fontSize="8" textAnchor="middle" fill="#d0d0d0">
        18% grey
      </text>
      <circle cx="235" cy="110" r="16" fill="#d9a88a" />
      <rect x="219" y="126" width="32" height="40" rx="8" fill="#c0392b" />
      <rect x="85" y="140" width="30" height="20" fill="#e3b43c" />
    </>
  );
}
