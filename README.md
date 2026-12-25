# Santa's white elephant

A white elephant gift exchange game for the TV. Santa pulls each player's name from his sack, players open or steal gifts, and a gift freezes and locks after three steals.

**Play it: https://mtestzc.github.io/santa-white-elephant/**

## How to play

1. Open the link on the TV and keep that tab open.
2. Guests scan the QR code and drop their name in Santa's sack. You can also write names on the TV.
3. Press **Start the game**, then **Pick a name**. Santa pulls out the next player.
4. That player opens a wrapped gift or steals an open one. If your gift is stolen, you open a new one.
5. Each steal freezes the gift a little more. After three it is locked in ice.

## Just snowballs

"Just play snowballs" on the first screen starts the snowball game alone: no names are drawn and no gifts are involved. Play as many rounds as you like, then press "Start the white elephant". All points go back to zero and the real game begins with the same players.

## Language

The site is in English. Farsi, right to left, is one button away in the house rules, or open the page with `?lang=fa`. All sentences are in `docs/lang.js`.

## The snowball round

Before every pick there is a 20 second round. Santa counts 5, 4, 3, 2, 1 out loud first (`voice.js` holds the recordings). Players aim a crosshair on the TV by dragging on their phone and let go to throw.

* Ornament 3, gingerbread man 4, bell 5, star 10, Santa's pom pom 5 (once per round), coal minus 5. Three hits in a row count double.
* There are six kinds of round, from "Warm up" to "Everything at once", and every round is a little faster.
* Everyone starts with 5 slips in the sack and every point adds one more, so more points always mean a higher chance to be picked.
* Every phone shows the same targets as the TV, live, so nobody has to watch the TV. The host can switch this off in the house rules to make everyone look up.
* Players who already had their turn can throw for a friend.
* While someone chooses a gift, the snowball game stops.

## Sound

The music and the sounds are real recordings, kept in `docs/a`.

* **Songs:** "We Wish You a Merry Christmas" (traditional) plays softly between rounds, "Jingle Bells" (James Pierpont, 1857) during a snowball round, and "Carol of the Bells" (Mykola Leontovych) while Santa digs in the sack. All were arranged for this game and played with recorded instruments from [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) and the [Versilian Community Sample Library](https://github.com/sgossner/VCSL), both public domain (CC0). The note icon at the top turns the music off.
* **Santa's laugh:** "Male Laughter" by Eneasz on Freesound, public domain (CC0), made deeper.
* **Santa's words:** the countdown and the names come from the Kokoro voice model (Apache 2.0). `docs/n` holds a general list of common first names. The device's own voice says any other name.
* **Snow, fireworks, applause and glass:** public domain (CC0) recordings from Freesound, taken from the ESC-50 collection: lwdickens, soundmary, daveincamas, snakebarney, AlaskaRobotics, C_Rogers and klangfabrik.
* **Coins, paper, cloth and whooshes:** public domain (CC0) packs by Kenney, Ben Burnes and others, from the [CC0 Public Domain Sounds](https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds) collection.

`fx.js` plays them on the TV and `join.html` on the phones. If a recording has not arrived yet, a simple tone made in the browser takes its place. Browsers stay silent until the first click on the page.
* No phone? Click your name on the TV, then click the targets. The round can be skipped, ended early, or turned off in the house rules.

`range.js` holds the targets and is shared by the TV and the phones, `round.js` draws the round, and `app.js` keeps the score and does the weighted pick (`drawOne`).

## What phones can do

* Practice in the lobby: drag to aim, let go to throw. After three snowballs in the face, Santa throws a huge one back and laughs at whoever threw last, by name.
* Launch fireworks, ring a bell (tap or shake), and shout a message onto the TV.
* Guess who Santa picks next, and vote on whether the player should open or steal.
* Bribe Santa. It lands on the TV as a giant banknote. The host can turn it off in the house rules.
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
