# SHINKA website

The website of SHINKA Cosmetic Surgery & Aesthetic Medicine, Aseana City, Parañaque.

Next.js (App Router), React, TypeScript, Tailwind CSS, GSAP, a three.js figure, and a hand-written WebGL2 sand garden.

## Run it

You need Node 20.9 or newer, and pnpm 9.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. No environment variables are needed to start.

## Commands

| Command                                                      | What it does                                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `pnpm dev`                                                   | Development server                                                                   |
| `pnpm build` then `pnpm start`                               | Production build and server                                                          |
| `pnpm typecheck`                                             | TypeScript, strict                                                                   |
| `pnpm lint`                                                  | ESLint                                                                               |
| `pnpm format`                                                | Prettier                                                                             |
| `pnpm test`                                                  | Playwright tests, desktop and mobile. Needs Google Chrome                            |
| `pnpm test --update-snapshots`                               | Accepts new reference screenshots after an intended design change                    |
| `pnpm assets:stills`                                         | Re-photographs the figure and the garden after a scene changes. Run `pnpm dev` first |
| `pnpm assets:images`, `:fonts`, `:logo`, `:icons`, `:figure` | Rebuild the other prepared assets from their sources                                 |

## Change the content

Everything the clinic may want to edit is in `src/content`.

| File            | Holds                                                      |
| --------------- | ---------------------------------------------------------- |
| `clinic.ts`     | Address, hours, phone, email, links, payment methods       |
| `procedures.ts` | The 47 procedures, their groups, descriptions and downtime |
| `knowledge.ts`  | Facts for 19 procedures: what, who, recovery, questions    |
| `faq.ts`        | The questions on `/faq` and in "Before you book"           |
| `proof.ts`      | The before and after cases of the proof gallery            |
| `stories.ts`    | Reviews, featured treatments                               |
| `doctors.ts`    | Both doctors                                               |
| `philosophy.ts` | Manifesto and stages of care                               |

Pages, structured data, the sitemap and the booking form all read from these files. Book links on a procedure page, and
the booking bar on phones, carry the procedure to the form. How to add a fact or a question is in
[docs/technical.md](docs/technical.md#add-a-procedure-fact).

## Connect the booking form

Until an inbox is connected, the form prepares the visitor's message and they send it by WhatsApp, Messenger or email. To have the
site send requests itself, set the variables in [.env.example](.env.example) and redeploy. Details are in
[docs/technical.md](docs/technical.md#consultation-requests).

## Open points for the clinic

The full list is in [docs/research.md](docs/research.md#to-confirm-before-launch). The main ones:

- The consultation fee differs between the clinic's own documents, so no amount is published.
- Opening hours on the site are Monday to Saturday, 9 AM to 6 PM. The clinic's questionnaire says 9 AM to 10 PM.
- "Board certified" is not used, because it could not be verified.
- Mesotherapy is described differently by different sources, so its page shows no facts.
- A named doctor should review the medical text.
- Written consent for each patient photograph should be on file.
- The GitHub repository is public.

## Documents

- [docs/research.md](docs/research.md): what was found, and what the clinic still needs to confirm
- [docs/creative-direction.md](docs/creative-direction.md): the idea, and the rules that keep it consistent
- [docs/assets.md](docs/assets.md): every asset, its source and its licence, and how the figure and the proof gallery were made
- [docs/technical.md](docs/technical.md): architecture, search and answer engines, deployment, redirects, test results, known limits
