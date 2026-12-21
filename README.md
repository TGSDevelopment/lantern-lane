# Lantern Lane

A small, freely explorable Paris at twilight. Build a new life on the quay, one outing at a time.

## Play

Open **Lantern Lane.html** in a WebGL 2 capable browser like Chrome or Edge with hardware acceleration enabled. You can copy that single file to another computer. It includes the models, music, game code, and fonts. The first load may take a few seconds.

You start in a studio lent to you by your friend Inès. Press **B** to head outside. Walk or ride through spinning coins, wood bundles and pink cloth parcels. Each gold coin is worth three, and each bundle gives one material. Pickups return after 90 seconds. Tap the pink play button for music while you explore.

### Your first goal

Save 40 coins and send them to Inès through your journal, or talk to her on the quay. There is no deadline or rent. Inès will give you an original painting for your wall. You can play and decorate both before and after paying her back.

Open the **journal** to see your materials, goals and three rotating neighborhood tasks. Rewards go straight into your wallet. To give a flower, pick a camellia from a flower box or florist, then talk to a neighbor. For lanterns, look for a prompt at the railing in the middle of a bridge.

| Action | Keys or pointer |
| --- | --- |
| Move relative to the camera | WASD or arrow keys |
| Look around | Drag the view, or hold Q or F |
| Hop off, ride, or leave a building | B |
| Journal, tasks, wallet and destinations | J or the coin counter |
| Interact with the nearest person or place | E or click the prompt |
| Ring the bell | Space |
| Change explorer | C or the animal portrait |
| Map and quick travel | M or the round map |
| Radio | R or the station name |
| Put on or remove headphones | H |
| Settings and return to the starting street | Escape or the gear |
| Hide the controls for a scenic view | P or Settings. Tap the view or press P to restore them. |

On touchscreens use the lower-left stick, drag the scenery to turn, and tap the on-screen buttons. Moving also gets you up from a bench.

### Shopping and meeting neighbors

Walk into the center of a shop door, or tap the **Enter** prompt near it. The bike stays outside. Wander around, walk up to the counters and displays, and press **E** to browse. Walk across the **SORTIE** mat, use the nearby exit prompt, or press **B** to return to the street. The map also works indoors.

Visit a shop from the street or select **Shops** in the map or journal. Open **Décor shop** inside to see that shop’s two pieces. Some require materials as well as coins. Purchases are delivered and displayed automatically. Go home and select **Decorate** to store or swap pieces for free. Each of the eight spots fits one decoration. Your collection stays with you when you move.

After thanking Inès, open **Decorate** to move up to the harbor loft for 110 coins, 4 wood and 3 cloth. The star terrace costs another 240 coins, 8 wood and 6 cloth. Moves are permanent.

Approach a person or animal and select **Talk**. Ask about their story or a favorite place. If you pick a camellia from a flower box or the florist, you can offer it in conversation. Select **See you soon!** or press Escape to finish.

### Arcade Étoile

Choose **Arcade** on the map and go through the violet storefront. Approach a cabinet and press **E** or tap the prompt. Play as often as you like for free. Finish with a positive score to earn coins. Leaving mid-round forfeits that round’s reward.

- **Moon Hop** gives you 20 seconds to jump for stars. Press Space or tap the playfield.
- **Star Taxi** asks you to pick up three passengers and bring them to their flags. Tap adjacent streets or use the arrow keys. Fewer moves earn a higher score.
- **Berry Pop** gives you ten moves. Tap groups of matching fruits connected along their edges. Each group earns its size squared in points.

### Saves

Your browser automatically saves your wallet, task progress, payment, home, décor, high scores and character. Each visit starts back at your current home. Use the same browser profile and file path or web address to keep playing. Moving the HTML file, switching browsers, private browsing or clearing site data can separate or erase the save. Copying the game file alone does not transfer the save. There is no online account or cloud synchronization.

## Development

The game uses JavaScript modules, Three.js, Web Audio, and a small HTML and CSS interface. All geometry and the music are built in code. There is no server-side component.

- Run `npm ci` to install dependencies.
- Run `npm run dev` for the local development server.
- Run `npm run build` to refresh both the web build in `dist/` and the standalone **Lantern Lane.html** file.
- Run `npx playwright install chromium` if needed, then `npm test` for the browser smoke test. It checks the standalone file when present. Set the environment variable `SHOTS` to 1 to save screenshots in `checks/`.

Animal models live in `src/actors.js`, human models and conversations in `src/people.js`, and the shop layouts, residents and arcade cabinets in `src/interiors.js`. The town layout lives in `src/world.js`, the scenery and sky in `src/scenery.js` and `src/sky.js`, and the arrangements in `src/audio.js`. The offline build includes the licenses for Three.js, Nunito and Fraunces.

The economy and saves are in `src/progress.js`, street pickups in `src/finds.js`, housing in `src/apartment.js`, and the playable cabinets in `src/arcade.js`. Run `node test-life.mjs` to play through the cabinets, test the economy and reload the home.
