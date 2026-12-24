# Wily Wilds

**Version:** v2.2.1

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
| **Lure** | A snack that tempts it into the open. One or two per hunt |

- The bars at the top left show how sleepy, tired, thirsty and hungry it is.
- Darts count for more while it catches its breath, and when they hit the head.
- It is protected while it drinks or eats, lures too: darts bounce off.
- It slowly shakes the sleep off, so follow up a hit.
- Never fire while it peeks out: it ducks and the dart is wasted.
- Fire at it while it peeks and it laughs, sticks out its tongue or waves at you.
- It picks up treasure such as a vase or a flower. Everything it carries slows it down, by 30% at most.
- It gives no sign when it moves, and may turn back halfway. Watch the gaps between hiding places.
- Help floats by now and then. Tap it to throw a stone at it: a clock adds 10 seconds, a snowflake slows the creature, darts add two, a moon keeps it sleepy. Two come per hunt at most, and not in the first 20 seconds unless darts run low.
- Stars: one for the catch, one for having half your darts left, one for half the time.
- When time or darts run out, an ad can give 15 more seconds or 3 more darts, once per hunt. Extra darts cost the star for darts, extra time the star for time. Trying again is always free.
- One ad also comes after every third finished hunt, and when all 8 creatures of a place are caught. Without internet there are no ads. There is nothing to buy with real money.
- Points buy upgrades: power, speed and focus, five levels each. They cost 5,000 to 25,000 points and add 5% each. Your rank never drops.
- Points also buy four more blasters, each with its own power, speed and accuracy. Upgrades work with all of them.
- Four game modes: easy, medium, difficult and hard. Each has its own stars and unlocked levels, while points, trophies, blasters and upgrades are shared. They change the darts, the time, the creature and how much help comes. Difficult pays 25% more points, hard 50%. Change it in the settings at any time.
- A level with three stars is done and can't be played again in the same mode.
- The gear in the main menu opens the settings: sound, vibration, mode, how to play, feedback, privacy policy, age and version.
- The game asks once for an age group and keeps it on the device. It doesn't change how hard the game is.

## What's in it

15 places with 8 levels and 8 creatures each: 120 levels in all. Jungle, city, kitchen, football ground, classroom, beach,
basketball court, farm, office, snowy village, supermarket, canyon, museum, funfair and space station. All pictures and sounds are made by code, so there are no
asset licences to track. The fonts (Lilita One, Nunito) use the SIL Open Font License.

## Commands

```
npm install
npm run dev        # play in a browser: http://localhost:5199
npm test           # creature AI, levels and difficulty simulation
node tools/play.mjs    # plays the real game in Chrome with taps and drags
npm run shots      # screenshots of every screen, saved in shots/
node tools/icon.mjs    # redraws the app icons
node tools/store.mjs   # pictures for the Google Play page, saved in docs/store
npm run android    # build the game and copy it into the Android project
npm run android:test   # the same with every level open, for testers. Never upload this one
```

**Feedback address:** create a file `.env.local` with the line `VITE_FEEDBACK_EMAIL=you@example.com` before you build. Git ignores the file, so the
address stays out of the repository. Without it the app has no feedback button. Players do see the address in their mail app.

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
| `src/places/` | One file per place, from the classroom on |
| `src/game/help.ts`, `upgrades.ts`, `blasters.ts` | Power-ups during a hunt, and what points can buy |
| `src/game/modes.ts` | The four game modes and the age groups |
| `src/game/ads.ts`, `AdsPlugin.java` | When ads come and what they give, and the link to Google AdMob. Every request is marked as for a child |
| `src/game/feedback.ts`, `src/scenes/feedback.ts` | The feedback form and the mail it writes |
| `src/art/` | Painters for creatures, props and backdrops |
| `src/scenes/hunt.ts`, `hud.ts`, `menus.ts`, `extras.ts` | The hunt, what is on screen during it, all menus, and the settings, age, mode, upgrade and blaster screens |

**To add a place**: write one file like `src/places/beach.ts` with its creatures, hiding places, painters and backdrop, and list it in
`src/places/index.ts`. The AI, levels, map and trophies pick it up from there. The first four places are older and live in `data.ts`,
`layout.ts`, `props.ts` and `backdrops.ts`.

## Before the first store release

- Since 2.2.1 the release shows real ads. The AdMob IDs are in `src/game/ads.ts` (two ad units) and `android/gradle.properties` (`admobAppId`). Never tap real ads in your own game. `npm run dev` has no ads, and `npm run android:test` shows Google's test ads.
- The signing key is in the `.wilywilds` folder in the Windows user folder, with a private backup. Release builds use it, and it must never be in this repository.
- Enter the link to the public privacy policy (`docs/privacy-policy.md`) in Play Console. Update the page together with `src/scenes/privacy.ts` whenever the game stores or sends something new.
- iOS needs a Mac with Xcode: `npm install @capacitor/ios`, then `npx cap add ios`.
