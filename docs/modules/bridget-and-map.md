# Bridget and the map — module rulings

Bridget's and the map's own rulings. The whole site's are in [RULINGS.md](../../RULINGS.md); every
agent's are in [AGENT_RULES.md](../../AGENT_RULES.md).

## Bridget

- Her scope is the basin map and everything plotted on it. Her crew role is "Partners", the roster's
  word.
- On the console her centre is the map, in the centre's one measure like every other page (core's shell, 4 Dec 2026), and she is an item of the
  Partners phase in the left rail (her package's "Map and basin"); her chat is in the right rail beside it; her
  Knowledge pack and Credentials open from "About Bridget" at the head of the rail (3 Dec 2026). The Agent
  Commons keeps her tabs. Thirty messages a day, under her own counter.
- The Map tab opens on the country the visitor told Wellington, matched from Natural Earth's country
  names, or on the whole world when no single country is named; never a guess. The map zooms to the
  country as soon as the place is known.
- **Her first question starts from what Wellington heard**, then asks for a more exact place three ways: type a city or
  district, type GPS numbers, or pin it on the map (the maintainer's ruling of 24 Nov 2026). A typed place goes on the
  record in the visitor's own words, in front of the country. GPS numbers are read by code, never by her, and pin the
  basin they fall in (`src/lib/gps.ts`). A visitor who would rather not goes on.
- **After the pin she says little**: the water-stress reading, and that it is derived where it is. Never the size in
  square kilometres, or more about the basin, unless asked.
- She opens in her own words, from her voice card. Where Wellington's line shows
  above her first answer, he has introduced her, and she does not say again who she is (agent rule
  17). A pin leaves the visitor on the map, and she gives the basin and its water-stress reading in the rail beside it,
  and says when it is derived.
- There is no "Go to map" chip on the console (gone on 2 Dec 2026): the map is in the centre already.
- She never guesses, never names a project, partner, funder or place the visitor did not type, and
  never says she checks anything.

### What she adds to the project record (agent rule 10)

- **The more exact place**, in the visitor's words (24 Nov 2026).
- **The pinned basin**, in her own part of the shared record (J3, 23 Nov 2026). The console writes it when the
  visitor clicks the map; she says nothing into the record herself. She reads the record the others read.

### Her reasons to send someone to the WaterBots team (agent rule 13)

- **Gap, for the maintainer.** The repository gives her no reason yet.

## The map

- Two basin layers with a zoom swap: Level 4 at world view, Level 6 from zoom 5. Level 3 was tried and
  rejected.
- The basemap is CARTO Voyager with a Slate wash at 13%. The water-stress ramp uses calm brand blues and
  warm warnings; Driftwood is not used for the dry categories.

## Data licences

Two datasets, two separate attributions. One combined line satisfies neither.

- **HydroSHEDS / HydroBASINS** has a custom WWF licence, not Creative Commons. The full copyright
  statement from License Agreement Exhibit B is shown in a reasonably prominent way, with the product
  name filled in. Text only: WWF's name may appear in the attribution, but never a WWF logo or
  trademark. The scientific citations (Lehner & Grill 2013; Lehner, Verdin & Jarvis 2008) go in the
  README and any About page.
- **WRI Aqueduct 4.0** is CC-BY 4.0. It needs visible credit to World Resources Institute, with the
  suggested citation (Kuzma et al. 2023) in the README.
- **Derived values say they are derived.** Level 6 shows WRI's published figures. Level 4 is an
  area-weighted majority of its children and says so wherever it shows.
- **Basemap tiles** carry their provider's own credit (© OpenStreetMap contributors, © CARTO). The
  map's attribution control stays on.
