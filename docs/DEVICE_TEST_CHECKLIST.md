# Device test checklist

Passed on 14 Dec 2026. Bishal ran every check on real devices with iOS build 3 (TestFlight) and the Android preview build from the same code, and reported that all of them passed. Run it again before a release that changes the play screens, the tilt or sharing.

Install both builds, then play with at least three people.

- [x] Forehead tilt feels right on a real iPhone and a real Android phone: no false triggers when the phone is just held, one tilt counts once, works for left- and right-handed holds.
- [x] The timer stays accurate when the screen is busy, and the last-five-seconds tick and haptics fire.
- [x] The screen does not dim or lock during a turn.
- [x] Cards stay hidden while the phone is passed and when the app is sent to the background.
- [x] Text is readable at arm's length and from across a table. Large text settings do not break the card.
- [x] The 9:16 share card posts cleanly to TikTok, Instagram Stories and WhatsApp. Cancel returns cleanly, and a second share still works.
- [x] Three or more people can play a full game without being told how.
- [x] The cards are actually fun and clear in a group. A deck can pass every automated check and still be dull.
- [x] Airplane mode: a full game still works.
- [x] Sound off and haptics off both stay off for the warning tick.
- [x] Forbidden: the other team can reach Buzz, and a correction on the summary changes the score.
- [x] Resume after a phone call or the app switcher shows the word only after Resume, and the clock has not moved on.
- [x] iPad portrait and landscape: the layout uses the width, with a centred column or two columns, and does not look like a stretched phone.
- [x] Rotate an iPad or Android tablet in the middle of a round. The word, the timer and the buttons stay readable. Split View and Slide Over reflow the same way.
- [x] A phone stays in portrait for Describe and Forbidden. Forehead turns to landscape on a phone and on an iPad, and the word is readable from across the room, including on a screen recording.
- [x] Filming mode hides the extra labels, enlarges the word and the score, and letterboxes the play screens to 9:16. It does not open the camera.
- [x] The word, the score and the main buttons sit clear of the top 8%, the bottom 20% and the right 15% of the frame.
- [x] Share result opens the picture sheet on iOS and Android. If the picture cannot be shared, the plain-text sheet opens instead. Cancel returns to the results.

Write what you find in `docs/DECISIONS.md`, especially if the tilt sign is backwards on either phone.
