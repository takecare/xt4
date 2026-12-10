import { useId } from 'react';

export function Slider({
  label,
  value,
  display,
  min,
  max,
  step = 1,
  onChange,
  valueText,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  valueText?: string;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between px-1">
        <label htmlFor={id} className="text-sm text-muted">
          {label}
        </label>
        <output htmlFor={id} className="text-base font-semibold tabular-nums">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText ?? display}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
