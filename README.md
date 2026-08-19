# 🃏 Chicken Memory

Card-pair memory game featuring **Francis le Coq**, in the same visual universe as the other
Francis le Coq mini-games (purple/gold theme, `$FRANC` / ⭐ holder unlocking, FR/EN).

The artwork is reused from **Chicken Solitaire** — the same illustrated deck, the same
purple/gold card back, the same `roi` / `reine` / `triste` interface art.

## Play

Open `index.html` (single-file web app, designed as a Telegram Web App / GitHub Pages page).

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

Each mode keeps its own **best score** and **best time**.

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

Win the board → a **card cascade + fireworks** win screen, then a floating BRAVO with
Replay / Menu.

## Pairing the deck

The illustrated deck repeats one rooster drawing across the pip cards, and within a rank the
four suits differ only by small colour/symbol accents — so a naive random draw would produce
pairs that are nearly impossible to tell apart. Each deal instead:

- draws the **face ranks first** (K / Q / J / A — the Roi, Reine and Francis artwork), then pip ranks;
- gives every pair a **distinct rank** for as long as ranks last;
- only reuses a rank with a suit of the **opposite colour** (needed once past 13 pairs);
- prints a **rank + suit badge** on each card face so the identity stays readable at tile size.

## Assets (`assets/`)

Card artwork lives in `assets/card-art/` with one file per card, plus `roi` (menu),
`reine` (mode select) and `triste` (locked modal). These are the Chicken Solitaire images
re-encoded to WebP for the web — same art, **13.1 MB → 1.25 MB**, which matters when a single
Expert board shows 30 of them.
