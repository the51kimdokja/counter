# tini's Birthday · a little universe

## Original problem statement
Interactive one-page love letter for someone named "tini". A red heart in the center with a large "tap me" label. On tap the heart morphs into a red circle, falls to the ground, and turns into a black horizontal line resembling ground. A tree grows out of the ground, then colorful flowers bloom on it and arrange themselves in the shape of a heart. Petals begin drifting down like sakura. A text softly fades in reading:

`mi lov tini spawned in exactly ___ hours ___ minutes ___ seconds ago`
`happy birthday mi tini :>`

Countdown is measured from **April 15 2009 00:00 IST**. Palette is calming pink, heart is red, ground line is black. Font is cute rounded (Fredoka + Caveat for signature line). Background ambient music with a mute toggle.

## Architecture
- Pure frontend experience (no backend calls, no persistence).
- React 19 + framer-motion for animations, Web Audio API for a self-synthesised ambient pad (no external mp3 needed).
- @studio-freight/lenis for smooth scroll momentum (subtle, since the whole scene fits in one viewport).
- SVG-based tree, trunk grown via `pathLength` stroke animation, flowers positioned along a parametric heart curve `x = 16 sin³ t ; y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t`.

## Files
- `frontend/src/components/LoveTree.jsx` – state machine, all animation phases, SVG stage, text block.
- `frontend/src/hooks/useAmbientSynth.js` – Web Audio API ambient pad (Am → F → G → Em progression, LPF + feedback delay for warmth).
- `frontend/src/App.js` – mounts LoveTree, initialises Lenis smooth scroll.
- `frontend/public/index.html` – Fredoka + Caveat + Nunito Google Fonts.

## Feature status
- [x] Idle: pulsating red heart + big cute "tap me" label with drift animation
- [x] Tap → morph: heart cross-fades into red circle
- [x] Fall: red circle drops with easing to ground level (squash on impact)
- [x] Ground: black gradient line expands horizontally
- [x] Growing: trunk + 7 branches draw with staggered `pathLength` reveals
- [x] Blooming: 108 flowers spring in along a parametric heart curve, filled with 8 pastel palettes
- [x] Complete: continuous sakura petals drift, sparkles, chapter markers, editorial marquee
- [x] Countdown line: exact H/M/S since 2009-04-15 00:00 IST, refreshed every second
- [x] Ambient music via Web Audio API + mute toggle (starts on tap)
- [x] Responsive scaling via SVG viewBox

## Backlog / potential next enhancements
- Sharable snapshot / OG image (would be delightful when tini posts it)
- Optional replay button when animation finishes
- A `?from=you` URL param so multiple senders can personalise the signature line
- Confetti / heart burst on the exact bloom moment for extra "wow"

## Test credentials
n/a – no auth in this experience.
