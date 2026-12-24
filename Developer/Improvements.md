# Wily Wilds: how to make it better than other shooting games

**Game version:** 2.2.0 · **Last updated:** 2026-12-24 · **First written for:** version 1.0.1

## Where we stand in 2.2.0

| | Done | Still open |
|---|---|---|
| Problems (section 3) | P1, P2, P4 | P3, P5, P6 |
| Ideas (section 4) | A1, A3, A5. In another form: A4, C3, D3 | A2, B1 to B6, C1, C2, C4, D1, D2, D4 |
| Discussion (section 7) | Questions 1 and 4 | Questions 2, 3, 5 and the new ones |

**Suggested next:** A2 (a tip after a loss) and D1 (slow motion on the final dart). Both are small and are what is left of step 1.

## In short (findings from 1.0.1)

1. **What makes us different is the creature.** It hides, remembers, tires and gets thirsty. Most shooting games test aim. Ours tests patience and reading an animal. Build on that instead of adding more weapons.
2. **The game doesn't teach its own secret.** In our simulation, a hunter who never shoots at a running creature wins almost every hunt. One who does loses most of the later ones. Nothing in the game says so.
3. **120 levels play too much alike.** The pictures and numbers change, but the rules hardly do. Reviewers fault other games in this genre for the same thing.
4. **Do first:** fix the result screen, teach patience, then give each hunt its own goal.

---

## 1. How we compare

| Game | What it does well | What reviewers fault | What we can learn |
|---|---|---|---|
| **Duck Hunt** | Understood in seconds. The laughing dog makes a miss memorable | [Repetitive, same background all the way][duck] | Give the creature a personality when you miss |
| **Deer Hunter** (mobile) | Short missions, lots of them | [Pressure to pay, even for energy to replay a level][deerreload] | Never make the player wait or pay to play |
| **Hitman: Sniper** | One map stays interesting because [the goals keep changing][hitgood] | [The same place and people get old][hitbad] | Goals per hunt add replay without new art |
| **New Pokémon Snap** | [Collecting what each creature does, from common to rare][snap] | [Repeated trips through the same places][snapbad] | Collect what a creature *does*, not only that you caught it |
| **theHunter: Call of the Wild** | [Animals with places to eat, drink and sleep][hunter] | Players [explain its hidden rules to each other][pressure] | Our idea in simple form. Keep the rules visible |
| **Angry Birds** | Stars worth replaying for. Rovio spends [more time tuning ratings than building the level][birds] | | Tune the stars per level, not with one rule for all |

**Where we are already ahead:** a creature with needs and a memory, no blood, nothing to buy, no waiting, works offline, and 120 different characters.

**Where we are behind:** variety between levels, reasons to replay, feedback after a hunt, and anything to work towards besides stars.

## 2. What we measured

### In version 1.0.1

A simulated hunter played all 120 levels, 200 times each, in two styles. Both have the same aim. The patient one also throws pebbles more often, which explains part of the difference. Results are averages over the 15 places.

| Level in a place | Shoots at anything: catches | Never shoots a runner: catches | Never shoots a runner: 3 stars |
|---|---|---|---|
| 1 | 71% | 99.8% | 51% |
| 3 | 51% | 99.7% | 37% |
| 5 | 36% | 99% | 28% |
| 7 | 19% | 97% | 17% |
| 8 (legendary) | 20% | 96% | 18% |

**What this tells us**

- **Patience matters more than aim.** The later levels feel very hard mainly if you shoot while it runs.
- **Too much patience fails too.** Waiting only for the moments when it is out of breath caught just 19% of legendaries, because time ran out. Shooting while it *walks* is the key.
- **3 stars get rare at the end.** Lowering the limit from 50% to 40% of darts and time raises level 8 from 18% to 42%.
- **For a careful player the catch itself may be too safe**, so the challenge has to come from goals and new behaviour.

> **Limits:** the simulated hunter always knows what the creature is doing and never has to search for it, so real players will do worse. Trust the comparison, not the exact numbers. Real testers should confirm it.

### Version 2.0.1 compared with 1.0.1

The same simulated hunter played all 120 levels again on 2026-12-24, 200 hunts for each level and style. Medium is the normal game, so it is the fair comparison. A new run of 1.0.1 gave the same numbers as the table above.

| Level in a place | Shoots at anything: catches | Never shoots a runner: catches | Never shoots a runner: 3 stars |
|---|---|---|---|
| 1 | 71% → **77%** | 99.8% → **99.9%** | 51% → **62%** |
| 2 | 53% → **66%** | 99.5% → **99.6%** | 37% → **51%** |
| 3 | 51% → **60%** | 99.7% → **99.8%** | 37% → **48%** |
| 4 | 44% → **51%** | 99.4% → **99.7%** | 37% → **47%** |
| 5 | 36% → **44%** | 99% → **99.8%** | 28% → **42%** |
| 6 | 27% → **34%** | 99% → **99.5%** | 26% → **36%** |
| 7 | 19% → **25%** | 97% → **99.2%** | 17% → **26%** |
| 8 (legendary) | 20% → **27%** | 96% → **99.5%** | 18% → **31%** |
| **All 120** | 40% → **48%** | 99% → **99.6%** | 31% → **43%** |

**All four modes in 2.0.1**

| | Easy | Medium | Difficult | Hard |
|---|---|---|---|---|
| Shoots at anything: catches, all levels | 71% | 48% | 29% | 9% |
| Shoots at anything: catches, level 8 | 50% | 27% | 10% | 1% |
| Never shoots a runner: catches, all levels | 99.9% | 99.6% | 98% | 88% |
| Never shoots a runner: catches, level 8 | 100% | 99.5% | 95% | 75% |
| Never shoots a runner: 3 stars, all levels | 89% | 43% | 27% | 13% |
| Never shoots a runner: 3 stars, level 8 | 84% | 31% | 13% | 3% |

**What this tells us**

- **The normal game got a little easier.** With the same play, 3 stars come more often on 110 of the 120 levels (by 5 points or more) and less often on none. The reason is the **treasure**, which slows the creatures down. Without it, 2.0.1 gives exactly the results of 1.0.1.
- **Patience still decides.** Shooting at anything loses about half of all hunts in medium, always because the darts run out and never the time.
- **The modes are clearly apart,** and every level can be caught in every mode. Hard is a real step: a careful hunter loses 1 hunt in 8.
- **A few levels stand out in hard mode.** King Truffle was caught in 42% of the hunts, Champion Lion in 52% and Sun Jaguar in 60%. Not one of 200 hunts brought 3 stars for King Truffle, Science Skunk or Polar Puff.

> **Not included:** flying help, upgrades and better blasters, and teasing, because this hunter never fires at a creature that peeks out. The first three make 2.0.1 easier than shown here, except that help never comes in hard mode.

## 3. Problems found in version 1.0.1

| # | Problem | Where | Status |
|---|---|---|---|
| P1 | **The result screen can credit the wrong star.** Stars light up from left to right by number, above the words "Caught · Half the darts left · Half the time left". If you were quick but used many darts, the *darts* star lights up | `src/scenes/hud.ts`, `result()` | ✅ Fixed in 1.2.0 |
| P2 | **No retry after a catch.** You get NEXT and MAP, so going for 3 stars takes a detour through the map | `src/scenes/hud.ts`, `result()` | ✅ Fixed in 1.2.0 |
| P3 | **Losing teaches little.** You see the reason and the creature's note, not what went wrong | `src/scenes/hud.ts`, `result()` | Open |
| P4 | **Nothing says "don't shoot while it runs".** The guide doesn't mention ducking while it peeks either | `src/scenes/guide.ts` | ✅ Fixed in 1.1.0 |
| P5 | **Legendaries are only stronger, not different.** They use the same behaviour with higher numbers | `src/game/brain.ts` | Open |
| P6 | **A level always has the same layout**, so replays differ only in what the creature does | `src/game/layout.ts` | Open. Since 1.1.0 treasure adds some variety |

## 4. Ideas

**Effort:** S = small change, M = a feature, L = a large piece of work. **Value** is my judgement.

### A. Teach and reward patience

| # | Idea | Effort | Value | Status |
|---|---|---|---|---|
| A1 | Light the star that was really earned, and add RETRY after a catch (P1, P2) | S | High | ✅ 1.2.0 |
| A2 | A tip after a loss based on what happened: "6 of your 9 darts were fired while it was running" | S | High | Open |
| A3 | Add "Wait until it walks" and "It ducks when it peeks" to the guide and first hunts | S | High | ✅ 1.1.0, in the guide |
| A4 | Easier star limits for later levels, for example 40% | S | Medium | ✅ 1.5.0, easy mode only |
| A5 | The creature teases you after a miss: sticks out its tongue, waves from behind the bush | M | High | ✅ 1.1.0 |

### B. Make levels play differently

| # | Idea | Effort | Value | Status |
|---|---|---|---|---|
| B1 | **A goal per hunt** as an extra badge: "no pebbles", "only head hits", "catch it at the water", "3 hits in a row" | M | High | Open |
| B2 | **One trick for each legendary.** Sun Jaguar pretends to be tired, Neon Fox leaves a decoy, King Truffle steals your lure | L | High | Open |
| B3 | **One rule for each place.** Snow shows footprints, space has slow floating jumps, the funfair has mirrors | L | High | Open |
| B4 | Two creatures at once: catch the right one | M | Medium | Open |
| B5 | New layout on a replay, once you have caught it | S | Medium | Open |
| B6 | Night or weather versions of places | M | Medium | Open |

### C. Reasons to come back

| # | Idea | Effort | Value | Status |
|---|---|---|---|---|
| C1 | **Field journal:** tick off what you have seen each creature do, such as drink, dodge, fall for a lure | M | High | Open |
| C2 | **Hunt of the day:** one creature with a special rule, the same for everyone, made from the date. Needs no internet | M | High | Open |
| C3 | Spend points on looks: dart colours, blaster skins, lure snacks. No extra power, no real money | M | Medium | ✅ 1.2.0 and 1.3.0, but for power, not looks |
| C4 | A trophy room you can arrange | L | Low | Open |

### D. Feel and comfort

| # | Idea | Effort | Value | Status |
|---|---|---|---|---|
| D1 | Slow motion and a small zoom on the final dart | S | High | Open |
| D2 | A sound per creature, so you can learn to listen for it | M | Medium | Open |
| D3 | Relaxed mode without a clock, for young or new players | S | Medium | Replaced by easy mode, 1.5.0 |
| D4 | Colour-blind check for the bars, bigger text option | S | Medium | Open |

## 5. What I would leave out

- **Energy, waiting times and paid boosts.** A reviewer of Deer Hunter Reloaded faulted exactly this
- **Loot boxes.** Ads were on this list too, until 2.2.0. They bring [extra rules][families] because children play, so ours are child-safe and never personalized
- **Realistic guns or blood.** The gentle style is one of our strengths
- **Online play and accounts.** Large effort, and it ends the simple privacy story
- **More places for now.** 15 is plenty. Making them play differently is worth more

## 6. Suggested order

| Step | What | Why | Status |
|---|---|---|---|
| 1 | A1, A2, A3, D1 | Small, and they fix what players meet first. Good to have before the closed test | A1 and A3 done, A2 and D1 open |
| 2 | B1, then C1 | Give all 120 levels new life without new art | Open |
| 3 | B2 for two or three legendaries | See if special tricks are fun before making 15 | Open |
| 4 | C2, B3 | Reasons to return, best after launch with real feedback | Open |

Built outside this order, from your own ideas: treasure, flying help, upgrades, blasters, game modes, settings and progress for each mode.

## 7. Let's discuss

| # | Question | Answer |
|---|---|---|
| 1 | **Who is it for?** Children, families or older players? | ✅ All ages. Since 1.5.0 the player picks how hard it is: easy, medium, difficult or hard |
| 2 | **Which matters more:** a harder catch, or an easy catch with hard extra goals? | Partly answered: the modes make the catch itself harder or easier. Open: do you also want goals per hunt (B1)? I still suggest it |
| 3 | **Which legendary trick** in B2 sounds the most fun? Any of your own? | Open |
| 4 | **Build before or after launch?** I suggested only step 1 before the closed test | ✅ Before. Versions 1.1.0 to 2.0.0 went well beyond step 1 |
| 5 | **When you played,** did you lose more often because the darts ran out or the time? | Open. You said the last levels are very hard to get 3 stars on. In the simulation nearly all losses come from the darts. The game still doesn't save lost hunts |

**New since then**

| # | Question | Why it matters |
|---|---|---|
| 6 | **Should catching a creature again pay a small reward,** such as 10% of the score? | All blasters and upgrades cost 303,000 points together, and since 2.0.0 a level closes at three stars, so points are harder to collect |
| 7 | **Free at launch, with points for sale later?** | ✅ Free, with ads and nothing to buy. Decided for 2.2.0 |
| 8 | **Should the feedback mail include the age group?** | It stays on the phone, so today you can't see who plays |

### Decisions

| Date | Idea | Decision |
|---|---|---|
| 2026-12-24 | A5 The creature teases you | Built in 1.1.0: it laughs, sticks out its tongue or waves, one at random |
| 2026-12-24 | New: treasure it collects | Built in 1.1.0: one to three things per level, each slows it down |
| 2026-12-24 | A3 Teach patience | Built in 1.1.0, in the guide |
| 2026-12-24 | New: power-ups you hit with a stone | Built in 1.2.0: time, ice, darts, moon |
| 2026-12-24 | C3 Spend points | Built in 1.2.0, but for stronger darts instead of looks: power, speed, focus |
| 2026-12-24 | A1 Right star, and RETRY | Built in 1.2.0 |
| 2026-12-24 | Who is it for? | All ages. Under 12 gets easier hunts, built in 1.2.0. This replaces D3 |
| 2026-12-24 | Age | Changed in 1.3.0: asked only once, then shown in the main menu |
| 2026-12-24 | Power-ups came too often | Changed in 1.3.0: two per hunt instead of three, with a longer wait |
| 2026-12-24 | New: blasters | Built in 1.3.0: five, with their own power, speed and accuracy |
| 2026-12-24 | New: version and feedback | Built in 1.4.0. Feedback opens the player's mail app |
| 2026-12-24 | New: game modes | Built in 1.5.0: easy, medium, difficult, hard. They replace the easier hunts for players under 12 |
| 2026-12-24 | Age | Changed in 1.5.0: six groups, asked once, kept on the phone |
| 2026-12-24 | A4 Easier star limits | Built in 1.5.0 for easy mode only: 40% instead of half |
| 2026-12-24 | New: settings | Built in 2.0.0. The home page keeps only hunting, trophies, blasters, upgrades and the developer's name |
| 2026-12-24 | New: privacy policy | Built in 2.0.0, in the settings. Google also needs the same text on a public web page |
| 2026-12-24 | New: progress for each mode | Built in 2.0.0. Three stars finish a level in that mode |
| 2026-12-24 | Name and app ID | Final: **Wily Wilds**, `com.wilywilds.game` |
| 2026-12-24 | New: buy points with real money | **Later.** Needs Google Play's payment system, and a check of the Families rules, the privacy policy and the store forms. The game could no longer say "no purchases". **Dropped the same day:** nothing is for sale |
| 2026-12-24 | New: ads | Built in 2.2.0: one after every third hunt and after each finished place, never during a hunt. Child-safe, not personalized, none without internet |
| 2026-12-24 | New: help from an ad | Built in 2.2.0: 15 seconds or 3 darts, once per hunt. The star for it is lost |

---

**About the sources:** the comparison uses reviews and articles found by web search on 2026-12-24. I checked the linked passages, not every full article, and haven't played these games. Several reviews are about older versions.

[duck]: https://www.freezenet.ca/?p=997
[deerreload]: https://www.pocketgamer.com/deer-hunter-reloaded/review
[hitgood]: https://huffingtonpost.co.uk/entry/hitman-sniper-is-a-masterclass-in-infinite-replayability_uk_5af560a5e4b032b10bf98e01
[hitbad]: https://blog.gsmarena.com/hitman-sniper-ios-android-game-review/
[snap]: https://www.rpgfan.com/review/new-pokemon-snap/
[snapbad]: https://gameinformer.com/review/new-pokemon-snap/new-pokemon-snap-review-photographic-memory
[hunter]: https://www.gamedeveloper.com/design/thehunter-call-of-the-wild-designing-believable-simulated-animal-ai
[pressure]: https://steamcommunity.com/app/518790/discussions/0/2530372519571058078
[birds]: https://www.pocketgamer.com/angry-birds/exclusive-the-making-of-an-angry-birds-level/
[families]: https://support.google.com/googleplay/android-developer/answer/9893335?hl=en
