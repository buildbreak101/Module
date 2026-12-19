import { useEffect, useState } from 'react';
import { BellIcon, MoonIcon, SpeakerIcon, SunIcon, SystemIcon } from '../components/icons';
import { Moo } from '../components/Moo';
import { PresetToggle } from '../components/PresetToggle';
import { Segmented } from '../components/Segmented';
import { notifyStatus, requestNotifyPermission, type NotifyStatus } from '../effects/notify';
import { playChime, unlockAudio } from '../effects/sound';
import type { Theme } from '../domain/types';
import { useApp } from '../state/AppStore';

const THEMES = [
  { value: 'system' as Theme, label: 'System', icon: <SystemIcon size={18} /> },
  { value: 'light' as Theme, label: 'Light', icon: <SunIcon size={18} /> },
  { value: 'dark' as Theme, label: 'Dark', icon: <MoonIcon size={18} /> },
];

const APP_VERSION = '1.2.0';

const STATUS_TEXT: Record<NotifyStatus, string> = {
  granted: 'On. You’ll get a notification when each focus session or break ends.',
  default: 'Not set up yet.',
  denied:
    'Blocked in this browser. To turn them on, open the site settings (the icon next to the address bar) and allow notifications. The chime and tab title still work.',
  unsupported:
    'Not available here (this browser, or a page that isn’t served over https or localhost). The chime and tab title still work.',
};

export function SettingsScreen() {
  const { state, updateSettings } = useApp();
  const { settings } = state.data;
  const [name, setName] = useState(settings.name);
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState<NotifyStatus>(notifyStatus);

  // Permission can change in browser settings while the app is open.
  useEffect(() => {
    const refresh = () => setStatus(notifyStatus());
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const trimmed = name.trim();

  return (
    <section className="screen narrow">
      <h1 className="screen-title">Settings</h1>

      <div className="card settings-card">
        <h2 className="card-title">You</h2>
        <form
          className="setting"
          onSubmit={(e) => {
            e.preventDefault();
            if (!trimmed) return;
            updateSettings({ name: trimmed });
            setSaved(true);
          }}
        >
          <label htmlFor="settings-name" className="setting-label">
            Your name
          </label>
          <div className="inline-field">
            <input
              id="settings-name"
              value={name}
              maxLength={40}
              onChange={(e) => {
                setName(e.target.value);
                setSaved(false);
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={!trimmed || trimmed === settings.name}>
              Save
            </button>
          </div>
          {saved && <p className="setting-note">Saved. Moo will call you {settings.name}.</p>}
        </form>
      </div>

      <div className="card settings-card">
        <h2 className="card-title">Timer</h2>
        <div className="setting">
          <span className="setting-label">Default mode</span>
          <PresetToggle
            label="Default mode"
            value={settings.defaultPreset}
            onChange={(p) => updateSettings({ defaultPreset: p })}
          />
          <p className="setting-note">The timer opens in this mode.</p>
        </div>
      </div>

      <div className="card settings-card">
        <h2 className="card-title">Appearance</h2>
        <div className="setting">
          <span className="setting-label">Theme</span>
          <Segmented
            label="Theme"
            options={THEMES}
            value={settings.theme}
            onChange={(theme) => updateSettings({ theme })}
          />
          <p className="setting-note">System follows your device’s light or dark setting.</p>
        </div>
      </div>

      <div className="card settings-card">
        <h2 className="card-title">Notifications &amp; sound</h2>
        <div className="setting setting-row">
          <span className="setting-icon">
            <BellIcon />
          </span>
          <div>
            <span className="setting-label">Notifications</span>
            <p className="setting-note">{STATUS_TEXT[status]}</p>
            {status === 'default' && (
              <button
                type="button"
                className="btn btn-quiet"
                onClick={async () => setStatus(await requestNotifyPermission())}
              >
                Allow notifications
              </button>
            )}
          </div>
        </div>
        <div className="setting setting-row">
          <span className="setting-icon">
            <SpeakerIcon />
          </span>
          <div>
            <span className="setting-label">Sound</span>
            <p className="setting-note">A soft chime plays when a phase ends, and a short tone when you start, pause or stop.</p>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                unlockAudio();
                playChime();
              }}
            >
              Play chime
            </button>
          </div>
        </div>
      </div>

      <div className="about">
        <Moo mood="sleep" size={72} />
        <p className="version">PoMoo {APP_VERSION} · Your tasks and history stay in this browser.</p>
      </div>
    </section>
  );
}
