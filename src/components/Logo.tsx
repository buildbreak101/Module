import { Moo } from './Moo';

/** The PoMoo wordmark with Moo's head as the mark. */
export function Logo() {
  return (
    <span className="logo">
      <Moo mood="happy" size={36} className="logo-mark" />
      <span className="logo-word">
        Po<span>Moo</span>
      </span>
    </span>
  );
}
