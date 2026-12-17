# Creative direction

This is the 2D Edition, on the branch `feat/shinka-2d`. The 3D Edition, with one figure in a room and a sand garden, stays on `main`. Both share the same words, pages and facts.

## The idea

**We don't change who you are.**

It is Shinka's own sentence. This edition shows it instead of only saying it.

Five invented people were photographed in exactly the same position: same head size, same eye line, same shoulders, same light. Each picture is cut into horizontal bands, like a children's flip-book of faces. The bands slide.

- **Mixed**, the bands come from five different people. The face is nobody.
- **In register**, every band comes from the same person. The face is one person again.

The clinic's promise is the same movement. Refine the parts, and the person stays whole.

## Where the movement is used

One movement drives the whole site.

| Place                   | What slides                                                                       |
| ----------------------- | --------------------------------------------------------------------------------- |
| Home, the first screen  | A face in five bands. Scrolling turns it into the next person, then the next      |
| Home, the concern tabs  | The picture changes band by band when a tab is chosen                             |
| Menu                    | Five bands, one for each link. Pointing at one brings every band to that person   |
| Top of every inner page | One person, cut in five bands, settles into place                                 |
| Headings                | Each line is printed slightly out of register and slides into place as it is read |
| Edges between sections  | The next colour arrives over the last in four bands, from alternate sides         |
| Reviews                 | Each review is a coloured sheet that slides in from alternate sides               |
| Closing line-up         | All five people, side by side, arrive at different heights and level out          |
| Name in the footer      | The wordmark, cut in five bands, slides into register as the page ends            |
| Name on About           | The two characters 進化, cut in five bands, slide into register                   |
| Change between pages    | The next page arrives in five bands, cut where the portrait at the top is cut     |

In the page change, the person at the top of one page turns into the person at the top of the next.

## Who shows where

| Page                   | Person at the top                               | Paper       |
| ---------------------- | ----------------------------------------------- | ----------- |
| Home                   | Starts as five people mixed, then each in turn  | Per band    |
| Services               | The man with curly hair                         | Lilac       |
| About                  | The elder woman                                 | Rose        |
| Consultation           | The woman with glasses                          | Mist        |
| Not found              | The five mixed                                  | Chalk       |
| The 47 procedure pages | The person, or the picture, that fits the place | Per concern |

Every person has one paper colour. Each concern has one too: face is celadon, body is straw, skin is rose, hair is mist, wellness is lilac. The paper is a colour in CSS, because the people are cut out. Nothing is a photograph of a room.

| Home section                    | Behind the type                         |
| ------------------------------- | --------------------------------------- |
| The opening and the manifesto   | Five bands of faces, chalk at the foot  |
| Choose what you want to improve | The picture of the chosen concern       |
| Featured treatments             | Wine, the one dark ground, a plain list |
| Results, Reviews, Doctors       | Chalk, and coloured sheets for reviews  |
| Come as you are                 | The five people in a row, then wine     |

On first load the bands slide into place and settle on the woman who leads the cast, and the headline reads whole. Four lines follow, from the clinic's manifesto, each beside a face. The first of them, "Beauty should never erase identity.", is on the mixed face, where nobody can be recognised. A sixth band, in chalk, stays at the foot of the screen, with a sentence about the clinic, "Scroll down" and the buttons.

Photographs of patients and doctors always stand on plain ground. Nothing decorative touches clinical evidence.

## Rules for the people

- They are illustrations, and the page says so once: one quiet line in the footer of every page (`PORTRAIT_NOTE` in `src/content/procedures.ts`). Keep that line, and do not repeat it in the hero, under the tabs or on procedure pages. It reads "Portraits are illustrations. Before and after photographs are of real patients." The results section also says its photographs are of real patients.
- They never show a result. No before and after, no changed nose, no slimmer waist.
- They are always clothed. Breast, nipple, buttock, underarm and circumcision pages show a general view, with no close-up and nothing marked.
- Real patient photographs sit on plain ground. No bands, no filters, no colour matching, no sliders. A test checks this.
- Show the literal subject. A tab about hair shows hair, and a tab about the body shows a body. Never a pattern that stands for it.
- The cast is varied on purpose: ages from 27 to 64, men and women, with different skin, hair and faces. None of them is a real person.

## Rules for the page

- **Orderly text.** Each item has its own place. No walls of words, no running paragraphs where a list will do.
- **Real HTML first.** Headings and text are in the page before any script runs, and they stay readable if a script fails.
- **The pictures stay quiet.** Type on a picture is measured against the pixels behind it, not guessed.
- **Reduced motion.** Nothing slides. The home page does not pin, and its four manifesto lines are a plain list.
- **Browsers without the newer features.** Without view transitions, the page changes at once. Without scroll timelines, the edges between sections are straight.

## Reviews

Eight reviews, one coloured sheet each. The treatment comes first, then the words. The papers repeat in a fixed order: mist, rose, celadon, lilac, straw. Each sheet slides in once, from alternate sides, when it is reached. No text dims while scrolling.

## Behaviours

- **Flip.** On the home page the first screen stays in place while the visitor scrolls. Five sheets pass: the headline and the four manifesto lines. The bands leave one by one, never top to bottom, so it looks like a hand and not like a shutter.
- **Blink.** The eyes blink once, in a short clip laid over the eyes only. It plays when a face is in register, and again in the closing line-up. If the browser refuses to play it, the still is enough.
- **Choose.** Choosing a concern slides the new picture in band by band, 45 ms apart.
- **Lean.** Pointing at a procedure, or tabbing to it, brings its place closer: the nose on the profile, the waist on the body, the drip on the wellness picture. Leaving lets go. The same happens in the swatch on the procedure index.
- **Menu.** Opens as five bands, one for each link. Pointing at a band brings every band to that person.
- **Register.** A heading is cut in three. The middle band goes one way and the outer two the other, and they meet.
- **Treatments.** A plain list of six, each with its name, type and description always visible. Names are never cut. On wide screens one picture beside the list shows the product pointed at, and changes in bands. On phones each treatment has its own small picture. Skinfill Bacio has no photograph we may use, so it shows the clinic's mark on a coloured plate.
- **Scroll down.** The opening has a quiet "Scroll down" link that leads to the concerns section.
- **Edges.** Where the dark treatments section and the results begin, their colour arrives over the end of the section before.
- **Line-up.** At the end of the home page the five people arrive at different heights and come level, with their eyes on one line, under the words "Come as you are."
- **Page turn.** The next page arrives in five bands, from alternate sides.
- **No sound.** This edition has none.

## Type

Text grows on very wide screens: the root font size in `globals.css` rises with the screen, so words do not stay small on a large sheet.

- **Marcellus** for headings. Its flared capitals share their skeleton with the SHINKA wordmark.
- **Ysabeau Office** for everything else.

Headings are sentence case.

## Colour

Colours are tokens in `src/app/globals.css`. The papers are named after rolls of studio paper.

| Token     | Value     | Use                                              |
| --------- | --------- | ------------------------------------------------ |
| `celadon` | `#b3c3b5` | Paper: the lead woman, face concern              |
| `straw`   | `#d9b874` | Paper: the man, body concern                     |
| `rose`    | `#ddaea1` | Paper: the elder woman, skin concern             |
| `mist`    | `#a8bccd` | Paper: the woman with glasses, hair concern      |
| `lilac`   | `#bdb2cb` | Paper: the man with curly hair, wellness concern |
| `chalk`   | `#f1ede4` | Ivory, main ground for evidence and text         |
| `ink`     | `#1b1c1a` | Type                                             |
| `soft`    | `#42433e` | Small print, at least 4.5 to 1 on every paper    |
| `wine`    | `#421a20` | The one dark ground                              |

## Words

Plain, short, calm. Use the clinic's own sentences where they exist. Never promise an outcome, name a price, or call a result typical.

## Avoid

Rounded cards, pills, glass, glows, icon grids, stock models, people presented as patients, retouched results, filters or bands on clinical photographs, abstract patterns in place of a body part, sound.
