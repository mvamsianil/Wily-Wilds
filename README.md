# Wily Wilds (working title)

A 2D hunting game for Android, and later iOS. A clever creature hides behind trees, cars or cookie jars.
It hears your darts, remembers where you shot and runs for new cover. It also gets tired, thirsty and hungry,
and that is when you catch it. Every catch becomes a trophy and earns points.

Nobody gets hurt: you fire sleep darts at cartoon creatures, and a caught creature floats off asleep in a bubble.

| | |
|---|---|
| ![Menu](docs/screenshots/menu.png) | ![Jungle](docs/screenshots/drink.png) |
| ![City](docs/screenshots/peek.png) | ![Football ground](docs/screenshots/football2.png) |

## How to play

| | |
|---|---|
| **Drag** | Look around |
| **Tap** | Fire a sleep dart |
| **Pebble** | Scares the creature out of its cover. Free, with a short wait between throws |
| **Lure** | A snack that tempts it into the open. One to three per hunt |

- The bars at the top left show how sleepy, tired, thirsty and hungry it is.
- Darts count for more while it rests or eats, and when they hit the head.
- It can't be caught while it drinks: darts bounce off. Fire when it walks away.
- It slowly shakes the sleep off, so follow up a hit.
- Never fire while it peeks out: it ducks and the dart is wasted.
- It gives no sign when it moves, and may turn back halfway. Watch the gaps between hiding places.
- Stars: one for the catch, one for having half your darts left, one for half the time.

## What's in it

4 places (jungle, city, kitchen, football ground), with 8 levels and 8 creatures each: 32 in all. All pictures and sounds are made by code, so there are no
asset licences to track. The fonts (Lilita One, Nunito) use the SIL Open Font License.

## Commands

```
npm install
npm run dev        # play in a browser: http://localhost:5199
npm test           # creature AI, levels and difficulty simulation
node tools/play.mjs    # plays the real game in Chrome with taps and drags
npm run shots      # screenshots of every screen, saved in shots/
node tools/icon.mjs    # redraws the app icons
npm run android    # build the game and copy it into the Android project
npm run android:test   # the same with every level open, for testers. Never upload this one
```

Android package (needs JDK 21, for example `JAVA_HOME=%USERPROFILE%\.jdks\jbr-21.0.13.1`):

```
npm run android
cd android
gradlew assembleDebug     # APK for testing on a phone
gradlew bundleRelease     # AAB for Google Play, needs a signing key first
```

## Where things are

| File | What it does |
|---|---|
| `src/game/brain.ts` | The creature's mind: hiding, fear, memory, needs |
| `src/game/data.ts` | Places, creatures, their character, levels, stars and points |
| `src/game/layout.ts` | Hiding places per theme and how a level is laid out |
| `src/art/` | Painters for creatures, props and backdrops |
| `src/scenes/hunt.ts`, `hud.ts`, `menus.ts` | The hunt, what is on screen during it, and all menus |

**To add a place** (classroom, court, office): add it to `ThemeId` and `THEMES` with eight creatures, list its
covers in `COVERS` and `OPEN`, and paint its props and backdrop. The AI, levels and trophies pick it up from there. The level
map and the trophy room scroll, so there is room for more. `MOVERS` is for something that drives past, like the bus.

## Before the first store release

- Choose the final name and app ID (`capacitor.config.ts` and `android/app`). The ID is permanent after the first upload.
- Create a signing key and keep it outside this folder.
- Privacy policy. The game stores progress on the phone only and collects nothing.
- iOS needs a Mac with Xcode: `npm install @capacitor/ios`, then `npx cap add ios`.
