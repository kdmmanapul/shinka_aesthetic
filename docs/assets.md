# Assets

The figure, the room behind her and the music were made with AI generators, through Higgsfield. Nothing else was. No
generated image shows a patient, a doctor, the clinic or a result.

## Authentic clinical content

All of it is the clinic's own. Photographs were only cropped, resized and compressed. Patient photographs were not
retouched, relit or colour matched. Two cases carry the clinic's own note that exposure and colour were adjusted, and the
site repeats that note beside them.

### Doctors and clinic

| File in `public/assets/images` | Original in `assets-source/shinka` | From                                                   |
| ------------------------------ | ---------------------------------- | ------------------------------------------------------ |
| `doctors/hermoso.webp`         | `dr-hermoso-portrait.jpg`          | Portrait supplied by the clinic                        |
| `doctors/caras.webp`           | `dr-caras.png`                     | shinkaclinicph.net (`LznF77p1jVqS9Y3XOttoqI50xKk.jpg`) |
| `clinic/reception.webp`        | `clinic-reception.jpg`             | Photograph supplied by the clinic                      |
| `clinic/facade.webp`           | `clinic-facade.jpg`                | Photograph supplied by the clinic                      |
| `clinic/treatment-room.webp`   | `clinic-treatment-room.jpg`        | Photograph supplied by the clinic                      |

The reception photograph is shown in "Your first visit" on the home page, the facade and the treatment room under
"Our clinic" on the About page. `assets-source/shinka/dr-hermoso.png` is the earlier portrait and is no longer used.

### Results

The three cases in the home page's `#results` section, "Visible refinement, protected privacy.", come from the clinic's
website. The files are in `public/assets/images/results`, and what each case says is in `src/content/stories.ts`.

### The Shinka Proof Gallery

Before and after photographs of real patients, on `/proof-gallery` and in the home page's `#proof` section. It stands
beside the Results section and does not replace it.

| Item                | Where                                                                |
| ------------------- | -------------------------------------------------------------------- |
| Originals           | `assets-source/shinka/proof/*.png`, one file for each photo          |
| Prepared files      | `public/assets/images/proof/*.webp`, made by `pnpm assets:images`    |
| What each case says | `src/content/proof.ts`: title, procedure, caption, views and privacy |

- The originals were cut from compilations the clinic supplied in its own files. The titles, captions and timing come from the clinic's
  own cards.
- The photographs were only cropped, resized and compressed. On the cases whose `eyes` is `blurred`, a blur covers
  the eyes for privacy. On the others the eyes are outside the frame or not part of the case.
- 12 cases, 54 photographs: nose (5), eyes (3), chin, jaw and cheeks (3) and weight loss (1).
- No names appear anywhere: not in the files, the captions, the alt text or the page data.
- Two results from the earlier website showed patients who were also in the new compilations. They were merged and are
  counted once. The weight loss case is the one that remains from the earlier website.

Left out on purpose:

- Photos with no consent statement on the clinic's card: a thread case and unedited liposuction photos.
- A case whose after photos had been smoothed with a filter.
- A lower eyelid case with fresh stitches.

Patient consent still needs confirming in writing, see [research.md](research.md#to-confirm-before-launch).

The caption bar printed on the older result graphics is cropped off, because the site shows that text as readable HTML.

## Product photographs

Also from shinkaclinicph.net. **Their licences are not documented.** Confirm them with each supplier, or replace them.

| File                     | Framer file                       |
| ------------------------ | --------------------------------- |
| `products/juvelook.webp` | `aBUYkqkWlMCrvOKrTlQOqU0lEc.jpg`  |
| `products/rejuran.webp`  | `q0AzQCM0l14JUCZnxifum0dBuE.jpg`  |
| `products/aqualyx.webp`  | `qz0DKRlfdSsP637T4XPzlnyRWE.webp` |
| `products/profhilo.webp` | `9B7cLlOM2Jp0nVuFdOEQWYGiG0.png`  |
| `products/sculptra.webp` | `xL3f050deqqH4AGI3ZDfNOju6o.jpg`  |

## Conceptual brand imagery

These are illustrations of an idea. They do not show the clinic, a patient or a result.

| Asset                                              | Made by                                                               | Licence                                  |
| -------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------- |
| `models/head.glb`, `body.glb`, the figure          | Generated, then rebuilt by `scripts/build-figure.ts`                  | Higgsfield, see below                    |
| `images/room.avif`, the room                       | Generated, then colour-evened by `scripts/build-room.ts`              | Higgsfield, see below                    |
| `images/stills/figure-*.avif`, `images/og.jpg`     | Photographed from the live figure by `scripts/capture-stills.ts`      | Follows the figure                       |
| Skin texture up close, light, shadow, the IV stand | `src/experience/figure`, drawn live                                   | Original code                            |
| Sand garden, stones, light                         | `src/experience/sand`, drawn live                                     | Original code                            |
| The other `images/stills/*.avif`                   | Photographed from the live garden by `scripts/capture-stills.ts`      | Original                                 |
| `audio/clinic-music.mp3`, the music                | ElevenLabs Music v2, played by `src/experience/sound/clinic-music.ts` | ElevenLabs through Higgsfield, see below |

### How the figure was made

Made on 17 and 18 December 2026 from text descriptions only. No photograph, patient, doctor or clinic detail was sent to
Higgsfield. The woman is a fictional adult and is not meant to look like anyone. Her head is new. Her body is the one
made for the earlier figure, with its skin matched to her face.

| Step                           | Model on Higgsfield                                               | Kept in `assets-source/figure`                     |
| ------------------------------ | ----------------------------------------------------------------- | -------------------------------------------------- |
| Reference pictures of the bust | Nano Banana 3 (`nano_banana_3`)                                   | `head-front.jpg`, `head-left.jpg`, `head-back.jpg` |
| Reference pictures of the body | Nano Banana 3                                                     | `body-front.jpg`, `body-left.jpg`, `body-back.jpg` |
| Her face up close              | Cut from the front picture of the bust, at full size              | `face.jpg`                                         |
| Room                           | Nano Banana 3                                                     | `room-curved-wall.jpg`                             |
| Both 3D models                 | Hyper3D Rodin 2.5, image to 3D (`hyper3d_rodin_v2_5_image_to_3d`) | `head.glb`, `body.glb`                             |

The 3D models were made at tier Gen-2.5-Extreme-High: 2 million triangles, PBR materials, 2048 px textures. The head has
seed 2718 and cost 12.5 credits, the body has seed 1812. The sources are packed with meshopt. The generator also offers
4096 px textures ("high_pack") for 38 credits. They would add detail in the closest views only.

`pnpm assets:figure` turns the sources into the web models. What it changes is listed in
[technical.md](technical.md#what-pnpm-assetsfigure-does).

**Cost:** The first figure and the room cost 51.25 credits, the second figure (`filipina_model`) 84.75. This round cost
20.09: the new head 12.5, its reference pictures 3.75 and the music 3.84. Across all three editions of the site the total
is 299.83 of the 300 agreed. Nothing is left, so do not generate more without a new budget.

**Room:** "Minimal bright aesthetic clinic interior, empty, softly blurred background plate for compositing. Curved warm
white plaster wall, recessed arch niche with soft light, sheer curtain on the right edge catching daylight […] No
furniture in the foreground, no people, no signs, no logo, no text."

### The earlier figure, filipina_model

The figure before this one is kept whole in `assets-source/filipina_model`. The site does not use it and visitors never
download it. Its `README.md` says how to bring it back.

### The music

`assets-source/audio/clinic-music.mp3`, made on 18 December 2026 with ElevenLabs Music v2 (`elevenlabs_music_v2`) through
Higgsfield. One minute, no voice: felt piano, plucked strings like a koto and harp, warm pads, 66 beats a minute. The site plays
the file as it came. The player starts each round on a bar line while the last notes of the one before fade, so it never
stops.

**To confirm:** that the Higgsfield plan used here covers commercial use by the clinic, for the figure, the room and the
music.

## Brand and type

| Asset                        | Source                                                                        | Licence                       |
| ---------------------------- | ----------------------------------------------------------------------------- | ----------------------------- |
| Logo                         | Traced by `scripts/trace-logo.ts` from the clinic's `logo.png`                | The clinic's own              |
| Shippori Mincho              | Google Fonts, subset by `scripts/build-fonts.ts`                              | SIL Open Font License 1.1     |
| Zen Kaku Gothic New          | Google Fonts, subset by `scripts/build-fonts.ts`                              | SIL Open Font License 1.1     |
| WhatsApp and Messenger icons | [Simple Icons](https://simpleicons.org), in `src/components/ChannelIcons.tsx` | CC0. The marks belong to Meta |
| Gmail icon                   | Redrawn from the current Gmail logo, same file                                | The mark belongs to Google    |

## Left out on purpose

- The Skinfill Bacio photograph, which carries another company's watermark.
- Model portraits on the old site, which are small and of unknown origin.
- Generated pictures of the clinic. The room behind the figure is an invented wall and window, and nothing presents it as the
  clinic. The real clinic photographs are in the table above.
