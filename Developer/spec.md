# Wily Wilds: how we commit

These rules apply to every commit in this project, whoever makes it.

## The rules

1. **Every commit gets a new version**, even if only documents changed.
2. **One commit per version.** Finish and check a version, then commit all of it together.
3. **No commit with a failing check.** Fix it first.
4. **No secrets and no personal data** in the repository. See [Must check](#must-check-before-every-commit).
5. **Commit and push only when the owner says so.** An OK to install on the phone is not an OK to commit.
6. **Work on `main`** and push to `origin/main`. Never force-push or rewrite pushed commits without a clear yes and a backup.

## Which version number

The number is `MAJOR.MINOR.PATCH`. The biggest change in the commit decides.

| Part | When | Example |
|---|---|---|
| **PATCH** | Fixes, small corrections, documents | 2.0.0 → 2.0.1 |
| **MINOR** | New features, and progress carries on as before | 2.0.1 → 2.1.0 |
| **MAJOR** | A big change to how the game works or how progress is kept | 2.1.0 → 3.0.0 |

A higher part sets the ones after it back to 0.

**`versionCode`** is Android's own counter. Raise it by 1 for every new version, and for every new build that goes on a phone or to Google Play. It never goes down.

### Where the version stands

| File | What to change |
|---|---|
| `package.json`, `package-lock.json` | Both at once: `npm version 2.1.0 --no-git-tag-version` |
| `android/app/build.gradle` | `versionName` and `versionCode` |
| `README.md` | Version at the top |
| `Developer/ForAndroid.md` | Version and code at the top |
| `Developer/ForApple.md` | Version at the top |
| `Developer/Improvements.md` | Game version and date at the top, and the heading "Where we stand in" |

The game reads its version from `package.json`, so the settings screen needs no change. Leave old numbers in the history alone, such as "Built in 1.5.0".

## Must check before every commit

**Always**

- [ ] The version is new, and the same in all the files above
- [ ] `git status` shows only files that belong to this version
- [ ] No secrets: `.env.local`, signing keys (`.jks`, `.keystore`), passwords
- [ ] The contact email address is only in `docs/privacy-policy.md` and `docs/store/listing.md`, where it is meant to be public. The game takes it from `.env.local`
- [ ] `Developer/build` is not in the commit. It holds the private record of our conversations
- [ ] No app packages or build folders (`.apk`, `.aab`, `dist`, `releases`)
- [ ] The documents match the game: README, checklists, and the decisions in `Improvements.md`
- [ ] The local branch is up to date with `origin/main`

**When the game, the tests or the build changed**

- [ ] `npx tsc --noEmit` shows no errors
- [ ] `npm test`: all unit tests pass
- [ ] `node tools/play.mjs`: all gameplay checks pass. Run it alone if only the speed check fails, because other work slows it down
- [ ] `node tools/tour.mjs`: all 15 places without errors
- [ ] New or changed screens looked at in screenshots: `node tools/shots.mjs <folder> <names>`
- [ ] The Android app builds
- [ ] The number of tests in `ForAndroid.md` and `ForApple.md` is right

**When something is saved, sent or asked for in a new way**

- [ ] Progress from the version before still loads, and a test covers it
- [ ] The privacy policy in `src/scenes/privacy.ts` is still true, with a new date if the text changed, and `docs/privacy-policy.md` says the same
- [ ] Nothing asks children aged 12 or under for personal details

## Steps

The commands are for PowerShell, in the project folder.

**1. Get the latest state**

```
git fetch origin
git status -sb
```

If it says `behind`, run `git pull --ff-only` first.

**2. Set the new version** in every file listed above, then check it:

```
$v = (Get-Content package.json -Raw | ConvertFrom-Json).version
git grep -lF $v -- package.json package-lock.json android/app/build.gradle README.md Developer/ForAndroid.md Developer/ForApple.md Developer/Improvements.md
```

All seven files must be listed.

**3. Run the checks**

```
npx tsc --noEmit
npm test
node tools/play.mjs
node tools/tour.mjs
```

**4. Build the app**, as described in [ForAndroid.md](ForAndroid.md#how-to-start). To try it on the phone, install it now, before the commit.

**5. Look for the email address.** This must print only `docs/privacy-policy.md` and `docs/store/listing.md`:

```
$mail = ((Get-Content .env.local | Select-String '^VITE_FEEDBACK_EMAIL=').Line -split '=', 2)[1].Trim()
git grep -il --untracked -F $mail
```

**6. Look at what goes in**

```
git add -A
git status --short
git diff --cached --stat
```

To take a file out again: `git restore --staged <file>`

**7. Commit and push**, with the message below saved in a text file outside the project:

```
git commit -F <message file>
git push origin main
```

**8. Check that it arrived**

```
git fetch origin
git status -sb
git log --oneline -1 origin/main
```

There must be no `ahead` or `behind`, and no files left over.

## Commit message

```
YYYY-MM-DD: Checked in vX.Y.Z, Short summary

- What changed, one line per change
- Written for the player where possible

Co-Authored-By: ...
```

| Part | Rule |
|---|---|
| **First line** | Date, the words "Checked in", the version, then the main changes separated by commas. Up to about 100 characters |
| **List** | One line for each change. Can be left out for a small patch |
| **Co-Authored-By** | Only when an AI assistant made the commit, with its name |
| **Never** | Email addresses of players or the owner, passwords, or claims about checks that didn't run |

**Example for a feature**

```
2026-12-24: Checked in v2.0.0, Settings popup, progress for each game mode, privacy policy

- Gear icon opens the settings: sound, vibration, mode, how to play, feedback, privacy policy, age and version
- Every game mode has its own stars, best scores and unlocked levels
- Three stars finish a level in that mode, and NEXT skips finished levels
```

**Example for documents only**

```
2026-12-24: Checked in v2.0.1, Commit rules in Developer/spec.md
```

## If something goes wrong

| Problem | What to do |
|---|---|
| A check fails | Fix it and run all the checks again. Don't commit |
| The push is rejected | `git fetch origin`, look at what is new, then `git pull --rebase` and run the checks again. Never force it |
| A mistake was pushed | Fix it in a new commit with a new PATCH version |
| A secret was pushed | Change or revoke it at once. Deleting it from the files isn't enough, because the history keeps it |
