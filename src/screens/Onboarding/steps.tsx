import { useState } from 'react';
import { PRESET_IDS, phaseMinutes } from '../../domain/presets';
import type { PresetId } from '../../domain/types';
import { notifyStatus, requestNotifyPermission } from '../../effects/notify';

export function StepName({ value, onChange, onNext }: { value: string; onChange: (v: string) => void; onNext: () => void }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onNext();
      }}
    >
      <p className="eyebrow">Welcome</p>
      <h1 className="onboarding-title">A quiet place to focus.</h1>
      <label htmlFor="onboarding-name" className="onboarding-text">
        What should I call you?
      </label>
      <input
        id="onboarding-name"
        className="big-input"
        autoFocus
        autoComplete="given-name"
        maxLength={40}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Your name"
      />
      <div className="onboarding-actions">
        <span />
        <button type="submit" className="btn btn-primary" disabled={!value.trim()}>
          Continue
        </button>
      </div>
    </form>
  );
}

interface ModeProps {
  name: string;
  value: PresetId;
  onChange: (p: PresetId) => void;
  onNext: () => void;
  onBack: () => void;
}

const MODE_TEXT: Record<PresetId, string> = {
  '25/5': 'Short and steady. Good for most work.',
  '50/10': 'Longer stretches for deep work.',
};

export function StepMode({ name, value, onChange, onNext, onBack }: ModeProps) {
  return (
    <div>
      <p className="eyebrow">Hi, {name}</p>
      <h1 className="onboarding-title">Pick your rhythm.</h1>
      <p className="onboarding-text">You can switch any time, and change the default later in Settings.</p>
      <div className="mode-cards" role="radiogroup" aria-label="Default mode">
        {PRESET_IDS.map((p) => (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={p === value}
            className="mode-card"
            onClick={() => onChange(p)}
          >
            <span className="mode-card-title">
              {phaseMinutes(p, 'focus')} / {phaseMinutes(p, 'break')}
            </span>
            <span className="mode-card-text">
              {phaseMinutes(p, 'focus')} min focus, {phaseMinutes(p, 'break')} min break. {MODE_TEXT[p]}
            </span>
          </button>
        ))}
      </div>
      <div className="onboarding-actions">
        <button type="button" className="btn btn-quiet" onClick={onBack}>
          Back
        </button>
        <button type="button" className="btn btn-primary" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}

export function StepNotifications({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [status, setStatus] = useState(notifyStatus);
  return (
    <div>
      <p className="eyebrow">Notifications</p>
      <h1 className="onboarding-title">A gentle nudge when it’s time.</h1>
      <p className="onboarding-text">
        So you can work in another tab and still know when a focus session or break ends. Nothing else, ever.
      </p>
      {status === 'granted' && <p className="onboarding-note">Notifications are on.</p>}
      {status === 'denied' && (
        <p className="onboarding-note">
          Notifications are blocked in this browser. That’s fine. You’ll still hear a soft chime and see the time in the tab title.
        </p>
      )}
      {status === 'unsupported' && (
        <p className="onboarding-note">
          This browser can’t show notifications here. You’ll still hear a soft chime and see the time in the tab title.
        </p>
      )}
      <div className="onboarding-actions">
        <button type="button" className="btn btn-quiet" onClick={onBack}>
          Back
        </button>
        {status === 'default' ? (
          <div className="button-row">
            <button type="button" className="btn btn-quiet" onClick={onNext}>
              Not now
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                const result = await requestNotifyPermission();
                setStatus(result);
                if (result === 'granted') onNext();
              }}
            >
              Allow
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onNext}>
            Continue
          </button>
        )}
      </div>
    </div>
  );
}

interface FirstTaskProps {
  value: string;
  onChange: (v: string) => void;
  onBack: () => void;
  onFinish: (withTask: boolean) => void;
}

export function StepFirstTask({ value, onChange, onBack, onFinish }: FirstTaskProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onFinish(Boolean(value.trim()));
      }}
    >
      <p className="eyebrow">Optional</p>
      <h1 className="onboarding-title">What’s first?</h1>
      <label htmlFor="onboarding-task" className="onboarding-text">
        Add a task to link your first sessions to, or skip this for now.
      </label>
      <input
        id="onboarding-task"
        className="big-input"
        autoFocus
        maxLength={200}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Draft the report"
      />
      <div className="onboarding-actions">
        <button type="button" className="btn btn-quiet" onClick={onBack}>
          Back
        </button>
        <div className="button-row">
          <button type="button" className="btn btn-quiet" onClick={() => onFinish(false)}>
            Skip
          </button>
          <button type="submit" className="btn btn-primary" disabled={!value.trim()}>
            Start focusing
          </button>
        </div>
      </div>
    </form>
  );
}
