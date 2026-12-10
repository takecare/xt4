import { Icon } from './Icon';

/** − value + stepper over a list of values. 44 px buttons for gloved/one-handed use. */
export function Stepper<T>({
  label,
  values,
  value,
  format,
  onChange,
}: {
  label: string;
  values: readonly T[];
  value: T;
  format: (v: T) => string;
  onChange: (v: T) => void;
}) {
  const i = Math.max(0, values.indexOf(value));
  const btn =
    'flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface-2 text-fg active:bg-line disabled:opacity-30';
  return (
    <div role="group" aria-label={label}>
      <div className="px-1 text-sm text-muted">{label}</div>
      <div className="mt-1 flex items-center gap-2">
        <button type="button" className={btn} aria-label={`Previous ${label}`} disabled={i <= 0} onClick={() => onChange(values[i - 1])}>
          <Icon name="minus" />
        </button>
        <div className="flex-1 text-center text-2xl font-semibold tabular-nums" aria-live="polite">
          {format(values[i])}
        </div>
        <button
          type="button"
          className={btn}
          aria-label={`Next ${label}`}
          disabled={i >= values.length - 1}
          onClick={() => onChange(values[i + 1])}
        >
          <Icon name="plus" />
        </button>
      </div>
    </div>
  );
}
