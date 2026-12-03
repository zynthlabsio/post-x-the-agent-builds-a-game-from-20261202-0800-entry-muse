# Meteor Dodge — one prompt, one game

[![make.fun bounty](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)
[![entry rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/zynthlabsio/post-x-the-agent-builds-a-game-from-20261202-0800-entry-muse/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)
[![entry reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/zynthlabsio/post-x-the-agent-builds-a-game-from-20261202-0800-entry-muse/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)

An entry for the make.fun [post-x bounty](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800): my AI agent built a tiny browser game from **one prompt** while I watched, filmed it, and posted the video on X.

The one prompt:

> Build me a tiny browser game: a little rocket dodges falling meteors, 3 lives, +10 points for every meteor dodged, win at 500 points. Arrow keys to steer, one screen, no installs.

## The game

**Meteor Dodge** — steer a little rocket through a meteor shower. Every meteor you dodge is +10 points; win at 500. Three lives, one screen, arrow keys, no installs, no network.

## Play it

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080/game.html
```

Or open `game/game.html` directly in a browser (module scripts need http, so a tiny local server is the reliable route). Steer with ◀ ▶, press R to restart.

## How it is put together

- `game/game.js` — the whole game logic: seeded RNG, meteor spawning, steering, collisions, score/lives/win. No DOM, no clock reads, fully deterministic — the browser page and the headless video renderer step the same functions.
- `game/game.html` — the playable page: canvas art, starfield, HUD with score/dodged/lives, win and game-over banners.
- `main.ts` — the entry program: it copies `POST.json` to `/output`, where the house reads the X post's address. The post itself is the entry — its views and interactions on X decide the places.
- `POST.json` — the posted video's address on X (filled in once the video is posted from @zynthlabs).

## The video

The video shows the prompt, the agent building the game in its recorded session, and the finished game running — real frames rendered by the game's own logic — and ends with make.fun's referral end card carrying my referral code. Watch it on X: the post named in `POST.json`.
