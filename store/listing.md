# Hex Squad — App Store listing (v1.0.1)

Copy/paste into App Store Connect. Character limits noted.

---

## App Name (30 char max)
`Hex Squad Tactics`
> Decided (Ian): "Hex Squad Tactics" — differentiates from the earlier Hex Squad version. Set as the App Name in App Store Connect → App Information → Name. Home-screen icon label (CFBundleDisplayName) is the shorter "Hex Squad" (long labels truncate on the Home Screen). Splash reads "HEX SQUAD / TACTICS".

## Subtitle (30 char max)
`Flank, cover, hold the grid`

## Promotional Text (170 char max — editable anytime without review)
`Command a squad on a hex grid. Angle your cones, work the cover, catch them on the flank. Chill real-time tactics — or take your time in turn-based.`

## Keywords (100 char max, comma-separated, no spaces)
`tactics,strategy,hex,squad,turn based,tactical,grid,skirmish,war,combat,real time,indie,wargame`

## Description (4000 char max)
Hex Squad is a relaxed real-time tactics game about maneuver and angles. You command a small squad across a hex grid — where you point each trooper matters as much as where you move them.

Every trooper sees down a weapon cone. Fog of war hides what no one is looking at. Bullets travel slowly enough that moving is a real dodge, so a fight is decided by positioning: get the angle, use the cover, and catch the enemy where their armor isn't.

FEATURES
• Real-time or turn-based — play in relaxed continuous time, or take it slow, turn by turn.
• Free facing and weapon cones — line of sight is a cone you aim, not a stat. Flanking is the kill.
• Cover, walls, and fog — read the battlefield, brace against walls, and control the lanes.
• Automatic reaction fire — your troopers spot and defend themselves; you play the general.
• Distinct classes — sniper, rifle, SMG, shield, and burst, each with its own reach and role.
• Waves and regroup — hold ground as the arena tightens around you.
• Play online — host a room with a 4-letter code and take on a friend, or fight the AI solo. Real-time or turn-based, both work online.
• Fast to pick up, no accounts, no ads, no timers, no nonsense. Just tactics.

Point your squad, hold the angles, and win the ground.

---

## Release Notes (What's New, 4000 char max)
Multiplayer polish, mostly for the player joining a room.

• Guests see the same impacts, sound and kill feed the host does
• Your aim carries to the host — what you point at is what you fire at
• Free camera while you wait, and looking around turns your trooper
• Signal marks now reach every ally, not just the host
• An order that can't be carried out says so instead of doing nothing
• Turn-based fire respects walls and keeps the aim you set
• Line of sight now checks where a trooper actually is mid-move
> Per-version "What's New" text. `build-metadata.py` writes this to
> `metadata/en-US/release_notes.txt`; it used to be the hard-coded string "First release.",
> which is wrong for every update after 1.0. Rewrite this for each submission.

## Review notes (App Review Information → Notes)
```
Stylized squad-tactics game. No account or login required — launch and tap "Play".
Play solo vs. AI, or online against a friend.

Multiplayer is peer-to-peer (PeerJS). In-game chat is PRESET-ONLY: players tap from a
fixed, built-in whitelist of phrases. There is NO free-text chat and no other
user-generated content, so there is nothing for a user to type or upload.

In-app purchase: one optional non-consumable unlock, "Pro" (hexsquad_pro_unlock, $3.99).
The core game is fully playable free (2-team battles, preset squads, Wreck/TDM, turn-based,
and online 1v1 Wreck, plus the Zomboids horde co-op). Pro unlocks extra content: 3–6 player
free-for-all, 2v2 and 2v2v2, custom squads, and the CTF / Flag Raid / Rover objective modes
(online too). Purchases run
through RevenueCat / StoreKit; a Restore Purchase button is provided on the paywall.

No ads. No data collection (no accounts, no analytics, no tracking — settings stay on device).
```
- Demo account: not needed (no login).
- To review Pro-gated content without buying: use a StoreKit sandbox account on the $3.99 unlock, or reach out for a promo code.
- Contact: iankainoa42@gmail.com

---

## Support URL
`https://iankainoa42.github.io/cascadeian/support.html`  ✅ LIVE

## Privacy Policy URL
`https://iankainoa42.github.io/cascadeian/privacy.html`  ✅ LIVE

## Marketing URL (optional)
Leave blank, or the game's web page if desired.

---

## Age Rating questionnaire answers (App Store Connect → Age Rating)
Answer the violence questions honestly for a stylized squad-combat game:
- Cartoon or Fantasy Violence: **Infrequent/Mild**
- Realistic Violence: **None**
- Prolonged Graphic or Sadistic Realistic Violence: **None**
- Horror/Fear, Mature/Suggestive, Profanity, Alcohol/Tobacco/Drugs, Sexual Content, Nudity, Gambling (incl. simulated), Contests, Medical/Treatment Info, Unrestricted Web Access: **None / No**
- Made for Kids: **No**
→ Expected rating: 9+ (mild cartoon violence). Confirm the form's computed rating.

## App Privacy answers (App Store Connect → App Privacy)
- Do you collect data from this app? **No — "Data Not Collected."**
  (No accounts, no analytics, no ads, no tracking. Local settings never leave the device.)
  Note: RevenueCat/StoreKit handle the Pro purchase. Apple processes the transaction; the app
  itself stores no personal data. Confirm RevenueCat's SDK data-collection disclosure if ASC flags it.

---

## In-app purchases (App Store Connect → Features → In-App Purchases)
Configure ONE in-app purchase to match the shipping build:
- **Type:** Non-Consumable
- **Reference Name / Product ID:** `hexsquad_pro_unlock`
- **Price:** $3.99 (Tier accordingly)
- **RevenueCat:** entitlement `pro`; public SDK key already wired in code (`RC_API_KEY`, appl_…).
- **Display name (suggested):** `Hex Squad Tactics — Pro Unlock`
- **Description (45 char max — pushed to ASC 2026-08-16):** `All formats, custom squads, all objectives.`
- **Display name (30 char max — pushed to ASC):** `Hex Squad Tactics - Pro Unlock`
- The IAP must be **submitted/approved alongside the app build**, or the paywall shows an empty offering.

### Free vs. Pro (what the code actually gates — `PRO_GATES`)
| | Free | Pro ($3.99, one-time) |
|---|---|---|
| Teams | 2-team, plus Zomboids co-op | 3 / 4 / 5 / 6-player FFA, 2v2, 2v2v2 |
| Squads | Preset loadouts | Custom squads |
| Objectives | Wreck / TDM **and Zomboids** | CTF, Flag Raid, Rover |
| Turn-based | ✅ Free | (free) |
| Multiplayer | ✅ Free — content capped at 1v1 Wreck | All formats/modes online |

## Export Compliance
Already handled in Info.plist: `ITSAppUsesNonExemptEncryption = false` — no encryption questions at submission.

## Pricing
**Freemium** — Free to download and play the core game; one optional **$3.99 non-consumable IAP ("Pro", `hexsquad_pro_unlock`)** unlocks the extra formats, custom squads, and objective modes (see the In-app purchases section above). Set the app price tier to "Free" in ASC → Pricing and Availability; the Pro depth is sold via the IAP. (Multiplayer ships in this version — it is NOT deferred to 1.1.)

---

## Screenshots required (upload in ASC)
Minimum sets for a universal iPhone/iPad app:
- **iPhone 6.9"** (1320 × 2868 or 2868 × 1320) — required.
- **iPad 13"** (2064 × 2752 or 2752 × 2064) — required.
Aim for 4–6 each: a real-time firefight, the cone/fog board, the regroup/wave moment, class select/setup, turn-based. (Capture from the simulator — separate step.)

## Version
Set **Version = 1.0.1** (1.0 is LIVE since 2026-08-29) and attach the **current** TestFlight build (the local pbxproj/Info.plist have lied before — the "build 62" that used to be written here is stale; the code is well past it). **Verify the live build number first with `fastlane ios asc_build_status` in `app/ios/App`**, then submit. Submit the Pro IAP (`hexsquad_pro_unlock`) in the same review.

---

## Submission fields (parsed by `store/build-metadata.py` — keep the backticks)

These five were missing from ASC on 2026-08-11 and are what `deliver` reads out of the
metadata tree. They are written here rather than hand-edited into `app/ios/App/fastlane/`,
because that tree is gitignored and gets rebuilt.

The three category values are verified to exist in `GET /appCategories` (2026-08-11), so
`deliver` will not bounce on an invented id.

## Copyright
`2026 Ian Richardson`

## Primary Category
`GAMES`

## Primary Subcategory One
`GAMES_STRATEGY`

## Primary Subcategory Two
`GAMES_ACTION`

## App Review Phone
`7608597636`
> App Review contact phone. ASC requires it for a first submission and it is the one field
> nobody can fill in for you. `build-metadata.py` refuses to run while this reads
> `REPLACE_WITH_YOUR_PHONE`, so a submit cannot silently go out without it. Supplied by Ian 2026-08-16.
