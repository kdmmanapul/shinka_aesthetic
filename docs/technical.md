# Technical notes

This is the Simple 2D Edition, on the branch `shinka-2d-simple`. It has no three.js, no WebGL, no canvas, no video and no animation library. The 3D Edition on `main` and the 2D Edition on `feat/shinka-2d` have their own. All three share `src/content`, the routes, the search data and the booking form.

## Structure

| Path                    | Holds                                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `src/app`               | Routes and `globals.css`. Every page is prerendered as static HTML                                  |
| `src/content`           | All text and facts, typed. `pictures.ts` maps places to photographs, `mirror.ts` holds measurements |
| `src/features`          | Page sections: `home`, `procedures`, `doctors`, `consultation`                                      |
| `src/components/mirror` | `Sheet` and `Opening`: the wall and the mirror                                                      |
| `src/components`        | `Closing` (the evening wall and the booking question), `ContactList`, `JsonLd`, logo paths          |
| `src/components/layout` | Header with the menu, footer, logo, the "open now" line                                             |
| `src/lib`               | Opening hours, structured data                                                                      |
| `scripts`               | Asset preparation. Not part of the build                                                            |
| `assets-source`         | Originals: the clinic's photographs and the generated masters in `photos`                           |
| `tests`                 | Playwright                                                                                          |

Only a few parts run in the browser as React: the header (its menu), the "open now" line, the booking form, the procedure filter and the error page. Everything else is HTML from the server. `package.json` has no `gsap`, `@gsap/react` or `lenis`, so the page ships less JavaScript.

## The wall and the mirror

See [creative-direction.md](creative-direction.md) for the idea.

- **`.wall` and `.sheet`** (in `globals.css`). A wall is a size container. A sheet is one photograph, as tall as the wall (`--h`) and as wide as its ratio needs (`--ratio`, 2.3573 for the wide pictures). `--cx` says where the mirror is on the photograph, and `--stand` where it should stand in the window. The sheet is placed so that the mirror stands there, and never further than the edge of the photograph. A window wider than the sheet shows white on the left, which is why the photograph fades out there with a mask.
- **Phones.** Under 640 px the sheet uses the tall crop of each photograph (`hero-tall`, `mirror-tall`, `mirror-empty-tall`, `evening-tall`, ratio 0.95) and `--cx-tall`. The same boxes are given for both crops, and CSS picks the one on screen.
- **`Sheet`** draws one photograph as a `<picture>`. Phones get the tall crop. It uses `getImageProps` from `next/image`, so the browser picks the prepared width that fits its screen. With `eager`, the picture loads at high priority. Without it, it is lazy.
- **`Opening`** is the top of the procedure pages, About and the 404 page. Given a `view`, it puts a photograph behind the glass of `mirror` (the frame, with a transparent glass) and places it so that the point of interest is in the middle of the glass. Without a view, it shows `mirror-empty` (an empty mirror).
- **`pictures.ts`** holds the data: which photograph belongs to each concern, how wide it is in the row on the home page (`CONCERN`), and what the mirror shows on each procedure page (`VIEW`: a photograph, a point on it, and how close). Intimate procedures have a general view with no close-up.
- **`mirror.ts`** is written by `scripts/build-photos.ts`: the outline of the mirror in the opening photograph, and where the glass is in `mirror`. Do not edit it by hand.
- **`Closing`** is the evening wall with the booking question, at the end of the home, services, about and procedure pages. On a procedure page its question is already answered. It is not on the consultation or 404 pages.
- **The consultation page** has its own layout: the empty mirror in a strip above the form on small screens, and beside the form (sticky) from 1024 px.
- **The services page** has no wall. It shows a heading and the index, with one photograph where each concern begins.
- **The illustrations line** is `PORTRAIT_NOTE` in `src/content/procedures.ts`, shown once in the footer of every page. Do not repeat it elsewhere.

### The opening

The home page starts as the oval of the mark. `Hero` builds a CSS `clip-path` polygon from the measured outline of the mirror in `mirror.ts`, and a second polygon of the same points grown around its own middle (6.2 times on wide screens, 2.8 on phones). Both have the same number of points, so CSS can go from one to the other. `open-room` takes 1.7 s, after 0.35 s. It runs only with `prefers-reduced-motion: no-preference`. With reduced motion, no clip is applied and the room is simply there. It needs no JavaScript.

### Change a picture

- **What the mirror shows on a procedure:** set `place` in `src/content/procedures.ts`, then check its entry in `VIEW` in `src/content/pictures.ts`. Places that show the general view are right for intimate procedures.
- **A photograph, or a new one:** put the master `.webp` in `assets-source/photos` and run `pnpm assets:photos`. A new person needs an entry in `PICTURES` and `VIEW` in `pictures.ts`. If the mirror moves in the opening photograph, the script finds it again. Its starting points for the search are in the script.
- **The shared-link picture:** `pnpm assets:og` rebuilds `public/assets/images/og.jpg` from `hero.webp`.

## Motion

CSS only. Nothing animates except the opening and a few small things:

- The opening room (`clip-path`).
- Photographs settling as they scroll into view, and the header hairline. These use scroll-driven animations behind `@supports`.
- The recovery lines on procedure pages growing, the menu fading in, the "Scroll down" line, and hover and press states.

Every movement runs only under `prefers-reduced-motion: no-preference`, except hover and press.

How the page protects itself:

- Headings and text are real HTML, visible before any script runs. The home page can be read with JavaScript off.
- With reduced motion, nothing moves.
- Without scroll-driven animations, photographs and the header stay still.
- Type over a picture is checked against the rendered pixels by the tests.

The "Scroll down" link (`.hero-cue`) is shown only on wide screens in landscape that are at least 640 px tall. It goes to the two sentences under the opening. On phones, the next words already show.

Next.js carries the 404 page inside every other page, and React preloads every picture in it that is not lazy. The 404 page's picture (`mirror-empty`) is lazy, and so is the evening picture in `Closing`. Keep them lazy, or every page downloads them first. A test checks that `mirror-empty` is not requested on a procedure page.

## Fonts

Zen Old Mincho (400) for headings, Zen Kaku Gothic New (400 and 500) for text. `scripts/build-fonts.ts` downloads them from the Google Fonts repository and subsets them to Latin: about 42 KB in all. The two used for first paint are preloaded. Stand-ins named `Mincho Fallback` and `Gothic Fallback` are sized to match, so the swap does not move the layout.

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

The question at the end of most pages ("What would you like to improve?", then "Start booking") opens the form with the procedure already chosen.

The WhatsApp option assumes that +63 960 649 6914 is active on WhatsApp, as the old site does.

## Deploy to Vercel

Nothing has been deployed.

1. Push the project to a Git repository and import it in Vercel. The defaults are correct.
2. Add the environment variables.
3. Check the preview, including one real booking request.
4. Point shinka.ph at the project, and redirect shinkaclinicph.net to it path by path. The paths are the same.
5. Submit `/sitemap.xml` in Google Search Console.

If the editions stay alive, deploy each branch as its own project or preview, and choose one for shinka.ph.

## Memory

The server never resizes a picture. The Next.js image optimiser does that work on the first request for every size, and the walls and portraits of this edition are large: with eight visitors it reached 749 MB, more than a 512 MB instance has, such as the small ones on Render.

So every picture is prepared beforehand. `pnpm assets:images` (the clinic's photographs) and `pnpm assets:photos` (the generated ones) write one file for each width in `src/lib/image-sizes.ts`. `src/lib/image-loader.ts` points `next/image` at them. The walls go up to 3840 px, their phone crops to 1200 px, and everything else to 2000 px. After adding a picture or a width, run the command and commit the files. A test checks that every file exists and that the optimiser is off.

The server needs about 110 MB at rest and stayed under 200 MB with eight visitors, measured on a Windows PC.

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

## Design guidance

Public guidance on design quality was read, and none of it is installed as a tool: UI/UX Pro Max, Impeccable, Taste Skill, Anthropic's frontend design skill and Vercel's web interface guidelines.

## What the tests cover

Run with `pnpm test`. It builds the site and serves it on port 3217. Desktop and mobile run every test unless a test says otherwise.

- `site.spec.ts`: all 47 procedure pages, redirects, the 404 page, sitemap and robots, internal links, one heading and no sideways scroll on each page, structured data, the home page without JavaScript, the procedure filter, each concern on the home page leading to its place in the index, and the header: the booking button stays in reach, the current page is marked on wide screens, and the menu on phones.
- `booking.spec.ts`: a booking from a procedure to a finished request, error messages, Sundays, the question at the end of a page handing its choice to the form, and the contact links.
- `experience.spec.ts`: axe rules for WCAG 2.2 AA, contrast of type over pictures measured from rendered pixels, the skip link, and screenshots with reduced motion.
- `mirror.spec.ts`: the mirror shows the right photograph on five procedure pages, intimate procedures get no close-up, the room opens with motion and is simply there without it, the 404 picture is not loaded inside other pages, "Scroll down" leads to the clinic's two sentences, no canvas, video, three.js or animation library on three pages, the footer line about illustrations appears once, and patient photographs are shown whole with no filter, clip, mask or transform.

## Test results

17 December 2026. Type check, lint, formatting and production build pass. `pnpm audit --prod` reports no known vulnerabilities.

Playwright: 106 passed, 6 skipped because they apply to one screen type only.

The pages were also checked by eye from 320 to 2500 px wide, and on a phone-sized screen held sideways.

### Speed

Lab measurements in Chrome on a desktop PC, from the local production server. "Mobile" is the same PC with a phone-sized window, a 4x slower processor and a slow 4G connection.

| Page         | Largest paint, desktop | Largest paint, mobile | First view, mobile |
| ------------ | ---------------------- | --------------------- | ------------------ |
| Home         | 0.7 s                  | 1.2 s                 | 365 KB             |
| Services     | 0.1 s                  | 0.9 s                 | 293 KB             |
| About        | 0.1 s                  | 1.5 s                 | 349 KB             |
| Consultation | 0.1 s                  | 0.9 s                 | 290 KB             |
| Rhinoplasty  | 0.1 s                  | 1.4 s                 | 411 KB             |
| Liposuction  | 0.1 s                  | 1.5 s                 | 405 KB             |

Layout shift stays at or below 0.0005 everywhere. Opening the menu on the slowed phone responds in 64 ms. Targets were 2.5 s, 0.1 and 200 ms. Real visitors' figures will differ, so watch them after launch.

The home page holds back its first picture on purpose: the mirror opens into the room in 1.7 seconds.

## Known limits

- Nothing has been deployed.
- Only Chrome was tested. Check Safari and Firefox.
- No real phone was tested.
- Lighthouse was not run.
- axe finds only part of all accessibility problems. A screen reader pass by a person is still needed.
- The form has no rate limit. Add a Vercel Firewall rule or a CAPTCHA if spam arrives.
- Delivery through Resend has not been tested, because it needs an account.
- The form asks for a preferred date. It does not check the clinic's calendar.
- Reference screenshots in `tests` were made on Windows. Other systems need their own: run `pnpm test --update-snapshots` there once.
- The photographs in `public/assets/photos` weigh about 3 MB on disk. Visitors get resized versions, but on a slow connection the larger ones take a moment.
- The wall and the mirror are generated pictures. They are not the clinic. The clinic has no photographs of its interior.
- Skinfill Bacio has no usable photograph and shows the clinic's mark.
- The Higgsfield plan used for the pictures may not cover commercial use. Confirm it.
