# filipina_model

The figure the site used before 18 December 2026, kept for later. Nothing in the site reads this folder.

| File                                            | What it is                                                      |
| ----------------------------------------------- | --------------------------------------------------------------- |
| `head.glb`, `body.glb`                          | The generated sources. The head has 4096 px textures            |
| `head-*.jpg`, `body-*.jpg`                      | The generated pictures the models were made from                |
| `web/`                                          | The finished web models, face textures, a still and a share card |
| `build-figure.ts.txt`, `scenes.ts.txt` and so on | The code that was fitted to her                                 |

## Bring her back

1. Copy `head.glb`, `body.glb` and the pictures to `assets-source/figure`. Keep the current ones somewhere first.
2. Copy the code files back without the `.txt`: `build-figure.ts` to `scripts`, the others to `src/experience/figure`.
   Delete the folder `scripts/figure`, which belongs to the current face.
3. Run `pnpm assets:figure`, then `pnpm dev` and `pnpm assets:stills`.

She is a fictional adult made from text descriptions, and not a portrait of anyone.
