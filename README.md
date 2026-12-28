# Videlto

Source for [videlto.online](https://videlto.online), a free web app that turns product photos into short video ads.

Videos are made in the visitor's browser. The site needs no API key, no Python and no database to work.

## What it does

- **Three styles:** Explainer (pointers name the features), Spotlight (headline and offer badge) and Story (camera glides over a full-screen photo).
- **Six templates:** sale, new arrival, festival, menu special, now open and product tour. Settings are in `src/lib/studio/templates.ts`, and their pages in `src/content/templates.ts`.
- **Four sizes:** 9:16, 4:5, 1:1 and 16:9, one at a time or all together.
- **Sound:** generated music, the user's own track, or a recorded voiceover.
- **Brand:** logo, colour and name, remembered on the device.
- **Extras:** plain background removal, cover image, captions and hashtags.
- **Free tools:** image resizer, caption generator and colour palette, under `/tools`. Names, menu labels and page colours are in `src/content/tools.ts`.
- **Optional AI:** a "Write with AI" button that appears only when `GEMINI_API_KEY` is set. It suggests a headline from the seller's own words (checked in `src/lib/studio/ownWords.ts`) and never changes the features.

## Run it

Needs Node.js 22.5 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Settings are optional and listed in [`.env.example`](.env.example).

## Where things are

| Path | What is there |
| --- | --- |
| `src/lib/studio/` | The video engine: drawing, music, wording, export |
| `src/components/studio/` | The editor on `/create` |
| `src/components/tools/` | The free tools |
| `src/content/` | Text for the home page, landing pages, sitemap and `llms.txt` |
| `src/lib/site.ts` | Titles, share cards and structured data |
| `src/app/api/` | Image link import, optional AI wording, older order system |

To add a page, create it under `src/app/` and list it in `src/content/pages.ts`. The sitemap, footer and `llms.txt` update from that list.

## Browser support

MP4 export uses WebCodecs, available in current Chrome, Edge and Safari. Browsers without it record the video in real time instead, and may save WebM.

## Deploy

`render.yaml` and `Dockerfile` deploy to Render. Set `ADMIN_PASSWORD` in the Render dashboard to use `/admin`; without it, admin stays locked.

The older server-side Python renderer is off. To use it, build with `--build-arg SERVER_RENDER=1` on a server with about 2 GB of memory.
