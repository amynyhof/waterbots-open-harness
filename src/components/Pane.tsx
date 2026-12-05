/**
 * One page or desk in the centre's stack. The shell's centre shows one at a time, and every one stays mounted (a conversation, a
 * drawn map and a half-typed answer must survive a step away: the item S4 fault of 3 Sep 2026).
 *
 * A page that is not in view takes no room on the page (`display: none`). The map is the one exception (`keepSized`): a map inside
 * `display: none` has no size, and Leaflet draws nothing until it is measured again, so it keeps its size, out of sight, and still
 * takes no room, and is drawn when it comes back. The stack's own box is its positioning parent (base.css, `.wb-centre-stack`).
 */

import type { ReactNode } from 'react';

export default function Pane({ shown, keepSized = false, className, children }: { shown: boolean; keepSized?: boolean; className?: string; children: ReactNode }) {
  return (
    <section
      className={`${className ? `${className} ` : ''}${shown ? 'wb-pane-page is-shown' : 'wb-pane-page'}`}
      aria-hidden={!shown}
      style={shown ? undefined : keepSized ? { position: 'absolute', left: 0, right: 0, top: 0, visibility: 'hidden', pointerEvents: 'none' } : { display: 'none' }}
    >
      {children}
    </section>
  );
}
