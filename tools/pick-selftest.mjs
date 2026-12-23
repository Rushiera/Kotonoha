// pick-selftest.mjs — headless 自测（pick 三改：call-site key · 精确路径命中 · post 逆变换 + UI 链路）。
//   node tools/pick-selftest.mjs
import { chromium } from 'playwright-core';
import { startServer } from './server.mjs';

const { server, url } = await startServer({ port: 5183 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

try {
  await page.goto(`${url}/preview.html?t=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__preview && window.__preview.ready && window.__pick, null, { timeout: 30000 });

  // 1) records + call-site key（跨帧稳定）
  const r1 = await page.evaluate(() => {
    const p = window.__pick;
    const film = window.__preview.engine;
    const shots = film.shots;
    const shotAt = (t) => { let c = null; for (const s of shots) if (t >= s.start && t < s.end) { if (!c || s.start >= c.start) c = s; } return c; };
    // 不硬编码时刻（片长/镜长一改就脆）：取含 t=1 的镜（没有就取中间一镜），按镜长取相对位置
    const sh = shotAt(1) || shots[Math.floor(shots.length / 2)] || shots[0];
    const len = sh.end - sh.start;
    const tA = +(sh.start + len * 0.33).toFixed(3);
    const tB = +(sh.start + len * 0.6).toFixed(3);
    const tHit = +(sh.start + len * 0.45).toFixed(3);
    window.__tHit = tHit;
    const keysAt = (t) => { window.__preview.setT(t); return p.records.map((r) => r.key).sort(); };
    const k1 = keysAt(tA), k2 = keysAt(tB);
    window.__preview.setT(tHit);
    return {
      n: k1.length, shot: sh.id, tA, tB, tHit,
      k1, k2,
      first: p.records[0] && { key: p.records[0].key, op: p.records[0].op, text: p.records[0].text, callsite: p.records[0].callsite },
      allScene: k1.length > 0 && k1.every((k) => k.startsWith('src/scenes/')),
    };
  });
  check(`records exist at t=${r1.tA} (shot ${r1.shot})`, r1.n > 0, `n=${r1.n}`);
  check('call-site key (src/scenes/file:line:col|op|text|ord)', r1.allScene, r1.first && r1.first.key);
  check(`keys stable across frames (t=${r1.tA} vs t=${r1.tB})`, JSON.stringify(r1.k1) === JSON.stringify(r1.k2), `${r1.k1.length} vs ${r1.k2.length}`);

  // 2) hit：标题文字中心 → 命中同一记录
  const r2 = await page.evaluate(() => {
    window.__preview.setT(window.__tHit);
    const p = window.__pick;
    const rec = p.records.find((r) => r.op === 'text' && r.text === 'Kotonoha');
    if (!rec) return { ok: false, why: 'no title record' };
    const cx = (rec.box[0] + rec.box[2]) / 2, cy = (rec.box[1] + rec.box[3]) / 2;
    const h = p.hit(cx, cy);
    return { ok: !!h && h.key === rec.key, want: rec.key, got: h && h.key, box: rec.box.map(Math.round) };
  });
  check('hit() on title text center', r2.ok, r2.got || r2.why || '');

  // 3) override Δ=12 + pick-overrides JSON round-trip
  const r3 = await page.evaluate(() => {
    const p = window.__pick;
    window.__preview.setT(window.__tHit);
    const rec = p.records.find((r) => r.op === 'text' && r.text === 'Kotonoha');
    if (!rec) return { ok: false };
    const before = [...rec.box];
    p.setOverride(rec.key, 12, 0);
    window.__preview.setT(window.__tHit);
    const after = p.records.find((x) => x.key === rec.key);
    const dx = after ? Math.round(after.box[0] - before[0]) : null;
    const json = p.exportOverrides();
    p.clearOverride(rec.key);
    const back = p.importOverrides(json);
    const has = p.overrides.has(rec.key);
    p.clearOverrides();
    window.__preview.setT(window.__tHit);
    return { ok: dx === 12, dx, has, back, jsonOk: json.version === 1 && !!json.overrides[rec.key] };
  });
  check('override translate Δ=12', r3.ok, `dx=${r3.dx}`);
  check('pick-overrides JSON round-trip', r3.has && r3.back === 1 && r3.jsonOk, `back=${r3.back}`);

  // 4) 精确路径命中（合成三角：bbox 内、多边形外 → 不命中）；stroke 按线宽距离
  const r4 = await page.evaluate(() => {
    const p = window.__pick;
    p.setPostTransform(null);
    const c = document.createElement('canvas');
    c.width = 1920; c.height = 1080;
    const ctx = c.getContext('2d');
    ctx.__pick = true;

    p.beginFrame(0); p.setShot('selftest');
    ctx.beginPath();
    ctx.moveTo(100, 100); ctx.lineTo(500, 100); ctx.lineTo(100, 500); ctx.closePath();
    ctx.fillStyle = '#fff';
    ctx.fill();
    const rec = p.records[p.records.length - 1];
    const inTri = p.hit(150, 150);
    const inBboxOutsideTri = p.hit(450, 450);

    p.beginFrame(0); p.setShot('selftest');
    ctx.beginPath(); ctx.moveTo(100, 700); ctx.lineTo(500, 700);
    ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.stroke();
    const onStroke = p.hit(300, 700);
    const offStroke = p.hit(300, 720);

    window.__preview.setT(window.__tHit);   // 还原 film 的 records / post
    return {
      geom: rec && rec.geom && rec.geom.kind,
      pts: rec && rec.geom && rec.geom.polys && rec.geom.polys[0].length / 2,
      inTri: !!(inTri && inTri.shot === 'selftest'),
      inBboxOutsideTri: !!inBboxOutsideTri,
      onStroke: !!(onStroke && onStroke.op === 'stroke'),
      offStroke: !!offStroke,
      box: rec && rec.box.map(Math.round),
    };
  });
  check('precise path hit: inside polygon', r4.inTri && r4.geom === 'path', `geom=${r4.geom} pts=${r4.pts}`);
  check('precise path hit: bbox-inside but polygon-outside → miss', r4.inBboxOutsideTri === false);
  check('precise stroke hit: on line yes / 20px off no', r4.onStroke && !r4.offStroke);

  // 5) post 逆变换：post 1.1 / +20,-10 → 屏幕坐标 hit 命中；artist 坐标直接 hit 不命中
  const r5 = await page.evaluate(() => {
    const p = window.__pick, film = window.__preview.engine;
    film.setPostOverride({ scale: 1.1, dx: 20, dy: -10 });
    window.__preview.setT(window.__tHit);
    const rec = p.records.find((r) => r.op === 'fillRect' && (r.box[2] - r.box[0]) < 80 && (r.box[3] - r.box[1]) < 80);
    if (!rec) { film.setPostOverride(null); return { ok: false, why: 'no square record' }; }
    const sb = p.boxToScreen(rec.box);
    const hitScreen = p.hit((sb[0] + sb[2]) / 2, (sb[1] + sb[3]) / 2);
    const hitArtist = p.hit((rec.box[0] + rec.box[2]) / 2, (rec.box[1] + rec.box[3]) / 2);
    const post = p.post;
    film.setPostOverride(null);
    window.__preview.setT(window.__tHit);
    return {
      ok: !!hitScreen && hitScreen.key === rec.key && (!hitArtist || hitArtist.key !== rec.key),
      post, got: hitScreen && hitScreen.key, artistKey: hitArtist && hitArtist.key, want: rec.key,
      cleared: p.post === null,
    };
  });
  check('post inverse hit (post scale 1.1, dx 20, dy -10)', r5.ok, `post=${JSON.stringify(r5.post)}`);
  check('post cleared after override reset', r5.cleared);

  // 6) UI 链路：mousemove → 高亮框；click → 面板元信息
  const pt = await page.evaluate(() => {
    window.__preview.setT(window.__tHit);
    const p = window.__pick;
    const rec = p.records.find((r) => r.op === 'text' && r.text === 'Kotonoha');
    const c = document.getElementById('view').getBoundingClientRect();
    const x = (rec.box[0] + rec.box[2]) / 2, y = (rec.box[1] + rec.box[3]) / 2;
    return { x: c.left + (x / 1920) * c.width, y: c.top + (y / 1080) * c.height, key: rec.key };
  });
  await page.mouse.move(pt.x, pt.y);
  await page.waitForTimeout(60);
  const hover = await page.evaluate(() => {
    const ew = [...document.getElementById('stage').children].find((el) => el.style && el.style.position === 'absolute');
    return { visible: !!ew && ew.style.display === 'block' };
  });
  await page.mouse.click(pt.x, pt.y);
  await page.waitForTimeout(60);
  const click = await page.evaluate(() => ({
    key: document.getElementById('pick').dataset.key || '',
    meta: document.querySelector('#pick pre')?.textContent || '',
    thumb: (() => { const c = document.querySelector('#pick canvas'); return c ? `${c.width}x${c.height}` : ''; })(),
  }));
  check('UI hover outline visible', hover.visible);
  check('UI click selects title + panel meta', click.key === pt.key && click.meta.includes('Kotonoha'), click.key.slice(-40));
  check('UI component thumbnail drawn', click.thumb && click.thumb !== '0x0', click.thumb);

  check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
