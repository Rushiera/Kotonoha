// Kotonoha · 占位歌词生成器（仅在 work 副本里用）
// 原仓不含歌词文字；export/preview 的 ensureLyrics() 在 data/lyrics.json 已存在时会直接放行。
// 这里用占位文本（同词数、同字母数的大致长度）重建 data/lyrics.json，只为把画面跑出来看。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const table = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/lyric_timing.json'), 'utf8'));

function placeholder(L) {
  const w = Math.max(1, L.words), total = Math.max(w, L.letters || w);
  const base = Math.floor(total / w), rem = total - base * w;
  const words = [];
  for (let i = 0; i < w; i++) {
    const len = Math.max(1, base + (i < rem ? 1 : 0));
    words.push('x'.repeat(len));
  }
  return words.join(' ');
}

const lines = table.lines.map((L, i) => ({
  start: L.start, text: placeholder(L), index: i, end: L.end, section: L.section, emphasis: L.emphasis,
}));
const lyrics = {
  source: 'placeholder (repo carries no lyric text)',
  encoding: 'utf-8', hasWordTimestamps: false, credits: [], meta: {},
  sections: table.sections, lines,
};
fs.writeFileSync(path.join(ROOT, 'data/lyrics.json'), JSON.stringify(lyrics, null, 1) + '\n', 'utf8');
console.log(`[placeholder] wrote data/lyrics.json · ${lines.length} lines`);
