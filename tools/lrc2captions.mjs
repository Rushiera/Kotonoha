// lrc2captions.mjs — LRC → assets/data/captions.json（[{start,end,text}]，片内秒）。
//   node tools/lrc2captions.mjs <in.lrc> [out.json] [--gap 2.5] [--offset 0]
// 行尾 = 下一行起点（封顶 start + gap）；空文本的纯时间标签行也当行尾。
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const positional = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
const inPath = positional[0];
if (!inPath) {
  console.error('usage: node tools/lrc2captions.mjs <in.lrc> [out.json] [--gap 2.5] [--offset 0]');
  process.exit(2);
}
const outPath = positional[1] || 'assets/data/captions.json';
const opt = (name, def) => {
  const i = argv.indexOf('--' + name);
  return i >= 0 ? +argv[i + 1] : def;
};
const gap = opt('gap', 2.5);
const offset = opt('offset', 0);

const raw = fs.readFileSync(inPath, 'utf8');
const tagRe = /\[(\d+):(\d+(?:\.\d+)?)\]/g;
const rows = [];
for (const line of raw.split(/\r?\n/)) {
  const times = [];
  let m;
  while ((m = tagRe.exec(line))) times.push(+m[1] * 60 + +m[2]);
  tagRe.lastIndex = 0;
  const text = line.replace(/\[[^\]]*\]/g, '').trim();
  for (const t of times) rows.push({ t: t + offset, text });
}
if (!rows.length) {
  console.error('lrc2captions: no [mm:ss.xx] timestamps found');
  process.exit(1);
}
rows.sort((a, b) => a.t - b.t);

const captions = [];
for (let i = 0; i < rows.length; i++) {
  const cur = rows[i];
  if (!cur.text) continue;
  const next = rows[i + 1] ? rows[i + 1].t : null;
  const end = next != null && next > cur.t ? Math.min(next, cur.t + gap) : cur.t + gap;
  captions.push({ start: +cur.t.toFixed(3), end: +end.toFixed(3), text: cur.text });
}

fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(captions, null, 2) + '\n', 'utf8');
console.log(`[lrc2captions] ${captions.length} 条 → ${outPath}`);
