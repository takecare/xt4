import { useStored } from '../../app/storage';
import { THIRD_STOP_APERTURES, formatAperture } from '../../lib/apertures';
import {
  ISO_VALUES,
  SHUTTER_SPEEDS,
  apertureFor,
  brightness,
  formatShutter,
  isoFor,
  nearestInStops,
  shutterFor,
} from '../../lib/exposure';
import { Segmented } from '../../components/Segmented';
import { Stepper } from '../../components/Stepper';

type Param = 'aperture' | 'shutter' | 'iso';

interface State {
  N: number;
  t: number;
  iso: number;
  /** The value that moves to keep brightness constant. */
  follow: Param;
  /** Target brightness, fixed until the follower itself is changed. */
  b: number;
}

const START: State = { N: 8, t: 1 / 125, iso: 400, follow: 'shutter', b: brightness(8, 1 / 125, 400) };

/** Trades aperture, shutter and ISO while keeping the image brightness the same. */
export function EquivalentExposures() {
  const [s, setS] = useStored<State>('equivalent', START);

  const change = (p: Param, v: number) => {
    setS((prev) => {
      const next = { ...prev, [p === 'aperture' ? 'N' : p === 'shutter' ? 't' : 'iso']: v } as State;
      if (p === prev.follow) {
        // Moving the follower changes the exposure itself.
        next.b = brightness(next.N, next.t, next.iso);
        return next;
      }
      if (prev.follow === 'shutter') next.t = nearestInStops(shutterFor(prev.b, next.N, next.iso), SHUTTER_SPEEDS);
      if (prev.follow === 'iso') next.iso = nearestInStops(isoFor(prev.b, next.N, next.t), ISO_VALUES);
      if (prev.follow === 'aperture')
        next.N = nearestInStops(apertureFor(prev.b, next.t, next.iso), THIRD_STOP_APERTURES);
      return next;
    });
  };

  const off = brightness(s.N, s.t, s.iso) - s.b; // + = darker than target (fewer photons per ISO)
  const offStops = Math.round(off * 3) / 3;

  return (
    <div className="space-y-4">
      <p>
        Pick which value moves to keep the brightness the same, then change the others. Each third-stop click on one
        is balanced by the other.
      </p>
      <div>
        <div className="px-1 pb-1 text-muted">Keep brightness by moving</div>
        <Segmented
          label="Keep brightness by moving"
          value={s.follow}
          onChange={(follow) => setS({ ...s, follow, b: brightness(s.N, s.t, s.iso) })}
          options={[
            { value: 'shutter', label: 'Shutter' },
            { value: 'iso', label: 'ISO' },
            { value: 'aperture', label: 'Aperture' },
          ]}
        />
      </div>
      <Stepper label="Aperture" values={THIRD_STOP_APERTURES} value={s.N} format={formatAperture} onChange={(v) => change('aperture', v)} />
      <Stepper label="Shutter speed" values={SHUTTER_SPEEDS} value={s.t} format={formatShutter} onChange={(v) => change('shutter', v)} />
      <Stepper label="ISO" values={ISO_VALUES} value={s.iso} format={(v) => `ISO ${v}`} onChange={(v) => change('iso', v)} />
      <p role="status" className={`rounded-lg px-3 py-2 ${Math.abs(offStops) >= 0.33 ? 'border border-warn/60 text-warn' : 'bg-surface-2'}`}>
        {Math.abs(offStops) < 0.33
          ? 'Same brightness as before.'
          : `Out of range: ${Math.abs(offStops).toFixed(1)} stop ${offStops > 0 ? 'darker' : 'brighter'}.`}
      </p>
      <ul className="list-disc space-y-1 pl-5 text-muted">
        <li>Wider aperture (smaller f-number): less depth of field.</li>
        <li>Slower shutter: motion blur and shake (IS helps with shake, not moving people).</li>
        <li>Higher ISO: more noise, especially in shadows.</li>
      </ul>
      <button
        type="button"
        className="min-h-11 w-full rounded-xl border border-line font-medium"
        onClick={() => setS(START)}
      >
        Reset to f/8, 1/125 s, ISO 400
      </button>
    </div>
  );
}
