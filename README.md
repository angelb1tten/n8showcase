# My Nokia N8 Gallery

A static photo showcase styled like a Nokia N8 home screen. Plain HTML, CSS and JS, so it runs on GitHub Pages with no build step.

## Files

| File | What it is |
|---|---|
| `index.html` | The page |
| `photos.js` | **Edit this one.** Your photo list, contact link and About text |
| `style.css` | Styling |
| `app.js` | Paging, viewer, menu, slideshow |
| `assets/` | Phone image and fonts |
| `photos/` | Put your pictures here |

## Adding photos

1. Copy your images into `photos/`.
2. Open `photos.js` and add a line for each one:

```js
{ src: "photos/IMG_0001.jpg", caption: "Sunset", date: "2010-11-02", place: "Port Dickson" },
```

Each screen shows 8 photos. More photos add more pages, and you flip through them with the dots.

## Putting it on GitHub Pages

1. Create a new repo on GitHub, for example `n8-gallery`.
2. Upload every file in this folder, keeping the folder structure.
3. Go to **Settings → Pages**, then set **Source: Deploy from a branch**, **Branch: main / (root)**.
4. After a minute the site is live at `https://<your-username>.github.io/n8-gallery/`.

## Controls

- **Click a thumbnail** to open it on the phone screen.
- **← / →**, swipe, or horizontal trackpad scroll to change page or photo.
- **Options** opens Full screen, Slideshow and About.
- **Call** opens your `contact` link. Set it to `""` to hide the button.
- **Esc** goes back.

## Tips

- Resize photos to about 1600px wide before uploading so the page loads quickly. GitHub Pages also has a 1 GB size limit.
- File names are case-sensitive on GitHub: `IMG_01.JPG` and `IMG_01.jpg` count as different files.
