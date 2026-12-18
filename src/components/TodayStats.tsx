import { streak, todayCount } from '../domain/stats';
import type { FocusSession } from '../domain/types';
import { SproutIcon, StreakIcon } from './icons';

export function TodayStats({ sessions, now }: { sessions: FocusSession[]; now: number }) {
  const today = todayCount(sessions, now);
  const days = streak(sessions, now);
  return (
    <div className="today-stats">
      <div className="stat-card stat-sessions">
        <SproutIcon size={26} />
        <span className="stat-value" key={`t${today}`}>
          {today}
        </span>
        <span className="stat-label">{today === 1 ? 'session today' : 'sessions today'}</span>
      </div>
      <div className="stat-card stat-streak">
        <StreakIcon size={26} />
        <span className="stat-value" key={`s${days}`}>
          {days}
        </span>
        <span className="stat-label">day streak</span>
      </div>
      {days > 0 && today === 0 && <p className="stat-hint">Finish one session today to keep your streak going.</p>}
    </div>
  );
}
