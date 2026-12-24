# Wily Wilds on Android: from here to Google Play

**Version:** 2.2.1 (code 18) · **App ID:** `com.wilywilds.game` · **Rules last checked:** 2026-12-23

## Where we are

**Progress: 36 of 69 steps (52%)**

`██████████░░░░░░░░░░`

**You are here:** version 2.2.1 has the real ad IDs and is signed, and Google's consent check passes. Real ads can only come after the launch, once Google has approved the AdMob account and the app. Next: play all places on the phone, and open the Play Console account.

**What holds up the launch most:** the closed test, which needs 12 testers for 14 days in a row. Start looking for testers early.

| Stage | Done | Status |
|---|---|---|
| 1. Decide first | 5 of 6 | 🟡 Started |
| 2. Build the game | 7 of 7 | ✅ Done |
| 3. Test before release | 6 of 11 | 🟡 Started |
| 4. Signed release build | 9 of 10 | 🟡 Started |
| 5. Privacy policy | 4 of 4 | ✅ Done |
| 6. Store page | 5 of 6 | 🟡 Started |
| 7. Google Play account | 0 of 4 | ⬜ Not started |
| 8. Forms in Play Console | 0 of 8 | ⬜ Not started |
| 9. Test through Google Play | 0 of 7 | ⬜ Not started |
| 10. Launch | 0 of 6 | ⬜ Not started |

**How to read the lists**
- `[x]` is done, `[ ]` is still to do.
- **You**: only the account owner can do it. **Dev**: work in this project.
- *(optional)* items don't block the launch and aren't counted in the progress.

---

## 1. Decide first

These are hard or impossible to change after the first upload.

- [x] **You** Confirm the final name: **Wily Wilds** (2026-12-24). A web search on 2026-12-23 found no app with this name
- [x] **Dev** Search for the name in Google Play and the App Store (2026-12-24): no app called Wily Wilds in either, and the app ID `com.wilywilds.game` isn't used on Google Play. Some casino pages call a slot feature "Wily Wilds"
- [ ] **You** Search for the name in the [official Indian trademark register][tmindia], classes 9, 28 and 41. It asks for a captcha and a one-time code. A first look on 2026-12-24 through [QuickCompany][tmcopy], an unofficial copy, found no "Wily Wilds". Closest: "Wily Frenzy" (class 41, registered, entertainment including virtual games), "Wily" (class 9, opposed, electronics) and "Mascot of Wily" (class 9, new application, mobile apps)
- [x] **You** Confirm the app ID: `com.wilywilds.game` (2026-12-24). It is **permanent** after the first upload
- [x] **You** Decide who the game is for: all ages (2026-12-24). See the note below
- [x] **You** Decide if it is free, paid or has ads: free with child-safe ads, and nothing to buy (2026-12-24). A free app can't be made paid later

> **Who is it for?** Cartoon animals appeal to children. Google can reject an app that says "13 and over" when its listing looks made for children, and it reviews [the declared age groups][audience]. If you include children under 13, the [Families rules][families] apply. This game has no accounts or chat, but since 2.2.0 it has ads.
>
> **All ages includes children under 13, so the Families rules apply.** The game asks once for an age group. The answer stays on the phone, and it only decides if the feedback button is shown. The privacy policy says so.
>
> **Ads (2.2.0):** Google AdMob, with every request marked as for a child: no personalized ads, only ads rated for everyone, and no advertising ID. Google demands [certified ad libraries][families] and ads that can be closed after 5 seconds. Ours, `play-services-ads` 25.6.0, is on the [list of certified libraries][certified], which asks for 19.0.0 or later (checked 2026-12-24). Google's newer "Next-Gen" library is not on it, so don't switch.
>
> **Feedback form (1.4.0):** it opens the player's own mail app, and only players aged 13 and over see it. The privacy policy says what you do with those mails.

## 2. Build the game

- [x] **Dev** 15 places with 8 levels each: 120 levels and 120 creatures
- [x] **Dev** Creature AI, with levels getting harder from 1 to 8
- [x] **Dev** How to Play guide, trophies, stars and points
- [x] **Dev** Sound and vibration, with switches in the settings and the pause menu
- [x] **Dev** Icon, including the layered version Android uses
- [x] **Dev** Progress is saved on the phone, separately for each of the four game modes
- [x] **Dev** Targets Android 17 (API 37), newer than the Android 16 that Google Play [requires for new apps][target]

## 3. Test before release

**Automatic checks.** Run them before every release:

- [x] **Dev** Unit tests: creature AI, levels and difficulty (58 of 58)
- [x] **Dev** Gameplay in a real browser with taps and drags (56 of 56)
- [x] **Dev** Tour of all 15 places: no errors, memory stays level

**On a real phone:**

- [x] Version 2.2.0 installed on the Galaxy S24 FE
- [ ] **You** Play at least one level in every place
- [ ] **You** Check that it stays smooth, above all in the funfair and the space station
- [ ] **You** Try both switches, the pause menu, the back button, and a phone call or app switch during a hunt
- [ ] **You** Say which levels feel too easy, too hard or unfair
- [ ] **Dev** Fix what you find
- [x] **Dev** Install the normal version and check that levels unlock one by one. In 2.1.0 only level 1 is open at the start, and the gameplay check covers the unlocking
- [x] **Dev** Test on a tablet: 10-inch emulator with Android 17. Fills the screen sideways, and shows bars when held upright
- [ ] **Dev** Test on Android 8, the oldest supported version *(optional)*
- [ ] **Dev** Try a cheaper, slower phone *(optional)*

## 4. Signed release build

- [x] **Dev** Create the signing key, stored outside the project folder: `.wilywilds` in your Windows user folder
- [x] **You** Keep a copy of the whole `.wilywilds` folder somewhere private, off this computer. It holds the key and its password. Never put it on GitHub or in a chat. Backed up on 2026-12-24
- [x] **Dev** Connect the key to the release build
- [x] **Dev** Build the signed app bundle (`.aab`), the format Google Play takes: `releases/WilyWilds-2.2.1.aab`
- [x] **Dev** Install the signed release on a phone and play it. Done with 2.2.0 on the Galaxy S24 FE (2026-12-24): no crashes, and test ads open and close. It is smaller and optimised, so it needs its own test. In the emulator it works: hunt, pause, switching apps, saved settings after a restart, and SEND in the feedback form opens the mail app. It can't replace the test version, or the other way round, without deleting the progress
- [x] **Dev** Make sure it is **not** the test version with every level open
- [x] **Dev** Internet permission: back since 2.2.0, only for ads. The game still runs without internet *(optional)*
- [x] **You** Open an [AdMob account][admob], add the game, and create two ad units: one interstitial, one rewarded (2026-12-24)
- [ ] **You** In AdMob, set the game as made for children, and limit ads to the rating G
- [x] **You** In AdMob, under Privacy & messaging, create and publish the message for European regulations for this game (2026-12-24). Without it Google's consent check fails and no ads come at all. With it, the check passes on the emulator
- [x] **Dev** Put the real IDs in `src/game/ads.ts` and `android/gradle.properties`, and build again (2.2.1). **Never tap real ads in your own game.** To try the ads, use the test build

## 5. Privacy policy

Google [requires one for every app][privacy], even if it collects nothing.

- [x] **Dev** Write it: `src/scenes/privacy.ts`
- [x] **You** Choose the contact email. It will be public (2026-12-24)
- [x] **Dev** Put the same text on a public web page, with the contact email: [docs/privacy-policy.md on GitHub][policy]. The repository must stay public for this
- [x] **Dev** Show it inside the game: settings, next to feedback

## 6. Store page

Sizes are from [Google's asset rules][assets].

- [x] **Dev** Icon, 512×512: `docs/store/icon-512.png`
- [x] **Dev** Feature graphic, 1024×500: `docs/store/feature-graphic.png`
- [x] **Dev** Phone screenshots: 8, landscape, 1920×1080
- [x] **Dev** Tablet screenshots: 4, landscape, 2560×1440
- [x] **Dev** Title (up to 30 characters), short description (80) and full description (4,000): `docs/store/listing.md`
- [ ] **You** Approve the texts and pictures
- [ ] **You** Gameplay video on YouTube *(optional)*

## 7. Google Play account

One account covers all your games. If you open it for Arrow Escape first, this stage is done for both.

- [ ] **You** Open a [Play Console account][account]: 18 or older, one-time fee of US$25
- [ ] **You** Verify your identity. Google may ask for a government ID
- [ ] **You** Verify an Android device with the Play Console app
- [ ] **You** Create the app "Wily Wilds": game, free, default language

## 8. Forms in Play Console

Suggested answers for version 2.2.0. Check them again if you add purchases or online features.

- [ ] **You** Privacy policy: enter the link
- [ ] **You** Data safety: the ad library collects and shares data, so "no data collected" is no longer true. Answer from [Google's own list][addata]: IP address (approximate location), app interactions, diagnostics, and device or other IDs, for advertising, analytics and fraud prevention, encrypted on the way. The advertising ID is switched off
- [ ] **You** Ads: yes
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
- [ ] **You** In AdMob, click **Link to app store** and choose Wily Wilds. Google then reviews the app. Until the account and the app are approved, no real ads come and the game runs without them. No update is needed afterwards
- [ ] **Both** If AdMob asks for it, put an `app-ads.txt` file on a website, and that website on the store page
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

**6. Build for Google Play.** Use the same two `$env:` lines as in step 4:

```
npm run android          # never android:test for a release
cd android
.\gradlew bundleRelease assembleRelease
```

The bundle for Google Play is `android/app/build/outputs/bundle/release/app-release.aab`, and the app for a phone is `android/app/build/outputs/apk/release/app-release.apk`. Both are signed with the key in the `.wilywilds` folder. Without that folder they stay unsigned.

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
[certified]: https://support.google.com/googleplay/android-developer/answer/12955712?hl=en
[admob]: https://admob.google.com
[addata]: https://developers.google.com/admob/android/privacy/play-data-disclosure
[target]: https://support.google.com/googleplay/android-developer/answer/11926878?hl=en
[policy]: https://github.com/mvamsianil/Wily-Wilds/blob/main/docs/privacy-policy.md
[tmindia]: https://tmrsearch.ipindia.gov.in/tmrpublicsearch/
[tmcopy]: https://www.quickcompany.in/trademarks?q=wily+wilds
[privacy]: https://support.google.com/googleplay/android-developer/answer/10144311?hl=en
[assets]: https://support.google.com/googleplay/android-developer/answer/9866151?hl=en
[account]: https://support.google.com/googleplay/android-developer/answer/6112435?hl=en
[testing]: https://support.google.com/googleplay/android-developer/answer/14151465?hl=en
[adaptive]: https://developer.android.com/blog/posts/google-play-adaptive-quality-standards
