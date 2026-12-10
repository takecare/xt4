import { useState } from 'react';
import { anchorId, href, useRoute } from '../../app/router';
import { COMPENSATION_GUIDE, HISTOGRAM_POINTS, METER_MODES, SCENES, type MeterModeId } from '../../content/metering';
import { Card, MenuPath, SectionTitle } from '../../components/Card';
import { Collapsible } from '../../components/Collapsible';
import { EquivalentExposures } from './EquivalentExposures';

export default function Metering() {
  const route = useRoute();
  const fromRoute = route.sub?.startsWith('scene-') ? route.sub.slice(6) : undefined;
  const [picked, setPicked] = useState<string | undefined>(fromRoute);
  const sceneId = fromRoute ?? picked;
  const scene = SCENES.find((s) => s.id === sceneId);

  return (
    <div className="space-y-3">
      <SectionTitle id={anchorId('metering', 'scenes')} lead="Tap the scene in front of you.">
        Which mode?
      </SectionTitle>

      {scene && (
        <Card id={anchorId('metering', `scene-${scene.id}`)} className="border-accent" as="article">
          <p className="text-sm text-muted">{scene.name}</p>
          <dl className="mt-2 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-surface-2 p-2">
              <dt className="text-xs text-muted">PHOTOMETRY</dt>
              <dd className="font-semibold">{scene.mode}</dd>
            </div>
            <div className="rounded-xl bg-surface-2 p-2">
              <dt className="text-xs text-muted">Exposure comp.</dt>
              <dd className="font-semibold tabular-nums">{scene.compensation}</dd>
            </div>
          </dl>
          <p className="mt-2 text-sm">{scene.why}</p>
          {scene.tip && <p className="mt-1 text-sm text-muted">Tip: {scene.tip}</p>}
        </Card>
      )}

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Scenes">
        {SCENES.map((s) => (
          <a
            key={s.id}
            href={href('metering', `scene-${s.id}`)}
            onClick={() => setPicked(s.id)}
            aria-current={s.id === sceneId ? 'true' : undefined}
            className={`flex min-h-14 items-center rounded-xl border px-3 py-2 text-sm font-medium ${
              s.id === sceneId ? 'border-accent bg-accent text-accent-fg' : 'border-line bg-surface'
            }`}
          >
            {s.name}
          </a>
        ))}
      </div>

      <SectionTitle id={anchorId('metering', 'modes')} lead="SHOOTING SETTING > PHOTOMETRY · Fn3 by default">
        The four modes
      </SectionTitle>
      <div className="space-y-2">
        {METER_MODES.map((m) => (
          <Card key={m.id} id={anchorId('metering', m.id)} as="article" className="flex gap-3">
            <MeterIcon mode={m.id} />
            <div className="min-w-0 flex-1 text-sm">
              <h3 className="text-base font-semibold">{m.name}</h3>
              <p className="mt-0.5">
                <span className="text-muted">Reads: </span>
                {m.reads}
              </p>
              <p className="mt-0.5">
                <span className="text-muted">Use for: </span>
                {m.use}
              </p>
              <p className="mt-0.5 text-muted">Watch: {m.watch}</p>
            </div>
          </Card>
        ))}
        <p className="px-1 text-xs text-muted">
          PHOTOMETRY only applies with FACE/EYE DETECTION SETTING off; with it on, the camera meters the face.
        </p>
      </div>

      <Collapsible title="Interlock spot AE & focus area" id={anchorId('metering', 'interlock')}>
        <MenuPath path="AF/MF SETTING > INTERLOCK SPOT AE & FOCUS AREA" />
        <div className="mt-3 flex gap-3">
          <svg viewBox="0 0 120 80" className="photo w-32 shrink-0" role="img" aria-label="The spot meter follows the focus square; white balance reads the whole frame">
            <rect x="1" y="1" width="118" height="78" rx="4" fill="var(--surface-2)" stroke="var(--line)" strokeDasharray="4 3" />
            <rect x="72" y="20" width="22" height="22" fill="none" stroke="var(--fg)" strokeWidth="2" />
            <circle cx="83" cy="31" r="5" fill="var(--accent)" />
            <text x="6" y="74" fontSize="8" fill="var(--muted)">
              WB: whole frame
            </text>
          </svg>
          <ol className="list-decimal space-y-1 pl-4">
            <li>Set PHOTOMETRY to SPOT.</li>
            <li>Turn INTERLOCK SPOT AE & FOCUS AREA ON.</li>
            <li>Move the focus square with the focus lever: exposure is read from that square.</li>
          </ol>
        </div>
        <p className="mt-2">
          With it OFF, SPOT always reads the centre. White balance never follows the square: it is measured from the
          whole frame, so a small subject under different light keeps the scene’s colour.
        </p>
      </Collapsible>

      <Collapsible title="Exposure compensation guide" id={anchorId('metering', 'compensation')}>
        <p className="mb-2">
          The meter makes everything mid-grey. Add light (+) when the scene is mostly bright, take it away (−) when
          mostly dark. Set the dial to C for −5 to +5 EV with the front command dial.
        </p>
        <table className="w-full">
          <tbody>
            {COMPENSATION_GUIDE.map((g) => (
              <tr key={g.when} className="border-t border-line align-top">
                <td className="py-2 pr-2">{g.when}</td>
                <td className="py-2 text-right font-semibold whitespace-nowrap tabular-nums">{g.dial}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Collapsible>

      <Collapsible title="Reading the histogram" id={anchorId('metering', 'histogram')}>
        <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
          <Histogram shape="under" label="Too dark" />
          <Histogram shape="good" label="Good" />
          <Histogram shape="over" label="Clipped" />
        </div>
        <ul className="list-disc space-y-1 pl-5">
          {HISTOGRAM_POINTS.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="mt-2 text-muted">
          Show it with SET UP &gt; SCREEN SET-UP &gt; DISP. CUSTOM SETTING &gt; HISTOGRAM.
        </p>
      </Collapsible>

      <Collapsible title="Equivalent exposures" id={anchorId('metering', 'equivalent')}>
        <EquivalentExposures />
      </Collapsible>
    </div>
  );
}

/** Small frame icon showing which part of the frame each mode reads. */
function MeterIcon({ mode }: { mode: MeterModeId }) {
  return (
    <svg viewBox="0 0 60 40" className="h-12 w-[4.5rem] shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id="cw">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0.1" />
        </radialGradient>
      </defs>
      <rect x="1" y="1" width="58" height="38" rx="3" fill="var(--surface-2)" stroke="var(--muted)" />
      {mode === 'multi' &&
        [0, 1, 2, 3, 4].map((c) =>
          [0, 1, 2].map((r) => (
            <rect
              key={`${c}${r}`}
              x={4 + c * 10.6}
              y={4 + r * 10.8}
              width="9"
              height="9"
              rx="1"
              fill="var(--accent)"
              opacity={0.35 + 0.15 * ((c + r) % 3)}
            />
          )),
        )}
      {mode === 'center' && <ellipse cx="30" cy="20" rx="26" ry="18" fill="url(#cw)" />}
      {mode === 'spot' && (
        <>
          <circle cx="30" cy="20" r="4" fill="var(--accent)" />
          <circle cx="30" cy="20" r="7" fill="none" stroke="var(--accent)" />
        </>
      )}
      {mode === 'average' && <rect x="4" y="4" width="52" height="32" rx="2" fill="var(--accent)" opacity="0.6" />}
    </svg>
  );
}

function Histogram({ shape, label }: { shape: 'under' | 'good' | 'over'; label: string }) {
  const pts =
    shape === 'under'
      ? 'M0 40 L0 6 L6 4 L14 14 L24 30 L36 38 L60 40Z'
      : shape === 'good'
        ? 'M0 40 L6 36 L16 26 L28 12 L38 16 L48 30 L56 38 L60 40Z'
        : 'M0 40 L20 38 L32 30 L44 18 L54 8 L60 2 L60 40Z';
  return (
    <figure>
      <svg viewBox="0 0 60 40" className="w-full rounded bg-surface-2" role="img" aria-label={`Histogram: ${label}`}>
        <path d={pts} fill="var(--fg)" opacity="0.7" />
      </svg>
      <figcaption className="mt-1 text-muted">{label}</figcaption>
    </figure>
  );
}
