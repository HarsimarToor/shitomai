# Shitomai, concept jewelry store

A demo by Simmerly Web. The brand, pieces and prices are made up. Nothing can be bought and nothing is sent anywhere.

## Run it

1. Extract the zip and open the folder in VS Code.
2. Open a terminal and type `npm run dev`.
3. The site opens at http://localhost:3000. There is nothing to install, you only need Node.

Do not open `index.html` by double clicking, the models will not load that way.

## What is where

| Folder | What it holds |
|---|---|
| `js/config.js` | Brand name, pieces, prices, metals and stones. Change the name here and it changes everywhere |
| `js/home.js` | The serpent on the home page: how it moves, watches the cursor and becomes a ring |
| `js/silk.js` | The satin behind every page. Real cloth pictures under six lamps, the lamp nearest your cursor shines the most. Room colours are at the top |
| `js/words.js` | How letters and words arrive |
| `js/jewel.js` | The buttons cut like stones, the ring that slips on and the tray of pieces |
| `js/pages.js` | Rings, necklaces, bracelets, pendants, shop, piece and checkout |
| `js/gl.js` | The light: gold, diamonds, pearl. Everything is drawn live by the graphics card |
| `js/view.js` | Turning a piece in any direction |
| `js/try.js` | Trying a ring on with the camera, a photo or the sample hand |
| `css/style.css` | All colours and layout |
| `m/` | The 3D models |
| `a/` | Still pictures, shown while a model loads or when a device has no 3D |
| `try/` | Hand tracking by Google MediaPipe (Apache 2.0). The camera picture stays on the device |

## For filming

Press P on any story page and it scrolls by itself. Scroll or touch to stop it.

## If it feels slow

The site measures how fast the computer draws and makes the work lighter by itself within a second or two. Press F to see the speed and which graphics card the browser uses. On a Windows laptop with two graphics cards, open Settings, System, Display, Graphics, add your browser and choose High performance.

## Thanks to

three.js 0.188 (MIT) for talking to the graphics card, saved in `js/three.js`.

## Fonts

Bodoni Moda and Jost, both under the SIL Open Font License, saved in `fonts/`.
