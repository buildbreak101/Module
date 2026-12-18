import { PRESET_IDS, phaseMinutes } from '../domain/presets';
import type { PresetId } from '../domain/types';
import { Segmented } from './Segmented';

interface Props {
  value: PresetId;
  onChange: (p: PresetId) => void;
  disabled?: boolean;
  label: string;
}

export function PresetToggle({ value, onChange, disabled, label }: Props) {
  return (
    <Segmented
      label={label}
      value={value}
      onChange={onChange}
      disabled={disabled}
      options={PRESET_IDS.map((p) => ({
        value: p,
        label: (
          <>
            {phaseMinutes(p, 'focus')} / {phaseMinutes(p, 'break')}
            <span className="segmented-unit"> min</span>
          </>
        ),
      }))}
    />
  );
}
