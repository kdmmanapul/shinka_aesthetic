# Technical notes

## Structure

| Path                   | Holds                                                          |
| ---------------------- | -------------------------------------------------------------- |
| `src/app`              | Routes. Every page is prerendered as static HTML               |
| `src/content`          | All text and facts, typed                                      |
| `src/features`         | Page sections: `home`, `procedures`, `doctors`, `consultation` |
| `src/experience/sand`  | The garden                                                     |
| `src/experience/sound` | The optional sound, loaded on first press                      |
| `src/components`       | Header, footer, logo, motion pieces                            |
| `scripts`              | Asset preparation. Not part of the build                       |
| `tests`                | Playwright                                                     |

## The garden

One canvas sits in the root layout, behind every page, so moving between pages never rebuilds it.

- `scenes.ts` describes camera positions, for wide and tall screens.
- `SandSection.tsx` lets a page say which scene belongs where, and which type needs calm sand.
- `director.ts` moves towards the current scene and draws only when something changed.
- `renderer.ts` and `shaders.ts` are raw WebGL2: one full-screen shader and one small buffer for rake marks. This avoids
  shipping a 3D library.

How it protects the page:

- Headings are real HTML, visible before any script runs.
- Shaders compile in the background. The page shows a still of unraked sand until the garden is ready.
- Resolution drops by itself when frames run slow.
- Without WebGL2, or without JavaScript, still images of the same scenes take its place.
- With reduced motion, scenes change without travel, the opening is skipped, and nothing is pinned for long.

GSAP and ScrollTrigger drive motion. Lenis smooths wheel scrolling only; touch scrolling is native.

After changing a scene or a shader, run `pnpm assets:stills`, then `pnpm test --update-snapshots`.

## Environment variables

| Variable                         | Needed                              | Purpose                                    |
| -------------------------------- | ----------------------------------- | ------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`           | For any domain other than shinka.ph | Canonical links, sitemap, structured data  |
| `INQUIRY_WEBHOOK_URL`            | Option 1                            | Receives each request as a JSON POST       |
| `INQUIRY_WEBHOOK_SECRET`         | No                                  | Sent as a Bearer token                     |
| `RESEND_API_KEY`, `INQUIRY_FROM` | Option 2                            | Sends each request by email through Resend |
| `INQUIRY_TO`                     | No                                  | Defaults to clinic@shinka.ph               |

All except `NEXT_PUBLIC_SITE_URL` stay on the server. Pages are static, so redeploy after changing any of them.

## Consultation requests

1. The visitor submits. The server checks every field.
2. With an inbox connected, the request is delivered and the visitor sees a confirmation.
3. Without one, or if delivery fails, the visitor sees the finished message and sends it by WhatsApp, email or Messenger.
   The page says clearly that nothing has been sent yet.

Nothing is stored on the site, and request details never reach the logs. A hidden field stops simple spam bots.

The WhatsApp option assumes that +63 960 649 6914 is active on WhatsApp, as the old site does.

## Deploy to Vercel

Nothing has been deployed.

1. Push the project to a Git repository and import it in Vercel. The defaults are correct.
2. Add the environment variables.
3. Check the preview, including one real booking request.
4. Point shinka.ph at the project, and redirect shinkaclinicph.net to it path by path. The paths are the same.
5. Submit `/sitemap.xml` in Google Search Console.

## Redirects

| From          | To                  | Why                                 |
| ------------- | ------------------- | ----------------------------------- |
| `/about`      | `/about-us`         | In the live menu, returns 404 today |
| `/doctors`    | `/about-us#doctors` | In the live menu, returns 404 today |
| `/procedures` | `/services`         | Natural guess                       |
| `/book`       | `/consultation`     | Short form for print and social     |

`/`, `/about-us`, `/services`, `/consultation` and all 47 `/procedures/…` addresses are unchanged.

## Search

Every page has its own title, description and canonical link. Structured data covers the clinic, both doctors, each
procedure and breadcrumbs. No FAQ was written, because the clinic has not published answers to quote.

`robots.txt` keeps the live site's policy: search is welcome, AI training crawlers are not.

## Test results, 17 December 2026

Type check, lint, formatting and production build pass. `pnpm audit --prod` reports no known vulnerabilities.

Playwright: 79 passed, 3 skipped because they apply to one screen size only. Covered: all 47 procedure pages, redirects,
internal links, the booking form, search, keyboard use, the menu, sound, 320 px width, pages without JavaScript, pages
without WebGL, axe rules for WCAG 2.2 AA, and contrast of type measured against the rendered sand.

Delivery by webhook was tested by hand against a local mock: success, failure, spam trap, and no JavaScript. Delivery
through Resend has not been tested, because it needs an account.

### Speed

Lab measurements in Chrome on a desktop PC (GeForce RTX 4070 SUPER), from the local production server. "Mobile" is the
same PC with a phone-sized window, a 4x slower processor and a slow 4G connection.

| Page                 | Largest paint | Layout shift | Garden ready |
| -------------------- | ------------- | ------------ | ------------ |
| Home, desktop        | 0.5 s         | 0            | 1.9 s        |
| Home, mobile         | 0.8 s         | 0            | 3.1 s        |
| Consultation, mobile | 1.0 s         | 0.0002       | 2.7 s        |
| Rhinoplasty, mobile  | 0.7 s         | 0            | 2.7 s        |

Slowest response to a tap or click on the home page: 24 ms desktop, 40 ms mobile.

Targets were 2.5 s, 0.1 and 200 ms. These are lab figures. Real visitors' figures will differ, so watch them after launch.

## Known limits

- **No real phone was tested.** The slowdown above covers the processor, not the graphics chip. Try a mid-range Android and an iPhone before launch.
- Only Chrome was tested. Check Safari and Firefox.
- Lighthouse was not run.
- axe finds only part of all accessibility problems. A screen reader pass by a person is still needed.
- The form has no rate limit. Add a Vercel Firewall rule or a CAPTCHA if spam arrives.
- The form asks for a preferred date. It does not check the clinic's calendar.
- Reference screenshots in `tests` were made on Windows. Other systems need their own.
