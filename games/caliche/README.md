# Caliche

A third-person 3D open-world neo-western crime game set in a fictional West Texas border county in September 1983. You play Cal Rennick, a well driller who finds a crashed plane on the salt flats. Inside are $1.4 million and a calfskin ledger: twenty years of payoffs that name half the county. A patient hired killer called Lisle, "the Accountant", has been paid to close the book.

Open `index.html` in a browser (serve the folder over HTTP, e.g. `python3 -m http.server`). It's plain JavaScript with no build step; 3D rendering uses three.js r128 loaded from cdnjs. All sound is synthesized with WebAudio.

The camera sits over the right shoulder. Click the game to capture the mouse for looking; if the browser refuses pointer lock, moving the mouse still turns the camera, and the arrow keys work too.

## Controls
WASD walk/drive · Mouse look · Click shoot · Right-click aim close · Arrow keys turn camera · Shift run · R reload · 1/2/Q weapons · E talk/take/drive · F flashlight · H bandage · J journal · M map · Esc pause

## What's in it
- An 8,000 × 8,000 open county: the Rennick place, the salt flats, the town of Cuervo (sheriff, diner, store, bar, church, gas station), the Starlite Motor Court, Hollister Ranch, the Esperanza Mine, the Rio Grande, the Paso Viejo bridge and Santa Lucía across the river.
- Atmosphere first: a low, dark palette with dense dust haze, long sunset shadows, starfields and moonlight, film grain, vignette and letterbox. A day/night cycle with real-time lights and shadows (flashlight, headlights, lit windows, streetlamps, burning wreckage), dust storms, drifting tumbleweeds and circling vultures, a drivable pickup with fuel, and radio broadcasts that change as the story moves.
- Branching dialogue, three interlude chapters, nine pieces of lore to find, and choices that carry through: Nora, Wes Pruitt, Inés and her father, the money.
- Heat: gunfire, paying with hundred-dollar bills and story events draw Lisle to you. He walks; he never runs.
- Five endings: *The Man Who Walked Away*, *The Weight of a Name*, *Across*, *Ash*, and *Paid in Full*.

Progress is checkpointed to localStorage at each story beat.

## Files
`js/util.js` math, noise, input · `js/audio.js` synth audio · `js/world.js` terrain, roads, buildings, collision · `js/entities.js` player, truck, AI, combat · `js/story.js` script, quests, endings · `js/render3d.js` three.js scene: terrain, sky, buildings, characters, lights, third-person camera · `js/main.js` loop, aiming, HUD, UI, saves
