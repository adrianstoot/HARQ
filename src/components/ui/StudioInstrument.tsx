import React from 'react';
import { InstrumentDial } from '@/components/spatial/InstrumentDial';
import './studioInstruments.css';

type Props = React.ComponentProps<typeof InstrumentDial> & {
  compact?: boolean;
  format?: (v: number) => string;
};

/** One source of truth for the tactile control, its scale and exact numeric edits. */
export function StudioInstrument({
  compact, format, min = 0, max = 100, step = 1, unit = '', size = 84, ...props
}: Props) {
  const { value, label, onChange, disabled } = props;
  const [draft, setDraft] = React.useState<string | null>(null);
  const readout = (v: number) => format?.(v) ?? (Number(v.toFixed(2)) + unit);
  return (
    <div className={compact ? 'hq-studio-meter is-compact' : 'hq-studio-meter'}>
      <InstrumentDial {...props} min={min} max={max} step={step} size={size}
        unit={unit} display={readout(value)} />
      <div className="hq-studio-scale">
        {!compact && !format && (
          <label>
            <input type="number" aria-label={label + ' (' + unit + ')'} min={min} max={max}
              disabled={disabled} step={step} value={draft ?? value}
              onFocus={(e) => e.currentTarget.select()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              onBlur={() => setDraft(null)}
              onChange={(e) => {
                setDraft(e.currentTarget.value);
                const v = e.currentTarget.valueAsNumber;
                if (Number.isFinite(v) && e.currentTarget.validity.valid) onChange(v);
              }} />
            {unit}
          </label>
        )}
        <input type="range" min={min} max={max} step={step} disabled={disabled}
          value={value} aria-label={label} aria-valuetext={readout(value)}
          onChange={(e) => onChange(e.currentTarget.valueAsNumber)} />
        {!compact && <div className="hq-studio-stops"><span>{readout(min)}</span><span>{readout(max)}</span></div>}
      </div>
    </div>
  );
}
