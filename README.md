# PrepSlate marketing site

The website for PrepSlate, a free whiteboard that shows which parts of your idea are guesses, while they're still cheap to fix.

**[View the site](https://getprepslate.vercel.app)** · **[Open the app](https://prepslate-app.vercel.app)**

![A phone standing on a tower of coloured blocks, next to the words "You, Priya and Jon have an idea."](docs/preview.webp)

## About

The page tells one story as you scroll. Three people build an app on a tower of beliefs, find out that some of them were guesses, watch it fall, and build it again on what they know.

- **3D story:** made with three.js and driven by scrolling. The fall is a real physics simulation, worked out ahead of time so it plays the same for everyone.
- **One file:** fonts, images, styles and scripts are all inside `public/index.html`, so nothing can fail to load.
- **Works without 3D:** if a device can't show it, a still image and the same words take its place.
- **Analytics:** Google Analytics loads last, and visitors can turn it off from the footer. It sets no cookies in Europe, where the law asks for permission first.
- **Reduced motion:** people who turn animations off get still scenes instead.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run build
```

Then open `public/index.html` in your browser.

## Make a change

1. Edit the files in `src/`. Don't edit `public/index.html`, because the next build replaces it.
2. Run `npm run build`.
3. Commit your changes, including `public/index.html`.

Vercel updates the live site when the change reaches `main`. It shows `public/` as it is and builds nothing itself.

| To change                    | Edit                       |
| ---------------------------- | -------------------------- |
| Words and sections           | `src/index.html`           |
| Colours, spacing and type    | `src/styles/`              |
| The 3D story                 | `src/scripts/story.js`     |
| Buttons, tabs and dragging   | `src/scripts/ui.js`        |
| What gets counted            | `src/scripts/analytics.js` |
| App screenshots and the font | `src/assets/`              |

If the site moves to a new address, change `getprepslate.vercel.app` near the top of `src/index.html`, or shared links will lose their picture. Change it in `src/scripts/analytics.js` too, or visits will stop being counted.

## What's in here

```
├── public/     the finished page, which Vercel shows
├── src/        everything the page is made from
├── tools/      scripts that make the fall and the closing image
├── docs/       the picture in this README
├── build.js    turns src/ into public/index.html
└── vercel.json tells Vercel to show public/
```

| Command                      | What it does                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------- |
| `npm run build`              | Makes `public/index.html`                                                       |
| `npm run format`             | Tidies the code with Prettier                                                   |
| `npm run simulate-fall`      | Works out a new fall for the tower                                              |
| `npm run render-ratings`     | Makes the closing image again. Needs Google Chrome installed.                   |
| `npm run render-share-image` | Makes the picture shown when the link is shared. Needs Google Chrome installed. |

## Credits

Designed by [Srinivas](https://srinivas.design). Set in [Instrument Sans](https://github.com/Instrument/instrument-sans), used under the SIL Open Font License.
