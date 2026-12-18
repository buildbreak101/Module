import { PRESET_IDS, phaseMinutes } from '../domain/presets';
import type { PresetId } from '../domain/types';

interface Props {
  value: PresetId;
  onChange: (p: PresetId) => void;
  disabled?: boolean;
  label: string;
}

export function PresetToggle({ value, onChange, disabled, label }: Props) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {PRESET_IDS.map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={p === value}
          disabled={disabled}
          onClick={() => onChange(p)}
        >
          {phaseMinutes(p, 'focus')} / {phaseMinutes(p, 'break')}
          <span className="segmented-unit"> min</span>
        </button>
      ))}
    </div>
  );
}
