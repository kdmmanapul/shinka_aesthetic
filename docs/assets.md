# Assets

This is the 2D Edition, on the branch `feat/shinka-2d`. The 3D Edition on `main` has its own models, room and stills, and they are not here.

The people on this site, and their blinking, were made with Higgsfield, an AI generator. Nothing else was. No generated image shows a patient, a doctor, the clinic or a result.

## Authentic clinical content

Supplied by the clinic's own website, shinkaclinicph.net. Only cropped, resized and compressed. Patient images were not
retouched, relit or colour matched. This is the same set as in the 3D Edition.

| File in `public/assets/images` | Original in `assets-source/shinka` | Framer file                       |
| ------------------------------ | ---------------------------------- | --------------------------------- |
| `doctors/hermoso.webp`         | `dr-hermoso.png`                   | `gwy8qicefp1l398eJtVWwmx07U8.png` |
| `doctors/caras.webp`           | `dr-caras.png`                     | `LznF77p1jVqS9Y3XOttoqI50xKk.jpg` |
| `results/chin-jaw-cheek.webp`  | `result-chin-jaw-cheek.png`        | `vRCC8j2jbuuh4skqWXMP1GZ2rXs.png` |
| `results/rhinoplasty.webp`     | `result-rhinoplasty.png`           | `JU7ohpkfJJ9WRkRUjqiZxEFiA.png`   |
| `results/weight-loss.webp`     | `result-weight-loss.png`           | `HNgvuxATzfZrIS3vMsFTYvUCc.png`   |

The caption bar printed on the result graphics is cropped off, because the site shows that text as readable HTML.

These photographs stand on plain ground. No bands, filters or sliders touch them.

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

| Asset                                                    | Made by                                                             | Licence               |
| -------------------------------------------------------- | ------------------------------------------------------------------- | --------------------- |
| `portraits/*.avif`, the eleven cut-outs in sizes         | Generated, then encoded by `scripts/build-portraits.ts`             | Higgsfield, see below |
| `portraits/*.mp4`, the five blinks                       | Generated, then cropped to the eyes by `scripts/build-portraits.ts` | Higgsfield, see below |
| `images/og.jpg`, the picture shown when a link is shared | Made from the portraits by `scripts/build-og.ts`                    | Follows the portraits |
| The papers behind the people                             | Colours in `src/app/globals.css`                                    | Original code         |

### How the people were made

Made on 17 December 2026 from text descriptions and from the generated pictures themselves. No photograph, clinic name, patient or doctor was sent to Higgsfield. The five people are invented and are not meant to look like anyone.

| Step                                      | Model on Higgsfield  | Kept in `assets-source/portraits`                                                   |
| ----------------------------------------- | -------------------- | ----------------------------------------------------------------------------------- |
| First portrait, tried three ways          | Soul 2, then default | Not kept as such                                                                    |
| The lead woman, as a cut-out              | Seedream 5.5, 4K     | `lead.webp`                                                                         |
| Four more people in the same position     | Seedream 5.5, 4K     | `man.webp`, `elder.webp`, `glasses.webp`, `curls.webp`                              |
| Profile, body, legs, skin, hair, wellness | Seedream 5.5, 4K     | `profile.webp`, `body.webp`, `legs.webp`, `skin.webp`, `hair.webp`, `wellness.webp` |
| One blink for each of the five people     | MAGI-2, 1080p, 4 s   | `lead.mp4`, `man.mp4`, `elder.mp4`, `glasses.mp4`, `curls.mp4`                      |

All stills have a transparent background. The lead woman was made first, as a plain portrait. Each other person was made by giving her cut-out as a reference for framing, pose and light, and asking for a different person. That is why every head sits in the same place. A front portrait of a freckled woman was also generated and not used.

Each blink starts and ends on the same still, so it can appear and leave unseen. Some pictures were generated again, wider, so that nothing touches the side edges.

The 11 cut-outs are `lead`, `man`, `elder`, `glasses`, `curls`, `profile`, `body`, `legs`, `skin`, `hair` and `wellness`. In `public/assets/portraits` the landscape ones come in widths of 800, 1400 and 2200 px, and the upright ones (`body`, `legs`) in 600, 1100 and 1700 px. Together with the clips they weigh about 2.3 MB.

`scripts/build-portraits.ts` turns the stills into AVIF with transparency, and crops each blink to the eyes, so a clip stays small. It needs ffmpeg. If ffmpeg is not on the PATH, set the variable `FFMPEG` to its location. For the curly-haired man it also removes a pale halo that the wall left between the strands.

**Cost:** 90.24 credits for this edition. With the 3D Edition's 51.25, that is 141.49 of the 300 allowed across both.

**Portrait, framing and one cut-out** (shortened):

"Studio beauty portrait, strictly front-facing and perfectly symmetrical, camera exactly at eye level, head and shoulders centred with clear space above the head. Filipino woman aged 32 with warm light-brown morena skin […] Black hair pulled back tightly into a low bun, whole hairline and both ears visible […] Seamless plain light grey paper backdrop, evenly lit […] true-to-life colour, unretouched."

**Another person in the same position:**

"Cut-out portrait on a transparent background. Use the reference only for framing, pose, camera height, light direction and the ivory crew-neck knit top. Replace the person with a completely different person: a Filipino woman aged 64, silver-grey hair pulled back smoothly in a low bun […] Her head is exactly the same size and in exactly the same place as in the reference: eyes, nose tip, mouth and chin at the same heights, shoulders at the same height. Strictly front-facing and symmetrical […]"

**Blink:**

"Locked-off camera on a tripod, no zoom, no camera movement. The woman keeps her head perfectly still and looks into the lens. She blinks once, slowly and naturally, at about one second […] Nothing else moves. Same light, same plain background, same framing from the first frame to the last."

**To confirm:** that the Higgsfield plan used here covers commercial use by the clinic.

## Brand and type

| Asset          | Source                                                         | Licence                   |
| -------------- | -------------------------------------------------------------- | ------------------------- |
| Logo           | Traced by `scripts/trace-logo.ts` from the clinic's `logo.png` | The clinic's own          |
| Marcellus      | Google Fonts, subset by `scripts/build-fonts.ts`               | SIL Open Font License 1.1 |
| Ysabeau Office | Google Fonts, subset by `scripts/build-fonts.ts`               | SIL Open Font License 1.1 |

## Not used

- **Sound.** This edition has none. ElevenLabs was not connected to the session that made it.
- The Skinfill Bacio photograph, which carries another company's watermark. That product shows the clinic's mark on a coloured plate.
- Model portraits on the old site, which are small and of unknown origin.
- Photographs of the clinic's interior. None exist, and this edition shows no room.
- `assets-source/figure`, which holds files left from the 3D Edition. Nothing on this branch reads them.
