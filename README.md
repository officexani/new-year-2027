# New Year 2027 · Kolkata

[Open a sample card](https://officexani.github.io/new-year-2027/#to=Friend) · [Open Card Studio](https://officexani-new-year-2027.officexani.workers.dev/setup.html)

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


## Sign in and save

Google identifies each host. Cloudflare Durable Objects store their separate drafts. Each uploaded photo or song is saved in private Cloudflare Durable Object storage. The project stores file IDs. Shared cards have separate public copies. Only published cards are available through the public greeting endpoint. Choose a device file or a direct HTTPS file link allowing cross-origin downloads. Preview stays private. Share card or Copy link creates a snapshot with media on Cloudflare. Anyone with the link can access it. After sharing, uploading or clearing media automatically updates the same QR and link. Edits to names and the individual wish also update the live card. Use Update existing link to sync older cards. Disable the link to stop access. Creating QR tags shares all listed cards. Keep combined media below 11 MB per card.

Run npm ci, node test.mjs, node prepare-cloud.cjs and npx wrangler deploy. Use your own Google web client ID in worker.mjs for a new deployment and register the Worker origin. No client secret is required. Old Firebase files are unused.


## Replies and video

After unfolding a live card, guests can reply to the host or create a video status. Replies use the guest identity associated with the link. Anyone with that link can reply. The host can read the latest 500 replies in Setup. The reply is included in the locally recorded replay as a caption unless edited or cleared. Sharing or downloading the video is optional. Recording requires WebGL and browser support for canvas capture and MediaRecorder.


## Guests and PDF tags

Remove a guest with the × beside their name. Confirming removal of a shared card disables its link and printed QR. Open one guest at a time in Cards. The QR tab generates all links and a single PDF. The 14-page option spreads guests across fourteen sheets, leaving unused pages blank for smaller lists. Choose 12 or 14 tags per A4 sheet for compact printing.
Per guest, enable Photo slideshow under Cards and select up to 100 photos at once. Device files is the preferred picker on Android; add additional batches if the gallery limits a selection. Each photo is read, compressed, uploaded and attached to the private draft before the next file is read. Imported photos are checkpointed locally until cloud saving succeeds, so an interrupted upload can resume when the existing card is reopened on the same browser. Photos are automatically fitted into 4:5 frames and compressed. Optionally enable manual framing to drag, pinch or zoom each photo. Disabling hides these pictures on the shared card and retains them in the private draft. Keep all media together below 11 MB per greeting. After reading, tap or swipe left on the card to reveal memories in an automatically advancing horizontal carousel. Swipe in either direction, pause autoplay, or return to the greeting. The carousel preloads neighboring photos, uses a softly animated background and sparse falling hearts, and plays the same looping music without ambience or effects. Reply videos include one pass through the photos.

## First-name links
Hostinger DNS points to GitHub Pages. CNAME and 404.html serve the domain and embed Cloudflare greetings at single-segment paths. Use /setup for the organizer and /demo for the general greeting. Configure DOMAIN_OWNER via Wrangler secrets. Only that verified organizer receives named URLs on explicit sharing or QR generation. Names are public and guessable. The first slug stays with the same card even if renamed or disabled, so printed cards never point to another guest. Duplicates get numeric suffixes. Keep the Worker and existing card storage in place.
Select 3D scenery inside any card. Bulk guest entry also accepts tab-separated rows of full name, theme key (howrah, city, aurora, beacon, sail, camp, sikkim, dawn or sunset), message and optional sender. Matching full names are skipped. Browsers without WebGL use a still render of the chosen landscape with canvas fireworks. The original Howrah fallback is unchanged.
