import { useState } from 'react';
import { anchorId, href } from '../../app/router';
import { MY_LENSES, type OwnedLens } from '../../content/lenses';
import { EXAMPLE_NAMES, decodeLensName } from '../../content/lensNames';
import { CROP_FACTOR, horizontalAngleOfView } from '../../lib/dof';
import { Card, Flag, SectionTitle } from '../../components/Card';
import { Collapsible } from '../../components/Collapsible';
import { SamplePhoto } from '../../components/SampleScene';
import { Icon } from '../../components/Icon';

export default function Lenses() {
  return (
    <div className="space-y-3">
      <nav aria-label="Lens topics" className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1">
        {[
          ['my', 'My lenses'],
          ['decoder', 'Name decoder'],
          ['focal', 'Focal length'],
          ['markings', 'Barrel markings'],
          ['fnumbers', 'f-numbers'],
        ].map(([id, label]) => (
          <a
            key={id}
            href={href('lenses', id)}
            className="flex min-h-11 shrink-0 items-center rounded-full border border-line bg-surface px-3 text-sm whitespace-nowrap"
          >
            {label}
          </a>
        ))}
      </nav>

      <SectionTitle id={anchorId('lenses', 'my')}>My lenses</SectionTitle>
      {MY_LENSES.map((l) => (
        <LensCard key={l.id} lens={l} />
      ))}

      <Decoder />
      <FocalLengths />
      <BarrelMarkings />
      <FNumbers />
    </div>
  );
}

function LensCard({ lens }: { lens: OwnedLens }) {
  return (
    <Card id={anchorId('lenses', lens.id)} as="article">
      <h3 className="font-semibold">{lens.fullName}</h3>
      <p className="text-sm text-muted">{lens.role}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {lens.bestFor.map((b) => (
          <span key={b} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs">
            {b}
          </span>
        ))}
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
        {lens.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <details className="mt-2">
        <summary className="flex min-h-11 items-center gap-1 text-sm text-accent">
          <Icon name="chevron" className="chev h-4 w-4 transition-transform" />
          Specifications
        </summary>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          {lens.specs.map((s) => (
            <div key={s.label} className="contents">
              <dt className="text-muted">{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted">
          Source:{' '}
          <a href={lens.source} target="_blank" rel="noreferrer" className="underline">
            {new URL(lens.source).hostname}
          </a>
        </p>
      </details>
      <div className="mt-2 flex flex-wrap gap-2">
        <a href={href('dof')} className="text-sm text-accent underline">
          Depth of field
        </a>
        {lens.manual && (
          <a href={href('dof', 'zone')} className="text-sm text-accent underline">
            Zone focus
          </a>
        )}
      </div>
      {lens.unconfirmed?.map((u) => <Flag key={u}>{u}</Flag>)}
    </Card>
  );
}

function Decoder() {
  const [name, setName] = useState(EXAMPLE_NAMES[0]);
  const parts = decodeLensName(name);
  return (
    <section id={anchorId('lenses', 'decoder')} className="scroll-mt-20" aria-labelledby="decoder-title">
      <SectionTitle lead="Pick or type a lens name to see what each part means.">
        <span id="decoder-title">Name decoder</span>
      </SectionTitle>
      <Card className="space-y-3">
        <label className="block">
          <span className="sr-only">Lens name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-12 w-full rounded-xl border border-line bg-surface-2 px-3 font-mono text-sm"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLE_NAMES.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setName(n)}
              className={`min-h-11 rounded-lg border px-2 text-xs ${n === name ? 'border-accent text-accent' : 'border-line'}`}
            >
              {n.replace('FUJINON ', '')}
            </button>
          ))}
        </div>
        {parts.length === 0 ? (
          <p className="text-sm text-muted">No known parts found. Try e.g. “XF23mmF2 R WR”.</p>
        ) : (
          <ul className="divide-y divide-line" aria-live="polite">
            {parts.map((p) => (
              <li key={p.id + p.index} className="flex gap-3 py-2">
                <span className="w-20 shrink-0 font-mono text-sm font-semibold text-accent">{p.label}</span>
                <span className="text-sm">{p.meaning}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}

const FOCALS = [18, 23, 35, 55, 90, 135, 230];

function FocalLengths() {
  const [sel, setSel] = useState(35);
  // Frames nest inside the 18 mm view: width scales with tan(half-angle) ≈ 18 / f.
  return (
    <section id={anchorId('lenses', 'focal')} className="scroll-mt-20" aria-labelledby="focal-title">
      <SectionTitle lead="What each focal length frames on the X-T4, nested inside the 18 mm view.">
        <span id="focal-title">Focal length on APS-C</span>
      </SectionTitle>
      <Card className="space-y-3">
        <SamplePhoto scene="skyline" label={`Field of view at ${sel} mm compared with 18 mm`}>
          {FOCALS.map((f) => {
            const k = 18 / f;
            const w = 300 * k;
            const h = 200 * k;
            const on = f === sel;
            return (
              <g key={f}>
                <rect
                  x={150 - w / 2}
                  y={100 - h / 2}
                  width={w}
                  height={h}
                  fill="none"
                  stroke={on ? '#ffd166' : 'rgba(255,255,255,.55)'}
                  strokeWidth={on ? 2.5 : 1}
                />
                {f !== 18 && (
                  <text x={150 - w / 2 + 2} y={100 - h / 2 - 2} fontSize="8" fill={on ? '#ffd166' : 'rgba(255,255,255,.8)'}>
                    {f}
                  </text>
                )}
              </g>
            );
          })}
        </SamplePhoto>
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="text-left text-muted">
              <th className="py-1 font-normal">X-T4</th>
              <th className="py-1 font-normal">Full-frame eq.</th>
              <th className="py-1 font-normal">Horizontal view</th>
            </tr>
          </thead>
          <tbody>
            {FOCALS.map((f) => (
              <tr
                key={f}
                onClick={() => setSel(f)}
                className={`cursor-pointer border-t border-line ${f === sel ? 'text-accent' : ''}`}
              >
                <td className="py-0">
                  <button type="button" className="min-h-11 w-full text-left font-semibold" aria-pressed={f === sel} onClick={() => setSel(f)}>
                    {f} mm
                  </button>
                </td>
                <td>{Math.round(f * CROP_FACTOR)} mm</td>
                <td>{horizontalAngleOfView(f).toFixed(0)}°</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm text-muted">
          The X-T4’s APS-C sensor is about 1.5× smaller across than full frame, so a lens frames like one 1.5× longer.
          23 mm ≈ the classic 35 mm street view; 35 mm ≈ a “normal” 50 mm.
        </p>
      </Card>
    </section>
  );
}

function BarrelMarkings() {
  return (
    <Collapsible title="Barrel markings" id={anchorId('lenses', 'markings')}>
      <svg viewBox="0 0 320 130" className="photo w-full" role="img" aria-label="Side view of a lens barrel with labelled distance scale, depth-of-field scale, aperture ring and filter thread">
        <rect x="20" y="30" width="250" height="70" rx="6" fill="var(--surface-2)" stroke="var(--muted)" />
        <rect x="270" y="38" width="30" height="54" rx="3" fill="var(--surface-2)" stroke="var(--muted)" />
        {/* filter thread */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={24 + i * 3} y1="32" x2={24 + i * 3} y2="98" stroke="var(--muted)" strokeWidth="0.8" />
        ))}
        {/* distance scale */}
        <text x="70" y="52" fontSize="8" fill="var(--fg)">
          ∞ 10 5 3 2 1.5 1 0.7 m
        </text>
        {/* DoF scale */}
        <text x="96" y="66" fontSize="7" fill="var(--accent)">
          16 8 4 | 4 8 16
        </text>
        <line x1="123" y1="68" x2="123" y2="72" stroke="var(--accent)" />
        {/* aperture ring */}
        <rect x="190" y="30" width="60" height="70" fill="none" stroke="var(--muted)" strokeDasharray="3 2" />
        <text x="196" y="84" fontSize="8" fill="var(--fg)">
          A 16 8 4 2 1.2
        </text>
        <g fontSize="9" fill="var(--muted)">
          <text x="10" y="18">Filter thread</text>
          <line x1="30" y1="20" x2="30" y2="30" stroke="var(--muted)" />
          <text x="70" y="18">Distance scale</text>
          <line x1="100" y1="20" x2="100" y2="44" stroke="var(--muted)" />
          <text x="78" y="122">DoF scale</text>
          <line x1="110" y1="112" x2="110" y2="70" stroke="var(--muted)" />
          <text x="186" y="122">Aperture ring</text>
          <line x1="220" y1="112" x2="220" y2="100" stroke="var(--muted)" />
          <text x="254" y="18">Mount</text>
        </g>
      </svg>
      <dl className="mt-2 space-y-2">
        <div>
          <dt className="font-semibold">Aperture ring and A</dt>
          <dd>
            Sets the f-number by hand. On Fujinon lenses with marked rings, the A position hands aperture to the camera.
            The XF18-55 has an unmarked ring plus an aperture switch; XC lenses have no ring at all. The 7Artisans ring
            is always manual.
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Distance scale</dt>
          <dd>Shows where the lens is focused, in metres and feet. Used for zone focusing without looking.</dd>
        </div>
        <div>
          <dt className="font-semibold">DoF scale</dt>
          <dd>
            Pairs of f-numbers either side of the focus index: at that aperture, everything between the two matching
            marks is acceptably sharp. Engraved scales are approximate. The illustration is generic; check your lens.
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Filter thread</dt>
          <dd>
            The ⌀ number (e.g. ⌀58) on the front is the screw-in filter size: 58 mm for both Fujinon zooms, 46 mm for
            the 7Artisans.
          </dd>
        </div>
      </dl>
    </Collapsible>
  );
}

const FULL_STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];

function FNumbers() {
  return (
    <Collapsible title="What f-numbers mean" id={anchorId('lenses', 'fnumbers')}>
      <p>
        The f-number is focal length ÷ opening diameter. Smaller numbers mean a bigger opening: more light and less
        depth of field. Each full stop halves the light.
      </p>
      <table className="my-3 w-full tabular-nums">
        <thead>
          <tr className="text-left text-muted">
            <th className="py-1 font-normal">f-number</th>
            <th className="py-1 font-normal">Light vs f/1.4</th>
          </tr>
        </thead>
        <tbody>
          {FULL_STOPS.map((n, i) => (
            <tr key={n} className="border-t border-line">
              <td className="py-1.5 font-semibold">f/{n}</td>
              <td>{i === 0 ? '1' : `1/${2 ** i}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <strong>Constant vs variable maximum aperture.</strong> A constant-aperture zoom (e.g. F4 throughout) keeps the
        same maximum at every focal length. Variable ones like F2.8-4 and F4.5-6.7 lose light as you zoom in: the
        XC50-230 is just over a stop darker at 230 mm than at 50 mm. In aperture priority the camera handles it; in manual,
        expect the image to darken as you zoom.
      </p>
      <p className="mt-2">
        The X-T4 sets aperture in ⅓ stops: f/2.8, 3.2, 3.5, 4 … Try the{' '}
        <a href={href('dof')} className="text-accent underline">
          DoF simulator
        </a>{' '}
        to see the depth-of-field effect.
      </p>
    </Collapsible>
  );
}
