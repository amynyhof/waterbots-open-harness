/**
 * The crew, as the right column lists it — one home for the roster's five (four until 23 Nov 2026).
 *
 * MOVED OUT OF CrewRail.tsx on 11 Sep 2026 (item S18, slice 2), where it had
 * lived since the desk took the production shape on 2 Sep. The Agent Commons
 * shelf lists the same four faces in its own right column and its cards wear
 * them, and a second copy of the roster would be the drift the one-home rule
 * exists to prevent. The rail and the shelf both read this; nothing types a
 * name, a role or a token twice.
 *
 * THE ROSTER IS THE MAINTAINER'S, from 18 Sep 2026 (item A13):
 * knowledge-packs/product-shared/roster.yaml, carried from production and
 * never edited here. This file is not a second copy of it. It holds only the
 * seats built on this site's screens, and only what the roster does not —
 * the portrait, the colour token, whether the accent may carry text, and
 * which screen the row opens. scripts/check-roster.mjs holds every name,
 * role and screen here to the roster in front of every build. ~~FOUR AGENTS,
 * AND THE ROSTER IS THE BOOK'S.~~ Wellington and Bridget are the shared crew,
 * Phoebe and Calvin extend it under BRAND.md §6, and Violet joined by the maintainer's hand on 23 Nov 2026. Nobody is minted here. Each row's identity colour is read from its token, never
 * re-typed (§6), and whether the accent may carry the name as text is
 * recorded beside it, measured — Surf is 2.04:1 on white and never carries
 * text, so Bridget's name is set in ink wherever it appears.
 */

import bridgetPortrait from '../../brand/assets/bots/bridget.svg';
import calvinPortrait from '../../brand/assets/bots/calvin.svg';
import phoebePortrait from '../../brand/assets/bots/phoebe.svg';
import violetPortrait from '../../brand/assets/bots/violet.svg';
import wellingtonPortrait from '../../brand/assets/bots/wellington.svg';
import type { AgentId } from '@waterbots/core/record';
import { agentLook } from '@waterbots/core/ConsoleFrame';
import { nameInColour } from './agentColours';
import type { Surface } from './surfaces';

/** Where core's colour list sets the agent's name (core 0.6.2, nameIn): in the colour, or in ink. Never guessed here. */
function nameInCore(id: AgentId): boolean {
  const inColour = nameInColour(id);
  if (inColour === undefined) throw new Error(`Core's colour list does not say where ${id}'s name is set.`);
  return inColour;
}

/** The seat word, from core's crew list (the roster): never typed here (one console, round 2, 14 Dec 2026). */
function roleOf(id: AgentId): string {
  const look = agentLook(id);
  if (!look) throw new Error(`Core's crew list has no seat for ${id}.`);
  return look.role;
}

export interface CrewMember {
  /** The agent's id in core's crew list. */
  id: AgentId;
  name: string;
  role: string;
  /** The agent's real portrait (rule 31: no placeholder letters, from 29 Nov 2026). */
  portrait: string;
  /** The identity token, read and never re-typed. */
  token: string;
  /** Whether the accent clears 4.5:1 on white and may carry the name as text. */
  nameInAccent: boolean;
  /** Where the accent itself is too light for text, the token its text shade lives in. */
  textToken?: string;
  /** The console surface the member's row opens. */
  surface: Surface;
}

export const CREW: CrewMember[] = [
  {
    id: 'wellington',
    name: 'Wellington',
    role: roleOf('wellington'),
    /* "Team Lead" — maintainer's naming ruling, 2 Sep 2026. */
    portrait: wellingtonPortrait,
    token: '--bot-wellington',
    nameInAccent: nameInCore('wellington'),
    surface: 'desk',
  },
  {
    id: 'phoebe',
    name: 'Phoebe',
    role: roleOf('phoebe'),
    portrait: phoebePortrait,
    token: '--bot-phoebe',
    nameInAccent: nameInCore('phoebe'),
    surface: 'eligibility',
  },
  {
    id: 'bridget',
    name: 'Bridget',
    role: roleOf('bridget'),
    /* "Partners" — the roster's seat label. It read "Map" until 18 Sep 2026,
       when the roster check tripped on it; maintainer's ruling the same day. */
    portrait: bridgetPortrait,
    token: '--bot-bridget',
    /* Surf is 2.04:1 on white and never carries text: core's list sets her name in ink. */
    nameInAccent: nameInCore('bridget'),
    surface: 'map',
  },
  {
    id: 'calvin',
    name: 'Calvin',
    role: roleOf('calvin'),
    /* The roster's seat word, 23 Nov 2026; it read "Calculator" until then. */
    portrait: calvinPortrait,
    token: '--bot-calvin',
    /* Reef is 4.13:1 on white and never carries text; his name is set in Deep
       Reef, its text shade, 4.96:1 — the maintainer's ruling of 1 Nov 2026. */
    nameInAccent: true,
    textToken: '--bot-calvin-text',
    surface: 'quantification',
  },
  {
    /* HER OWN CREW MEMBER FROM 23 NOV 2026 (J5), the maintainer's word. Until then her D-3 screen sat
       under Calvin's old water chip. The seat word is the roster's. */
    id: 'violet',
    name: 'Violet',
    role: roleOf('violet'),
    /* HER PORTRAIT FROM 29 NOV 2026 (the shared console page, rule 31): the crew sheet's (V antennas, V-point chin), drawn
       in the house form, 120 by 120, and recoloured from Iris to Orchid #A457D4, her colour in core's list. Until then her
       initial was drawn. */
    portrait: violetPortrait,
    token: '--bot-violet',
    /* Orchid is 4.29:1 on white and has no text shade yet, so her name is set in ink, as Bridget's is. */
    nameInAccent: false,
    surface: 'water',
  },
];

/**
 * A member by name. Throws rather than returning nothing: a card on the
 * shelf that named an agent not on the roster would be a fabricated face,
 * and the page should fail to load before it shows one.
 */
export function crewMember(name: string): CrewMember {
  const member = CREW.find((m) => m.name === name);
  if (!member) throw new Error(`No crew member is named "${name}". The roster is src/lib/crew.ts.`);
  return member;
}

/** The agent whose screen this is: which screen opens for which agent is the one thing this site decides. */
export function crewOn(surface: Surface): CrewMember | undefined {
  return CREW.find((member) => member.surface === surface);
}
