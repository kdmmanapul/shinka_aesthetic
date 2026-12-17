# Assets

This is the Simple 2D Edition, on the branch `shinka-2d-simple`. The 3D Edition on `main` has its own models, room and stills, and the 2D Edition on `feat/shinka-2d` has its own people and blink clips. None of them are here: `assets-source/figure` and `assets-source/portraits` do not exist on this branch.

The photographs of the wall, the mirror and the people on this site were made with Higgsfield, an AI generator. Nothing else was. No generated image shows a patient, a doctor, the clinic or a result.

## Authentic clinical content

Supplied by the clinic's own website, shinkaclinicph.net. Only cropped, resized and compressed. Patient images were not
retouched, relit or colour matched. This is the same set as in the other two editions.

| File in `public/assets/images` | Original in `assets-source/shinka` | Framer file                       |
| ------------------------------ | ---------------------------------- | --------------------------------- |
| `doctors/hermoso.webp`         | `dr-hermoso.png`                   | `gwy8qicefp1l398eJtVWwmx07U8.png` |
| `doctors/caras.webp`           | `dr-caras.png`                     | `LznF77p1jVqS9Y3XOttoqI50xKk.jpg` |
| `results/chin-jaw-cheek.webp`  | `result-chin-jaw-cheek.png`        | `vRCC8j2jbuuh4skqWXMP1GZ2rXs.png` |
| `results/rhinoplasty.webp`     | `result-rhinoplasty.png`           | `JU7ohpkfJJ9WRkRUjqiZxEFiA.png`   |
| `results/weight-loss.webp`     | `result-weight-loss.png`           | `HNgvuxATzfZrIS3vMsFTYvUCc.png`   |

The caption bar printed on the result graphics is cropped off, because the site shows that text as readable HTML.

These photographs stand on plain ground. No filters or sliders touch them.

Rights: the clinic's own. Patient consent needs confirming, see [research.md](research.md#to-confirm-before-launch).

## Product photographs

Also from shinkaclinicph.net. **Their licences are not documented.** Confirm them with each supplier, or replace them.

| File                     | Framer file                       |
| ------------------------ | --------------------------------- |
| `products/juvelook.webp` | `aBUYkqkWlMCrvOKrTlQOqU0lEc.jpg`  |
| `products/rejuran.webp`  | `q0AzQCM0l14JUCZnxifum0dBuE.jpg`  |
| `products/aqualyx.webp`  | `qz0DKRlfdSsP637T4XPzlnyRWE.webp` |
| `products/profhilo.webp` | `9B7cLlOM2Jp0nVuFdOEQWYGiG0.png`  |
| `products/sculptra.webp` | `xL3f050deqqH4AGI3ZDfNOju6o.jpg`  |

Skinfill Bacio has no usable photograph, because the one on the old site carries another company's watermark. It shows the clinic's mark on white.

## Conceptual brand imagery

These are illustrations of an idea. They do not show the clinic, a patient or a result.

| Asset                                                    | Made by                                                            | Licence               |
| -------------------------------------------------------- | ------------------------------------------------------------------ | --------------------- |
| `photos/*.webp`, the wall, the mirror and the people     | Generated, then prepared by `scripts/build-photos.ts`              | Higgsfield, see below |
| `src/content/mirror.ts`, the outline of the mirror       | Measured from the generated pictures by `scripts/build-photos.ts`  | Original code         |
| `images/og.jpg`, the picture shown when a link is shared | Made from `photos/hero.webp` and the logo by `scripts/build-og.ts` | Follows the photos    |

### How the pictures were made

Made on 17 December 2026. Only text descriptions and earlier generated pictures were sent to Higgsfield. No clinic name, photograph of a patient, doctor or product was sent. The people are invented and are not meant to look like anyone.

| Master in `assets-source/photos`                               | Model on Higgsfield                                                                                                   | Size      |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------- |
| `hero.webp`                                                    | Nano Banana Pro, 4K (listed by Higgsfield as `nano_banana_2`), extended to 21:9 from a 16:9 picture made the same way | 6336x2688 |
| `mirror.webp`, `evening.webp`                                  | Nano Banana Pro, 4K, from the hero                                                                                    | 6336x2688 |
| `front`, `profile`, `body`, `skin`, `hair`, `wellness` `.webp` | Nano Banana Pro, 4K, 4:5, with the wall and the light taken from the hero                                             | 3712x4608 |
| `legs.webp`                                                    | Seedream 5.5, 2K, 3:4                                                                                                 | 1760x2352 |

Before that, four first tries of the hero were made (two each with Seedream 5.5 and Nano Banana Pro, 2K). One more hero and one more wide extension, both with Seedream 5.5, were made and not used.

The hero was made first. Every other picture was made by giving the hero as a reference for the wall, the light and the colours, and asking for something else: the same wall without the woman, the same wall in the evening, or a different person. That is why all the pictures look like one shoot.

Only the woman in the hero is the same person as in `front`. The people in the other pictures are different people.

### What the script does

`scripts/build-photos.ts` turns the masters into the files in `public/assets/photos`:

- It gives every picture the same small colour correction: middle tones a little less pink. `skin` is lifted a little more and made less saturated.
- From `mirror` it cuts the glass out, so that any other picture can stand behind the bronze frame, and writes the result as `mirror.webp`. The same master without the cut is `mirror-empty.webp`.
- It traces the outline of the mirror in the hero, and the outline of the glass in `mirror`, and writes both to `src/content/mirror.ts`. The home page opens as that oval.
- It makes the phone crops: the part of a wide picture around the mirror, as `hero-tall`, `mirror-tall`, `mirror-empty-tall` and `evening-tall`.

| Files in `public/assets/photos`                                 | Width in px |
| --------------------------------------------------------------- | ----------- |
| `hero`, `mirror`, `mirror-empty`, `evening`                     | 3840        |
| `hero-tall`, `mirror-tall`, `mirror-empty-tall`, `evening-tall` | 1500        |
| `front`, `profile`, `body`, `skin`, `hair`, `wellness`          | 2600        |
| `legs`                                                          | 1728        |

`public/assets/photos` is about 3 MB on disk. Visitors do not get these files as they are: `next/image` sends resized versions.

`next/image` caches by URL. After `pnpm assets:photos`, delete `.next/cache/images` and `.next/dev/cache/images`, or the old pictures stay.

**Cost:** 53.50 credits for this edition. The 3D Edition took 51.25 and the 2D Edition 90.24, so 194.99 of the 300 allowed in total.

**Hero** (shortened):

"The same woman, the same linen shirt and the same thin bronze mirror, a true ellipse, photographed again from further back on a brighter morning. […] Her reflected face is in the centre of the mirror, softly lit from the front, bright and healthy, with the faintest closed-mouth smile, looking at her own reflection. […] The wall is pale, luminous, warm ivory limewashed plaster, high key, evenly bright, with one soft diagonal of window light. The left 58 percent of the picture is empty wall, smooth and calm. Natural skin with visible pores, no retouching. […]"

**Another subject in the same room** (hair):

"Use this picture only for the wall, the light and the colours. A different person: a Filipino man in his mid forties with thick dark hair and a few silver strands, head slightly bowed towards the camera, eyes looking down, running one hand back through his hair so that the natural hairline and the forehead are clearly visible. […] Soft white window light from the left, bright ivory plaster wall behind. Natural skin, no retouching. […]"

**Evening** (shortened):

"The same limewashed plaster wall with the same thin bronze ellipse mirror, now in the evening and with nobody in the picture. Nearly dark […] The mirror is empty and reflects only the dim warm room, with a faint soft glow of a window inside it. […]"

**To confirm:** that the Higgsfield plan used here covers commercial use by the clinic.

## Brand and type

| Asset               | Source                                                         | Licence                   |
| ------------------- | -------------------------------------------------------------- | ------------------------- |
| Logo                | Traced by `scripts/trace-logo.ts` from the clinic's `logo.png` | The clinic's own          |
| Zen Old Mincho      | Google Fonts, subset by `scripts/build-fonts.ts`               | SIL Open Font License 1.1 |
| Zen Kaku Gothic New | Google Fonts, subset by `scripts/build-fonts.ts`               | SIL Open Font License 1.1 |

The three font files (Zen Old Mincho 400, Zen Kaku Gothic New 400 and 500) weigh about 42 KB in all.

## Not used

- **Sound.** This edition has none.
- The Skinfill Bacio photograph, which carries another company's watermark.
- Model portraits on the old site, which are small and of unknown origin.
- Photographs of the clinic's interior. None exist. The wall and the mirror are generated and are not the clinic.
- The first tries of the hero, and the extra hero and wide extension made with Seedream 5.5.
