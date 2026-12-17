# Technical notes

## Structure

| Path                    | Holds                                                          |
| ----------------------- | -------------------------------------------------------------- |
| `src/app`               | Routes. Every page is prerendered as static HTML               |
| `src/content`           | All text and facts, typed                                      |
| `src/features`          | Page sections: `home`, `procedures`, `doctors`, `consultation` |
| `src/experience/figure` | The 3D figure                                                  |
| `src/experience/sand`   | The garden                                                     |
| `src/experience/sound`  | The optional sound, loaded on first press                      |
| `src/components`        | Header, footer, logo, motion pieces                            |
| `scripts`               | Asset preparation. Not part of the build                       |
| `tests`                 | Playwright                                                     |

## The figure and the garden

Each has one canvas in the root layout, behind every page, so moving between pages never rebuilds it. Only one shows at a
time, and each loads only when one of its sections is near.

Both have the same parts, in `src/experience/figure` and `src/experience/sand`:

- `scenes.ts` describes camera positions, for wide and tall screens.
- `FigureSection.tsx` and `SandSection.tsx` let a page say which scene belongs where.
- `director.ts` moves towards the current scene and draws only when something changed.
- `renderer.ts` draws. The garden is raw WebGL2: one full-screen shader and one small buffer for rake marks. The figure
  uses three.js, which loads after the page is readable.

How they protect the page:

- Headings are real HTML, visible before any script runs.
- The page shows a still of the same scene until the live one is ready.
- The detailed head loads first. The body follows only on pages or tabs that need it.
- Resolution drops by itself when frames run slow.
- Without WebGL2, or without JavaScript, the stills stay.
- With reduced motion, scenes change without travel, the figure stands still, and nothing is pinned for long.

### Change the figure

- **A procedure's view:** set `place` in `src/content/procedures.ts`. The places and their rings are in
  `src/experience/figure/scenes.ts`.
- **The models or the room:** put new files in `assets-source/figure` and run `pnpm assets:figure`.
- **After any change to a scene or shader:** run `pnpm dev`, then `pnpm assets:stills`, then
  `pnpm test --update-snapshots`.

## Motion

GSAP and ScrollTrigger drive motion. Lenis smooths wheel scrolling only; touch scrolling is native.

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

## Memory

The server never resizes a picture. The Next.js image optimiser does that work on the first request for every size, and with eight visitors it reached 673 MB, more than a 512 MB instance has, such as the small ones on Render.

So the clinic's photographs are prepared beforehand. `pnpm assets:images` writes one file for each width in `src/lib/image-sizes.ts`, and `src/lib/image-loader.ts` points `next/image` at them. After adding a photograph or a width, run that command and commit the files. A test checks that every file exists and that the optimiser is off. The models, the room and the stills were fixed files already. The 3D is drawn by the visitor's device and costs the server nothing.

The server needs about 110 MB at rest and stayed under 190 MB with eight visitors, measured on a Windows PC.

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

Playwright: 113 passed, 25 skipped because they apply to one screen type only. Covered: all 47 procedure pages,
redirects, internal links, the booking form, search, keyboard use, the menu, sound, 320 px width, pages without
JavaScript, pages without WebGL, and axe rules for WCAG 2.2 AA. For the figure: each tab shows its own view, pointing at a
procedure moves the camera, she is whole wherever the scroll stops, intimate procedures mark nothing, and she stands
still with reduced motion.

Contrast of type is measured against the rendered pixels. For the tabs and a procedure page of each kind, that is done at
eight window sizes from 390 to 2400 px wide, with and without WebGL.

Delivery by webhook was tested by hand against a local mock: success, failure, spam trap, and no JavaScript. Delivery
through Resend has not been tested, because it needs an account.

### Speed

Lab measurements in Chrome on a desktop PC (GeForce RTX 4070 SUPER), from the local production server. "Mobile" is the
same PC with a phone-sized window, a 4x slower processor and a slow 4G connection.

| Page                 | Largest paint | Layout shift | Live 3D ready |
| -------------------- | ------------- | ------------ | ------------- |
| Home, desktop        | 0.3 s         | 0            | 2.3 s         |
| Home, mobile         | 0.9 s         | 0            | 12.0 s        |
| Rhinoplasty, mobile  | 0.8 s         | 0            | 11.8 s        |
| Liposuction, mobile  | 0.8 s         | 0            | 15.6 s        |
| Consultation, mobile | 1.0 s         | 0.0002       | 2.7 s         |

Consultation was measured before the figure was added, and does not use it. On a slow connection the models, up to
2.3 MB, take a while. The page is complete and usable meanwhile, with a still of the same view in their place.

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
