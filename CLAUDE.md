# CLAUDE.md — Multi-Language Adaptation Guide for Claude

This repository contains **YouTube TTL Dublaj** (`tr-dublaj/`), a Manifest V3 Chrome extension that captures YouTube's live / auto-translated subtitle streams (`/api/timedtext`), renders a multi-line scrolling subtitle overlay (1–3 lines with live active-line highlighting), and performs real-time voiceover (TTS dubbing) using either the free browser Web Speech API or Azure Neural TTS.

The default implementation is configured for **Turkish (`tr` / `tr-TR`)**, and this codebase is intentionally clean, modular, and zero-build so you can **adapt it to any target language** in minutes.

---

## How to Adapt This Extension to Another Language

When the user asks you to adapt this extension to a target language (for example: **English `en-US`**, **German `de-DE`**, **Spanish `es-ES`**, **French `fr-FR`**, **Japanese `ja-JP`**, **Arabic `ar-SA`**, etc.), update these exact files:

### 1. Subtitle Language Filter — `tr-dublaj/content.js`
Find the line checking YouTube's `timedtext` URL parameters:
```js
const isTR = tlang === 'tr' || (!tlang && lang === 'tr');
```
Replace `'tr'` with the target ISO 639-1 YouTube language code (e.g., `'de'`, `'es'`, `'ja'`, `'ar'`, `'fr'`), or allow multiple/selectable target languages via `chrome.storage.sync`.

### 2. Browser TTS (Web Speech API) — `tr-dublaj/speech.js`
Update both the voice picker prefix and the utterance locale:
```js
const vs = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('tr'));
```
and:
```js
u.lang = 'tr-TR';
```
Replace `'tr'` and `'tr-TR'` with the target language prefix and BCP-47 locale (e.g., `'de'` / `'de-DE'`, `'es'` / `'es-ES'`, `'ja'` / `'ja-JP'`).

### 3. Azure Neural TTS (Optional) — `tr-dublaj/background.js`, `tr-dublaj/popup.html`, `tr-dublaj/popup.js`
- In `tr-dublaj/background.js`:
  - Update default `voice` (e.g., `'de-DE-KatjaNeural'`, `'es-ES-ElviraNeural'`, `'en-US-JennyNeural'`).
  - Update `xml:lang='tr-TR'` in the SSML template to match the target locale.
- In `tr-dublaj/popup.html` & `tr-dublaj/popup.js`:
  - Update the `<select id="voice">` `<option>` values and default `DL.voice` to Azure Neural voices for the target language.

### 4. UI Localization — `tr-dublaj/manifest.json`, `tr-dublaj/popup.html`, `tr-dublaj/popup.js`, `tr-dublaj/themes-data.js`
- Translate extension `name`, `description`, and `action.default_title` in `manifest.json`.
- Translate labels in `popup.html`, dynamic header text in `popup.js` (`hdr()`), and `'Varsayılan'` theme label in `themes-data.js`.
- Note for non-Latin scripts (Cyrillic, Arabic, CJK, etc.): `tr-dublaj/fonts/` bundles Latin/Latin-Ext WOFF2 fonts; fallback system fonts in `themes-data.js` will handle other scripts, or you can add matching OFL fonts.

---

## Architecture Quick Reference

Load order in `tr-dublaj/manifest.json`:
1. `inject.js` (`world: "MAIN"`, `document_start`) — Intercepts `fetch` & `XMLHttpRequest` calls to `/api/timedtext` and posts subtitle payloads via `window.postMessage`.
2. `parse.js` — Parses `json3` and `xml` timedtext into merged sentence cues `[{ s, d, text }]`, stripping stage notes like `[Music]` and `♪`.
3. `themes-data.js` — Single source of truth for the 6 game-inspired visual themes.
4. `core.js` — Shared namespace `window.TRDUB`, defaults, event bus (`on`/`emit`), and Chrome storage sync.
5. `theme.js` — Applies CSS custom properties for the selected subtitle theme.
6. `fit.js` — Dynamically scales subtitle font size relative to the YouTube player width (960px baseline).
7. `view-flow.js` — Multi-line scrolling subtitle overlay (1–3 visible lines) with active spoken sentence highlight.
8. `speed.js` — Video playback speed control, original audio ducking, and temporary slow-down if TTS falls behind.
9. `speech.js` — Web Speech API & Azure Neural TTS playback with caching and prefetching.
10. `engine.js` — Single source of truth for timing, cue queueing, ad detection, and focus synchronization.
11. `content.js` — Bootstraps message listening and YouTube SPA navigation (`yt-navigate-finish`).

## Verification After Editing
1. Open `chrome://extensions`, enable **Developer mode**, and click **Reload** on the unpacked `tr-dublaj` extension.
2. Open any YouTube video with subtitles, enable **CC** and select/auto-translate to your target language.
3. Append `&trdubdebug` to the YouTube URL to inspect verbose console logs from `window.TRDUB.dbg`.
