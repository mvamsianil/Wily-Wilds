# Wily Wilds on Android: from here to Google Play

**Version:** 1.4.0 (code 10) · **App ID:** `com.wilywilds.game` · **Rules last checked:** 2026-12-23

## Where we are

**Progress: 13 of 62 steps (21%)**

`████░░░░░░░░░░░░░░░░`

**You are here:** the game is built and version 1.0.0 is on the test phone. Next is stage 3, playing it properly.

**What holds up the launch most:** the closed test, which needs 12 testers for 14 days in a row. Start looking for testers early.

| Stage | Done | Status |
|---|---|---|
| 1. Decide first | 1 of 5 | 🟡 Started |
| 2. Build the game | 7 of 7 | ✅ Done |
| 3. Test before release | 4 of 11 | 🟡 Started |
| 4. Signed release build | 0 of 6 | ⬜ Not started |
| 5. Privacy policy | 0 of 4 | ⬜ Not started |
| 6. Store page | 1 of 6 | 🟡 Started |
| 7. Google Play account | 0 of 4 | ⬜ Not started |
| 8. Forms in Play Console | 0 of 8 | ⬜ Not started |
| 9. Test through Google Play | 0 of 7 | ⬜ Not started |
| 10. Launch | 0 of 4 | ⬜ Not started |

**How to read the lists**
- `[x]` is done, `[ ]` is still to do.
- **You**: only the account owner can do it. **Dev**: work in this project.
- *(optional)* items don't block the launch and aren't counted in the progress.

---

## 1. Decide first

These are hard or impossible to change after the first upload.

- [ ] **You** Confirm the final name. "Wily Wilds" is still a working title. A web search on 2026-12-23 found no app with this name
- [ ] **You** Search for the name in Google Play, the App Store and your country's trademark database
- [ ] **You** Confirm the app ID `com.wilywilds.game`. It is **permanent** after the first upload
- [x] **You** Decide who the game is for: all ages, with easier hunts for players under 12 (2026-12-24). See the note below
- [ ] **You** Decide if it is free, paid or has ads. Version 1.0.0 is free with no ads or purchases. A free app can't be made paid later

> **Who is it for?** Cartoon animals appeal to children. Google can reject an app that says "13 and over" when its listing looks made for children, and it reviews [the declared age groups][audience]. If you include children under 13, the [Families rules][families] apply. That is easier for us than for most games, because this one has no ads, accounts, chat or data collection.
>
> **All ages includes children under 13, so the Families rules apply.** The game asks if the player is under 12 only to set the difficulty. The answer stays on the phone. Mention it in the privacy policy.
>
> **Feedback form (1.4.0):** it opens the player's own mail app, and only players aged 12 and over see it. The privacy policy must say what you do with those mails.

## 2. Build the game

- [x] **Dev** 15 places with 8 levels each: 120 levels and 120 creatures
- [x] **Dev** Creature AI, with levels getting harder from 1 to 8
- [x] **Dev** How to Play guide, trophies, stars and points
- [x] **Dev** Sound and vibration, with switches in the main menu and the pause menu
- [x] **Dev** Icon, including the layered version Android uses
- [x] **Dev** Progress is saved on the phone
- [x] **Dev** Targets Android 17 (API 37), newer than the Android 16 that Google Play [requires for new apps][target]

## 3. Test before release

**Automatic checks.** Run them before every release:

- [x] **Dev** Unit tests: creature AI, levels and difficulty (48 of 48)
- [x] **Dev** Gameplay in a real browser with taps and drags (36 of 36)
- [x] **Dev** Tour of all 15 places: no errors, memory stays level

**On a real phone:**

- [x] Version 1.0.0 installed on the Galaxy S24 FE
- [ ] **You** Play at least one level in every place
- [ ] **You** Check that it stays smooth, above all in the funfair and the space station
- [ ] **You** Try both switches, the pause menu, the back button, and a phone call or app switch during a hunt
- [ ] **You** Say which levels feel too easy, too hard or unfair
- [ ] **Dev** Fix what you find
- [ ] **Dev** Install the normal version and check that levels unlock one by one
- [ ] **Dev** Test on a tablet (emulator is fine)
- [ ] **Dev** Test on Android 8, the oldest supported version *(optional)*
- [ ] **Dev** Try a cheaper, slower phone *(optional)*

## 4. Signed release build

- [ ] **Dev** Create the signing key, stored outside the project folder
- [ ] **You** Keep a copy of the key and its password somewhere private, off this computer
- [ ] **Dev** Connect the key to the release build
- [ ] **Dev** Build the signed app bundle (`.aab`), the format Google Play takes
- [ ] **Dev** Install the signed release on a phone and play it. It is smaller and optimised, so it needs its own test
- [ ] **Dev** Make sure it is **not** the test version with every level open
- [ ] **Dev** Remove the internet permission if the game runs without it *(optional)*

## 5. Privacy policy

Google [requires one for every app][privacy], even if it collects nothing.

- [ ] **Dev** Write it: nothing is collected, progress stays on the phone and may be part of Android's own backup
- [ ] **You** Choose the contact email. It will be public
- [ ] **Dev** Put it on a public web page, such as this GitHub repository
- [ ] **Dev** Add a link inside the game

## 6. Store page

Sizes are from [Google's asset rules][assets].

- [x] **Dev** Icon, 512×512: `docs/store/icon-512.png`
- [ ] **Dev** Feature graphic, 1024×500
- [ ] **Dev** Phone screenshots: 4 to 8, landscape, 1920×1080
- [ ] **Dev** Tablet screenshots
- [ ] **Dev** Title (up to 30 characters), short description (80) and full description (4,000)
- [ ] **You** Approve the texts and pictures
- [ ] **You** Gameplay video on YouTube *(optional)*

## 7. Google Play account

One account covers all your games. If you open it for Arrow Escape first, this stage is done for both.

- [ ] **You** Open a [Play Console account][account]: 18 or older, one-time fee of US$25
- [ ] **You** Verify your identity. Google may ask for a government ID
- [ ] **You** Verify an Android device with the Play Console app
- [ ] **You** Create the app "Wily Wilds": game, free, default language

## 8. Forms in Play Console

Suggested answers for version 1.0.0. Check them again if you add ads, purchases or online features.

- [ ] **You** Privacy policy: enter the link
- [ ] **You** Data safety: no data collected, no data shared
- [ ] **You** Ads: no
- [ ] **You** App access: everything works without signing in
- [ ] **You** Content rating: answer truthfully that you fire sleep darts at cartoon animals. No blood, death, gambling or chat
- [ ] **You** Target audience: as decided in stage 1
- [ ] **You** Category (Game, then Action, Casual or Arcade), contact email and countries
- [ ] **You** Any other declarations Play Console lists

## 9. Test through Google Play

- [ ] **You** Upload the `.aab` to **internal testing** and install it from Google Play
- [ ] **You** Fix or accept what Google's pre-launch report shows
- [ ] **You** Find 15 to 18 testers. You need 12, and some will drop out
- [ ] **You** Start the **closed test** and send everyone the link
- [ ] **You** Keep at least 12 testers opted in for **14 days in a row**. Someone who leaves and comes back starts again
- [ ] **You** Ask them to really play, and note their feedback. Google asks about it
- [ ] **Dev** Fix what they report and upload updates

The 12 testers are [required for personal accounts][testing] opened after 13 November 2023.

## 10. Launch

- [ ] **You** Apply for production access. The review usually takes 7 days or less
- [ ] **You** Release to production, perhaps to a small share of players first
- [ ] **Dev** Tag the version in Git and keep the matching `.aab`
- [ ] **You** Check crashes and reviews during the first week

After the launch, **every update** needs a higher `versionCode` in `android/app/build.gradle`, the checks in stage 3 and a new signed bundle.

---

## How to start

**You need:** Node.js, JDK 21, the Android SDK, and Chrome for the gameplay checks. All are on this computer already.

**1. Set up** (once, in the project folder):

```
npm install
```

**2. Play in a browser:** `npm run dev`, then open http://localhost:5199

**3. Run the checks:**

```
npm test                 # creature AI, levels, difficulty
node tools/play.mjs      # plays the real game
node tools/tour.mjs      # visits all 15 places
```

**4. Build for a phone** (PowerShell):

```
$env:JAVA_HOME = "$env:USERPROFILE\.jdks\jbr-21.0.13.1"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
npm run android:test     # every level open, for testing only
# npm run android        # or the normal version
cd android
.\gradlew assembleDebug
```

The file is `android/app/build/outputs/apk/debug/app-debug.apk`.

**5. Install it:** turn on USB debugging on the phone, connect it and run `adb install -r <file>`.

**6. Build for Google Play** (after stage 4):

```
npm run android          # never android:test for a release
cd android
.\gradlew bundleRelease
```

## How long it takes

| Step | Time |
|---|---|
| Closed test | 14 days at least |
| Production review | Usually up to 7 days |
| Account and identity check | Varies, so start early |

Allow **at least 3 to 4 weeks** from the start of the closed test.

## Rules coming later

- By August 2027, Google Play is expected to require Android 17 (API 37). The game already targets it
- By April 2027, Google adds [quality rules for foldables][adaptive]. The requirements for games still need checking

[audience]: https://support.google.com/googleplay/android-developer/answer/9867159?hl=en
[families]: https://support.google.com/googleplay/android-developer/answer/9893335?hl=en
[target]: https://support.google.com/googleplay/android-developer/answer/11926878?hl=en
[privacy]: https://support.google.com/googleplay/android-developer/answer/10144311?hl=en
[assets]: https://support.google.com/googleplay/android-developer/answer/9866151?hl=en
[account]: https://support.google.com/googleplay/android-developer/answer/6112435?hl=en
[testing]: https://support.google.com/googleplay/android-developer/answer/14151465?hl=en
[adaptive]: https://developer.android.com/blog/posts/google-play-adaptive-quality-standards
