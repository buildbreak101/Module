export function Banner({ text, onDismiss }: { text: string; onDismiss: () => void }) {
  return (
    <div className="banner" role="status">
      <p>{text}</p>
      <button type="button" className="icon-btn" aria-label="Dismiss" onClick={onDismiss}>
        ×
      </button>
    </div>
  );
}
