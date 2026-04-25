
# Women Safety Website — SafeHer

A protective companion web app where users register, save trusted contacts, start a "Going Out" trip, and trigger an emergency by shouting a chosen safe word. On trigger, the app sounds a loud alarm, captures live GPS location, and opens the device's native dialer + SMS app pre-filled with the emergency message — the user only taps "Call" / "Send" to confirm.

No paid services. No Twilio. Works on any modern phone browser.

## Core User Flow

1. **Sign up / Log in** with email + password (Lovable Cloud auth).
2. **Profile setup**: name, phone, optional blood group, home address.
3. **Trusted contacts**: add up to 5 important people (name + mobile number).
4. **Emergency settings**: configure police number (default **100**, India), pick a custom **safe word** (e.g. "help", "tiger").
5. **Going Out toggle**: start a trip → app requests microphone + location permission → starts actively listening.
6. **Trigger** (safe word detected OR red panic button tapped):
   - Loud siren plays in the browser
   - Live GPS captured + Google Maps link generated
   - **Emergency screen** opens with big tap-to-act buttons:
     - **Call Police (100)** → opens native dialer via `tel:100`
     - **Call [Contact Name]** → one button per trusted contact via `tel:`
     - **Send SMS to all** → opens device SMS app with pre-filled message via `sms:` (multi-recipient)
     - **Send via WhatsApp** → opens WhatsApp with pre-filled message via `wa.me`
   - Alert is logged to history with timestamp + location
7. **End trip**: user marks themselves safe; trip closed.

## Pages & Layout

- `/` — Landing page (hero, mission, how it works, sign-up CTA)
- `/auth` — Login + Signup
- `/dashboard` — Main hub: trip status, big SOS button, quick stats
- `/contacts` — Manage trusted contacts (add/edit/delete)
- `/profile` — Personal info + safe word + police number config
- `/trip` — Active trip view: live map, listening indicator, panic button, "I'm Safe" button
- `/emergency` — Triggered state: alarm + tap-to-call/SMS action buttons
- `/history` — Past trips & triggered alerts log

## Key Features

### Voice trigger (browser microphone)
Web Speech API listens continuously during an active trip. When the configured safe word appears in the transcript, fires the emergency flow. The big red **Panic Button** is always available as a backup (and the only option on browsers without speech support — mainly desktop Firefox).

### Live location
`navigator.geolocation.watchPosition` keeps a fresh fix during the trip. Coordinates are turned into a `https://maps.google.com/?q=lat,lng` link injected into every emergency message.

### Native dialer + SMS (no backend calling needed)
Uses standard URL schemes that every mobile OS handles:
- `tel:100` — opens dialer with number pre-filled
- `sms:+91xxxx,+91yyyy?body=...` — opens messaging app with all recipients + body
- `https://wa.me/91xxxxx?text=...` — opens WhatsApp chat with pre-filled message

Pre-filled message format:
```
EMERGENCY — [Name] needs help.
Live location: https://maps.google.com/?q=12.97,77.59
Time: 14:32, 25 Apr
```

The app auto-opens the SMS link after trigger; on Android it will offer to send to multiple contacts in one go. Police call is a clearly labeled separate button (not auto-dialed) so it's never an accident.

### Loud alarm
Plays a siren audio file at full volume to attract attention and deter the attacker. Toggle to mute if needed.

### Safety guardrails
- 10-second cancellable countdown before the emergency screen takes over (after voice trigger), with big "Cancel — false alarm" button
- Clear consent screens for mic + location permissions
- Test mode: prepares the SMS/dial links targeting only the user's own number, so they can verify the flow without alerting anyone

## Design Direction

- **Tone**: calm, trustworthy, empowering — not fearful. Soft warmth with a strong emergency contrast.
- **Palette**: Blush & lavender base (`#f8e8ee`, `#e8c5d0`, `#9b72cf`) with deep purple primary and a high-contrast emergency red (`#e11d48`) reserved for the SOS button and active alert states.
- **Typography**: Outfit (headings) + Figtree (body) — friendly, modern, readable.
- **Layout**: Mobile-first single-column dashboard with a prominent circular SOS button; rounded cards; gentle shadows; map view fills the screen during an active trip.

## Technical Notes

- **Auth & DB**: Lovable Cloud (Supabase). Tables: `profiles`, `trusted_contacts`, `trips`, `alerts`. RLS so each user only sees their own rows. Roles, if needed later, in a separate `user_roles` table.
- **Voice detection**: Web Speech API (`SpeechRecognition`) — continuous + interim results, auto-restart on `onend` to stay alive during the whole trip.
- **Geolocation**: `watchPosition` with high accuracy; latest cached coords used if a fresh fix isn't ready at trigger time.
- **Map**: Embedded Google Maps via iframe `q=` URL (no API key needed) for the live trip view.
- **Emergency dispatch**: 100% client-side — `tel:`, `sms:`, and `wa.me` links generated dynamically from contact list + location. No edge functions or paid APIs required.
- All form inputs validated with Zod.

## Important Limitations (surfaced in-app)

- Voice listening only works while the website is open and the screen is on (browser limitation). True background detection would require a native app — we can wrap it with Capacitor later if you want.
- The emergency screen still requires a single tap to send SMS / place the call (browsers cannot dial or send SMS silently for safety reasons). The flow is designed to make this one tap as fast and obvious as possible.
- `sms:` with multiple recipients works on most Android devices and iOS but a few older Android messaging apps split into separate threads.

## Out of Scope (v1)

- Native mobile background listening
- Smartwatch / hardware button integration
- Community/guardian live-tracking link sharing
- Crime heatmaps
