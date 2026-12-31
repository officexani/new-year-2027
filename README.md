# New Year 2027 · Kolkata

[Open a sample card](https://officexani.github.io/new-year-2027/#to=Friend) · [Open Card Studio](https://officexani.github.io/new-year-2027/studio.html)

The greeting opens automatically. Tap to advance sooner or drag the envelope to rotate it. The greeting begins with an envelope against black. A brief fade through black reveals the Howrah Bridge and river scene as the card emerges; the bridge is fixed while reading. Tap the sky for fireworks. Swipe down on the open card to replay. Press M or double-tap the lower background to mute or resume audio. Tap once to enable sound and optional device tilt. Individual fireworks have timed explosion sounds, with continuous river and night ambience.

## Personalize and print

Use Card Studio to add recipients, a cover photo, a message and optional audio. Save your project JSON privately. Tags with the default media encode the message in the URL and work immediately. For custom media, export a website ZIP and publish its extracted contents to the address entered in the studio. Preview and test the links before printing the QR tags. The studio runs in your browser and cannot publish on its own. Files published on GitHub Pages and in public repositories are public, including photos and songs. Use only media you can publish.

## Develop

With Node.js 24, run `npm ci`, `npm run build`, then `npm test`. Run `npm run standalone` for a portable HTML greeting. Serve the folder using a static server such as `python -m http.server 8080`. Use HTTPS for phone motion sensors.

- Edit card.html, night.css, gesture.js, motion.js and audio.js for the layout, interaction and audio.
- Edit paper.js for the stationery, world.js and truss.js for Three.js, and scene.js for the canvas fallback.
- studio.html and tags.js implement the editor, export and printable tags.
- render.cjs runs night.cjs, bundle.cjs and build.cjs. The generated index.html and template.js are checked in so Pages can serve the app directly.
- The bundled libraries are Three.js, JSZip and QRCode. See the included license files. Audio is CC0 from SFXMint. Ani Paperhand fonts and custom artwork are provided for this greeting.


V4: The supplied 10-second delivery video plays first with its original audio (tap to begin when required by the browser), then crossfades into the front-facing interactive envelope at the matching size and position. The flower cover reveals Howrah Bridge with no fireworks or ambience. Opening the card starts fireworks and soft ambience; Swipe down on the open card to fold it back to the quiet flower cover; swipe down again to slide it back in the envelope. The envelope automatically turns once to display the recipient name. Swipe sideways to rotate, tap or swipe up to open. intro.mp4 and flowers.svg are release assets.

V6: Intro audio was extracted, boosted by 8 dB and remuxed for frame-accurate synchronization. The separate intro-audio.m4a is preserved in the source release. The letter stays fully inside the folded envelope until the flap opens and it slides out through the top.
The paper camera uses an appropriate depth range, and mutually exclusive shell meshes prevent the original mobile depth-fighting flicker.

V7: the intro autoplays immediately, with sound when browser settings permit and a silent autoplay fallback otherwise. Any ordinary touch on the video enables sound when required. Original clip audio fades out from 7.0 to 8.1 seconds; the selected envelope music fades in concurrently and continues across the still-to-envelope dissolve. The exact last frame is held before the smooth 3D handoff.

V8: If autoplay audio is blocked, a small pulsing dot appears over the playing video. Tap the dot (or anywhere on the video) to enable sound. It disappears when unmuted, without text or controls. The default card cover uses the supplied full-resolution rose image; custom recipient photos remain supported.

## V9 sender settings and live sends
The video now waits on black for a text-free pulsing dot positioned exactly like the envelope guide; the deliberate tap starts the original sound, then the existing seven-second crossfade. Open studio.html via a static HTTP server for local sender settings, default message, separately editable recipient and sender, drafts, preview, QR export and individual controls. Local media stay local until exported.
For live editable sends, create a Firebase web app in your own project, enable Google Authentication, add the published host (officexani.github.io) to authorized domains and create a Firestore database. See https://firebase.google.com/docs/auth/web/google-signin and https://firebase.google.com/docs/web/setup. Set the public web app config in cloud-config.js; never include a service account or OAuth secret. Sign in to studio.html, copy your UID from the settings area and substitute it for SET_OWNER_GOOGLE_UID in firestore.rules; deploy the rules using Firebase CLI or the console. Only the verified owner can list/write cards; any person with a published card ID can get that card, so treat links as shareable and never include private information. The rules deny all other paths. Deploy the website to the intended HTTPS host. Publish each card explicitly, copy its stable live link, and update the same record or unpublish it. Recipients need no Google login. Live cards use default media or HTTPS URLs; uploaded custom files are still supported by the offline/static export workflow. A live Firebase project and credentials have not been configured or tested yet.
