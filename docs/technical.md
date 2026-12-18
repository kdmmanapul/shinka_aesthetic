# Technical notes

## Structure

| Path                    | Holds                                                                   |
| ----------------------- | ----------------------------------------------------------------------- |
| `src/app`               | Routes. Every page is prerendered as static HTML                        |
| `src/content`           | All text and facts, typed                                               |
| `src/lib`               | Page titles (`metadata.ts`), structured data (`schema.ts`)              |
| `src/features`          | Page sections: `home`, `procedures`, `doctors`, `consultation`, `proof` |
| `src/experience/figure` | The 3D figure                                                           |
| `src/experience/sand`   | The garden                                                              |
| `src/experience/sound`  | The optional music, loaded on first press                               |
| `src/components`        | Header, footer, logo, motion pieces                                     |
| `scripts`               | Asset preparation. Not part of the build                                |
| `tests`                 | Playwright                                                              |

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
- The head loads first. The body follows only on pages or tabs that need it.
- Resolution drops by itself when frames run slow.
- Without WebGL2, or without JavaScript, the stills stay.
- With reduced motion, scenes change without travel, the figure stands still, and nothing is pinned for long.

### Change the figure

- **A procedure's view:** set `place` in `src/content/procedures.ts`. The places and their rings are in
  `src/experience/figure/scenes.ts`.
- **The models or the room:** put new files in `assets-source/figure` and run `pnpm assets:figure`. The sources are two
  million triangles each. The script writes the web models into `public/assets/models`, see the table below.
- **After any change to a scene or shader:** run `pnpm dev`, then `pnpm assets:stills`, then
  `pnpm test --update-snapshots`.

### What `pnpm assets:figure` does

It reads `scripts/build-figure.ts`. In order:

- Unpacks the two sources, cuts the body's own head away and sets both at one scale, feet at the floor.
- Presses loose loops and strands of hair back onto her head, and smooths small ridges on her forehead, neck and chest,
  and in her hair. Her eyelids are smoothed the most: the generator cuts real grooves into them, which look like slices
  through the eye in side light.
- Shapes the neck so the join cannot be seen, and matches the body's skin to the head's.
- Finds the eyes from the outline in `LID` (`scripts/figure/face.ts`) and writes their mask into the blue channel of the
  surface texture, so the eyes render wet. Nothing else on her is metal.
- Rests the skin under the eyes, beside the nose and on the forehead, brings face, neck and shoulders to one fair tone,
  evens the colour of the hair, whitens the wrap, and removes single bright dots.
- Makes the picture of her face from `face.jpg`, see below.
- Swings the arms in by 11 degrees, so they hang as on someone at ease.
- Writes the models.

**The picture of her face.** The generator blurs a face. The reference picture it worked from is clear, and matches the 3D
head to within a millimetre. So `scripts/figure/face.ts` takes the studio light out of it, evens the skin, opens the eyes by
8 percent and brings the lips to one rose. The head then shows this picture from the front, and her own texture from the side.
It travels in the emissive slot of `head.glb`, as she gives off no light. `FACE` in `state.ts` says where it lies, for the
script and for the shader in `materials.ts`.

Places such as `HEAD`, `REST` and `LOOPS` at the top of the script, and everything in `face.ts`, are measured on this head.
A new head needs new ones, and new rings in `scenes.ts`.

| File in `public/assets/models` | Triangles | Textures | Size   |
| ------------------------------ | --------- | -------- | ------ |
| `head.glb`                     | 180,000   | 2048 px  | 2.4 MB |
| `body.glb`                     | 90,000    | 2048 px  | 0.8 MB |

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
3. Without one, or if delivery fails, the visitor sees the finished message and sends it by WhatsApp, Messenger or email.
   The page says clearly that nothing has been sent yet. The Messenger button puts the message in the link and also copies
   it, because Messenger does not promise to fill in the chat. On a computer the email button opens Gmail, with a link
   below for other email apps. On a phone it opens the visitor's own email app.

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

So the clinic's photographs are prepared beforehand. `pnpm assets:images` writes one file for each width in `src/lib/image-sizes.ts`, and `src/lib/image-loader.ts` points `next/image` at them. The proof photographs and the clinic's photographs are prepared by the same command. After adding a photograph or a width, run it and commit the files. A test checks that every file exists and that the optimiser is off. The models, the room and the stills were fixed files already. The 3D is drawn by the visitor's device and costs the server nothing.

The server needs about 110 MB at rest and stayed under 190 MB with eight visitors, measured on a Windows PC.

## Redirects

| From                                                                   | To                  | Why                                 |
| ---------------------------------------------------------------------- | ------------------- | ----------------------------------- |
| `/about`                                                               | `/about-us`         | In the live menu, returns 404 today |
| `/doctors`                                                             | `/about-us#doctors` | In the live menu, returns 404 today |
| `/procedures`                                                          | `/services`         | Natural guess                       |
| `/book`                                                                | `/consultation`     | Short form for print and social     |
| `/contact`                                                             | `/consultation`     | Natural guess                       |
| `/treatments`                                                          | `/services`         | Natural guess                       |
| `/faqs`                                                                | `/faq`              | Natural guess                       |
| `/gallery`, `/before-and-after`, `/before-after`, `/results`, `/proof` | `/proof-gallery`    | Natural guesses                     |

`/`, `/about-us`, `/services`, `/consultation` and all 47 `/procedures/…` addresses are unchanged. `/faq` and `/proof-gallery` are new. All redirects are permanent and live in `next.config.ts`.

## Search and answer engines

### Titles and descriptions

- `src/lib/metadata.ts` holds `pageMetadata()`. Every page calls it with a short title, a description and its path. It sets
  the canonical link and the share card (Open Graph), and it repeats the site name, language and picture, because a page's
  share card replaces the layout's instead of adding to it.
- The layout adds `| SHINKA` to every title. The home page uses the full `SITE_TITLE`.
- A procedure page builds its title from the procedure: its name, any other name people search for (`OTHER_NAMES` in
  `src/content/procedures.ts`) and "in Parañaque". Its description is the procedure's own sentence plus the clinic.
- A test (`tests/seo.spec.ts`) checks that no title or description is repeated.

### Structured data

`src/lib/schema.ts` writes JSON-LD. Everything it says comes from `src/content`, so a page and its data cannot disagree.

| Type                                            | Where                                 | What it says                                                          |
| ----------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------- |
| `MedicalClinic`, `WebSite`                      | Every page, from the layout           | Name, address and map pin, hours, phone, payment, procedures, doctors |
| `Person`                                        | `/about-us`                           | Each doctor, with what `doctors.ts` states and nothing more           |
| `MedicalWebPage`, `MedicalProcedure`            | Each procedure page                   | What it is, where on the body, whether surgical, recovery             |
| `FAQPage`                                       | `/faq`, and procedures with questions | The questions on the page, word for word                              |
| `CollectionPage`, `ImageGallery`, `ImageObject` | `/proof-gallery`                      | One entry for each case, with its procedure                           |
| `BreadcrumbList`                                | Procedure pages, gallery              | Home, then where the page sits                                        |

Only what the clinic has said is written. There is no price, no rating, no "board certified", and no claim about a result.
Each procedure's `procedureType` is set only for those that are certainly surgery (`SURGICAL`) or certainly not
(`NONINVASIVE`).

### Crawlers

`src/app/robots.ts` is written for two kinds of visitor.

| Crawler                                                                                                                    | Allowed                           | Why                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Everyone else, including search engines and assistants that fetch a page to answer a question                              | Yes                               | The clinic wants to be found and quoted                                                                    |
| GPTBot, ClaudeBot, CCBot, Applebot-Extended, meta-externalagent, Amazonbot, Bytespider (they collect text to train models) | No                                | Keeps the live site's policy: search is welcome, training is not                                           |
| Google-Extended                                                                                                            | Pages yes, patient photographs no | It also decides whether Gemini may quote the site, so it keeps the pages and loses `/assets/images/proof/` |

To change the list, edit `TRAINING_CRAWLERS`. `robots.txt` also names `/sitemap.xml`.

### Sitemap

`src/app/sitemap.ts` lists the home page, services, consultation, about, proof gallery, FAQ and all 47 procedures. The
gallery entry also lists every proof photograph. The date shown is `CONTENT_DATE` in `src/content/clinic.ts`. Change it
whenever the copy is reviewed.

### Add a procedure fact

Facts per procedure live in `src/content/knowledge.ts`, keyed by the procedure's slug. 18 of the 47 procedures have them.
A procedure without an entry shows its short description and nothing more. This is on purpose: where the clinic's sources
disagree, as they do on mesotherapy, the page shows no facts.

1. Add an entry under the slug. The fields are in the `Knowledge` type at the top of the file: what it is, what people
   come for, who it may suit, what to tell the doctor, recovery, when to call, care, and any questions those do not already answer.
2. Write from the clinic's own text. Never confirm that someone is suitable, and never promise a result or name a price.
3. The page, its structured data and its questions all pick it up. No other file changes.

### Add a question

Questions for `/faq` live in `src/content/faq.ts`, in six groups. Add the question and answer to a group. A question named
in the `FIRST` list at the top also appears in the home page's "Before you book". A question may carry one link, chosen
from the addresses the file allows. Questions about a single procedure belong in its `knowledge.ts` entry instead.

## Test results, 18 December 2026

Type check, lint and production build pass. `pnpm audit --prod` was last run on 17 December, with no known
vulnerabilities.

Playwright: 152 passed, 42 skipped because they apply to one screen type only. Covered: all 47 procedure pages,
redirects, internal links, the booking form, search, keyboard use, the menu, the music, 320 px width, pages without
JavaScript, pages without WebGL, the proof gallery, the questions page, page titles and structured data, and axe rules for WCAG 2.2 AA. For the figure: each tab shows its own view, pointing at a
procedure moves the camera, she is whole wherever the scroll stops, intimate procedures mark nothing, and she stands
still with reduced motion.

Contrast of type is measured against the rendered pixels. For the tabs and a procedure page of each kind, that is done at
eight window sizes from 390 to 2400 px wide, with and without WebGL.

Delivery by webhook was tested by hand against a local mock: success, failure, spam trap, and no JavaScript. Delivery
through Resend has not been tested, because it needs an account.

### Speed

Lab measurements in Chrome on a desktop PC (GeForce RTX 4070 SUPER), from the local production server. "Mobile" is the
same PC with a phone-sized window, a 4x slower processor and a slow 4G connection.

| Page                | Largest paint | Layout shift | Live 3D ready |
| ------------------- | ------------- | ------------ | ------------- |
| Home, desktop       | 0.2 s         | 0            | 2.8 s         |
| Home, mobile        | 0.8 s         | 0            | 15.6 s        |
| Rhinoplasty, mobile | 0.8 s         | 0            | 15.4 s        |
| Liposuction, mobile | 0.8 s         | 0            | 19.4 s        |

On a slow connection the models, up to
2.5 MB, take a while. The page is complete and usable meanwhile, with a still of the same view in their place.

Server memory with eight visitors reading every kind of page: 187 MB at its highest, on a 512 MB host.

Targets were 2.5 s, 0.1 and 200 ms. These are lab figures. Real visitors' figures will differ, so watch them after launch.

## Known limits

- **No real phone was tested.** The slowdown above covers the processor, not the graphics chip. Try a mid-range Android and an iPhone before launch.
- Only Chrome was tested. Check Safari and Firefox.
- Lighthouse was not run.
- axe finds only part of all accessibility problems. A screen reader pass by a person is still needed.
- The form has no rate limit. Add a Vercel Firewall rule or a CAPTCHA if spam arrives.
- The form asks for a preferred date. It does not check the clinic's calendar.
- Reference screenshots in `tests` were made on Windows. Other systems need their own.
