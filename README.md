# Lunvel Portal

Lunvel product site in nine languages. Hosted on GitHub Pages with no build step or third-party runtime dependencies.

## Preview and maintain

Run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder. Open `http://127.0.0.1:8080/` and `http://127.0.0.1:8080/zh/`. Clips use Fetch and Web Audio, so open the HTTP server instead of a file URL.

- `art/` contains the Lunvel wordmark, scene covers, player graphics and illustrations. The hero and portrait Sleep cover adapt the app’s wide Sleep illustration.
- `videos/` contains English and Simplified Chinese iOS Simulator recordings for `#videos`. The 720 × 1558 H.264 clips use the app’s stereo mix, demo recordings only and WebP posters. Select a poster to play inline. Verify that the initial page loads no MP4 files and that starting a sound or another video pauses the previous clip.
- `sounds/` contains 31 miniatures and 20-second stereo MP3 previews for nine scenes. The 1.0.1 clips use seconds 4–24 of the matching Lunvel Music and Environment 5.3 opening stereo renders (`<id>-0-stereo.m4a`). For meadow and leaves, mix the current Worlds background and detail stems at 1 to 0.8. Fade in for 180 ms and out over the last two seconds, target −23 LUFS before encoding at 48 kHz / 128 kbps. Refresh the audio query in player.js and the noscript links together. Recalculate the 40 half-second peak values when replacing the Listen now clip (umber). Keep the moon illustration, Sleep list order and coast previews in the distance and timer demos.
- `player.js` keeps the scene mappings in sync with the app’s SoundscapeCategory. Check all scene lists after changing the catalog. Switching tracks or closing the list should silence the previous clip.
- Check the distance, piano overlay and ten-second timer at `#demo`. These are browser approximations of the iOS controls. The website never asks for microphone access. Check keyboard navigation and reduced motion in every language, including right-to-left Arabic.

When changing `language.js`, `styles.css`, `player.js` or `mark.svg`, refresh the corresponding `?v=` value across all pages using the first ten characters of the file’s SHA-256 digest. This keeps returning visitors from loading an earlier asset with new HTML.

## Pages

- `/` — landing page (`index.html`)
- `/support.html` — support and FAQ
- `/privacy.html` — privacy policy
- `/credits.html` — sound credits
- `/terms.html` — terms of use

## App Store Connect URLs

- Marketing URL: `https://zhouyao.github.io/lunvel-portal/`
- Support URL: `https://zhouyao.github.io/lunvel-portal/support.html`
- Privacy Policy URL: `https://zhouyao.github.io/lunvel-portal/privacy.html`

## Languages and shared assets

English lives at the root. Each directory below has the same five HTML filenames.

| Language | Directory |
| --- | --- |
| Simplified Chinese | `zh/` |
| Traditional Chinese | `zh-hant/` |
| Japanese | `ja/` |
| Korean | `ko/` |
| Mexican Spanish | `es/` |
| Brazilian Portuguese | `pt-br/` |
| Thai | `th/` |
| Arabic | `ar/` |

Keep language menus and alternate links pointed at the matching page. The menu works without JavaScript. `language.js` preserves the current section when switching languages.

Reuse the English artwork, posters and `videos/en-*` clips for all locales except Simplified Chinese, which retains its existing media. All locales share the same sound files. Update `#player-labels` in each new locale’s index when changing dynamic player text. English and Simplified Chinese use the defaults in `player.js`.

## 简体中文网址

- 官网 https://zhouyao.github.io/lunvel-portal/zh/
- 支持 https://zhouyao.github.io/lunvel-portal/zh/support.html
- 隐私政策 https://zhouyao.github.io/lunvel-portal/zh/privacy.html
- 使用条款 https://zhouyao.github.io/lunvel-portal/zh/terms.html

## Deploy

GitHub Pages is served from the `main` branch root. Push changes to `main` to update the live site. `.nojekyll` disables Jekyll processing.
