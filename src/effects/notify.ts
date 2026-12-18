export type NotifyStatus = 'granted' | 'denied' | 'default' | 'unsupported';

export function notifyStatus(): NotifyStatus {
  if (typeof window === 'undefined' || !('Notification' in window) || !window.isSecureContext) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotifyPermission(): Promise<NotifyStatus> {
  if (notifyStatus() !== 'default') return notifyStatus();
  try {
    return await Notification.requestPermission();
  } catch {
    return notifyStatus();
  }
}

/** Shows a notification if allowed; silently does nothing otherwise. */
export function notify(title: string, body: string): void {
  if (notifyStatus() !== 'granted') return;
  try {
    const n = new Notification(title, { body, tag: 'pomodoro-phase' });
    n.onclick = () => {
      window.focus();
      n.close();
    };
  } catch {
    // Some mobile browsers only allow notifications from a service worker.
  }
}
