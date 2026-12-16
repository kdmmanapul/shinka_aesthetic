# Assets

The figure and the room behind her were made with Higgsfield, an AI generator. Nothing else was. No generated image shows
a patient, a doctor, the clinic or a result.

## Authentic clinical content

Supplied by the clinic's own website, shinkaclinicph.net. Only cropped, resized and compressed. Patient images were not
retouched, relit or colour matched.

| File in `public/assets/images` | Original in `assets-source/shinka` | Framer file                       |
| ------------------------------ | ---------------------------------- | --------------------------------- |
| `doctors/hermoso.webp`         | `dr-hermoso.png`                   | `gwy8qicefp1l398eJtVWwmx07U8.png` |
| `doctors/caras.webp`           | `dr-caras.png`                     | `LznF77p1jVqS9Y3XOttoqI50xKk.jpg` |
| `results/chin-jaw-cheek.webp`  | `result-chin-jaw-cheek.png`        | `vRCC8j2jbuuh4skqWXMP1GZ2rXs.png` |
| `results/rhinoplasty.webp`     | `result-rhinoplasty.png`           | `JU7ohpkfJJ9WRkRUjqiZxEFiA.png`   |
| `results/weight-loss.webp`     | `result-weight-loss.png`           | `HNgvuxATzfZrIS3vMsFTYvUCc.png`   |

The caption bar printed on the result graphics is cropped off, because the site shows that text as readable HTML.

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

## Conceptual brand imagery

These are illustrations of an idea. They do not show the clinic, a patient or a result.

| Asset                                              | Made by                                                          | Licence               |
| -------------------------------------------------- | ---------------------------------------------------------------- | --------------------- |
| `models/head.glb`, `models/body.glb`, the figure   | Generated, then rebuilt by `scripts/build-figure.ts`             | Higgsfield, see below |
| `images/room.avif`, the room                       | Generated, then colour-evened by `scripts/build-room.ts`         | Higgsfield, see below |
| `images/stills/figure-*.avif`, `images/og.jpg`     | Photographed from the live figure by `scripts/capture-stills.ts` | Follows the figure    |
| Skin texture up close, light, shadow, the IV stand | `src/experience/figure`, drawn live                              | Original code         |
| Sand garden, stones, light                         | `src/experience/sand`, drawn live                                | Original code         |
| The other `images/stills/*.avif`                   | Photographed from the live garden by `scripts/capture-stills.ts` | Original              |
| Garden sound                                       | Synthesised by `src/experience/sound/garden-sound.ts`            | Original code         |

### How the figure was made

Made on 17 December 2026 from text descriptions only. No photograph, patient, doctor or clinic detail was sent to
Higgsfield. The woman is invented and is not meant to look like anyone.

| Step                       | Model on Higgsfield | Kept in `assets-source/figure`     |
| -------------------------- | ------------------- | ---------------------------------- |
| Four concepts for the bust | Seedream 5.5        | Not kept                           |
| Final bust, front view     | Seedream 5.5        | `head-front.jpg`                   |
| The same bust, three sides | Seedream 5.5        | `head-left.jpg`, `-back`, `-right` |
| Full figure, four sides    | Seedream 5.5        | `body-front.jpg`                   |
| Room                       | Nano Banana 3       | `room-curved-wall.jpg`             |
| Both 3D models             | Hyper3D Rodin 2.5   | `head.glb`, `body.glb`             |

**Cost:** 51.25 credits of the 300 allowed. About 26 went on stills, and 12.5 on each 3D model. Two tries with Hunyuan3D
failed and were not charged.

**Bust:** "Keep the sculpted mannequin woman of the first image: same face, closed eyes, proportions, long neck, low
chignon and off-white linen wrap. Change only this: use the warmer natural light-medium skin tone of the second image,
with softly tinted lips and a trace of warmth in the cheeks and ears. Make the hair a solid sculpted form like the second
image, dark brown, with fine carved comb lines running back from a clear natural hairline […]"

**Figure:** "The same sculpted mannequin woman as a full-length standing figure, head to bare feet […] Adult with natural
healthy proportions. She wears a plain modest off-white fitted sleeveless top with a high neckline and matching plain
fitted knee-length leggings […]"

**Room:** "Minimal bright aesthetic clinic interior, empty, softly blurred background plate for compositing. Curved warm
white plaster wall, recessed arch niche with soft light, sheer curtain on the right edge catching daylight […] No
furniture in the foreground, no people, no signs, no logo, no text."

**To confirm:** that the Higgsfield plan used here covers commercial use by the clinic.

## Brand and type

| Asset               | Source                                                         | Licence                   |
| ------------------- | -------------------------------------------------------------- | ------------------------- |
| Logo                | Traced by `scripts/trace-logo.ts` from the clinic's `logo.png` | The clinic's own          |
| Shippori Mincho     | Google Fonts, subset by `scripts/build-fonts.ts`               | SIL Open Font License 1.1 |
| Zen Kaku Gothic New | Google Fonts, subset by `scripts/build-fonts.ts`               | SIL Open Font License 1.1 |

## Left out on purpose

- The Skinfill Bacio photograph, which carries another company's watermark.
- Model portraits on the old site, which are small and of unknown origin.
- Photographs of the clinic's interior. None exist. The room behind the figure is a plain invented wall and window, and
  nothing presents it as the clinic.
