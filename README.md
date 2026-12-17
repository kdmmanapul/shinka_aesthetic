# SHINKA website

The website of SHINKA Cosmetic Surgery & Aesthetic Medicine, Aseana City, Parañaque.

Next.js (App Router), React, TypeScript and Tailwind CSS. There is no three.js, no WebGL and no animation library on this branch. The few movements are CSS.

## Three editions

The site exists in three editions. They share the content, the routes, the search data, the booking form and the clinic's own photographs. They differ in what the visitor sees.

| Edition               | Branch             | What it shows                                                                                                    |
| --------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------- |
| 3D Edition            | `main`             | One figure in a room, drawn live with three.js, and a sand garden in WebGL                                       |
| 2D Edition            | `feat/shinka-2d`   | Five invented people in one position, cut into horizontal bands that slide like a children's flip-book           |
| **Simple 2D Edition** | `shinka-2d-simple` | One sunlit wall and one bronze oval mirror. What the mirror shows changes from page to page. Clean and practical |

You are reading the Simple 2D Edition. Merging this branch into `main` would replace the 3D Edition, so keep the branches separate until one is chosen.

## Run it

You need Node 20.9 or newer, and pnpm 9.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. No environment variables are needed to start.

## Commands

| Command                                           | What it does                                                                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                                        | Development server                                                                                                |
| `pnpm build` then `pnpm start`                    | Production build and server                                                                                       |
| `pnpm typecheck`                                  | TypeScript, strict                                                                                                |
| `pnpm lint`                                       | ESLint                                                                                                            |
| `pnpm format`                                     | Prettier                                                                                                          |
| `pnpm test`                                       | Playwright tests, desktop and mobile. Needs Google Chrome                                                         |
| `pnpm test --update-snapshots`                    | Accepts new reference screenshots after an intended design change                                                 |
| `pnpm assets:photos`                              | Rebuilds the pictures in `public/assets/photos` from `assets-source/photos`, and rewrites `src/content/mirror.ts` |
| `pnpm assets:og`                                  | Rebuilds the picture shown when a link is shared, from the opening photograph                                     |
| `pnpm assets:images`, `:fonts`, `:logo`, `:icons` | Rebuild the other prepared assets from their sources                                                              |

Both `pnpm assets:photos` and `pnpm assets:images` write every picture in all the widths visitors need. Commit those files: the server does not resize anything itself. See [docs/technical.md](docs/technical.md#memory).

## Change the content

Everything the clinic may want to edit is in `src/content`.

| File            | Holds                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------- |
| `clinic.ts`     | Address, hours, phone, email, links, payment methods                                         |
| `procedures.ts` | The 47 procedures, their groups, descriptions and downtime, and the note about illustrations |
| `stories.ts`    | Results, reviews, featured treatments                                                        |
| `doctors.ts`    | Both doctors                                                                                 |
| `philosophy.ts` | Position, manifesto and stages of care                                                       |
| `pictures.ts`   | Which photograph belongs to which concern, and what the mirror shows on each procedure page  |
| `mirror.ts`     | Measured outline of the mirror. Written by `scripts/build-photos.ts`: do not edit by hand    |

Pages, structured data, the sitemap and the booking form all read from these files.

## Connect the booking form

Until an inbox is connected, the form prepares the visitor's message and they send it by WhatsApp or email. To have the
site send requests itself, set the variables in [.env.example](.env.example) and redeploy. Details are in
[docs/technical.md](docs/technical.md#consultation-requests).

## Documents

- [docs/research.md](docs/research.md): what was found, and what the clinic still needs to confirm
- [docs/creative-direction.md](docs/creative-direction.md): the idea of the Simple 2D Edition, and the rules that keep it consistent
- [docs/assets.md](docs/assets.md): every asset, its source and its licence, and how the pictures were made
- [docs/technical.md](docs/technical.md): architecture, deployment, redirects, test results, known limits
