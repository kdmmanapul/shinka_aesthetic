# Technical notes

This is the 2D Edition, on the branch `feat/shinka-2d`. It has no three.js, no WebGL and no canvas. The 3D Edition on `main` has them. Both share `src/content`, the routes, the search data and the booking form.

## Structure

| Path                      | Holds                                                                       |
| ------------------------- | --------------------------------------------------------------------------- |
| `src/app`                 | Routes and `globals.css`. Every page is prerendered as static HTML          |
| `src/content`             | All text and facts, typed. `portraits.ts` maps pages and places to pictures |
| `src/features`            | Page sections: `home`, `about`, `procedures`, `doctors`, `consultation`     |
| `src/components/portrait` | `Cutout`, `Blink` and `Opening`: the people                                 |
| `src/components/motion`   | `InRegister`, `BandEdge` and `PageTurn`                                     |
| `src/components/layout`   | Header with the menu, footer, logo, smooth scrolling                        |
| `src/lib`                 | GSAP setup, opening hours, structured data, small hooks                     |
| `scripts`                 | Asset preparation. Not part of the build                                    |
| `assets-source`           | Originals: the clinic's photographs and the generated portraits             |
| `tests`                   | Playwright                                                                  |

## The people and the bands

Five invented people were photographed in exactly the same position, so any horizontal band of one fits any other. See [creative-direction.md](creative-direction.md) for the idea.

- **`.band` and `.sheet`** (in `globals.css`). A stage is a size container. Each band is a window from `--from` to `--to`, and the sheet inside it is as large as the whole stage. Every band shows its own slice of the same sheet, so the slices meet at any screen size. Every other band moves the opposite way (`--dir`).
- **`Cutout`** draws one picture as a plain `img` with a `srcset` of AVIF files. They are already encoded in every width needed, so the Next.js image optimiser is not used for them. The clinic's own photographs use `next/image`, but not the optimiser either, see [Memory](#memory).
- **`Blink`** lays a short clip over the eyes of a still. It loads only when it is about to play, and plays only when motion is allowed.
- **`Opening`** is the top of every inner page. It takes a paper colour and a `view`, or five people for the mixed face on the 404 page.
- **`portraits.ts`** holds the data: which paper belongs to which person, which picture belongs to which concern (`CONCERN`), what moves closer when a procedure is pointed at (`SPOT`), and the picture at the top of each procedure page (`VIEW`).
- **`Hero`** (home) is a flip-book. GSAP and ScrollTrigger scrub a timeline while the stage is pinned. With motion allowed, `.flip` is 480svh high. Without motion it is one portrait and the manifesto follows as a list. A quiet "Scroll down" link in the opening leads to the concerns section.
- **`Concerns`** (home) keeps the picture of the chosen concern and the one before it. CSS slides one in and the other out, band by band.
- **`Treatments`** (home) is a plain list of six. Each shows its name, type and description at all times. On wide screens one picture beside the list (`.remedy-stage`) shows the product pointed at, and changes in bands. On phones each item (`.remedy`) has its own small picture. Skinfill Bacio has no usable photograph, so it shows the clinic's mark on a coloured plate.
- **The generated-faces line** is `PORTRAIT_NOTE` in `src/content/procedures.ts`, shown once in the footer of every page. Do not repeat it elsewhere.
- **`Visit`** (home) is the closing line-up. GSAP scrubs a `--shift` variable on each strip.
- **`InRegister`** cuts a heading in three. The server sends plain text, and plain text is what remains once the heading has settled. With `immediate`, it moves only when the visitor arrives from another page (`src/lib/visit.ts`).
- **`BandEdge`** and the footer wordmark use CSS scroll timelines (`view-timeline`, `animation-timeline`), not JavaScript. Browsers without scroll timelines get straight edges.

### Page change

The next page arrives in five bands by a view transition. Two details are easy to break.

1. **`PageTurn` must stand outside any element in a page.** It is a `ViewTransition` from React. React ignores a `ViewTransition` placed inside another element. `src/app/page.tsx` renders it as the first child of a fragment, and `Opening` does the same. Keep it that way in every new page.
2. **`globals.css` gives the root its own `view-transition-name`, with `!important`.** Without it, React names the root `none` and shrinks the layer, which cancels the snapshot of the whole page. The same block also forces `::view-transition` to full size. The old page does not animate. The new page is clipped with a `clip-path` animation named `page-turn`, cut where the portrait at the top of an inner page is cut.

Browsers without view transitions get a plain page change. With reduced motion, animation durations drop to almost nothing and the page still changes. A test counts exactly one view transition on a menu click.

Next.js docs for this are in `node_modules/next/dist/docs/app/guides/view-transitions.md`.

### Change a picture

- **A procedure's view:** set `place` in `src/content/procedures.ts`, then check `VIEW` and `SPOT` in `src/content/portraits.ts`. Places with no `SPOT` entry keep the general view, which is right for intimate procedures.
- **A person or a picture:** put the new `.webp` (and `.mp4` for a blink) in `assets-source/portraits`, keep the head in the same position, and run `pnpm assets:portraits`. It needs ffmpeg. Set `FFMPEG` if it is not on the PATH. The eye position used for the blink crop is the `EYES` constant in the script.
- **The shared-link picture:** `pnpm assets:og` rebuilds `public/assets/images/og.jpg` from the portraits.

## Motion

GSAP and ScrollTrigger drive the home page opening and the closing line-up. Lenis smooths wheel scrolling only. Touch scrolling is native, and reduced motion skips Lenis. Everything else is CSS: transitions, scroll timelines and the view transition. Every movement that is not essential runs only under `prefers-reduced-motion: no-preference`.

How the page protects itself:

- Headings are real HTML, visible before any script runs. A small inline script adds the class `js` to the page, and CSS sets up motion only when that class is there.
- With reduced motion, nothing slides, the hero does not pin, and its manifesto lines appear as a list.
- Without view transitions or scroll timelines, the page changes at once and section edges are straight.
- A blink the browser refuses to play leaves the still, which is enough.
- Type over a picture is checked against the rendered pixels by the tests.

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

If both editions stay alive, deploy each branch as its own project or preview, and choose one for shinka.ph.

## Memory

The server needs about 110 MB at rest and stayed under 180 MB with eight visitors, so it fits a 512 MB instance, such as the small ones on Render. It stays that way because it never resizes a picture. The Next.js image optimiser does that work on the first request for every size, and four visitors at once were enough to take it past 512 MB. A restart also empties its cache on hosts without a permanent disk, so it would happen again and again.

So every photograph is prepared beforehand. `pnpm assets:images` writes one file for each width in `src/lib/image-sizes.ts`, and `src/lib/image-loader.ts` points `next/image` at them. After adding a photograph or a width, run that command and commit the files. A test checks that every file exists and that the optimiser is off.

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

- `site.spec.ts`: all 47 procedure pages, redirects, 404, sitemap and robots, internal links, one heading and no sideways scroll on each page, structured data, the home page without JavaScript, the procedure filter, concern tabs with the arrow keys, the header and the menu.
- `booking.spec.ts`: a booking from a procedure to a finished request, error messages, Sundays, and the contact links.
- `experience.spec.ts`: axe rules for WCAG 2.2 AA, contrast of type over pictures measured from rendered pixels, the skip link, and screenshots with reduced motion.
- `bands.spec.ts`: each tab shows its picture, pointing at or focusing a procedure brings its place closer, intimate procedures show no close-up, one view transition per page change, no canvas and no WebGL files, the footer line says the portraits are illustrations, patient photographs carry no filter, clip or transform, and the hero with reduced motion.

## Test results, 17 December 2026

Type check, lint, formatting and production build pass. `pnpm audit --prod` reports no known vulnerabilities.

Playwright: 124 passed, 4 skipped because they apply to one screen type only.

The home page and the main inner pages were also checked by eye at sizes from 320 to 2400 px wide, and a phone held sideways.

### Speed

Lab measurements in Chrome on a desktop PC, from the local production server. "Mobile" is the same PC with a phone-sized window, a 4x slower processor and a slow 4G connection.

| Page         | Largest paint, desktop | Largest paint, mobile | Layout shift |
| ------------ | ---------------------- | --------------------- | ------------ |
| Home         | 0.5 s                  | 2.0 s                 | 0            |
| Services     | 0.1 s                  | 0.8 s                 | 0            |
| About        | 0.1 s                  | 0.8 s                 | 0            |
| Consultation | 0.1 s                  | 1.9 s                 | 0            |
| Rhinoplasty  | 0.2 s                  | 1.5 s                 | 0            |
| Liposuction  | 0.1 s                  | 1.9 s                 | 0            |

Slowest response to a tap or click on the home page: 16 ms desktop, 80 ms mobile. The first view of a page downloads 0.4 to 0.9 MB.

Targets were 2.5 s, 0.1 and 200 ms. Real visitors' figures will differ, so watch them after launch.

Next.js carries the 404 page inside every other page, and React preloads every picture in it that is not lazy. Keep the pictures of the 404 page lazy, or every page downloads them first.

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
- The portraits and blink clips weigh about 2.3 MB in all. Only the pictures near the screen load first, but on a slow connection later pictures take a moment.
- The home page pins its first screen for about four screens of scrolling. Check it on a real phone and with a keyboard before launch.
