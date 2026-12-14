# Tonguelock — store copy to paste

Field by field, in the order each console asks. The wording comes from `docs/STORE_LISTING.md`; change it there first, then here. Character counts are checked against each store's limit.

## App Store Connect

### App information

| Field | Paste |
| --- | --- |
| Name (30) | `Tonguelock` |
| Subtitle (30) | `Pass the phone. Describe.` |
| Primary category | Games |
| Game subcategories | Word, Family |
| Secondary category | Leave empty |
| Content rights | Does not contain, show or access third-party content |
| Copyright | `2026 Biszaal Tech Ltd` |

### Version 1.0.0

Promotional text (170):

```
Describe the word without saying it. Pass one phone round the room, beat the clock and out-guess the other teams. Three ways to play and 662 cards. No ads.
```

Keywords (100, commas, no spaces):

```
word,party,guessing,family,teams,group,friends,timer,offline,clues,cards,game night,forehead,kids
```

Description (4000):

```
Tonguelock is a word game you play by passing one phone around the room.

One person describes a word. Their team guesses. The clock runs down. You choose the round length: 30, 45, 60, 90 or 120 seconds.

There are three ways to play.

Describe. Talk around the word. Do not say the word itself.

Forbidden. The card shows five words you are not allowed to say. The other team listens. A slip costs a point.

Forehead. Hold the phone up so the room can see the word. They give the clues. Tilt the phone, or use the large buttons.

You can play with two, three or four teams, or with no teams in Forehead. First to 10, 20 or 30, or a set number of rounds. Mix the decks. Filter by easy, medium or hard.

More than 600 family-friendly cards come with the app, in British English. There is nothing to buy and nothing to unlock. The game works with no network connection. It does not use the camera or the microphone. Names stay on the phone.

It runs on iPhone and iPad. On iPad the screens use the extra width, and the tablet can turn. Phones stay upright, except Forehead, which turns sideways so the word is large.

Film a round. Who can get the word without saying it?

At the end you can share a results card.
```

| Field | Paste |
| --- | --- |
| Support URL | `https://biszaal.github.io/tonguelock/support.html` |
| Marketing URL | `https://biszaal.github.io/tonguelock/` |
| Version | `1.0.0` |
| Build | 3 |

Screenshots: `docs/store-screenshots/iphone-6.9/` for the 6.9-inch iPhone slot and `docs/store-screenshots/ipad-13/` for the 13-inch iPad slot, in file-name order.

### App Review information

Sign-in required: no.

Notes (4000):

```
No account or sign-in is needed. Every feature works offline and is available straight away.

To play: tap Play, pick a mode, add team names and start. Forehead mode turns the phone sideways and reads the tilt of the phone (tip the screen towards the floor for correct, towards the ceiling to pass); the on-screen buttons do the same thing. The app does not use the camera or the microphone.
```

Contact name, phone and email: yours. Apple does not show these on the store.

### Age rating

Answer None or No to every question. There is no web browsing, no user-generated content, no gambling and no messaging. The result should be 4+.

### App Privacy

Privacy policy URL: `https://biszaal.github.io/tonguelock/privacy.html`

Data collection: choose "No, we do not collect data from this app". The label then reads "Data Not Collected".

### Pricing and availability

Price: Free. Availability: all countries, or your choice.

Export compliance is already answered in `app.json` (`ITSAppUsesNonExemptEncryption: false`), so App Store Connect does not ask.

## Google Play Console

### Create app

| Field | Paste |
| --- | --- |
| App name (30) | `Tonguelock` |
| Default language | English (United Kingdom) – en-GB |
| App or game | Game |
| Free or paid | Free |

### Main store listing

Short description (80):

```
A party word game. Every deck is included. You set the timer. No ads or account.
```

Full description (4000). This is the App Store text without the iPad paragraph:

```
Tonguelock is a word game you play by passing one phone around the room.

One person describes a word. Their team guesses. The clock runs down. You choose the round length: 30, 45, 60, 90 or 120 seconds.

There are three ways to play.

Describe. Talk around the word. Do not say the word itself.

Forbidden. The card shows five words you are not allowed to say. The other team listens. A slip costs a point.

Forehead. Hold the phone up so the room can see the word. They give the clues. Tilt the phone, or use the large buttons.

You can play with two, three or four teams, or with no teams in Forehead. First to 10, 20 or 30, or a set number of rounds. Mix the decks. Filter by easy, medium or hard.

More than 600 family-friendly cards come with the app, in British English. There is nothing to buy and nothing to unlock. The game works with no network connection. It does not use the camera or the microphone. Names stay on the phone.

The phone stays upright, except in Forehead, which turns it sideways so the word is large.

Film a round. Who can get the word without saying it?

At the end you can share a results card.
```

Graphics, all in `docs/store-screenshots/play/`:

- App icon: `icon-512.png`
- Feature graphic: `feature-graphic.png`
- Phone screenshots: `01-forbidden.png` to `07-home.png`, in file-name order

### Store settings

| Field | Paste |
| --- | --- |
| Category | Word |
| Tags | Pick up to 5 from Play's list, for example Word, Party, Casual, Offline, Family |
| Email | Required, and shown publicly. Use a support address you are happy to publish. |
| Website | `https://biszaal.github.io/tonguelock/` |
| Phone | Optional, leave empty |

### App content

| Section | Answer |
| --- | --- |
| Privacy policy | `https://biszaal.github.io/tonguelock/privacy.html` |
| Ads | No, my app does not contain ads |
| App access | All functionality is available without any access restrictions |
| Content rating | Category: Game. Answer No to violence, sexual content, language, controlled substances, crude humour, gambling, user interaction, sharing location and digital purchases. Expect PEGI 3 / Everyone. |
| Target audience | Ages 13 and over is the simplest review. Adding under-13 groups brings in Play's Families policy. Tonguelock has no ads or data collection, so it should pass, but review takes longer. |
| Data safety | Does the app collect or share any required user data types? No. The section then reads "No data collected" and "No data shared". |
| Advertising ID | No. The build does not request the AD_ID permission. |
| Government app | No |
| Financial features | My app doesn't provide any financial features |
| Health | No health features |
| News app | No |

### Production release

Upload the version code 3 AAB from EAS. Release name: `1.0.0 (3)`.

Release notes (500):

```
<en-GB>
First release. Describe, Forbidden and Forehead, 662 cards in 12 decks, two to four teams.
</en-GB>
```
