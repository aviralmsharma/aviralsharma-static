// Exports the exam pool of every built day as JSON for the mock exam page.
// Each item: the EXAM question plus day id/number, page file, section id and title, domain (first skill's digit).
// Usage: node src/tools/export_pool.js [map.json]  (prints JSON to stdout)
// v2: map.json = {sectionId: chapter file}; the item's file then points at that chapter page.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRC = path.resolve(__dirname, '..');
const days = JSON.parse(fs.readFileSync(path.join(SRC, 'days.json'), 'utf8'));
const pool = [];
const map = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : {};
for (const d of days) {
  const dir = path.join(SRC, d.id);
  if (!fs.existsSync(dir)) continue;
  const ctx = { QUIZ: {}, EXAM: [], FLASH: [], SOURCES: [] };
  vm.createContext(ctx);
  for (const f of fs.readdirSync(dir).filter(n => n.endsWith('_data.js')).sort()) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx);
  const titles = {}; d.sections.forEach(s => { titles[s.id] = s.t; });
  ctx.EXAM.forEach((q, i) => {
    const dom = (q.k && q.k[0]) ? +q.k[0][0] : 0;
    pool.push({ id: d.id + '-' + q.s + '-' + i, day: d.n, file: map[q.s] || d.file, s: q.s, st: titles[q.s] || q.s, dom, k: q.k || [], q: q.q, o: q.o, a: q.a, w: q.w, e: q.e || '' });
  });
}
process.stdout.write(JSON.stringify(pool));
