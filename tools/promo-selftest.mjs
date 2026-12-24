// tools/promo-selftest.mjs — 多项目 preview 自测：
//   每支 promo（promos.json）：preview 能加载 · 切换按钮在 · 音频对象挂上且真能放 · 导出按钮在 ·
//   duration 与 config 一致 · 分段导航加载 · /api/export/status 可达。
//   node tools/promo-selftest.mjs [--promo <id>]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { startServer, ROOT } from './server.mjs';

const argv = process.argv.slice(2);
const only = argv.includes('--promo') ? argv[argv.indexOf('--promo') + 1] : null;
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'promos.json'), 'utf8'));
const list = reg.promos.filter((p) => !only || p.id === only);

const { server, url } = await startServer({ port: 5186 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) pass++; else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

try {
  for (const promo of list) {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, promo.config), 'utf8'));
    const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    await page.goto(`${url}/preview.html?promo=${encodeURIComponent(promo.id)}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__preview && window.__preview.ready, null, { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll('#segs button').length > 0, null, { timeout: 8000 }).catch(() => {});
    const r = await page.evaluate(() => ({
      promo: window.__preview.promo,
      duration: window.__preview.duration,
      shots: window.__preview.engine.shots.length,
      promosBtns: document.querySelectorAll('#promos button').length,
      activeBtn: (document.querySelector('#promos button.on') || {}).textContent || '',
      hasExportBtn: !!document.getElementById('exportBtn'),
      hasMute: !!document.getElementById('mute'),
      segs: document.querySelectorAll('#segs button').length,
      audioSrc: window.__preview.audio ? window.__preview.audio.src : null,
    }));
    const okDur = Math.abs(r.duration - (cfg.timeline?.duration ?? r.duration)) < 1e-6;
    check(`${promo.id} · preview 加载（promo=${r.promo} · ${r.shots} 镜 · ${r.duration}s）`, r.promo === promo.id && r.shots > 0 && okDur);
    check(`${promo.id} · 多项目切换按钮（${r.promosBtns} 个 · 当前 ${r.activeBtn.trim()}）`, r.promosBtns === reg.promos.length && r.activeBtn.trim().length > 0);
    const wantAudio = cfg.audio?.file ? path.basename(cfg.audio.file) : null;
    let audioOk = false, audioDetail = '';
    if (wantAudio) {
      const srcOk = !!r.audioSrc && r.audioSrc.endsWith(wantAudio);
      // 真放：点 play → 等 900 ms → 音频在走 + 时间码在走（消费点，不只看对象在）
      await page.click('#play');
      await page.waitForTimeout(900);
      const a = await page.evaluate(() => {
        const au = window.__preview.audio;
        return { paused: au.paused, ct: au.currentTime, tc: document.getElementById('tc').textContent };
      });
      await page.click('#play');
      audioOk = srcOk && !a.paused && a.ct > 0.15 && parseFloat(a.tc) > 0.2;
      audioDetail = `src=${(r.audioSrc || '').split('/').pop()} · currentTime=${a.ct.toFixed(2)} · tc=${a.tc}`;
    } else audioOk = !r.hasMute;
    check(`${promo.id} · 音频（${wantAudio || '无'}）`, audioOk, audioDetail);
    check(`${promo.id} · 导出按钮 + 分段导航（${r.segs} 段）`, r.hasExportBtn && r.segs > 0);
    const st = await page.evaluate(async () => (await fetch('/api/export/status?promo=' + encodeURIComponent(window.__preview.promo))).json());
    check(`${promo.id} · /api/export/status 可达`, st && st.ok === true);
    check(`${promo.id} · 无页面错误`, errors.length === 0, errors.join(' | '));
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`${pass}/${pass + fail} PASS`);
process.exitCode = fail ? 1 : 0;
