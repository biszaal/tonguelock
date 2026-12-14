# Tonguelock

A pass-the-phone word game for iOS and Android, from Biszaal Tech. One person describes a word, their team guesses, and the clock runs down. Forbidden mode prints five words you must not say. Forehead mode puts the phone on someone's forehead so the room can give clues.

Every deck is in the app. There is nothing to buy, no account, and no network. The game does not use the camera or the microphone.

Phones stay in portrait. iPad and Android tablets can rotate, and the layout reflows. Forehead locks to landscape on both so the word is wide. Filming mode, in Settings, frames the play screens at 9:16 and enlarges the word and the score. It does not record. Share result sends a 1080×1920 picture, or the same result as plain text if the picture cannot be shared. Rounds start at 30 seconds.

Working title, docs only: Guess the Word. The store name is Tonguelock.

## Run it

This is a development build, not Expo Go. The native modules (sensors, audio, keep-awake, sharing) are not all in Expo Go.

```bash
npm ci
npx expo start --dev-client
```

Cloud builds, from the repo root, after `eas init` has filled in the project id:

```bash
npx eas-cli build --profile development --platform ios
npx eas-cli build --profile development --platform android
```

`development` is a dev client, internal distribution, Android APK. `preview` is an internal build without the dev menu. `production` is the store build and turns on auto-increment. Every iOS profile pins the image `macos-tahoe-26.6-xcode-27.1`. If App Store Connect rejects that image, change the pin to an xcode-26.6 image and note it in `docs/DECISIONS.md`.

A local build, on a machine with Xcode or Android Studio:

```bash
npx expo run:ios --device
npx expo run:android --device
```

## Checks

```bash
npm test
npx tsc --noEmit
npm run lint
npx expo-doctor
npx expo export --platform ios
npx expo export --platform android
```

`npm test` includes the game logic, the timer, tilt, scoring, deck loading, the content rules and the dependency check.

## Add a deck

Decks are JSON in `src/content/decks/`. The app loads every file imported from `src/content/load.ts`.

Each file looks like this:

```json
{
  "id": "everyday",
  "name": "Everyday Things",
  "cards": [
    {
      "target": "Kettle",
      "difficulty": "easy",
      "forbidden": ["boil", "tea", "spout", "whistle", "hob"]
    }
  ]
}
```

Rules the tests enforce:

- At least 600 cards, at least 10 decks, at least 40 cards in each deck.
- Exactly five forbidden words.
- A target is unique across every deck, ignoring case and accents.
- A forbidden word must not equal the target or contain it, and the target must not contain a forbidden word.
- Nothing empty, nothing over 30 characters.
- Difficulty is `easy`, `medium` or `hard`.
- Nothing on the blocklist in `src/content/blocklist.ts`.

British spelling. No brand names, no living people, no film, TV or song titles. Keep it suitable for a 4+ rating.

`scripts/authored/` is the working copy used to generate those JSON files. If you edit the JSON directly, that is what the app ships. `node scripts/compile-decks.mjs` rebuilds the JSON from the authored lists and checks the overlap rules before it writes.

## Device checks

Passed on 14 Dec 2026. Bishal ran every check on real devices with iOS build 3 (TestFlight) and the Android preview build from the same code, and reported that all of them passed. The full list is in `docs/DEVICE_TEST_CHECKLIST.md`.

- [x] Forehead tilt feels right on a real iPhone and a real Android phone: no false triggers when the phone is just held, one tilt counts once, works for left- and right-handed holds.
- [x] The timer stays accurate when the screen is busy, and the last-five-seconds tick and haptics fire.
- [x] The screen does not dim or lock during a turn.
- [x] Cards stay hidden while the phone is passed and when the app is sent to the background.
- [x] Text is readable at arm's length and from across a table. Large text settings do not break the card.
- [x] The 9:16 share card posts cleanly to TikTok, Instagram Stories and WhatsApp. Cancel returns cleanly.
- [x] Three or more people can play a full game without being told how.
- [x] iPad portrait, landscape, rotation mid-round, Split View and Slide Over.
- [x] Forehead on iPad, Filming mode, and Share result on iOS and Android.
- [x] The word and the score stay readable on a screen recording.
- [x] The cards are actually fun and clear in a group.

## Layout

```
app/            screens
src/game/       deck, turn, score, timer, tilt
src/content/    deck JSON, schema, loader
src/storage/    settings and last setup
src/share/      results card and share helper
src/analytics/  disabled allowlist stub
src/ui/         card, timer, buttons, theme
```
