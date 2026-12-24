# Santa's white elephant

A white elephant gift exchange game for the TV. Santa pulls each player's name from his sack, players open or steal gifts, and a gift freezes and locks after three steals.

**Play it: https://mtestzc.github.io/santa-white-elephant/**

## How to play

1. Open the link on the TV and keep that tab open.
2. Guests scan the QR code and type their name. You can also add names yourself.
3. Press **Start the game**, then **Pick a name**.
4. Open a new gift, or choose one on the board to steal. If your gift is stolen, you open a new one.

The game is saved in the TV's browser, so a refresh does not lose it.

## How phones join

GitHub Pages only hosts files, so phones connect straight to the TV's browser with WebRTC. The free public [PeerJS](https://peerjs.com) server introduces the two sides. Some strict Wi-Fi networks block this. If that happens, type the names on the TV, or use the Cloudflare version below.

## Optional: run it on Cloudflare

`src/worker.js` is a small server that handles joining without WebRTC. You need Node.js and a free Cloudflare account.

    npm install
    npx wrangler login
    npx wrangler deploy

## Files

* `docs/index.html`: the game
* `docs/join.html`: the phone page
* `src/worker.js`: the optional Cloudflare server

The Santa photos were generated with AI.
QR codes use [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) and phone connections use [PeerJS](https://github.com/peers/peerjs) (MIT).
