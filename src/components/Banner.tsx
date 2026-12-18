import { CloseIcon } from './icons';
import { Moo } from './Moo';

export function Banner({ text, onDismiss }: { text: string; onDismiss: () => void }) {
  return (
    <div className="banner" role="status">
      <Moo mood="paused" size={44} className="banner-moo" />
      <p>{text}</p>
      <button type="button" className="icon-btn" aria-label="Dismiss" onClick={onDismiss}>
        <CloseIcon size={18} />
      </button>
    </div>
  );
}
