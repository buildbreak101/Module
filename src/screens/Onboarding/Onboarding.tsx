import { useState } from 'react';
import { Moo, type MooMood } from '../../components/Moo';
import type { PresetId } from '../../domain/types';
import { useApp } from '../../state/AppStore';
import { StepFirstTask, StepMode, StepName, StepNotifications } from './steps';

const STEPS = 4;
const MOODS: MooMood[] = ['wave', 'paused', 'bell', 'focus'];

export function Onboarding() {
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [preset, setPreset] = useState<PresetId>('25/5');
  const [task, setTask] = useState('');

  const next = () => setStep((s) => Math.min(STEPS - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  return (
    <main className="onboarding">
      <div className="onboarding-card" key={step}>
        <Moo mood={MOODS[step]} size={128} className="onboarding-moo" />
        {step === 0 && <StepName value={name} onChange={setName} onNext={next} />}
        {step === 1 && <StepMode name={name.trim()} value={preset} onChange={setPreset} onNext={next} onBack={back} />}
        {step === 2 && <StepNotifications onNext={next} onBack={back} />}
        {step === 3 && (
          <StepFirstTask
            value={task}
            onChange={setTask}
            onBack={back}
            onFinish={(withTask) => completeOnboarding(name, preset, withTask ? task : null)}
          />
        )}
      </div>
      <div className="dots" aria-label={`Step ${step + 1} of ${STEPS}`}>
        {Array.from({ length: STEPS }, (_, i) => (
          <span key={i} className={`dot${i === step ? ' is-on' : i < step ? ' is-done' : ''}`} />
        ))}
      </div>
    </main>
  );
}
