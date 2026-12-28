# SAP-C03 study guide, v2: seasons and episodes

The same content as `../sap-c03` (the 5-day guide), reorganized so you study one topic per page.

- **Season** = one of the five days. **Episode** = one section (15-30 min). Each season ends with a **season finale**: the old day exam, plus that season's flashcards.
- **Home** (`index.html`): continue watching (with how far you got), totals, a season picker, then every episode with its length, level, best quiz score, a red progress bar when part-read, and a tick when finished. Specials: mock exam and revision sheet.
- **Episode page** (`seasonN/eNN-<slug>.html`): no side menu. The top bar has the study timer, previous, **Episodes** (a quick picker for any episode of any season), next, Home and Settings. The page ends with **Up next** and "Finish and play next".
- **Settings** on an episode: Zoom (whole page, the `fs` pref shared with v1), Content text (80-170%, the `ts` pref: CSS `zoom` on the section's content only, not its heading bar, the top bar or Up next), Page width (bounded or full width, the `wide` pref), Optional blocks, Reset this episode. Episode sections have no outer box.
- **Progress** is per episode and saved automatically: the finished mark, the best quiz score, study time and the scroll position. Opening an unfinished episode returns you to where you stopped. Home can **copy your progress from the 5-day version** (finished sections, quiz and exam scores, time), and can export or import a backup.

## Build and test

```
powershell -NoProfile -File .\src\build.ps1
powershell -NoProfile -File .\src\tools\check_all.ps1      # every episode + finish / resume / home flow, throwaway Edge profile
powershell -NoProfile -File .\src\tools\smoke.ps1 -page mock.html -budget 20000 -runner mock_runner.js
powershell -NoProfile -File .\src\tools\smoke.ps1 -page revision.html -runner revision_runner.js
node .\src\tools\tap_test.js [episode file]                   # acronym popup with real touch taps and mouse moves
```

## Where things are

- Content: `src/day1` to `src/day5` and `src/days.json`, copied unchanged from the 5-day guide. A fix there is not copied back automatically; apply content fixes to both folders.
- Episode shell: `src/common/head.html` (v2 copy), `engine.js` (v2 copy: storage under `sapc03-guide-v2:<episode>`, theme and text size shared with v1 through `sapc03-guide-v1:prefs`), `chapter.js` (episode page logic), `chapter_parts.html` and `chapter_tail.html`.
- Seasons and episodes UI shared by Home and the picker: `src/common/episodes.js`, `episodes.css`. Home template: `src/common/home.html`.
- Storage: `sapc03-guide-v2:<section id>` per episode, `sapc03-guide-v2:<dayN>-exam` per finale, `sapc03-guide-v2:book` = last episode, scroll position and progress per episode, chosen season. The mock exam uses `sapc03-guide-v2:mock*`.

Known: the episode text still says "Day 1, section name" in cross-references and the first episode still describes the sidebar timer; the content was moved, not rewritten.
