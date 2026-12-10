import { useMemo, type ReactNode } from 'react';
import { useStored } from '../../app/storage';
import { anchorId, useRoute } from '../../app/router';
import { DOF_LENSES, lensById } from '../../content/lenses';
import { aperturesFor, clampAperture, isZoom, minFocusAt, snapFocal, type LensLimits } from '../../lib/lens';
import { depthOfField, fullFrameEquivalent, zoneFocus } from '../../lib/dof';
import { formatAperture } from '../../lib/apertures';
import { distanceToSlider, sliderToDistance, SLIDER_STEPS } from '../../lib/distance';
import { formatDistance, type Units } from '../../lib/units';
import { Card } from '../../components/Card';
import { Collapsible } from '../../components/Collapsible';
import { Segmented } from '../../components/Segmented';
import { Slider } from '../../components/Slider';
import { Stepper } from '../../components/Stepper';
import { DofBar } from './DofBar';
import { BlurPreview } from './BlurPreview';

export interface DofState {
  lensId: string;
  focal: number;
  aperture: number;
  /** Metres; null = infinity (JSON has no Infinity). */
  distance: number | null;
  coc: '0.020' | '0.015';
}

const DEFAULT: DofState = { lensId: '7artisans-35', focal: 35, aperture: 8, distance: 3, coc: '0.020' };

const LENS_SHORT: Record<string, string> = {
  'xf18-55': '18-55',
  '7artisans-35': '35 f/1.2',
  'xc50-230': '50-230',
  custom: 'Custom',
};

const QUICK_DISTANCES = [1, 2, 3, 5, 10];

export default function Dof() {
  const route = useRoute();
  const [state, setState] = useStored<DofState>('dof', DEFAULT);
  const [units] = useStored<Units>('units', 'metric');
  const zoneMode = route.sub === 'zone';

  const lens = lensById(state.lensId);
  const focal = isZoom(lens) ? snapFocal(lens, state.focal, 0) : lens.minFocal;
  const aperture = clampAperture(lens, focal, state.aperture);
  const distance = state.distance === null ? Infinity : state.distance;
  const coc = Number(state.coc);
  const apertures = aperturesFor(lens, focal);

  const update = (patch: Partial<DofState>) => setState((s) => ({ ...s, ...patch }));
  const setLens = (id: string) => {
    const l = lensById(id);
    const f = isZoom(l) ? snapFocal(l, Math.min(l.maxFocal, Math.max(l.minFocal, state.focal)), 0) : l.minFocal;
    update({ lensId: id, focal: f, aperture: clampAperture(l, f, state.aperture) });
  };

  const r = useMemo(() => depthOfField(focal, aperture, coc, distance), [focal, aperture, coc, distance]);
  const ff = fullFrameEquivalent(focal, aperture);
  const mfd = minFocusAt(lens, focal);

  return (
    <div className="space-y-3">
      <Segmented
        label="Lens"
        value={lens.id}
        onChange={setLens}
        options={DOF_LENSES.map((l) => ({ value: l.id, label: LENS_SHORT[l.id] ?? l.label }))}
      />

      <div role="tablist" aria-label="Mode" className="grid grid-cols-2 gap-2">
        <ModeLink href="#/dof" on={!zoneMode}>
          Simulator
        </ModeLink>
        <ModeLink href="#/dof/zone" on={zoneMode}>
          Zone focus
        </ModeLink>
      </div>

      {zoneMode ? (
        <ZoneFocus
          lens={lens}
          focal={focal}
          aperture={aperture}
          apertures={apertures}
          coc={coc}
          units={units}
          onAperture={(a) => update({ aperture: a })}
          onFocal={(f) => update({ focal: f })}
        />
      ) : (
        <>
          {/* Answer first: the result, then the controls. */}
          <Card id={anchorId('dof', 'result')} className="space-y-2">
            <div className="grid grid-cols-2 gap-2 text-center">
              <Big label="Near limit" value={formatDistance(r.nearM, units)} />
              <Big label="Far limit" value={formatDistance(r.farM, units)} />
            </div>
            <DofBar near={r.nearM} far={r.farM} subject={distance} hyperfocal={r.hyperfocalM} units={units} />
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
              <dt className="text-muted">Total depth</dt>
              <dd className="text-right font-semibold tabular-nums">{formatDistance(r.totalM, units)}</dd>
              <dt className="text-muted">In front / behind</dt>
              <dd className="text-right tabular-nums">
                {formatDistance(r.frontM, units)} / {formatDistance(r.backM, units)}
              </dd>
              <dt className="text-muted">Hyperfocal</dt>
              <dd className="text-right font-semibold tabular-nums">{formatDistance(r.hyperfocalM, units)}</dd>
              <dt className="text-muted">Full-frame equivalent</dt>
              <dd className="text-right tabular-nums">
                {Math.round(ff.f)} mm {formatAperture(ff.N)}
              </dd>
            </dl>
            {distance < mfd && (
              <p className="rounded-lg border border-warn/60 px-2 py-1 text-xs text-warn" role="status">
                Closer than this lens can focus ({formatDistance(mfd, units)} at {focal} mm).
              </p>
            )}
          </Card>

          <Card className="space-y-4">
            {isZoom(lens) && (
              <FocalSlider lens={lens} focal={focal} onChange={(f) => update({ focal: f, aperture: clampAperture(lens, f, aperture) })} />
            )}
            <Stepper
              label="Aperture"
              values={apertures}
              value={aperture}
              format={formatAperture}
              onChange={(a) => update({ aperture: a })}
            />
            <div>
              <Slider
                label="Subject distance"
                min={0}
                max={SLIDER_STEPS}
                value={distanceToSlider(distance)}
                display={formatDistance(distance, units)}
                onChange={(p) => {
                  const d = sliderToDistance(p);
                  update({ distance: d === Infinity ? null : d });
                }}
              />
              <div className="mt-1 grid grid-cols-6 gap-1.5" role="group" aria-label="Quick distances">
                {QUICK_DISTANCES.map((d) => (
                  <QuickButton key={d} on={distance === d} onClick={() => update({ distance: d })}>
                    {units === 'imperial' ? `${Math.round(d * 3.28)}′` : `${d} m`}
                  </QuickButton>
                ))}
                <QuickButton on={distance === Infinity} onClick={() => update({ distance: null })} label="Infinity">
                  ∞
                </QuickButton>
              </div>
            </div>
            <div>
              <div className="px-1 pb-1 text-sm text-muted">Circle of confusion</div>
              <Segmented
                label="Circle of confusion"
                value={state.coc}
                onChange={(c) => update({ coc: c })}
                options={[
                  { value: '0.020', label: '0.020 mm APS-C' },
                  { value: '0.015', label: '0.015 mm strict' },
                ]}
              />
            </div>
          </Card>

          <BlurPreview focal={focal} aperture={aperture} subject={distance} units={units} />

          <Collapsible title="How it is calculated" id={anchorId('dof', 'maths')}>
            <p>All lengths in mm: f focal length, N f-number, c circle of confusion, s subject distance.</p>
            <ul className="my-2 space-y-1 font-mono text-xs">
              <li>H = f² / (N·c) + f</li>
              <li>Near = s·(H − f) / (H + s − 2f)</li>
              <li>Far = s·(H − f) / (H − s) when s &lt; H, else ∞</li>
            </ul>
            <p>
              The circle of confusion is the largest blur spot that still looks sharp. 0.020 mm suits normal viewing on
              APS-C; 0.015 mm is stricter, for big prints or pixel peeping. Full-frame equivalents multiply focal
              length and f-number by 1.5: same framing and same depth of field.
            </p>
            <p className="mt-2">
              Variable-aperture zooms are modelled as a smooth change in maximum aperture across the zoom range.
            </p>
          </Collapsible>
        </>
      )}
    </div>
  );
}

function ModeLink({ href, on, children }: { href: string; on: boolean; children: ReactNode }) {
  return (
    <a
      href={href}
      role="tab"
      aria-selected={on}
      className={`flex min-h-11 items-center justify-center rounded-xl border text-sm font-medium ${
        on ? 'border-accent text-accent' : 'border-line bg-surface text-muted'
      }`}
    >
      {children}
    </a>
  );
}

function Big({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface-2 py-2">
      <div className="text-xs text-muted">{label}</div>
      <div className="text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function QuickButton({
  on,
  onClick,
  children,
  label,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      className={`min-h-11 rounded-lg border text-sm tabular-nums ${on ? 'border-accent text-accent' : 'border-line'}`}
    >
      {children}
    </button>
  );
}

function FocalSlider({ lens, focal, onChange }: { lens: LensLimits; focal: number; onChange: (f: number) => void }) {
  const ff = Math.round(fullFrameEquivalent(focal, 1).f);
  // Custom lens: log scale over 8–600 mm. Owned zooms: linear in mm with snapping to marked focal lengths.
  const log = !lens.focalStops;
  const toPos = (f: number) =>
    log ? Math.round((Math.log(f / lens.minFocal) / Math.log(lens.maxFocal / lens.minFocal)) * 1000) : f;
  const fromPos = (p: number) =>
    log ? Math.round(lens.minFocal * Math.pow(lens.maxFocal / lens.minFocal, p / 1000)) : snapFocal(lens, p);
  return (
    <div>
      <Slider
        label="Focal length"
        min={log ? 0 : lens.minFocal}
        max={log ? 1000 : lens.maxFocal}
        value={toPos(focal)}
        display={`${focal} mm`}
        valueText={`${focal} millimetres, ${ff} full-frame equivalent`}
        onChange={(p) => onChange(fromPos(p))}
      />
      {lens.focalStops && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Marked focal lengths">
          {lens.focalStops.map((f) => (
            <QuickButton key={f} on={f === focal} onClick={() => onChange(f)}>
              {f}
            </QuickButton>
          ))}
        </div>
      )}
    </div>
  );
}

const STREET_ZONES = [1.5, 2, 3, 5];

function ZoneFocus({
  lens,
  focal,
  aperture,
  apertures,
  coc,
  units,
  onAperture,
  onFocal,
}: {
  lens: LensLimits;
  focal: number;
  aperture: number;
  apertures: number[];
  coc: number;
  units: Units;
  onAperture: (a: number) => void;
  onFocal: (f: number) => void;
}) {
  const z = zoneFocus(focal, aperture, coc);
  return (
    <div className="space-y-3">
      <Card className="space-y-2">
        <p className="text-sm text-muted">
          {lens.label} at {focal} mm, {formatAperture(aperture)}
        </p>
        <p className="text-lg leading-snug">
          Set the focus ring to <strong className="text-accent">{formatDistance(z.focusM, units)}</strong>.
          <br />
          Everything from <strong className="text-accent">{formatDistance(z.nearM, units)}</strong> to{' '}
          <strong>∞</strong> is sharp.
        </p>
        <DofBar near={z.nearM} far={Infinity} subject={z.focusM} hyperfocal={z.focusM} units={units} />
      </Card>
      <Card className="space-y-4">
        {isZoom(lens) && <FocalSlider lens={lens} focal={focal} onChange={onFocal} />}
        <Stepper label="Aperture" values={apertures} value={aperture} format={formatAperture} onChange={onAperture} />
      </Card>
      <Card>
        <h3 className="font-semibold">Closer zones for street</h3>
        <p className="mt-1 text-sm text-muted">Focus nearer than hyperfocal for a tighter, sharper zone.</p>
        <table className="mt-2 w-full text-sm tabular-nums">
          <thead>
            <tr className="text-left text-muted">
              <th className="py-1 font-normal">Focus at</th>
              <th className="py-1 font-normal">Sharp from</th>
              <th className="py-1 font-normal">to</th>
            </tr>
          </thead>
          <tbody>
            {STREET_ZONES.map((s) => {
              const r = depthOfField(focal, aperture, coc, s);
              return (
                <tr key={s} className="border-t border-line">
                  <td className="py-2 font-semibold">{formatDistance(s, units)}</td>
                  <td className="py-2">{formatDistance(r.nearM, units)}</td>
                  <td className="py-2">{formatDistance(r.farM, units)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <Collapsible title="Using the lens’s distance and DoF scales">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Set the aperture ring to your chosen f-number.</li>
          <li>
            Turn the focus ring until the distance above lines up with the index mark, or put the ∞ mark against the
            f-number on one side of the DoF scale.
          </li>
          <li>The matching f-number mark on the other side now points at the near limit.</li>
          <li>
            Leave the camera on M focus. Check once with MF ASSIST peaking: lens scales are approximate, and the app’s
            0.020 mm standard may be stricter or looser than the lens’s engraved scale.
          </li>
        </ol>
        <p className="mt-2 text-muted">
          f/8 on the 35 mm gives a hyperfocal distance of about 7.7 m: everything from about 3.8 m to infinity.
        </p>
      </Collapsible>
    </div>
  );
}
