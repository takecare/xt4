import { useId, useState } from 'react';
import { anchorId } from '../../app/router';
import { useStored } from '../../app/storage';
import {
  CUSTOM_WB_STEPS,
  KELVIN_MAX,
  KELVIN_MIN,
  LIGHT_SOURCES,
  RAW_NOTE,
  WB_MODES,
} from '../../content/wb';
import { gainsToMatrix, kelvinToRgb, rgbCss, wbMismatchGains, wbShiftGains } from '../../lib/kelvin';
import { Card, Flag, MenuPath, SectionTitle } from '../../components/Card';
import { Collapsible } from '../../components/Collapsible';
import { Slider } from '../../components/Slider';
import { SamplePhoto } from '../../components/SampleScene';
import { Icon } from '../../components/Icon';

export default function WhiteBalance() {
  return (
    <div className="space-y-3">
      <SectionTitle id={anchorId('wb', 'modes')} lead="IMAGE QUALITY SETTING > WHITE BALANCE · also on the Q menu">
        Which white balance?
      </SectionTitle>
      <Card className="divide-y divide-line py-1">
        {WB_MODES.filter((m) => !m.preset).map((m) => (
          <WbModeRow key={m.id} id={m.id} name={m.name} when={m.when} />
        ))}
      </Card>
      <Collapsible title="Light-source presets" id={anchorId('wb', 'presets')}>
        <div className="divide-y divide-line">
          {WB_MODES.filter((m) => m.preset).map((m) => (
            <WbModeRow key={m.id} id={m.id} name={m.name} when={m.when} />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">
          Names follow the manual’s descriptions; the camera shows these presets as icons.
        </p>
      </Collapsible>

      <KelvinScale />
      <ShiftGrid />

      <Collapsible title="Custom WB with a white or grey card" id={anchorId('wb', 'custom')}>
        <ol className="list-decimal space-y-1.5 pl-5">
          {CUSTOM_WB_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </Collapsible>

      <Card id={anchorId('wb', 'raw')} className="flex gap-3">
        <Icon name="check" className="shrink-0 text-good" />
        <p className="text-sm">{RAW_NOTE}</p>
      </Card>
    </div>
  );
}

function WbModeRow({ id, name, when }: { id: string; name: string; when: string }) {
  return (
    <div id={anchorId('wb', id)} className="scroll-mt-20 py-2.5">
      <h3 className="menu-path font-semibold text-fg">{name}</h3>
      <p className="text-sm text-muted">{when}</p>
    </div>
  );
}

function KelvinScale() {
  const [lightK, setLightK] = useState(2800);
  const [cameraK, setCameraK] = useState(5500);
  const filterId = useId().replace(/:/g, '');
  const stops = [2500, 3000, 3500, 4000, 5000, 6000, 7000, 8000, 10000];
  const x = (k: number) => ((Math.max(KELVIN_MIN, Math.min(KELVIN_MAX, k)) - KELVIN_MIN) / (KELVIN_MAX - KELVIN_MIN)) * 100;
  const gains = wbMismatchGains(lightK, cameraK);

  return (
    <section id={anchorId('wb', 'kelvin')} className="scroll-mt-20 space-y-3" aria-labelledby="kelvin-title">
      <SectionTitle lead="Set K to match the light and white stays white.">
        <span id="kelvin-title">Kelvin scale</span>
      </SectionTitle>
      <Card className="space-y-3">
        <div>
          <div
            className="photo h-8 rounded-lg"
            style={{ background: `linear-gradient(90deg, ${stops.map((k) => `${rgbCss(kelvinToRgb(k))} ${x(k)}%`).join(', ')})` }}
            role="img"
            aria-label="Colour gradient from warm orange at 2,500 K to cool blue at 10,000 K"
          />
          <div className="relative h-5" aria-hidden="true">
            {LIGHT_SOURCES.map((l, i) =>
              l.kelvin < KELVIN_MIN ? null : (
              <span
                key={l.name}
                className="absolute top-0 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-line bg-surface text-[10px] font-semibold"
                style={{ left: `${x(l.kelvin)}%`}}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted">
            <span>2,500 K</span>
            <span>10,000 K</span>
          </div>
          <ol className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            {LIGHT_SOURCES.map((l, i) => (
              <li key={l.name} className="flex items-center gap-1.5">
                <span className="photo h-3 w-3 shrink-0 rounded-full" style={{ background: rgbCss(kelvinToRgb(l.kelvin)) }} />
                <span>
                  {i + 1}. {l.name} <span className="text-muted">{l.range}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-1 text-xs text-muted">Candle light sits below the camera’s 2,500 K minimum. Values are typical, not exact.</p>
        </div>

        <SamplePhoto scene="wb" label="Sample scene showing the colour cast" filter={`url(#${filterId})`}>
          <defs>
            <filter id={filterId}>
              <feColorMatrix type="matrix" values={gainsToMatrix(gains)} />
            </filter>
          </defs>
        </SamplePhoto>
        <Slider
          label="Light source"
          min={1900}
          max={10000}
          step={100}
          value={lightK}
          display={`${lightK.toLocaleString('en-GB')} K`}
          onChange={setLightK}
        />
        <Slider
          label="Camera K setting"
          min={KELVIN_MIN}
          max={KELVIN_MAX}
          step={100}
          value={cameraK}
          display={`${cameraK.toLocaleString('en-GB')} K`}
          onChange={setCameraK}
        />
        <p className="text-sm text-muted" role="status">
          {Math.abs(lightK - cameraK) < 300
            ? 'Matched: neutral colour.'
            : cameraK > lightK
              ? 'Camera set higher than the light: the picture turns orange.'
              : 'Camera set lower than the light: the picture turns blue.'}
        </p>
      </Card>
    </section>
  );
}

const SHIFT_RANGE = 9;

function ShiftGrid() {
  const [shift, setShift] = useStored<{ r: number; b: number }>('wbShift', { r: 0, b: 0 });
  const filterId = useId().replace(/:/g, '');
  const set = (r: number, b: number) =>
    setShift({ r: clampShift(r), b: clampShift(b) });
  const cell = 100 / (SHIFT_RANGE * 2 + 1);

  return (
    <section id={anchorId('wb', 'shift')} className="scroll-mt-20" aria-labelledby="shift-title">
      <SectionTitle lead="Nudge a WB mode: R adds red (− cyan), B adds blue (− yellow).">
        <span id="shift-title">WB shift grid</span>
      </SectionTitle>
      <Card className="space-y-3">
        <MenuPath path="IMAGE QUALITY SETTING > WHITE BALANCE > (mode) > MENU/OK" />
        <SamplePhoto scene="wb" label={`Sample scene with WB shift R ${shift.r}, B ${shift.b}`} filter={`url(#${filterId})`}>
          <defs>
            <filter id={filterId}>
              <feColorMatrix type="matrix" values={gainsToMatrix(wbShiftGains(shift.r, shift.b))} />
            </filter>
          </defs>
        </SamplePhoto>
        <div className="flex items-center gap-3">
          {/* Tappable grid: B on the vertical axis (up = blue), R horizontal (right = red), like the camera. */}
          <div
            className="photo relative aspect-square w-40 shrink-0 cursor-crosshair overflow-hidden rounded-lg"
            style={{
              background:
                'linear-gradient(to right, rgba(0,200,200,.55), transparent 50%, rgba(230,40,40,.55)), linear-gradient(to bottom, rgba(40,90,240,.6), rgba(128,128,128,.2) 50%, rgba(240,210,40,.6))',
            }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const r = Math.round(((e.clientX - rect.left) / rect.width) * (SHIFT_RANGE * 2) - SHIFT_RANGE);
              const b = Math.round(SHIFT_RANGE - ((e.clientY - rect.top) / rect.height) * (SHIFT_RANGE * 2));
              set(r, b);
            }}
            aria-hidden="true"
          >
            <div className="absolute inset-x-0 top-1/2 h-px bg-fg/30" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-fg/30" />
            <div
              className="absolute rounded-sm border-2 border-fg bg-bg/40"
              style={{
                width: `${cell}%`,
                height: `${cell}%`,
                left: `${(shift.r + SHIFT_RANGE) * cell}%`,
                top: `${(SHIFT_RANGE - shift.b) * cell}%`,
              }}
            />
            <span className="absolute top-0.5 left-1/2 -translate-x-1/2 text-[10px] font-bold">B</span>
            <span className="absolute top-1/2 right-1 -translate-y-1/2 text-[10px] font-bold">R</span>
          </div>
          <div className="flex-1 space-y-2">
            <AxisStepper label="R" value={shift.r} onChange={(r) => set(r, shift.b)} />
            <AxisStepper label="B" value={shift.b} onChange={(b) => set(shift.r, b)} />
            <button
              type="button"
              className="min-h-11 w-full rounded-xl border border-line text-sm font-medium"
              onClick={() => set(0, 0)}
            >
              Reset to 0, 0
            </button>
          </div>
        </div>
        <Flag>the −9 to +9 range is shown on the camera but not stated in the manual text.</Flag>
      </Card>
    </section>
  );
}

function AxisStepper({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const btn = 'flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface-2 disabled:opacity-30';
  return (
    <div className="flex items-center gap-2" role="group" aria-label={`${label} shift`}>
      <button type="button" className={btn} aria-label={`${label} minus one`} disabled={value <= -SHIFT_RANGE} onClick={() => onChange(value - 1)}>
        <Icon name="minus" />
      </button>
      <span className="flex-1 text-center font-semibold tabular-nums" aria-live="polite">
        {label} {value > 0 ? `+${value}` : value}
      </span>
      <button type="button" className={btn} aria-label={`${label} plus one`} disabled={value >= SHIFT_RANGE} onClick={() => onChange(value + 1)}>
        <Icon name="plus" />
      </button>
    </div>
  );
}

function clampShift(v: number) {
  return Math.max(-SHIFT_RANGE, Math.min(SHIFT_RANGE, v));
}
