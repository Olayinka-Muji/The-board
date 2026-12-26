# The Board

Open this folder in VS Code (File > Open Folder), then open `index.html` in a browser.
With the "Live Server" extension, right-click `index.html` and choose "Open with Live Server" to see changes as you save.

| To change | Edit |
|---|---|
| Words on the page | `index.html` |
| Colours, sizes, spacing | `css/style.css` (the red is `--red` at the top) |
| WhatsApp number, contact email, scroll speed | the settings at the top of `js/script.js` |
| Which 8 photos are on the wall | `WALL` in `js/script.js` |
| Photo list and descriptions | `js/photos.js`, with the files in `images/photos` |
| The two comments | `QUOTES` in `js/script.js` |

To put it online, upload the whole folder to any web host. Phone tilt needs an https address.

## Before launch

`index.html` is a placeholder ("don't be cheeky… go back to the wrap"). The real website is `preview.html`.
To launch: delete `index.html`, rename `preview.html` to `index.html`, and remove its `<meta name="robots" content="noindex,nofollow">` line.
