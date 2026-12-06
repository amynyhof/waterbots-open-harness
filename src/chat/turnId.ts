/**
 * A stable handle for every agent turn this site builds (core 0.7.5, "Give every turn an `id`").
 * Core keeps an open citation pop-up and a picked thumb with the turn by this id, so a turn that is
 * inserted, removed or moved never carries another answer's pick. The handle is unique for the life
 * of the page. The person's own turns are made by core's `useConversation`, which sets none; core
 * then keys them by their words and their place among turns with the same words.
 */
let counter = 0;
export function newTurnId(): string {
  counter += 1;
  return `turn-${counter}`;
}
