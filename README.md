# ember-dreadnought-flight-game

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/tululo12/ember-dreadnought-flight-game/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/tululo12/ember-dreadnought-flight-game/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**EMBER DREADNOUGHT — War Balloon of the Sunset Sea.** You captain a
colossal steampunk war balloon — crimson-and-cream striped envelope
filling the frame, brass gondola dreadnought slung beneath, twin
propellers and deck cannons — sailing a saturated orange-magenta sunset
over a teal sea of island silhouettes and a striped lighthouse. Thread
twelve giant golden rings, blast rival balloons with your cannons, and
ride out the violet storm wall where lightning guards the hoops. Clear
all twelve and the golden dawn breaks over the harbor.

Every pixel is drawn with canvas paths — no images, no libraries. Full
HUD: ring pips, score, combo, hull and steam meters.

Controls: WASD / arrow keys / mouse steer, Shift burns steam to boost,
Space fires the cannons, P pauses, M mutes, Enter starts.

## Run it

```sh
python3 -m http.server 8000
# then open http://localhost:8000/game/
```

The grader entrypoint copies `game/` and `screenshots/` to the output
directory and writes the make.fun dossier:

```sh
node main.ts
```

Screenshots are real renders of the game's own code (`game/?shot=cover`,
`?shot=play`, `?shot=storm`, `?shot=victory` — see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
