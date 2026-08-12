# Code review — RoofBros mobile app

Strict review of `RoofBros-Mobile-App-main/`. Every number below was measured against the
source and re-verified, not estimated. React Native 0.86, TypeScript, 114 files,
**19,463 lines**, **38 screens**.

**Verdict: solid architecture, sloppy execution, one security issue that must be fixed
before this ships.**

---

## 1. 🔴 Security — fix before shipping

### The Google API key is inside the app, four times

```
src/screens/addressSearch/addressSearch.tsx:101
src/screens/addressSearch/addressSearch.tsx:152
src/screens/deliveryRequest/deliveryRequest.tsx:183
android/app/src/main/AndroidManifest.xml:20
```

`AIzaSyA4Ov8k9K…` — the same key, pasted in all four. Three are in **JavaScript that ships
inside the APK**.

And it really is readable, which I checked rather than assumed:

```gradle
// android/app/build.gradle
enableProguardInReleaseBuilds = false      ← no minification
```

Hermes compiles the JS to bytecode, but **string literals survive** and Proguard is off,
so the key can be pulled straight out of a downloaded APK.

The app calls `places.googleapis.com` **directly from the phone**, so the key has to be in
the client as written. **There is no Places endpoint among the app's 22 API routes** —
I listed them all.

**Fix:** add `POST /places/autocomplete` to the backend, keep the key server-side, have the
app call your own API. Then restrict the Android key to your package name + signing
certificate. Until that's done, assume the key is public and put a billing cap on it.

> The same mistake exists in the web app (`RoofMap.tsx:1115`). It's a pattern, not a one-off.

### Access token in plain AsyncStorage

```ts
// src/helper/dataManager.ts
async setAccessToken(token: string) {
  return await AsyncStorage.setItem(DataManagersKeys.access_token, token);
}
```

AsyncStorage is **unencrypted**. On a rooted device, or through a debug backup, the token
is readable. Use `react-native-keychain` or `react-native-encrypted-storage` — half a day.

---

## 2. 🟠 The design system is present but not enforced

The tokens exist and are good — `src/themes/` has `colors.ts`, `spacing.ts` (62 tokens),
`fontSizes.ts` (24). The code then goes around them.

| | measured |
|---|---|
| Raw `padding` / `margin` numbers in screens | **579** |
| Raw `borderRadius` numbers | **107** |
| Hardcoded hex colours | **87** across 29 files |
| Files importing the colour token | 50 |
| Files importing `spacing.ts` | 33 of 113 |

**Colour is the least bad** — 50 files use the token. But **23 of the 87 raw hexes
duplicate a value that already has a token**: `#7D1017` is `accent`, `#2D2012` is `ink`,
`#ECF1F4` is `panel`, `#E2DCD4` is `lineSoft`. That's not a judgement call, it's carelessness.

**Radius is the worst.** The design system defines **two** radii — `0` for structure, pill
for touch. The app ships **24 distinct values**:

```
0  2  3  4  5  6  8  9  10  12  16  20  22  23  24  30  36  40  50  80  90  100  999  9999
```

`22`, `23`, `36`, `80`, `90` are nobody's design decision — they're guesses. And there are
**six different ways to write "pill"**: `50`, `80`, `90`, `100`, `999`, `9999`. This table
is the clearest single piece of evidence that the design system was read once and then
improvised on.

**The token file drifts too** — 24 tokens, only **20 distinct values**:

```
#7d1017 → accent, primary
#ffffff → ground, fieldActive, surface
#e2dcd4 → lineSoft, line
```

Three names for white means three opinions about what white means. Pick one, delete the
aliases. Also `border: "#dddcdb"` is a colour that exists nowhere in the design system,
and it's the only entry written with double quotes.

**Fix, in order:** (1) replace all 107 raw radii with two constants, (2) sweep the 23 hexes
that duplicate an existing token, (3) delete the aliases. Half a day, and it stops the
drift compounding.

---

## 3. 🟢 Component architecture — actually good

This part is done well and deserves saying.

| Component | Adoption |
|---|---|
| `AppText` | **37 / 38 screens** |
| `CustomButton` | **31 / 38** |
| `FlowHeader` | 20 / 38 |
| `CustomKeyboardScrollView` | 13 / 38 |
| `StackedInput` | 10 / 38 |
| `AppModal` | 8 / 38 |
| `IconButton` | 7 / 38 |

Raw `<Text>` appears **once in the entire codebase**. Raw `<TextInput>` appears 3 times,
and 2 of those are inside `StackedInput` itself — so effectively once in a screen. That is
real discipline; most codebases this size leak dozens.

Redux Toolkit + RTK Query + redux-persist, `src/` split into
`components / screens / redux / helper / navigations / themes / validation`, Zod +
react-hook-form for forms. Conventional and easy for a new developer to enter.

**One real gap:** **56 raw `<TouchableOpacity>` across 22 screens** while `IconButton` and
`CustomButton` exist. That is exactly where the inconsistent padding and the 24 radii creep
in — each one is a hand-rolled button.

**And a structural cost:** **31% of all screen code is `StyleSheet.create`** — 4,755 of
15,313 lines. `deliveryRequest.tsx` alone carries 309 style lines. That is the price of
not using the spacing tokens.

> `BottomBar` shows 0 screen imports but **is** used correctly by `bottomTab.tsx` in the
> navigator — not dead code. `FixedFooter` is used by `notes.tsx` and `photos.tsx`.

---

## 4. 🟠 Correctness

**ESLint: 265 problems — 182 errors, 83 warnings.** The `lint` script exists in
`package.json`; nobody runs it.

| Rule | Count |
|---|---|
| `@typescript-eslint/no-unused-vars` | **161** |
| `react-native/no-inline-styles` | 74 |
| `react-hooks/exhaustive-deps` | **21** |
| `react/no-unstable-nested-components` | 6 |
| `eqeqeq` | 2 |
| `handle-callback-err` | 1 |

**161 unused variables** is dead imports and abandoned state — the residue of moving fast.
Mostly harmless on its own, but it buries the real problems.

**Of the 21 `exhaustive-deps`, about 5 are real.** I checked each one. The majority name
animation values created with `useRef(new Animated.Value(0)).current` or
`useSharedValue()` — those are stable by construction, so the warning is a false positive.

The ones that genuinely matter name **data** functions:

| File | Missing dep | Why it matters |
| --- | --- | --- |
| `quoteDetails.tsx:137` | `calculateMaterial` | **the quote calculation** — can show a stale quote |
| `profile.tsx:66` | `dispatch`, `getProfile`, `userData` | stale profile after an edit |
| `jobDetail.tsx:188` | `reduxJob` changes identity every render | `useMemo` never memoises |
| `measuring.tsx:203` | `navigation` | stale navigation ref in a callback |
| `chooseTile` / `colours` / `paintAndColour` | `getTiles`, `getTileProfiles`, `getTileColors` | catalogue may not refetch |

**6 `no-unstable-nested-components` — lower severity than it sounds.** I read all six:
they are inline `ItemSeparatorComponent={() => <Spacer />}` and `ListEmptyComponent`
props on FlatLists, not form components. The cost is a re-created separator each render —
a minor allocation, not lost keyboard focus. Worth tidying, not urgent.

**The 2 `eqeqeq` are harmless** — `cameraResult == RESULTS.BLOCKED` in
`helper/commonFunctions.ts`, comparing two strings from a library enum. Fix for
consistency, not for correctness.

**Other measured smells** (comments excluded from the counts):

| | |
|---|---|
| `: any` | **192** |
| `as any` | 6 |
| `console.log` left in | **48** |
| `catch` that only logs and swallows | **17** |
| Empty `catch {}` | 1 |
| `.map()` render with no `key` | 2 — `notesList`, `quotesList` |
| I/O with no try/catch | 1 — `jobDetail` |
| `@ts-ignore` | **0** ✅ |
| `TODO` / `FIXME` | 4 |

**192 `any` in a TypeScript codebase means the types are not protecting you.** Combined
with 17 catch-blocks that only `console.log`, failures become invisible — the user sees a
blank screen and nothing surfaces anywhere.

**48 `console.log` will ship to production.** There is no
`babel-plugin-transform-remove-console` in the Babel config — I checked.

---

## 5. 🟠 Accessibility — 16 labels for 71 touchables

**23% coverage.** Roofers work outdoors, in gloves, in glare. The design package specified
`role="img"` / `aria-label` on every colour-only signal precisely because colour alone
fails in those conditions. That intent did not survive the port.

---

## 6. 🟠 Duplication

Google Places autocomplete is implemented **twice** — `addressSearch.tsx` and
`deliveryRequest.tsx` — same endpoint, same key, same `includedRegionCodes: ['au']`,
maintained separately. When the key moves server-side, both have to change, and one will
be missed.

It should be one `useAddressSearch()` hook. `src/Hooks/` already exists.

---

## Scores

| Area | Score | Note |
|---|---|---|
| Architecture & structure | **8 / 10** | RTK Query, clean folders, a real component library |
| Component reuse | **7 / 10** | excellent for text and buttons, 56 stray touchables |
| Design-token discipline | **3 / 10** | 24 radii where the system allows 2 |
| Type safety | **4 / 10** | 192 `any`, but zero `@ts-ignore` |
| Error handling | **4 / 10** | 17 swallowed catches, 48 stray logs |
| Security | **2 / 10** | API key in the bundle ×3, unminified, token unencrypted |
| Accessibility | **3 / 10** | 23% of touchables labelled |
| Lint hygiene | **3 / 10** | 265 problems, script exists, unused |
| **Overall** | **4.5 / 10** | good bones, needs a cleanup pass |

None of this is structural. It is all the work that gets skipped under deadline, and it is
all fixable in about a week.

---

## Fix order

**Before shipping — 2 days**

1. Move the Google key server-side; add `/places/autocomplete` to the backend
2. Restrict the Android key to package name + signing certificate; set a billing cap
3. Move the access token to Keychain / EncryptedStorage
4. Strip `console.log` in release builds via `babel-plugin-transform-remove-console`

**Before the next feature — 3 days**

5. Fix the **5 real** `exhaustive-deps` — `quoteDetails:137` first, it guards the quote
   calculation. The animation-value ones can be silenced with an eslint-disable and a note
6. Replace the 107 raw radii with two constants
7. Sweep the 23 hexes that duplicate an existing token; delete the colour aliases
8. `npx eslint . --fix`, then clear the 161 unused vars
9. Extract `useAddressSearch()` and delete the duplicated Places code

**Ongoing**

10. Add lint to CI so 265 never becomes 400
11. Replace the 56 stray `TouchableOpacity` with `IconButton` / `CustomButton`
12. Work `any` down, starting with the API response types
13. `accessibilityLabel` on every touchable — the users are wearing gloves
