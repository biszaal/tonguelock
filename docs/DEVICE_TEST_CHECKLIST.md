# Device test checklist

Not run yet. Needs a real iPhone and a real Android phone with a development build (`eas build --profile development`), not Expo Go.

Install both builds, then play with at least three people.

- [ ] Forehead tilt feels right on a real iPhone and a real Android phone: no false triggers when the phone is just held, one tilt counts once, works for left- and right-handed holds.
- [ ] The timer stays accurate when the screen is busy, and the last-five-seconds tick and haptics fire.
- [ ] The screen does not dim or lock during a turn.
- [ ] Cards stay hidden while the phone is passed and when the app is sent to the background.
- [ ] Text is readable at arm's length and from across a table. Large text settings do not break the card.
- [ ] The 9:16 share card posts cleanly to TikTok, Instagram Stories and WhatsApp. Cancel returns cleanly, and a second share still works.
- [ ] Three or more people can play a full game without being told how.
- [ ] The cards are actually fun and clear in a group. A deck can pass every automated check and still be dull.
- [ ] Airplane mode: a full game still works.
- [ ] Sound off and haptics off both stay off for the warning tick.
- [ ] Forbidden: the other team can reach Buzz, and a correction on the summary changes the score.
- [ ] Resume after a phone call or the app switcher shows the word only after Resume, and the clock has not moved on.

Write what you find in `docs/DECISIONS.md`, especially if the tilt sign is backwards on either phone.
