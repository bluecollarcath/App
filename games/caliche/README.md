# Caliche

A top-down open-world neo-western crime game set in a fictional West Texas border county in September 1983. You play Cal Rennick, a well driller who finds a crashed plane on the salt flats. Inside are $1.4 million and a calfskin ledger: twenty years of payoffs that name half the county. A patient hired killer called Lisle, "the Accountant", has been paid to close the book.

Open `index.html` in a browser. It's plain HTML5 canvas and JavaScript with no build step. All sound is synthesized with WebAudio.

## Controls
WASD walk/drive · Mouse aim · Click shoot · Shift run · R reload · 1/2/Q weapons · E talk/take/drive · F flashlight · H bandage · J journal · M map · Esc pause

## What's in it
- An 8,000 × 8,000 open county: the Rennick place, the salt flats, the town of Cuervo (sheriff, diner, store, bar, church, gas station), the Starlite Motor Court, Hollister Ranch, the Esperanza Mine, the Rio Grande, the Paso Viejo bridge and Santa Lucía across the river.
- A day/night cycle with dynamic lighting (flashlight, headlights, lit windows, streetlamps), dust storms, a drivable pickup with fuel, and radio broadcasts that change as the story moves.
- Branching dialogue, three interlude chapters, nine pieces of lore to find, and choices that carry through: Nora, Wes Pruitt, Inés and her father, the money.
- Heat: gunfire, paying with hundred-dollar bills and story events draw Lisle to you. He walks; he never runs.
- Five endings: *The Man Who Walked Away*, *The Weight of a Name*, *Across*, *Ash*, and *Paid in Full*.

Progress is checkpointed to localStorage at each story beat.

## Files
`js/util.js` math, noise, input · `js/audio.js` synth audio · `js/world.js` terrain, roads, buildings, collision · `js/entities.js` player, truck, AI, combat · `js/story.js` script, quests, endings · `js/main.js` loop, rendering, lighting, HUD, UI, saves
