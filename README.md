# Lunvel Portal

Bilingual product site for Lunvel on iPhone. Hosted on GitHub Pages with no build step or third-party runtime dependencies.

## Preview and maintain

Run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder. Open `http://127.0.0.1:8080/` and `http://127.0.0.1:8080/zh/`. Clips use Fetch and Web Audio, so open the HTTP server instead of a file URL.

- `art/` contains the Lunvel wordmark, scene covers, player graphics and illustrations. The hero and portrait Sleep cover adapt the app’s wide Sleep illustration.
- `videos/` contains five localized iOS Simulator recordings per language for `#videos`. The 720 × 1558 H.264 clips use the app’s stereo mix, demo recordings only and WebP posters. Select a poster to play inline. Verify that the initial page loads no MP4 files and that starting a sound or another video pauses the previous clip.
- `sounds/` contains 20 miniatures and 20-second stereo MP3 excerpts from the app’s synthesized background and detail stems. Each preview starts four seconds in, mixes the two stems at 1 to 0.8, targets −23 LUFS and fades out. Only requested clips load.
- `player.js` keeps the scene mappings in sync with the app’s SoundscapeCategory. Check all seven lists after changing the catalog. Switching tracks or closing the list should silence the previous clip.
- Check the distance, piano overlay and ten-second timer at `#demo`. These are browser approximations of the iOS controls. The website never asks for microphone access. Check keyboard navigation and reduced motion in both languages.

When changing `styles.css`, `player.js` or `mark.svg`, refresh the corresponding `?v=` value in both languages using the first ten characters of the file’s SHA-256 digest. This keeps returning visitors from loading an earlier asset with new HTML.

## Pages

- `/` — landing page (`index.html`)
- `/support.html` — support and FAQ
- `/privacy.html` — privacy policy
- `/terms.html` — terms of use

## App Store Connect URLs

- Marketing URL: `https://zhouyao.github.io/lunvel-portal/`
- Support URL: `https://zhouyao.github.io/lunvel-portal/support.html`
- Privacy Policy URL: `https://zhouyao.github.io/lunvel-portal/privacy.html`

The root pages are in English. Simplified Chinese pages use the same filenames under `zh/`.
Keep the two versions in sync and link each language switch to the matching page.

## 简体中文网址

- 官网 https://zhouyao.github.io/lunvel-portal/zh/
- 支持 https://zhouyao.github.io/lunvel-portal/zh/support.html
- 隐私政策 https://zhouyao.github.io/lunvel-portal/zh/privacy.html
- 使用条款 https://zhouyao.github.io/lunvel-portal/zh/terms.html

## Deploy

GitHub Pages is served from the `main` branch root. Push changes to `main` to update the live site. `.nojekyll` disables Jekyll processing.
