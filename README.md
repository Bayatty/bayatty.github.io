# THE BAYATT — website

Static Dari (RTL) site: one lesson page per Short, plus home, all lessons, glossary and about.
All pages are generated from **`src/data.mjs`**. Don't edit the `.html` files by hand: they are overwritten on every build.

## Commands (run inside this folder)

```powershell
node src/build.mjs     # rebuild all pages, sitemap.xml and robots.txt
node src/serve.mjs     # preview at http://localhost:8080
```

## Before going live: fill in `SITE` at the top of `src/data.mjs`
- `domain`: your real domain, e.g. `https://bayatt.tech` (used in canonical links, sitemap and share previews)
- `youtube`: your channel URL (empty = links go to a YouTube search for THE BAYATT)
- `tiktok`, `instagram`: optional; empty ones are hidden
- `topicForm`: optional link for "request a topic"

For each lesson, set `youtube: '<video id>'` once the Short is uploaded. The page then uses the
YouTube player instead of the local MP4. After that the matching `assets/video/*.mp4` can be deleted.

## Adding a new lesson
1. Copy one lesson object in `LESSONS` and put it **first** (newest first, so it becomes the featured lesson).
2. Thumbnail (the website uses gray/yellow versions; YouTube keeps the neon ones): add the source to FILES in `..\render\make_gray_thumbs.mjs`, run it, render with `node render/render.mjs --html x_thumbnail_gray.html --stills 0` and copy `render/stills/t_00.00.png` to `thumbs_gray/x.png`. Then save it as `assets/thumbs/<slug>.webp` and `.jpg` (540 px wide), and bump `V` in build.mjs:
   `ffmpeg -i ..\thumbs_gray\x.png -vf scale=540:-1 -quality 80 assets\thumbs\x.webp`
   `ffmpeg -i ..\thumbs_gray\x.png -vf scale=540:-1 -q:v 4 assets\thumbs\x.jpg`
3. Either set `youtube:` to the video ID, or compress the MP4 into `assets/video/<slug>.mp4`:
   `ffmpeg -i ..\x_short.mp4 -vf scale=720:-2 -c:v libx264 -crf 27 -preset slow -c:a aac -b:a 96k -movflags +faststart assets\video\x.mp4`
4. Add any new words to `TERMS` (glossary); add the slug to `PATH.slugs` if it belongs in the learning path.
5. `node src/build.mjs`

## Publishing (GitHub Pages, free)
Make a GitHub repo, push this folder, then Settings → Pages → deploy from branch `main` / root.
Add your custom domain there. `404.html` is picked up automatically.
