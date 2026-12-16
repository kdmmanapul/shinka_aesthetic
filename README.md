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
| `stories.ts`    | Results, reviews, featured treatments                      |
| `doctors.ts`    | Both doctors                                               |
| `philosophy.ts` | Manifesto and stages of care                               |

Pages, structured data, the sitemap and the booking form all read from these files.

## Connect the booking form

Until an inbox is connected, the form prepares the visitor's message and they send it by WhatsApp or email. To have the
site send requests itself, set the variables in [.env.example](.env.example) and redeploy. Details are in
[docs/technical.md](docs/technical.md#consultation-requests).

## Documents

- [docs/research.md](docs/research.md): what was found, and what the clinic still needs to confirm
- [docs/creative-direction.md](docs/creative-direction.md): the idea, and the rules that keep it consistent
- [docs/assets.md](docs/assets.md): every asset, its source and its licence
- [docs/technical.md](docs/technical.md): architecture, deployment, redirects, test results, known limits
