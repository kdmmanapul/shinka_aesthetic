# Creative direction

This is the Simple 2D Edition, on the branch `shinka-2d-simple`. The 3D Edition, with one figure in a room and a sand garden, stays on `main`. The 2D Edition, with five invented people cut in bands, stays on `feat/shinka-2d`. All three share the same words, pages and facts.

This edition stays close to the existing shinka.ph: the same order of home sections, the same sentences, the same menu subjects (procedures, results, doctors, about) and one clear action, "Book a consultation", on every page. It is meant to be clean, elegant and practical for a clinic.

## The idea

**We don't change who you are.**

It is Shinka's own sentence. This edition shows it with one object: a mirror.

There is one shoot: one sunlit plaster wall and one bronze oval mirror. The oval is the oval of Shinka's own logo.

- **Home.** A woman sees her own face in the mirror. That is the sentence, shown.
- **Inner pages.** Every page opens with the same wall and the same mirror. Only what the mirror shows changes: the nose on Rhinoplasty, the waist on Liposuction.
- **Closing.** It is evening and the mirror is empty. The next person in it is the visitor.
- **Consultation and not found.** These two pages also show the mirror empty.

## Where the mirror is used

| Page                   | What the wall shows                                                                   | Mirror                                            |
| ---------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Home                   | The opening photograph, with the headline on the empty part of the wall               | The woman, looking at her own reflection          |
| Services               | No wall. A plain heading and the index, with one photograph where each concern begins | None                                              |
| About                  | The wall                                                                              | The front view of the woman                       |
| 47 procedure pages     | The wall                                                                              | The place on the body that the procedure is about |
| Consultation           | The wall beside the form                                                              | Empty                                             |
| Not found              | The wall                                                                              | Empty                                             |
| Closing, on four pages | The same wall in the evening, with the booking question                               | Empty                                             |

The closing section ends the home, services, about and procedure pages. It is not on the consultation or not-found pages.

## The one opening movement

The home page begins as the oval of the mark on white, and nothing else. The room opens around it: a CSS `clip-path` grows from the outline of the mirror to the whole picture in 1.7 seconds. With reduced motion the room is simply there.

Everything else moves very little.

| Place                        | What moves                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------- |
| Photographs                  | Settle from slightly large as they arrive, and lean in a little when pointed at |
| Header                       | A hairline appears once the page has moved under it                             |
| Menu on small screens        | Fades in                                                                        |
| Links in the header          | An underline slides in                                                          |
| Recovery lines on procedures | Grow one by one                                                                 |
| "Scroll down"                | A thin line draws and clears                                                    |
| Buttons                      | Change colour, and press in a little when clicked                               |

All of it stops with reduced motion. The photograph settling and the header hairline use scroll-driven animations behind `@supports`, so browsers without them show a plain page.

## Home sections

The order is the order of shinka.ph.

| Section                               | What it holds                                                                                             | Ground  |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------- |
| Opening                               | "Refined with care.", one sentence, "Book a consultation", "See procedures", "Scroll down"                | Wall    |
| The clinic's two sentences            | "We don't change who you are. We thoughtfully refine who you've always been.", set large, with no heading | White   |
| Choose what you want to improve       | Five photographs in a row, one for each concern, with four example procedures and a link to all           | White   |
| Featured treatments and technologies  | A plain list of six, each with a product picture, name and description                                    | Plaster |
| Visible refinement, protected privacy | Three before and after results of real patients                                                           | White   |
| Trusted by our patients               | Eight verified Facebook reviews                                                                           | White   |
| A quieter standard of care            | Both doctors, then the three stages of care                                                               | Plaster |
| Ready for the next step?              | The evening wall and a question that opens the booking form                                               | Umber   |

The "Scroll down" link goes to the two sentences. It is shown only on wide screens in landscape, because on phones the next words already show.

On wide screens the opening puts the words on the left, on the empty part of the wall, and the mirror on the right. On phones and in portrait, the photograph comes first and the words follow below it.

Photographs of patients and doctors always stand on plain ground. Nothing decorative touches clinical evidence.

## Rules for the pictures

- They are illustrations, and the page says so once: one quiet line in the footer of every page (`PORTRAIT_NOTE` in `src/content/procedures.ts`). Keep that line, and do not repeat it in the opening, under a picture or on procedure pages. It reads "Portraits are illustrations. Before and after photographs are of real patients." The results section also says its photographs are of real patients.
- The people are invented. Only the woman in the opening is the same person as the front view. The others are different people.
- They never show a result. No before and after, no changed nose, no slimmer waist.
- They are always clothed. Breast, nipple, buttock, underarm and circumcision pages show a general view, with no close-up and nothing marked.
- Real patient photographs sit on plain ground. No filters, no colour matching, no sliders.
- Show the literal subject. A tab about hair shows hair, and a page about the body shows a body. Never a symbol or a pattern that stands for it.
- One shoot, one wall, one light. A new picture is made from the same wall and the same colours.

## Rules for the page

- **Orderly text.** Each item has its own place. No walls of words, no running paragraphs where a list will do.
- **Words are never cut.** A name or a heading is never clipped, shortened with dots or broken across lines.
- **One action.** "Book a consultation" is in the header, in the opening, on every procedure page and in the menu. A phone call and WhatsApp are always one tap away.
- **Real HTML first.** Headings and text are in the page before any script runs, and the page reads without JavaScript.
- **Reduced motion.** The opening shows the whole room at once and nothing else moves.
- **Browsers without the newer features.** Without scroll-driven animations, pictures and the header do not animate.

## Type

Text grows on very wide screens: the root font size in `globals.css` rises with the screen, so words do not stay small on a large sheet.

- **Zen Old Mincho** for headings.
- **Zen Kaku Gothic New**, in weights 400 and 500, for everything else.

Both were drawn by the same designer, Yoshimichi Ohira. They are Japanese families, chosen for a clinic whose name, 進化, is Japanese. Headings are sentence case.

## Shape

Buttons are pills, because of the oval. Form fields have a small radius. Nothing else is rounded: pictures, rows and sections have square corners.

## Colour

Colours are tokens in `src/app/globals.css`. Read them there. The set is small.

| Token     | Value       | Use                                                  |
| --------- | ----------- | ---------------------------------------------------- |
| `white`   | `#fff`      | Page, header and menu                                |
| `plaster` | `#f6f0e8`   | The sunlit wall: the ground of two home sections     |
| `ink`     | `#211711`   | Type, and the main button                            |
| `soft`    | `#66564a`   | Small print and descriptions                         |
| `bronze`  | `#87532d`   | The mark, hover, focus and the current page          |
| `brass`   | `#c08a5c`   | The same bronze, lit, for dark ground                |
| `umber`   | `#1c100a`   | The evening wall and the footer: the one dark ground |
| `line`    | `#21171126` | Hairlines                                            |

## Words

Plain, short, calm. Use the clinic's own sentences where they exist. Never promise an outcome, name a price, or call a result typical.

## Avoid

Glass, glows, icon grids, stock models, people presented as patients, retouched results, filters on clinical photographs, a symbol or pattern in place of a body part, sound, motion that is not the opening.
