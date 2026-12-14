/**
 * THE SAVE DOOR — the maintainer's word of 21 Nov 2026; on core's top bar from 14 Dec 2026 (one console, round 2). The bar has Sign in and
 * ONE button beside it, core's: "Sign up" until something is on the record, then "Save and sign up", which seals the record the shell holds
 * and moves the page to the paid site to sign up (src/lib/handoff.ts). There is no other Save button, and no "Your project is saved" card
 * here: that card is the paid site's alone (Q5 of 12 Dec). This file is what the button's states need: what went wrong if saving failed,
 * and the box that sends the project to the team, whenever a path is unlikely. Nothing is sent until Save is pressed, and then only with it.
 */

import { SAVE_WORDS } from '@waterbots/core/consoleWords';
import { MAX_HUMAN_NOTE_CHARS, type PersonAsk, type SealState } from '../lib/handoff';

export interface SaveDoor {
  /** Something is on the record, so there is a project to save. */
  show: boolean;
  sealing: SealState;
  onSeal: () => void;
  /** A path is unlikely: the box to send the project to the team shows. */
  showPerson: boolean;
  person: PersonAsk;
  onPerson: (next: PersonAsk) => void;
}

/**
 * UNDER CORE'S BUTTON (one console, round 2): while the save runs, core's words for it; if it failed, what went wrong; and, while a path
 * reads unlikely, the box that sends the project to the team (Q6 of 12 Dec: the team box stays, under the Save button). The button
 * itself is core's, in its top bar, and waits while the save runs. Nothing shows while there is nothing to say.
 */
export function SaveUnder({ save }: { save: SaveDoor }) {
  const { sealing } = save;
  const saying = sealing.kind === 'sealing' ? SAVE_WORDS.saving : sealing.kind === 'sealed' ? SAVE_WORDS.saved : null;
  if (saying === null && sealing.kind !== 'failed' && !save.showPerson) return null;
  return (
    <div className="wb-bar-end">
      <div className="wb-bar-under">
        {saying !== null && (
          <p role="status" style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5 }}>
            {saying}
          </p>
        )}
        {save.showPerson && <TeamBox save={save} />}
        {sealing.kind === 'failed' && (
          <p role="alert" style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: 'var(--state-pending)' }}>
            {sealing.message}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * THE DOOR TO A PERSON — item A18, 26 Sep 2026; from 14 Nov 2026 shown
 * whenever a path is unlikely, Blocked or not applying (the ruling of
 * 23 Sep 2026), and never offered in chat.
 */
function TeamBox({ save }: { save: SaveDoor }) {
  const { sealing, person, onPerson } = save;
  const busy = sealing.kind === 'sealing' || sealing.kind === 'sealed';
  return (
    <div className="wb-team-box">
      <label
        style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, lineHeight: 1.45, color: 'var(--ink)', cursor: 'pointer' }}
      >
        <input
          type="checkbox"
          checked={person.wanted}
          disabled={busy}
          onChange={(e) => onPerson({ ...person, wanted: e.target.checked })}
          style={{ marginTop: 3, accentColor: 'var(--tide-ui)', flex: 'none' }}
        />
        Send my project to the WaterBots team so a person can look at it
      </label>
      {person.wanted && (
        <textarea
          className="wb-rail-input"
          value={person.note}
          disabled={busy}
          onChange={(e) => onPerson({ ...person, note: e.target.value })}
          placeholder="A note for them, if you like"
          aria-label="A note for the WaterBots team"
          maxLength={MAX_HUMAN_NOTE_CHARS}
          rows={2}
          style={{ resize: 'none', marginTop: 6 }}
        />
      )}
    </div>
  );
}
