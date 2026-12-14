# Tonguelock decisions

Made while building the MVP, 30 Nov 2026, with Bishal away. The Notion plan and the build brief agree. These are the calls that were not spelled out.

## Product

- Store name Tonguelock, bundle id and Android package `com.biszaal.tonguelock`. Working title Guess the Word stays out of the app name, the icon and the store title.
- The words Taboo, Heads Up and Charades are not used in the app name, the icon, the store listing, the in-app copy or the README. Describe the play in plain language instead.
- One dark theme. Ground `#1A1423`, card cream `#F6F0E4`, accent `#FF5A36`. A second theme can wait. The card has to read across a table, and a light theme was not required for the MVP.
- iPad can install the app (`supportsTablet: true`). From 10 Dec 2026 the iPad uses its own layout, not a stretched phone screen. See "iPad and filming" below.
- "Blur the card" is done by not drawing the word at all and covering the turn with a Paused screen. A translucent blur can still be read.
- Leaving the foreground includes `inactive` (app switcher, Control Centre), not only `background`. The clock stops and the word is covered until Resume. A notification banner that does not change app state does not pause the turn.
- An unanswered card when the clock hits zero is not scored. It goes back to the bottom of the pile.
- A buzz is only available in Forbidden, including when correcting the summary. Describe and Forehead can correct between Got it and Skipped.
- Scores can go below zero.
- First to a target ends the game when that turn is confirmed. The other teams do not get a balancing turn. That is "first to N". A rounds game gives every side the same number of turns, then ranks them. Equal scores share a place. Cards got only order a tie, and the "most cards" line is separate from the winner.
- Round counts are 3, 5 or 7. The brief said "a set number of rounds" and did not list the values.
- Default setup: Describe, two teams, 30 seconds, 3 skips, first to 10, every deck, every difficulty. Sound and haptics both start on. Filming mode starts off. The tick is only in the last five seconds. 30 seconds is the default so a filmed round stays short; 45, 60, 90 and 120 are still in the setup screen.
- Forehead "No teams" scores each named player (1 to 6, default 2). One player is practice: the pass screen says "Hold the phone up". Describe and Forbidden are always teams of 2 to 4.
- Blank names become Team 1 or Player 1. Two identical names get a number so the pass screen can tell them apart. Names are trimmed to 18 characters.
- All 12 decks start selected. "Every deck included" should be true the first time someone presses Play.
- A killed app does not restore a half-played game. Settings and the last setup do. Backgrounding pauses the turn; it does not end it.
- Alcohol, brands, living people, and film, TV or song titles are not in the decks. A few ordinary words that are also brand names are used only in the everyday sense, with forbidden words that make that sense obvious: Apple the fruit, Jaguar is not used, Amazon is not used. Jelly is the set dessert (wobble, mould), not jam. Chips as a fried-potato supper is "Fish and chips". The snack is Crisps. Football is the round-ball game. Torch is the handheld light.
- Common words that mean something quite different in US English were left out where a forbidden-word list would not save them (pants, lift, jelly-as-jam). Jelly stays, with clues that show the British meaning.
- The share card shows `biszaal.github.io/tonguelock`, the GitHub Pages home page from `site/`. It replaced the placeholder `biszaal.tech/tonguelock`, which did not load (13 Dec 2026). Change it to the store links once they exist. Settings opens the hosted privacy page.
- `ITSAppUsesNonExemptEncryption` is false. The app does not add its own encryption.
- iOS EAS image is pinned to `macos-tahoe-26.6-xcode-27.1`, copied from Clockblind. If App Store Connect rejects that RC image, change the pin to an xcode-26.6 image and note it here.
- Expo is `~58.1.0`, not the Clockblind pin `58.0.26`. React Native stays `0.88.1` and Reanimated stays `4.7.1`. `expo-doctor` on 30 Nov 2026 asked for the 58.1 patch, and the brief allowed the current 58.x patch. `expo-asset` is installed because `expo-audio` requires it.
- PostHog is a stub. `ANALYTICS_ENABLED` is false. `posthog-react-native` is not installed, so session replay and autocapture stay off. Events are the allowlist. `result_shared` carries `{ card }` and `filming_mode_toggled` carries `{ enabled }`. Team names and card text are stripped even by the sanitiser.
- Sound uses `expo-audio` for playback only. The config plugin sets `microphonePermission` to false, `recordAudioAndroid` to false, and both `enableBackgroundPlayback` and `enableBackgroundRecording` to false. Background playback is on by default in that plugin and was adding a media-playback foreground service plus `UIBackgroundModes: audio`. `MODIFY_AUDIO_SETTINGS` is added even with playback in the foreground, so `blockedPermissions` also lists `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK` and `MODIFY_AUDIO_SETTINGS`, along with camera, record audio and storage. The warning tick does not need to play while the app is in the background. `RECORD_AUDIO` stays blocked, and iOS has no microphone usage string.
- There is no custom deck editor, no accounts, no ads, no purchases, no camera and no microphone. Those stay out of scope.

## iPad and filming (10 Dec 2026)

- Orientation. `app.json` allows every orientation so an iPad can rotate and so Split View is available. At runtime, `expo-screen-orientation` locks a phone to portrait. A tablet (shorter screen side of at least 600 points, which covers iPad mini and Android `sw600dp`) is left free, so portrait, landscape, Split View and Slide Over reflow from `useWindowDimensions`. Forehead's pass screen and turn lock to landscape on both phones and tablets. That is the filmed shot: the guesser's face beside a wide word, readable from across the room. The summary and the results go back to portrait on a phone so the group can read the score without turning their heads. The tilt still uses the screen facing the floor (got it) or the ceiling (pass). It does not depend on which edge of the phone points up.
- No camera and no recording. Filming mode only changes the layout. It does not add a permission, a camera preview, or a microphone. The warning tick still uses `expo-audio` with background playback off, and the blocked foreground-service and audio-settings permissions stay blocked.
- Safe area for a screen recording. Key play UI stays out of TikTok's overlay: the top 8% of the frame, the bottom 20%, and the right 15%. A small left margin (6% of the width, at least 16 points) keeps the word off the bezel. The system safe area is used when it is larger than those fractions, so a notch is not covered by the word. Filming mode letterboxes that frame to 9:16 and hides the extra labels. Touch targets are at least 44 points, and larger on a tablet.
- Sharing. "Share result" captures the existing 1080×1920 card with `react-native-view-shot` and opens it with `expo-sharing`. If the image cannot be shared, the same result is offered as plain text through the system share sheet. Cancelling either sheet stays on the results screen. The temp PNG is still deleted afterwards. The share is the user's choice, so team names can be on the card and in the text. They are still never analytics properties.

## Tilt

The classifier assumes Core Motion's at-rest readings: flat on its back is z = −1, portrait with the top up is y = −1. A nod that turns the screen toward the floor makes z positive and counts as got it. Tipping the screen toward the ceiling counts as a pass. Roll is ignored so a left- or right-handed sideways hold can still register. One tilt counts once: the phone must return to the dead zone and the 650 ms cooldown must elapse. Checked on a real iPhone and a real Android phone on 14 Dec 2026: the sign is correct on both, so `src/game/tilt.ts` is unchanged. If a device ever reads the opposite way, flip the sign there and record it here.

## Device checks

Passed on 14 Dec 2026. Bishal ran every check on real devices with iOS build 3 (TestFlight) and the Android preview build from the same code, and reported that all of them passed. The full list is in `docs/DEVICE_TEST_CHECKLIST.md`.

- [x] Forehead tilt feels right on a real iPhone and a real Android phone: no false triggers when the phone is just held, one tilt counts once, works for left- and right-handed holds.
- [x] The timer stays accurate when the screen is busy, and the last-five-seconds tick and haptics fire.
- [x] The screen does not dim or lock during a turn.
- [x] Cards stay hidden while the phone is passed and when the app is sent to the background.
- [x] Text is readable at arm's length and from across a table. Large text settings do not break the card.
- [x] The 9:16 share card posts cleanly to TikTok, Instagram Stories and WhatsApp. Cancel returns cleanly.
- [x] Three or more people can play a full game without being told how.
- [x] The cards are actually fun and clear in a group.
