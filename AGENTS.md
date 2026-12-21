# Working on Lantern Lane

Lantern Lane is a cozy 3D browser game set in a twilight Paris, built with Three.js, Web Audio and plain JavaScript modules. Every model, texture, sound and song is generated in code. There are no asset files and no server. It ships two ways:

- **GitHub Pages:** every push to `main` builds the game and deploys it to https://tgsdevelopment.github.io/lantern-lane/.
- **Lantern Lane.html:** one self-contained file that plays offline with no network requests.

## Keep the roadmap up to date

[ROADMAP.md](ROADMAP.md) is the project's checklist and the source of the in-game roadmap. The game imports the file at build time and shows it on the Morris column on the Quai des Fleurs. Every change you make that a player could notice must update it in the same piece of work.

When you finish something on the roadmap:

1. Change its `- [ ]` to `- [x]`. Leave the wording as it is unless it no longer describes what you built.
2. Add a line at the top of **Recently added**: `- YYYY-MM-DD · What changed, written for players.` Use today's date, and keep the list newest first. The game shows the five newest.

When you build something that is not on the roadmap, add a **Recently added** line for it. If it belongs to a phase, also add it to that phase as a checked item.

When you plan new work, add unchecked items to the phase they belong to. Add a new `## Phase N · Name` section only when the work doesn't fit an existing one. Never renumber or reorder existing phases.

The game parses the file, so keep its shape:

- Section headings are exactly `## Recently added`, `## Phase N · Name` and `## Behind the scenes`.
- A phase may have one plain paragraph under its heading, then its checklist.
- Items are single lines: `- [ ] text` or `- [x] text`. Only `**bold**` formatting is supported in them.
- Recently added lines are single lines: `- YYYY-MM-DD · text`.
- **Behind the scenes** is for developer work, like tests and tooling. Players never see it, so it may mention files and code.

Write everything outside **Behind the scenes** for players: short, warm and concrete, with no file names, code or jargon. Look at the existing entries for the tone.

After editing the roadmap, run `npm test`. It opens the column in the game and checks that every phase and item shows up. The column updates on GitHub Pages with the next push. The standalone file updates when you run `npm run build`.

## Commands

| Command | What it does |
| --- | --- |
| `npm ci` | Install dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Build `dist/` and regenerate the standalone **Lantern Lane.html** |
| `npm run build:pages` | The GitHub Pages build, with relative asset paths. CI runs it. |
| `npm test` | Browser smoke test: movement, map, shops, conversations, the arcade, the roadmap column and the standalone file |
| `node test-life.mjs` | Economy, arcade payouts, decorating, moving and saves |
| `node test-story.mjs` | Story scenes, favors and Bubble Pop |
| `npm run screenshots` | Recapture the README images in `docs/screenshots/`. Add names, such as `npm run screenshots roadmap hero`, to capture only those. |

The tests need Chromium for Playwright: run `npx playwright install chromium` once.

## How to make changes

- **Test first:** run `npm test` and `node test-life.mjs` before committing. Report failures honestly, and don't weaken a test to make it pass.
- **Rebuild the standalone file:** after any change to `src/` or `ROADMAP.md`, run `npm run build` and commit **Lantern Lane.html**, so the offline copy matches the source. Never edit **Lantern Lane.html** or `dist/` by hand.
- **Commit in logical batches:** for example, the feature, then the README, then the rebuilt standalone file. Write plain commit messages that explain why. Do not add `Co-Authored-By` lines or other AI attribution.
- **Keep the git identity:** the repository's local user is the owner's GitHub no-reply address. Do not change it or commit with a personal email.
- **Refresh screenshots:** if a change alters what the README screenshots show, recapture the affected ones.

## Design language

- **Everything in code:** build geometry, textures, sound and music in code. Do not add image, audio, font or model files, or anything loaded from the network. The standalone file must keep working offline.
- **Look:** soft low-poly shapes in twilight pinks, lilacs and warm lamplight. Wrought iron is `#493854`, cream panels `#ffeeda`, ink `#50354b`, and pink accents like `#da6986`.
- **Type:** headings use Fraunces, everything else Nunito, both bundled through `@fontsource`.
- **French touches:** shop names, signs and greetings use small French touches like "Bienvenue", "SORTIE" and "Bientôt". Keep them light and easy to understand.
- **Cozy:** no timers, fail states or punishments. Rewards are gentle and progress is never lost.
- **Phones:** check new UI on a narrow screen. Sound must start from a tap and respect the Sound effects and Nature sounds switches.

## Where things live

- `src/main.js` runs the game loop, input, the camera and interactions.
- `src/world.js` lays out the town: streets, shops, NPCs and the roadmap column.
- `src/scenery.js` and `src/art.js` hold the reusable models and drawing helpers.
- `src/ui.js` and `src/journal.js` hold the HUD and dialogs. Styles are in `src/style.css`, `src/life.css` and `src/roadmap.css`.
- `src/roadmap.js` reads `ROADMAP.md` and draws the column's poster and the roadmap panel.
- `src/audio.js` holds the radio and pickup sounds. `src/sounds.js` holds the soundscape: footsteps, the bike, wind, the river, birds and voices.
- `src/progress.js` holds the economy, catalog and saves. Saves live in the browser's localStorage, so keep old saves loading when you add fields.
- `src/outfits.js` holds clothing, gifts and outfit changes. `src/clothes.js` builds the models and `src/fitting.js` runs the fitting room and wardrobe.
- `src/interiors.js`, `src/apartment.js` and `src/arcade.js` hold the shops, homes and arcade cabinets.

## Local setup notes

On the owner's Windows machine, the project lives on a drive that does not record file ownership, so git reports "dubious ownership". Run git as `git -c safe.directory=E:/personal/projects/explorer ...` rather than changing the global git config.
