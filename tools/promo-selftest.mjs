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
    if (promo.id === (reg.default || 'kotonoha')) {
      // pick 导出按钮：默认隐藏（0 条 override）→ 微调后出现
      const hidden0 = await page.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('pick-overrides.json'));
        return !!b && b.style.display === 'none';
      });
      check('pick-overrides 导出按钮默认隐藏（0 条 override）', hidden0);
      await page.evaluate(() => window.__preview.setT(1));
      const pt = await page.evaluate(() => {
        const P = window.__pick, cv = document.getElementById('view');
        const rec = P.records.find((r) => r.op === 'text' && r.text && r.box);
        if (!rec) return null;
        const r = cv.getBoundingClientRect();
        return {
          x: r.left + ((rec.box[0] + rec.box[2]) / 2 / 1920) * r.width,
          y: r.top + ((rec.box[1] + rec.box[3]) / 2 / 1080) * r.height,
        };
      });
      if (!pt) check('pick 微调 → 按钮出现', false, 'no text record at t=1');
      else {
        await page.mouse.click(pt.x, pt.y);
        await page.keyboard.down('Alt');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.up('Alt');
        const shown = await page.evaluate(() => {
          const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('pick-overrides.json'));
          return { vis: !!b && b.style.display !== 'none', n: window.__pick.overrides.size };
        });
        check('pick 微调 → 按钮出现', shown.vis && shown.n > 0, `overrides=${shown.n}`);
      }
    }
    // 「音画轨道」：bar 最左按钮 → 侧栏 91 帧窗口（前 30 + 后 60）→ 点轨道跳帧 → 可关
    const trk0 = await page.evaluate(() => {
      const bar = document.getElementById('bar');
      const b = document.getElementById('tracksBtn');
      return { first: !!bar && bar.firstElementChild === b, text: b ? b.textContent : '' };
    });
    check(`${promo.id} · 「音画轨道」按钮在 bar 最左`, trk0.first && trk0.text === '音画轨道');
    await page.click('#tracksBtn');
    await page.waitForFunction(() => document.getElementById('tracksPanel').classList.contains('open')
      && /帧 \d+/.test(document.getElementById('tracksMeta').textContent), null, { timeout: 8000 });
    await page.waitForFunction(() => window.__preview.tracks && window.__preview.tracks.stats().inst > 0, null, { timeout: 8000 }).catch(() => {});
    const trk1 = await page.evaluate(() => {
      const c = document.getElementById('tracksCanvas');
      const pc = document.getElementById('tracksProg');
      const st = window.__preview.tracks.stats();
      return { w: c.width, h: c.height, meta: document.getElementById('tracksMeta').textContent, inst: st.inst, pw: pc.width, ph: pc.height };
    });
    check(`${promo.id} · 音画轨道侧栏（${trk1.meta}）`, trk1.h > 60 && trk1.w > 300 && /-\d+ \/ \+\d+/.test(trk1.meta));
    check(`${promo.id} · 乐器轨 ${trk1.inst} 条（乐谱·非wav）+ 顶部进度条`, trk1.inst >= 4 && trk1.pw > 200 && trk1.ph > 0);
    const before = await page.evaluate(() => +document.getElementById('tc').textContent);
    const pt2 = await page.evaluate(() => {
      const r = document.getElementById('tracksCanvas').getBoundingClientRect();
      return { x: r.left + r.width - 24, y: r.top + 40 };
    });
    await page.mouse.click(pt2.x, pt2.y);
    await page.waitForTimeout(650);
    const after = await page.evaluate(() => +document.getElementById('tc').textContent);
    check(`${promo.id} · 点轨道跳帧（${before.toFixed(2)} → ${after.toFixed(2)}）`, Math.abs(after - before) > 0.5);
    const pp = await page.evaluate(() => {
      const r = document.getElementById('tracksProg').getBoundingClientRect();
      return { x: r.left + 6 + (r.width - 12) * 0.8, y: r.top + 12 };
    });
    await page.mouse.click(pp.x, pp.y);
    await page.waitForTimeout(250);
    const tProg = await page.evaluate(() => +document.getElementById('tc').textContent);
    const dur = await page.evaluate(() => window.__preview.duration);
    check(`${promo.id} · 进度条点 80% 跳帧（t=${tProg.toFixed(2)} / ${dur}s）`, Math.abs(tProg - dur * 0.8) < dur * 0.08);
    // 播放跟随：白线固定第 30 列 · 窗口内容滚动
    await page.evaluate((d) => window.__preview.setT(d * 0.4), dur);
    await page.waitForTimeout(350);
    await page.click('#play');
    await page.waitForTimeout(500);
    const s1 = await page.evaluate(() => window.__preview.tracks.stats());
    await page.waitForTimeout(500);
    const s2 = await page.evaluate(() => window.__preview.tracks.stats());
    await page.click('#play');
    check(`${promo.id} · 播放跟随：白线固定列 ${s1.lineCol}/${s2.lineCol} · 窗口滚动 f0 ${s1.f0}→${s2.f0}`,
      s1.lineCol === 30 && s2.lineCol === 30 && s2.f0 > s1.f0 && s2.fCur > s1.fCur);
    // 详细模式：全片元素全表（后台分片扫描）· 简略只列窗内
    await page.click('#tracksMode button[data-m="detail"]');
    await page.waitForFunction(() => window.__preview.tracks.stats().total > 0, null, { timeout: 60000 });
    const sd = await page.evaluate(() => window.__preview.tracks.stats());
    check(`${promo.id} · 详细模式：全片 ${sd.total} 元素（窗内 ${sd.lanes}）≥ 简略`, sd.mode === 'detail' && sd.total >= sd.lanes && sd.total > 0);
    await page.click('#tracksMode button[data-m="brief"]');
    const sb = await page.evaluate(() => window.__preview.tracks.stats());
    check(`${promo.id} · 切回简略（lanes=${sb.lanes}）`, sb.mode === 'brief');
    // 点元素行 → 临时展开该元素详情（单元素 · 无叠层）→ 再点收起
    // 乐器轨多（>20）时第一个元素行会落到可视区外 → 先把 body 滚到那一行（少量乐器轨时不变）
    const scrollToFirstElem = () => page.evaluate(() => {
      const st = window.__preview.tracks.stats();
      const body = document.getElementById('tracksBody');
      const targetY = 26 + st.inst * 28 + 8 + 10;
      const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
      body.scrollTop = Math.max(0, Math.min(maxScroll, targetY - 80));
    });
    const elemClickPt = () => page.evaluate(() => {
      const st = window.__preview.tracks.stats();
      const r = document.getElementById('tracksCanvas').getBoundingClientRect();
      const sy = st.scrollY || 0;   // = click handler 用的同一值（draw 内部 clamp 后的 scrollY）
      return { x: r.left + 40, y: r.top + (26 + st.inst * 28 + 8 + 10 - sy) };
    });
    await scrollToFirstElem();
    await page.waitForTimeout(120);
    const pt3 = await elemClickPt();
    await page.mouse.click(pt3.x, pt3.y);
    const dt = await page.evaluate(() => {
      const el = document.getElementById('tracksDetail');
      const th = document.getElementById('tracksDetailThumb');
      return {
        on: el.classList.contains('on'),
        title: document.getElementById('tracksDetailTitle').textContent,
        meta: document.getElementById('tracksDetailMeta').textContent,
        tw: th.width, tdisp: th.style.display,
      };
    });
    check(`${promo.id} · 点元素展开详情（${dt.title.slice(0, 26)}）`,
      dt.on && /key: src\/scenes\//.test(dt.meta) && /callsite:/.test(dt.meta) && /override:/.test(dt.meta) && dt.tw > 0 && dt.tdisp !== 'none');
    await page.waitForTimeout(120);
    await scrollToFirstElem();
    await page.waitForTimeout(120);
    const pt3b = await elemClickPt();
    await page.mouse.click(pt3b.x, pt3b.y);
    const dt2 = await page.evaluate(() => document.getElementById('tracksDetail').classList.contains('on'));
    check(`${promo.id} · 再点收起详情`, dt2 === false);
    await page.click('#tracksClose');
    const closed = await page.evaluate(() => !document.getElementById('tracksPanel').classList.contains('open'));
    check(`${promo.id} · 侧栏可关闭`, closed);
    check(`${promo.id} · 无页面错误`, errors.length === 0, errors.join(' | '));
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`${pass}/${pass + fail} PASS`);
process.exitCode = fail ? 1 : 0;
