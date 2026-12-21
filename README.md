# Train for Trail

Bilingual (Vietnamese / English) training app for trail runners: 37 animated exercises and workouts (strength, muscular endurance, plyometrics, and aerobic / heart-rate sessions), a heart-rate zone calculator, a combo builder with set, circuit and interval timers, and VieNeu-TTS voice guidance.

The main screen is the combo builder plus the exercise library. The heart-rate zones, training plan and reference open as separate views from the menu, and can be linked directly as `#zones`, `#plan` and `#refs`.

## Layout

| Path | What it is |
|---|---|
| `public/` | The deployed site: `index.html`, `audio/vi`, `audio/en`, `_headers` |
| `src/` | Source: page template, animation engine, poses, exercise content, app logic |
| `build.py` | Rebuilds `public/index.html` from `src/` |
| `voice/` | VieNeu-TTS scripts and generator for the "How to do it" voice clips |

## Deploy (Cloudflare Pages)

Connect this repository in Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**, then use:

- Production branch: `main`
- Framework preset: `None`
- Build command: *(leave empty)*
- Build output directory: `public`

Every push to `main` redeploys the site.

## Edit content

1. Change text in `src/content.js` (or animations in `src/poses.js`).
2. `python3 build.py`
3. If you changed the steps of an exercise, regenerate its voice clips:

```bash
pip install vieneu "tokenizers<1"     # ffmpeg must be on PATH
node voice/make_scripts.js
python voice/gen_voice.py --only <exercise-id> --force
```

Defaults: Vietnamese voice Mỹ Duyên, English voice Adam (slowed to 0.88× with pauses between steps). The first run downloads the VieNeu-TTS v3 Turbo model (~540 MB) into `vieneu-model/`, which is git-ignored.

---

Nội dung mang tính giáo dục, không phải lời khuyên y tế.

## Deploy (Cloudflare Workers, from GitHub)

`wrangler.jsonc` points the `train-for-trail` Worker at `./public`.
In the Cloudflare dashboard: Workers & Pages → train-for-trail → Settings → Build → Connect → GitHub → `aihtn2708/train-for-trail`, branch `main`, build command empty, deploy command `npx wrangler deploy`. Every push to `main` then redeploys.

After editing `src/`, run `python3 build.py`, then commit and push.
