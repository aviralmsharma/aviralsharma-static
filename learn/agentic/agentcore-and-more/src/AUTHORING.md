# Authoring contract for one day page (Days 3-8)

Root: `c:\AVI\Dev\Xtras\learn\agentic\agentcore-and-more\`. Read this whole file first.

## 1. What you own and must not touch

- You own ONLY `src/dayN/` (your day) and you may add `research/11-dayN-verify.md`.
- Do NOT edit anything in `src/shared/`, `src/hub/`, `src/build.py`, `src/tools/`, other days' folders, `PLAN.md`, or `learn/certs/` (another tab owns sap-c03). Other agents are building other days in parallel in the same tree.
- If you think a shared file needs a change, do not make it: describe it in your final report.

## 2. Files to create in `src/dayN/`

| File | Contents |
|---|---|
| `content_a.html`, `content_b.html`, `content_c.html` | The sections, split roughly evenly; `content_c.html` ends with the checkpoint, `dNrecap`, `flash`, `qabank`, `sources` sections (copy Day 2's tail and adapt). Day 8 has no checkpoint in the registry: end with the capstone section, then recap/flash/qabank/sources. |
| `data.js` | `PAGE`, `SECTIONS = DAYS[N-1].secs`, `TOOLS`, `FLASH = FLASH_DN, QBANK = QBANK_DN`, and `QUIZ` with exactly 5 questions per section and 10 for the checkpoint. |
| `export.js` | `FLASH_DN` (25-40 cards `{d:N, f, b, src?}`), `QBANK_DN` (6-10 `[question, answer]`), `EXAM_DN` (12-18 items `{s, x, q, o, a, e, w}`; `s` must be a section id of your day). |
| `anims.js` | Your animations, diagrams and widgets. Helper names must be unique to your day (prefix them, e.g. `d3pill`), because each page loads only its own anims.js but keep it clean. `lanes2`, `pill`, `row2` from Day 2 are NOT available on your page: copy and rename. |
| `terms.js` | Glossary and acronym additions, loaded on EVERY page: `Object.assign(GLOSS, {key:{t, d, s:'dNsM'}});` and `ABBR_EXTRA.push({'ACR':'Expansion - what it is.'});`. Keys must be unique across days: prefix new glossary keys only if a generic name could clash (e.g. `swarm` is fine for Day 3, but do not reuse a key another day would naturally use). You MAY redefine an existing key whose `s` is a section of your day (for example Day 4 may redefine `mcp` and `a2a`, Day 5 `agentcore`, Day 6 `greenlight`) to drop "(first look)". |
| `test_cfg.json` | `{"qsec": "<a section id whose quiz the runner answers>", "term": "<a word that appears 6+ times on your page>"}` |
| `test_extra.js` | JS snippet run inside the page by the test runner: checks for your widgets, using `chk(name, cond, info)`. See the Day 2 block `EXTRA[2]` in `src/tools/test_pages.py` for the style. |
| `shots.json` | 10-20 screenshots: `[["d3-01-top.png","day3.html","","1440,900"], ["d3-02-swarm.png","day3.html","el=a-swarm&n=4&dark=1","1440,900"], ...]`. Params: `el` (element id), `n` (steps), `slot=key:value`, `dark=1`, `adark=1`, `click`, `click2`, `off`. Include one at `870,900` and one at `390,844`. |

## 3. The template: copy Day 2's anatomy and quality

Read these before writing: `src/day2/content_a.html`, `content_b.html`, `content_c.html`, `data.js`, `export.js`, `anims.js`, plus `src/shared/p0_common.js` (registry: your section ids, titles, levels and minutes are FIXED there; use them exactly, in that order), `src/shared/glossary.js`, `src/shared/p7_widgets.js`, the header comment of `src/shared/p6_diagrams.js`, and the `Anim` function in `src/shared/p4_engine.js`.

Each section (`<section class="sec" id="dNsM" data-lv="l200">` with `.sec-h` holding `<span class="lv l200">L200</span><h2>Title</h2><span class="meta">N min</span>`):
- `p.tldr` "In one sentence".
- Concept body: `h3`, tables `<div class="tw"><table class="t">`, `.vgrid` of `.vcard` (small inline SVG + h4 + p), `.two` columns, `pre.cp` code blocks with `<span class="c">` comments, `.kpis`.
- At least one visual per section on average: an animation `<div class="anim" id="a-..."></div>`, a diagram `<div id="dg-..."></div>`, or a widget `<div id="w-..."></div>`.
- Callouts: `.callout mis` (Misconceptions, always), `.callout tip`, `.callout aws`, `.callout claude` (Claude lens, for sections in the PLAN marked for CCAR-F), `.callout biz`.
- `details.say` talk track, `details.qa` likely questions, optional `.yt` video, `.teach` teach-back on most sections, and `<div class="quiz" data-q="dNsM"></div>` at the end.
- The FIRST section of the day includes `<h3 id="planh">Today's plan</h3><div class="tw"><table class="t" id="plan"></table></div>` (the engine fills it) and a short "Coming from Day N-1" tip.
- Optional material (labs, long videos, deep dives) goes in `<div class="opt-blk" data-t="Title" data-min="N">`. Each day has at least 3 opt-blks in total (qabank and sources already count as 2). Labs: copy-paste only, sandbox account, list IAM needs and cleanup, never run them.
- Chips: `chip aws`, `chip v`, `chip prev` (Preview / Gated preview / Beta), `chip chg` (Changed 2026), `chip bd` (Beyond), `chip aip|aib|cca`.
- Glossary terms: `<span class="g" data-g="key">word</span>`; every key must exist in GLOSS (shared glossary or your terms.js). The test fails otherwise.
- Links to other sections by TITLE text: `<a href="#dNsM">Section title</a>` on your page; for other days write "(Day 5)" or link `dayK.html#dKsM`. Never show raw ids like "d3s4" in visible text (a test checks).

Quiz items: `{q, x:['aip','aib','cca'] subset, o:[4-5 options], a: index or [i,j] for "Which TWO", e: one-line why, w:[one explanation per option]}`. `w.length === o.length` always. Mix single and "choose two". Scenario-style, exam-like, every distractor plausible.

## 4. Rules (from the user, non-negotiable)

- Verified facts only. Use the research files; when a fact you need is missing or marked [U], verify it on a primary source with web_fetch (AWS docs, AWS What's New/blogs, the project's own docs/GitHub, Anthropic docs) and record it with URL in `research/11-dayN-verify.md`. If you cannot verify, leave it out or label it clearly as unverified. Today is 2026-12-22; versions and statuses in the research are as of 2026-12-21/22.
- Tag fast-moving facts with `chip prev` / `chip chg` / `chip v`.
- Plain ASCII only in every file (build fails on any non-ASCII char). Plain hyphens, never em or en dashes. Use `&#8594;` style entities in HTML if you need arrows, and `->` in code.
- No "slide N" text. No internal section ids in visible text.
- L100 -> L400 progression; never use a concept before it is introduced on an earlier day or earlier in the day (use a "First look" tip if you must).
- Writing style: plain, direct, short sentences, specific numbers and names; no hype words (no "leverage", "robust", "seamless", "delve"); no emoji; no gradients or purple accents in new styling; inline styles only where Day 2 does the same.
- Diagrams: official AWS icons only through `ic:` keys that exist in `src/shared/icons.js`: bedrock, agentcore, nova, sagemaker, quick, lambda, fargate, ecs, eks, ecr, cognito, iam, idc, kms, secrets, waf, apigw, cloudfront, elb, lattice, privatelink, s3, dynamodb, aurora, opensearch, cloudwatch, cloudtrail, xray, stepfn, eventbridge, sqs, sns, marketplace, costexplorer, amplify, connect, transcribe, organizations, user, users, authuser, client, mobile, internet, chat, docs, database, app, email, toolkit, lambdafn. For anything else use an `ab:'ABC', col:'#hex'` tile. Use group kinds cloud/account/region/vpc/subnet/corp/ext/box correctly. Give at least one diagram per day swappable slots (`slot:` on the node + `slots` in cfg) with notes saying what changes. Avoid label collisions: use `lp:[x,y]` and `pts` for edge labels, keep node labels short, and check your screenshots.
- Videos: only YouTube ids marked verified (Y [V]) in `research/07-learning-resources-videos-cert.md`, or ids you verify yourself via `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=ID&format=json` (record title/channel). Put the real length in `data-len` if known, else "length not checked".
- Exams: AIP-C01 (AWS GenAI Developer Pro), AIB-C01 (AWS AI Business Strategist), CCAR-F (Claude Certified Architect - Foundations). Facts in `research/09-certifications.md` and the hub `CERTS` in `src/hub/data.js`. The recap section maps the day to each exam's domains.

## 5. Build and verify loop (you must reach all green)

```
cd c:\AVI\Dev\Xtras\learn\agentic\agentcore-and-more
python src\build.py                                   # must print non-ascii chars: 0 for every page
python src\tools\test_pages.py N > %TEMP%\tN.log 2>&1  # then read the FAIL and TOTAL lines
python src\tools\overflow.py dayN.html                  # TOTAL fail=0 (no horizontal scrollbar, 19 widths)
python src\tools\shots.py %TEMP%\dN_shots src\dayN\shots.json
```
- In PowerShell use `$env:TEMP`. Output can look empty: redirect to a log file and grep `FAIL|TOTAL`. If a run prints nothing for your day, rerun once (a headless timeout).
- Other agents build in parallel; `build.py` rebuilds every page, which is fine. If the build fails because of ANOTHER day's non-ASCII, rerun later; do not fix their files.
- Look at every screenshot (read the PNG files) and fix overlaps, clipped labels, empty stages, unreadable dark-mode text, and anything ugly. Iterate until clean.
- The runner steps every animation to the end (it clicks Predict reveals), swaps every diagram slot option, steps diagrams, checks quizzes, glossary keys, abbreviations, search, timer label (must equal the registry total), no horizontal scroll, section order, no dashes, no internal ids.

## 5b. Deep-dive pages (registry entries 9-13, folders src/day9 .. src/day13)

- They are optional pages after the 8 days, labelled "Deep dive A" .. "Deep dive E" by the engine (registry field `x`). Folder `src/dayN`, output `dayN.html`, `PAGE = {kind:"day", day:N, key:"dN"}`, `SECTIONS = DAYS[N-1].secs`, flash/qbank/exam globals `FLASH_DN`, `QBANK_DN`, `EXAM_DN`. Section ids `dNsM` and checkpoint `dNcp` are fixed in `src/shared/p0_common.js`.
- In visible text call the page "this deep dive" (never "today" or "Day 9"). The first section has the `#planh`/`#plan` block and a "Builds on" tip naming the days it extends (with links like `day1.html#d1s6`). Recap section id `dNrecap`, heading "Deep dive X recap and exam lens".
- Each deep dive is reference material for mental mapping: more comparison tables, matrices with filters and "same thing elsewhere" maps than a core day, but still with misconceptions, talk tracks, quizzes and at least 4 visuals (animations, diagrams, widgets).
- Facts: write `research/12X-<topic>.md` (X = a..e) with every new fact, its URL and [V]/[S]/[U] tag, dated 2026-12-22. Competitor and price claims must be sourced and dated on the page ("as of Dec 2026").
- Split of work: a CONTENT agent writes the research file, `content_a/b/c.html` and `terms.js`; a later VISUALS agent writes `data.js`, `export.js`, `anims.js`, `test_cfg.json`, `test_extra.js`, `shots.json`. The content agent puts placeholders (`<div class="anim" id="a-...">`, `<div id="dg-...">`, `<div id="w-...">`) in the HTML and documents each one in `src/dayN/VISUALS.md` (what it shows, steps, slots, data, facts to use) so the visuals agent can build it without guessing. Placeholder ids must be prefixed with the page, e.g. `a-d9route`, `dg-d9where`, `w-d9matrix`.

## 6. Final report (your last message)

Short: files created; counts (sections, quiz questions, animations, diagrams, widgets, flashcards, exam items, labs); test totals; overflow result; facts you verified newly (with the research/11 file); anything you could not verify and left out; any shared-file change you recommend.
