# Wily Wilds on iPhone and iPad: from here to the App Store

**Version:** 2.2.0 on Android, no Apple version yet · **Test device:** iPad 9th generation · **Rules last checked:** 2026-12-23

## Where we are

**Progress: 5 of 47 steps (11%)**

`██░░░░░░░░░░░░░░░░░░`

**You are here:** the game itself is finished and will be shared with Android, but it has never run on an Apple device. Next is stage 2, playing it on the iPad in Safari. That is free.

**What holds us up most:** the iPad's screen shape. The game fills wide phone screens only, and Apple no longer lets an iPad app insist on one shape.

| Stage | Done | Status |
|---|---|---|
| 1. Decide first | 3 of 4 | 🟡 Started |
| 2. Play it on the iPad in Safari | 1 of 7 | 🟡 Started |
| 3. Apple Developer account | 0 of 4 | ⬜ Not started |
| 4. Make the Apple version | 0 of 6 | ⬜ Not started |
| 5. Build and sign in the cloud | 0 of 4 | ⬜ Not started |
| 6. Test before release | 1 of 6 | 🟡 Started |
| 7. Store page | 0 of 6 | ⬜ Not started |
| 8. Forms in App Store Connect | 0 of 5 | ⬜ Not started |
| 9. Launch | 0 of 5 | ⬜ Not started |

**How to read the lists**
- `[x]` is done, `[ ]` is still to do.
- **You**: only the account owner can do it. **Dev**: work in this project.
- *(optional)* items don't block the launch and aren't counted in the progress.

---

## No Mac? That's fine

Apple apps can only be built on a Mac. We would use a **cloud Mac from GitHub** instead of buying one:

- Standard GitHub machines are [free for public repositories][ghbilling], and Wily-Wilds is public. If you make it private, Mac time uses up your free minutes about 10 times faster
- GitHub offers machines with [Xcode 27][ghxcode], which our app framework, Capacitor 9, [requires][capacitor]
- The finished app goes to **TestFlight**, Apple's test app, and you install it from there on the iPad

## 1. Decide first

- [x] **You** Confirm the final name: **Wily Wilds**, the same as on Android (2026-12-24)
- [x] **You** Confirm the bundle ID: `com.wilywilds.game`, the same as on Android (2026-12-24). It can't be changed after the first upload
- [ ] **You** iPad only, or iPhone and iPad? Suggested: both, since the game already suits phones
- [x] **You** Decide who the game is for: all ages, the same answer as on Android (2026-12-24)

## 2. Play it on the iPad in Safari

Free, and no Apple account needed. The iPad and this computer must be on the same Wi-Fi.

- [x] **Dev** The game runs in a browser
- [ ] **Dev** Fill the iPad's 4:3 screen without bars: scenes, menus, trophies and guide
- [ ] **Dev** Hide the vibration switch on devices that can't vibrate, such as iPads
- [ ] **Dev** Check that sound starts after the first tap, as Safari demands
- [ ] **You** Open the game on the iPad (see "How to start" below)
- [ ] **You** Check the speed, the sound, and how dragging and tapping feel
- [ ] **Dev** Fix what you find

**Don't pay Apple until this stage is finished and you like how it plays.**

## 3. Apple Developer account

- [ ] **You** Turn on two-factor authentication for your Apple Account
- [ ] **You** [Join the Apple Developer Program][enroll] as an individual: US$99 **every year**, adults only. Use your legal name and your own credit card, or it takes longer
- [ ] **You** Accept the agreements in App Store Connect
- [ ] **You** Know that your **legal name appears as the seller** in the App Store

## 4. Make the Apple version

- [ ] **Dev** Add the iOS project (`npm install @capacitor/ios`, then `npx cap add ios`). It will need iOS or iPadOS 16 or newer
- [ ] **Dev** Icon at 1024×1024 without transparency, and a launch screen
- [ ] **Dev** Handle any window size and upright use on the iPad. With the current Apple tools, [an app can't block resizing][resize], so the game must adapt or ask the player to turn the iPad
- [ ] **Dev** Keep buttons clear of the notch, rounded corners and home bar
- [ ] **Dev** Add the [privacy manifest][manifest], which lists why the app stores data on the device
- [ ] **Dev** Declare that the app uses no special encryption, so Apple doesn't ask at every upload

## 5. Build and sign in the cloud

- [ ] **Dev** Write the GitHub build that runs the tests and makes the app
- [ ] **You** Register the bundle ID and create the app in App Store Connect
- [ ] **You** Create an App Store Connect API key and store it in the repository's **GitHub Secrets**. Never put it in a file or a chat
- [ ] **Dev** Sign the build and upload it to TestFlight automatically

## 6. Test before release

- [x] **Dev** Shared checks pass: 58 unit tests, 56 gameplay checks and the tour of 15 places
- [ ] **Dev** Try it in Apple's simulators: small iPhone, large iPhone, iPad
- [ ] **You** Install it on the iPad 9 through TestFlight, as an internal tester. This needs no Apple review
- [ ] **You** Play every place. Check speed, sound, saved progress and switching between apps
- [ ] **You** Try it on an iPhone, your own or a friend's
- [ ] **Dev** Fix what you find
- [ ] **You** Invite outside testers, up to 10,000. Apple reviews the first build *(optional)*

There is no rule about 12 testers or 14 days here. Each TestFlight build [stops working after 90 days][testflight].

## 7. Store page

- [ ] **Dev** iPad screenshots, 13-inch, landscape: 2752×2064
- [ ] **Dev** iPhone screenshots, landscape: 2796×1290. Apple's own pages disagree on which iPhone size is required, so check in App Store Connect
- [ ] **Dev** Name and subtitle (30 characters each), description, keywords (100 characters)
- [ ] **Dev** Privacy policy on a public page. The Android version needs the same one. It is already [inside the game][review], in the settings
- [ ] **Dev** Support page that players can open
- [ ] **You** Approve the texts and pictures
- [ ] **Dev** Short preview video *(optional)*

Screenshot sizes are in [Apple's list][shots].

## 8. Forms in App Store Connect

- [ ] **You** App privacy: decide first if the Apple version gets ads. With ads, Google's library collects data and it must be declared
- [ ] **You** [Age rating][age] questions: cartoon violence with sleep darts, nothing realistic. Apple works out the rating from your answers
- [ ] **You** [Trader status][trader] for the European Union. Without it the game can't be sold there. Traders must show their address and contact details publicly
- [ ] **You** Price (free), countries and category (Games)
- [ ] **You** Leave the "Kids" category off unless you want its stricter rules

## 9. Launch

- [ ] **Dev** Write notes for the reviewer: how to play, no sign-in needed
- [ ] **You** Submit for review
- [ ] **Dev** Answer or fix anything the reviewer raises
- [ ] **You** Release, by hand or automatically after approval
- [ ] **You** Check crashes and reviews during the first week

> **Biggest review risk:** [guideline 4.2][review] rejects apps that are little more than a repackaged website. Ours is a full game that works offline, so it should be fine, but the reviewer notes should say so.

---

## How to start

**Today, on the iPad, without an Apple account:**

1. On this computer, open the project folder and run `npm run dev`
2. Note the address after **Network**, for example `http://192.168.1.20:5199`
3. If Windows asks, allow access on **private networks**
4. On the iPad, on the same Wi-Fi, open that address in Safari
5. Hold the iPad sideways

Until stage 2 is done, expect empty bars above and below the game.

**Later:** each upload to GitHub can build the app in the cloud and send it to TestFlight. That is set up in stage 5.

## Costs

| What | Price |
|---|---|
| Playing in Safari | Free |
| Cloud Mac, while the repository is public | Free |
| Apple Developer Program | US$99 a year |
| Mac | Not needed |

If you stop paying Apple, the game leaves the App Store. Google's US$25 is paid only once.

## Rules to keep an eye on

- From April 2027, uploads must be [built with the iOS 27 tools][sdk]. Capacitor 9 already needs them, so we'd meet this from the start
- Reports disagree on whether the iPad 9 gets iPadOS 27. It doesn't matter for this game, which will run on iPadOS 16 and newer

[ghbilling]: https://docs.github.com/en/actions/concepts/billing-and-usage
[ghxcode]: https://github.blog/changelog/2026-10-15-xcode-27-runner-image-generally-available/
[capacitor]: https://capacitorjs.com/docs/getting-started/environment-setup
[enroll]: https://developer.apple.com/programs/enroll/
[resize]: https://developer.apple.com/documentation/technotes/tn3192-migrating-your-app-from-the-deprecated-uirequiresfullscreen-key
[manifest]: https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api
[testflight]: https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/
[review]: https://developer.apple.com/app-store/review/guidelines/
[shots]: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/
[age]: https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/
[trader]: https://developer.apple.com/news/upcoming-requirements/?id=10162024a
[sdk]: https://developer.apple.com/app-store/submitting/
