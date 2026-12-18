# Research

Done on 16 to 18 December 2026.

## To confirm before launch

1. **Patient consent.** The proof gallery shows 12 cases. Written consent for each patient's photographs, for use on this website, should be on file. Cases whose cards gave no consent statement were left out.
2. **Opening hours.** The site says Monday to Saturday, 9 AM to 6 PM, as confirmed on 17 December 2026. shinka.ph shows 10 AM to 10 PM daily, and the clinic's questionnaire says 9 AM to 10 PM. Please say which is right, and correct the old site, Google Business Profile and Facebook so they agree.
3. **Consultation fee.** The clinic's own documents give different amounts, so no amount is published. The FAQ says there is a fee and that the team confirms it when booking.
4. **Board certification.** The old sites say "board-certified" and "board-level expertise" without naming a board. It could not be verified, so both phrases are left out. Send the board and certificate details if they should return.
5. **Doctor credentials.** Training and licence lines are taken from the old sites and the clinic's own text. No independent source was found for them.
6. **Medical review.** A named doctor should read the medical text: the facts for 19 procedures in `src/content/knowledge.ts` and the answers in `src/content/faq.ts`. They were written from the clinic's own material.
7. **Mesotherapy.** The clinic's sources describe it differently, so its page shows no facts, only the short description.
8. **Featured treatments.** Four names link to the closest procedure page, which is our inference: Juvelook and Sculptra to Biostimulators, Skinfill Bacio to Dermal Fillers, Aqualyx to Body Shaping Treatments.
9. **Product photographs.** The right to use them is not documented. The Skinfill Bacio photograph carries another company's watermark, so that product appears by name only.
10. **Privacy notice.** No privacy policy was found. The booking form collects names and contact details, so the Philippine Data Privacy Act (RA 10173) calls for one. The form asks for consent and tells visitors to keep medical history out of it.
11. **The repository is public** on GitHub. Once committed, it holds the source photographs too, including the patient photographs in `assets-source/shinka/proof`. Make it private, or confirm that the clinic accepts this.

## The existing sites

- **shinka.ph** is a single page built on Hostinger Horizons. Its menu links to `/about` and `/doctors`, and both return 404.
- **shinkaclinicph.net** is a Framer site with the real content: `/about-us`, `/services`, `/consultation` and 47 pages under `/procedures/`.
- The quick-inquiry form on shinka.ph writes to a database that belongs to that host. It was not reused, and no test data was sent to it.

All working addresses are kept. The broken ones now redirect. See [technical.md](technical.md#redirects).

## What the brand already had

- A name that means evolution (進化), in a bronze oval mark.
- A clear position: "We don't change who you are. We thoughtfully refine who you've always been."
- The seigaiha wave pattern, used behind its result graphics.
- Reviews that repeat the same words: natural, explained, not pushy.

None of it was connected. The new site builds on these four things.

## Visitors

| They want to know                                     | Where the site answers                                        |
| ----------------------------------------------------- | ------------------------------------------------------------- |
| Will I still look like myself?                        | The first sentence, the manifesto, the proof gallery          |
| Do you do what I need?                                | Concern map on the home page, searchable index of 47          |
| How long is recovery?                                 | Every procedure page                                          |
| Who will treat me?                                    | Doctors, on the home page and About                           |
| Can I reach someone now?                              | Call, WhatsApp, Messenger, and a live "open now" line         |
| What happens at a first visit, and what does it cost? | "Before you book" on the home page, and `/faq`                |
| How do I find you?                                    | Address, landmark (beside Metrobank), parking, and a map link |

## References studied

Four references were studied for principles only. No code, layout or asset was taken from them.

| Reference          | Principle                                                        |
| ------------------ | ---------------------------------------------------------------- |
| Kibori             | One material can drive every transition                          |
| Kamiwada           | One persistent world, lit by the time of day                     |
| Meng To Sketchbook | A single tactile object holds attention better than many effects |
| Sylva              | Type can belong to a scene instead of sitting on top of it       |
