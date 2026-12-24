# Santa's white elephant

A white elephant gift exchange game for the TV. Santa pulls each player's name from his sack, players open or steal gifts, and a gift freezes and locks after three steals.

**Play it: https://mtestzc.github.io/santa-white-elephant/**

## How to play

1. Open the link on the TV and keep that tab open.
2. Guests scan the QR code and drop their name in Santa's sack. You can also write names on the TV.
3. Press **Start the game**, then **Pick a name**. Santa pulls out the next player.
4. That player opens a wrapped gift or steals an open one. If your gift is stolen, you open a new one.
5. Each steal freezes the gift a little more. After three it is locked in ice.

## What phones can do

* Flick a snowball to aim it at Santa: 3 points for his face, 5 for his pom pom. Hit him too often and he throws one back.
* Launch fireworks, ring a bell (tap or shake), and shout a message onto the TV.
* Guess who Santa picks next, and vote on whether the player should open or steal.
* Play a whole turn: choose or steal a gift and write what was inside.

On the TV itself, clicking anywhere that is not a button throws a snowball too.

**Undo** takes back the last move. **Reset** starts a new game with the same players, or clears everything. The game is saved in the TV's browser, so a refresh does not lose it.

## How phones join

GitHub Pages only hosts files, so names travel from the phone to the TV through the free public [PeerJS](https://peerjs.com) server over a secure web socket. If that service is down, type the names on the TV, or use the Cloudflare version below.

## Optional: run it on Cloudflare

`src/worker.js` is a small server that handles joining without PeerJS. You need Node.js and a free Cloudflare account.

    npm install
    npx wrangler login
    npx wrangler deploy

## Files

* `docs/index.html`, `docs/style.css`: the screens and how they look
* `docs/app.js`: the game
* `docs/fx.js`: snow, snowballs, confetti and sound
* `docs/santa.js`, `docs/rig.js`: the living Santa. His photos are cut into parts and moved by joints with WebGL, so he digs, lifts his arm and pulls out the card
* `docs/join.html`: the phone page
* `src/worker.js`: the optional Cloudflare server

The photos were generated with AI in Canva. The ice was made with code from the gift photos.
QR codes use [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) and phone connections use [PeerJS](https://github.com/peers/peerjs) (MIT).
