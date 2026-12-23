# Train for Trail

A free, bilingual (Vietnamese / English) training app for trail runners. It has 37 animated exercises and workouts covering strength, muscular endurance, plyometrics and aerobic / heart-rate training. It also includes a combo builder with set, circuit and interval timers, a heart-rate zone calculator, a sample weekly plan, and spoken instructions recorded with VieNeu-TTS.

It is one static page with no server, no account and no tracking. Everything you choose (language, combo, filters, heart-rate data) is saved only in your browser. Once installed to the home screen, it works offline.

> Educational content, not medical advice. If you are injured, pregnant or managing a health condition, check with a physiotherapist or doctor before starting a new programme.
> Nội dung mang tính giáo dục, không phải lời khuyên y tế.

---

## 1. What the site contains

### Screens

Every screen size uses the same four tabs: **Combo · Exercises · Plan · More**. They sit in a bottom tab bar on phones and in the top bar on tablet and desktop. The app opens on Exercises and remembers the last tab you used. Above the exercises, the menu shows a search box, then one row of **Muscle** chips, one row of **Equipment** chips, and a row of section shortcuts. The selected chip is highlighted, and **Clear** resets everything. Each row scrolls sideways: drag it with the mouse, use the wheel, tap the arrows, or swipe on a phone. **Hide menu** folds the whole bar into one slim line, which shows the active filters and the number of exercises. Picking a section folds it automatically, and the app remembers whether you left the menu open or hidden.

- **Phone (under 900 px):** exercises are compact rows. Tapping one opens a slide-up sheet with the animation and full details.
- **Tablet and desktop:** exercises are a grid of full animated cards, each with steps, dose and a toggle for "why it helps, cues, easier or harder". Combo is its own tab. When the combo has exercises, a small bar on the Exercises tab offers "Edit / Start".

| Screen | What it does |
|---|---|
| **Combo** | Today's workout. Generate one from a goal, time and equipment, or add exercises by hand. You can reorder them, switch between straight sets and a circuit (2–4 rounds), copy the list, and start the guided player. |
| **Exercises** | The library, in nine sections. Search works in both languages without accents ("cau thang" finds "cầu thang"). Filter with the Muscle and Equipment chips, and jump to a section. On desktop each card shows the animation, steps and dose, with "why it helps, cues, easier or harder" behind a toggle; there are Slow motion and Pause all controls. On phones, the same content is in the sheet, and you can swipe between exercises. |
| **Plan** | Example training week, season phases, three sample sessions (strength, durability and spring, endurance circuit), each loadable as the combo, plus rules for fitting strength around running. |
| **More** (phone) | Language, voice guide on/off, install as app, Reference. |
| **Reference** | The research behind the exercises, the **heart-rate zone calculator**, and the full source list. |
| **Workout player** | Full screen, step by step through every set or round, with work and rest timers, voice instructions, skip, and a "done" screen. Works in portrait and landscape. |

Direct links: `#plan`, `#refs`, `#zones` (Reference, scrolled to the zones), `#sources`, `#ex-<id>` (opens one exercise on phones, scrolls to its card on desktop, e.g. `#ex-nordic`).

### Exercise sections

| Section | Purpose | Exercises |
|---|---|---|
| **Aerobic & heart-rate** | Build the aerobic engine; most running easy, a little hard | Zone 2 easy run, long trail run (time on feet), uphill power hike with poles, hill repeats, tempo (threshold) run, VO2max intervals 4 × 4, stair/step intervals, jump-rope intervals, easy cycling |
| **Downhill durability** | Eccentric quad strength for descents | Tempo goblet squat, slow eccentric step-down, Bulgarian split squat |
| **Climbing power** | Single-leg pushing strength for steep ground | High step-up with knee drive, reverse lunge to knee drive, hip thrust |
| **Ankle & foot** | Calves, shins and balance for rough terrain | Straight-knee calf raise, bent-knee soleus raise, tibialis raise, single-leg balance reach |
| **Hip & knee control** | Gluteus medius keeps the pelvis level and the knee tracking | Lateral band walk, side-lying hip abduction, single-leg squat to box |
| **Posterior chain** | Hamstrings and glutes for hiking power and hamstring protection | Nordic hamstring curl, single-leg Romanian deadlift, slider hamstring curl |
| **Core & posture** | Trunk stiffness late in races, under a pack and on poles | Plank with leg lift, side plank with leg raise, dead bug, bird dog |
| **Muscular endurance** | Legs that keep working when tired | Wall sit, alternating lunge (long sets), steady mountain climber, loaded march, glute bridge march |
| **Spring & reactivity** | Tendon stiffness and quick feet | Pogo hops, lateral skater bound, squat jump with soft landing |

Every exercise has the same parts: three numbered steps, a dose (sets × reps or time, tempo, rest), why it matters on the trail, one coaching cue, an easier and a harder version, a level (beginner / intermediate / advanced), the muscles worked and the equipment needed. Aerobic exercises also carry their target heart-rate zones.

### Combo generator goals

Downhill race prep · Climbing & vertical · Injury-proof knees & ankles · Running economy & speed · Hamstrings & posterior chain · Muscular endurance circuit · Aerobic & heart rate · Full trail strength. You also pick the time (15 / 30 / 45 / 60 min) and the equipment you have. Bodyweight is always included.

---

## 2. The knowledge behind it

The exercises and doses follow published research on running, injury prevention and endurance training, plus standard strength-coaching practice where trials are thin. Where the evidence is weak, the site says so (for example, the core section).

**Strength training prevents injuries.** In meta-analyses of randomised trials, strength training cut sports injuries by about two-thirds, and more training gave more protection (Lauersen 2014, 2018). Neuromuscular and balance training also reduce injuries (Hübscher 2010).

**Heavy and explosive work make running cheaper.** Heavy lifting and plyometrics improve running economy in endurance runners, including highly trained ones. This is why the app pairs heavy strength with jumps rather than relying on light, high-rep work alone (Balsalobre-Fernández 2016, Denadai 2017, Rønnestad & Mujika 2014, Llanos-Lagos 2024).

**Descents damage unprepared legs.** Downhill running loads the quads while they lengthen, which causes muscle damage and late-race weakness. Slow eccentric work trains the protective "repeated-bout" effect (Bontemps 2020, Martinez-Navarro 2026). Hence the tempo squats, step-downs and split squats.

**Calves do most of the work.** At all but sprint speeds, the calf muscles, especially the soleus, carry the largest share of the force in each stride. Soleus efficiency is linked to running economy (Dorn 2012, Bohm 2021). That is why both straight-knee and bent-knee calf raises are included.

**Hips protect the knees.** Weak hip abductors are linked to IT-band pain and runner's knee. Strengthening them changes knee mechanics and eases symptoms (Fredericson 2000, Ferber 2011, Sanchez-Alvarado 2024).

**Nordic curls protect hamstrings.** Including the Nordic hamstring exercise in a programme roughly halves hamstring injuries (van Dyk 2019; umbrella review 2024). A low weekly volume maintains the gains after a build-up.

**Balance training reduces ankle sprains**, most of all in people who have sprained before (Clinical Rehabilitation 2023 meta-analysis).

**Mountain ultras drain leg strength.** After very long mountain races, runners lose roughly a quarter of their maximal quad and calf force, and their landings change as fatigue builds (Saugy 2013; 2022 study of 52 trail runners). Muscular-endurance sets and circuits train for this. They complement heavy lifting rather than replace it.

**Mostly easy, a little hard.** Well-trained endurance athletes do about 80% of their training at low intensity (Zones 1–2) and the rest hard, usually two hard sessions a week. Polarised and pyramidal patterns both work well (Seiler 2010, Stöggl & Sperlich 2015, Oliveira 2024). 4 × 4-minute intervals improve VO2max more than moderate training (Helgerud 2007). On very steep ground, walking can be as economical as running, so power hiking is trained deliberately (Giovanelli 2017).

### Heart-rate zones

- **Max heart rate** is estimated as **208 − 0.7 × age** (Tanaka 2001), unless you enter a measured maximum.
- Without a resting heart rate, zones are **% of max HR**: Z1 50–60%, Z2 60–70%, Z3 70–80%, Z4 80–90%, Z5 90–100%.
- With a resting heart rate, zones use the **Karvonen method** (% of heart-rate reserve: rest + (max − rest) × %), which is more personal.
- Age formulas commonly miss real max HR by 10 bpm or more. A max measured in a hard hill effort or a race is better. If you take heart-rate medication, ask your doctor which zones to use.
- When zones are set, every aerobic workout shows its target in beats per minute.

### Programming rules used by the app

- Warm up 5–10 minutes first.
- Do jumps and heavy lifts fresh, early in a session; core and endurance work last.
- Two strength sessions a week in base phases, one maintenance session closer to races. Keep heavy leg work away from the day before a key run.
- Rest defaults: about 90 s for strength, 60 s for plyometrics, 45 s for core and endurance. In circuits, 20 s between exercises and at least 90 s between rounds.

### Full source list

1. Lauersen JB et al. The effectiveness of exercise interventions to prevent sports injuries: a systematic review and meta-analysis of RCTs. *Br J Sports Med* 2014.
2. Lauersen JB et al. Strength training as superior, dose-dependent and safe prevention of acute and overuse sports injuries. *Br J Sports Med* 2018.
3. Llanos-Lagos C et al. Effect of strength training programs in middle- and long-distance runners' economy at different running speeds. *Sports Med* 2024.
4. Balsalobre-Fernández C et al. Effects of strength training on running economy in highly trained runners. *J Strength Cond Res* 2016.
5. Denadai BS et al. Explosive training and heavy weight training are effective for improving running economy in endurance athletes. *Sports Med* 2017.
6. Bontemps B et al. Downhill running: what are the effects and how can we adapt? A narrative review. *Sports Med* 2020.
7. Martinez-Navarro I et al. Downhill running-induced muscle damage in trail runners. *Sports* 2026.
8. van Dyk N et al. Including the Nordic hamstring exercise in injury prevention programmes halves the rate of hamstring injuries. *Br J Sports Med* 2019.
9. The effects of Nordic hamstring exercise on performance and injury in the lower extremities: an umbrella review. *Healthcare* 2024.
10. Preventive interventions for lateral ankle sprains: a systematic review and meta-analysis. *Clin Rehabil* 2023.
11. Hübscher M et al. Neuromuscular training for sports injury prevention: a systematic review. *Med Sci Sports Exerc* 2010.
12. Dorn TW, Schache AG, Pandy MG. Muscular strategy shift in human running. *J Exp Biol* 2012.
13. Bohm S et al. Enthalpy efficiency of the soleus muscle contributes to improvements in running economy. *Proc R Soc B* 2021.
14. Fredericson M et al. Hip abductor weakness in distance runners with iliotibial band syndrome. *Clin J Sport Med* 2000.
15. Ferber R et al. Changes in knee biomechanics after a hip-abductor strengthening protocol for runners with patellofemoral pain. *J Athl Train* 2011.
16. Rønnestad BR, Mujika I. Optimizing strength training for running and cycling endurance performance: a review. *Scand J Med Sci Sports* 2014.
17. Saugy J et al. Alterations of neuromuscular function after the world's most challenging mountain ultra-marathon. *PLoS ONE* 2013.
18. Effects of mountain ultramarathon fatigue on foot–ground impact and soft-tissue vibration in 52 trail runners (40–171 km). 2022.
19. Seiler S. What is best practice for training intensity and duration distribution in endurance athletes? *Int J Sports Physiol Perform* 2010.
20. Stöggl TL, Sperlich B. The training intensity distribution among well-trained and elite endurance athletes. *Front Physiol* 2015.
21. Oliveira PS et al. Polarized versus other types of endurance training intensity distribution: systematic review and meta-analysis. *Sports Med* 2024.
22. Tanaka H, Monahan KD, Seals DR. Age-predicted maximal heart rate revisited. *J Am Coll Cardiol* 2001.
23. Helgerud J et al. Aerobic high-intensity intervals improve VO2max more than moderate training. *Med Sci Sports Exerc* 2007.
24. Giovanelli N et al. The metabolic costs of walking and running up a 30-degree incline: implications for vertical kilometer foot races. *Eur J Appl Physiol* 2017.
25. Sanchez-Alvarado A et al. Effects of conservative treatment strategies for iliotibial band syndrome in runners: a systematic review. *Front Sports Act Living* 2024.

The site's Reference screen links each source to PubMed, PMC or the publisher.

---

## 3. Statistics without personal data

The app counts anonymous totals so you can see traffic and which exercises people use, without collecting anything about the people themselves.

**What is counted.** Each count is one event, plus an exercise or goal id where it applies, plus the page language:

| Event | When |
|---|---|
| `visit` / `app` | The page opens in a browser / from the home-screen app |
| `install` | The app is installed (reported by Chrome, Edge and Android only) |
| `view` | An exercise's details are opened |
| `add` | An exercise is added to the combo |
| `listen` | The voice instructions are played |
| `gen` | A combo is generated (with the goal) |
| `start` / `do` / `done` | A workout starts (and each exercise in it) / finishes |

**What is never collected:** no cookies, no user or device ID, no IP address, no user agent, no location. The browser sends `{"e":"add","x":"nordic","l":"vi"}` and nothing else. The server function (`functions/api/e.js`) only accepts known events and short ids, and adds 1 to a total in Cloudflare Workers Analytics Engine. Repeats within 10 seconds are ignored. Nothing is sent when the browser has Do Not Track or Global Privacy Control turned on, or on previews and localhost. The More screen explains this to users.

**Seeing the numbers:** open `/stats.html` on the live site. It shows:
- visits and home-screen opens per day, week or month, for the last 7, 30 or 90 days;
- installs, workouts started and finished, and combos generated;
- the most popular exercises, ranked by trained, added, opened and listened;
- which combo goals people pick, and the Vietnamese / English split.

Analytics Engine keeps data for about three months. Add `?demo=1` to preview the page with sample data.

**One-time setup for the stats page** (the counting itself works as soon as the site is deployed, through the `TFT_EVENTS` binding in `wrangler.jsonc`):
1. Cloudflare dashboard → **My Profile → API Tokens → Create Token → Create Custom Token**. Permission: *Account · Account Analytics · Read*. Copy the token.
2. Workers & Pages → **train-for-trail → Settings → Variables and Secrets**: add `CF_API_TOKEN` (type *Secret*) with the token, and `CF_ACCOUNT_ID` with your Cloudflare account ID. That is the 32-character code in the dashboard address (`dash.cloudflare.com/<account-id>/…`), not your user name.
3. Redeploy.

For page-level traffic (countries, devices, referrers), you can also switch on **Cloudflare Web Analytics** for the project (Metrics → Web Analytics → Enable). It is also cookieless and does not collect personal data.

## 4. How the code is organised

| Path | What it is |
|---|---|
| `public/` | **The deployed site.** `index.html` (built), `audio/vi/*.mp3` and `audio/en/*.mp3` (37 clips each), `manifest.webmanifest`, `sw.js` (offline cache), app icons, `_headers` (caching rules) |
| `src/page.html` | Page template: all markup and CSS, bilingual text as `<span class="en">` / `<span class="vi">` |
| `src/engine.js` | Stick-figure animation engine: limb lengths, inverse kinematics, pose interpolation, muscle highlights, props (dumbbell, band, box, poles, rope, bike…) |
| `src/poses.js` | Keyframes for every exercise, plus run and walk cycle generators used by the aerobic workouts |
| `src/render.js` | Draws one animation frame as SVG |
| `src/content.js` | **All exercise content** in both languages: steps, dose, why, cue, progression, muscles, equipment, level, zones, sets / work / rest |
| `src/voice.js` | Builds the spoken script for each exercise (steps only) |
| `src/app.js` | App logic: list, search and filters, detail sheet, tabs and routing, combo builder and generator, workout player and timers, voice playback, heart-rate zones, install prompt |
| `src/sw.js` | Service-worker template (the build stamps a version into it) |
| `build.py` | Combines `src/` into `public/index.html` and writes `public/sw.js` |
| `voice/` | VieNeu-TTS generator (`gen_voice.py`) and script exporter (`make_scripts.js`) |
| `wrangler.jsonc` | Cloudflare Pages config: project `train-for-trail`, output folder `./public`, anonymous counter binding `TFT_EVENTS` |
| `functions/api/e.js` | Receives anonymous counts (event + id + language) and adds them to Analytics Engine |
| `functions/api/stats.js` | Reads the totals for `public/stats.html` (needs `CF_ACCOUNT_ID` and `CF_API_TOKEN`) |
| `public/stats.html` | Stats page: traffic, installs, workouts, most popular exercises |

Saved in the browser (`localStorage`): `tsl-lang`, `tsl-combo`, `tsl-gen`, `tsl-fmt`, `tsl-rest`, `tsl-voice`, `tsl-hr`, `tsl-tab`, `tsl-filt`, `tsl-sel`.

### Edit content

1. Change text in `src/content.js`, animations in `src/poses.js`, or layout in `src/page.html` / `src/app.js`.
2. Run `python3 build.py`.
3. If you changed an exercise's steps, regenerate its voice clips:

```bash
pip install vieneu "tokenizers<1"     # ffmpeg must be on PATH
node voice/make_scripts.js
python voice/gen_voice.py --only <exercise-id> --force
```

The default voices are Mỹ Duyên for Vietnamese and Adam for English, with English slowed to 0.88× and pauses between steps. The first run downloads the VieNeu-TTS v3 Turbo model (~540 MB) into `vieneu-model/`, which git ignores.

4. Commit and push to `main`.
