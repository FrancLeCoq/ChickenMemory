# 🃏 Chicken Memory

Card-pair memory game featuring **Francis le Coq**, in the same visual universe as the other
Francis le Coq mini-games (purple/gold theme, `$FRANC` / ⭐ holder unlocking, FR/EN).

The game is staged as a Parisian cabaret: velvet curtains, brass, footlights and a felt table.
**Francis performs live on that stage** and reacts to everything the player does.

## Play

Open `index.html` through a web server (no build step; designed as a Telegram Web App /
GitHub Pages page).

## Menu

- **Play** — choose a game mode.
- **Connect Wallet** — links a wallet and detects `$FRANC` / ⭐ status.
- Unlock note + language switch (🇫🇷 / 🇬🇧).

## Game modes

| Mode | Access | Board |
|------|--------|-------|
| **Facile** | Everyone | 6 pairs — 12 cards |
| **Normal** | Everyone | 10 pairs — 20 cards |
| **Expert** | `$FRANC` holders or ⭐ only (padlock otherwise) | 15 pairs — 30 cards |

Each mode keeps its own **best score** and **best time**, and has its own room: emerald (Facile),
violet (Normal), crimson (Expert).

## Rules

- Tap a card to flip it, then tap a second one.
- Two identical cards stay face up and score a pair; anything else flips back.
- Clear every pair to win.

Scoring: **+100** per pair, plus a **combo bonus** (+20 per pair chained without a miss,
capped at x5), **−8** per failed attempt. On a win you also collect a **speed bonus**, a
bonus for every unused hint, and a **flawless** bonus if you never missed.

A pair a **hint** gave away scores **nothing** — no base points, no combo bonus — so a hint
can never be worth more than finding the pair yourself. The flag is set the moment the hint
reveals the pair and stays on it, so matching it later doesn't dodge the rule. It does not
*break* your combo either: the chain carries over untouched. Hinted pairs are marked with a
💡 and a silver frame instead of the gold one, and the win screen counts them.

## Hints (Indices)

Three hints per game, **reserved for holders / ⭐** — a non-holder sees an orange padlock on
the **Indice** button; tapping it opens the unlock modal. A hint briefly reveals a matching
pair, or — if one card is already face up — reveals that card's partner.

## Board layout

The grid picks its own column count from the space actually available, so it reflows
between portrait, landscape and small screens instead of overflowing (30 cards go 5×6 in
portrait, 10×3 in landscape).

In portrait the stage sits above the table; in landscape and on desktop it stands beside it.
One footlight per pair lights up along the stage as pairs are found.

Win the board → the cards **fly in a ring around Francis**, with fireworks, then a floating
BRAVO with Replay / Menu.

## Francis on stage

Francis is a cut-out puppet: one image atlas, deformed by meshes computed in `js/francis.js`
and drawn in WebGL, so every move is computed live rather than played from frames.

| Moment | What he does |
|--------|--------------|
| Deal | throws the cards from his wing |
| One card up | leans in, curious, and follows the card with his eyes |
| Pair | jumps, spins, tips his beret, crows, heart eyes — bigger as the combo grows |
| Miss | startled "Oups…", then worried and sad if misses pile up |
| Hint | magic trick, sparks fly to the cards; shrugs when a hinted pair is matched |
| One pair left | excited |
| No move for a while | bored after 11 s, asleep after 26 s, wakes with a start on the next tap |
| Tapped | reacts, and crows every fifth tap |

Without WebGL a still illustration replaces the puppet. `prefers-reduced-motion` turns off the
large effects.

## Pairing the deck

Each rank is a French postcard — its own place and palette, by day for red suits and by night
for black suits — while K / Q / J keep the Chicken Solitaire figures. The four suits of a rank
stay close, so a naive random draw would produce pairs that are hard to tell apart. Each deal
instead:

- draws the **face ranks first** (K / Q / J / A — the Roi, Reine and Francis artwork), then pip ranks;
- gives every pair a **distinct rank** for as long as ranks last;
- only reuses a rank with a suit of the **opposite colour** (needed once past 13 pairs);
- shows a **rank + suit badge** on each card face so the identity stays readable at tile size.

## Files

- `index.html` — page structure; `css/memory.css` — all styles
- `js/jeu.js` — rules, scoring, screens, Francis's lines (FR/EN)
- `js/francis.js` — the puppet: moods, gestures, WebGL drawing
- `js/decor.js` — painted curtains, stage and table; `js/fx.js` — sparks, feathers, confetti
- `assets/cartes/` — 52 faces and 3 backs (WebP); `assets/francis-rig.webp` — puppet atlas
- `outils/` — card generator, never loaded by the game. With a local server running from the
  parent folder: `node outils/fabrique.js http://localhost:8123/ChickenMemory/` (needs Playwright)
- `assets/card-art/`, `assets/roi.webp`, `assets/reine.webp`, `assets/triste.webp` — artwork of
  the previous version, no longer loaded
