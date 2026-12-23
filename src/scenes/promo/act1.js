// act1.js — 「Kotonoha 宣传片」v2.3 · 段 1–4：t / 一句话 / 人怎么用 / AI 怎么用（0–26.75 s）
// v2.3：十倍速——微镜连打（0.75–1.0 s / 镜 · 切点落 0.25 网格）· 文案加量 · 全量墙在后。
import { K } from '../../engine/kit.js';
import { chrome, rawText, corners, MONO } from './util.js';

export const S1 = { id: 's1', n: 1, name: 't', start: 0, end: 4.75 };
export const S2 = { id: 's2', n: 2, name: '一句话', start: 4.75, end: 8.5 };
export const S3 = { id: 's3', n: 3, name: '人怎么用', start: 8.5, end: 16.5 };
export const S4 = { id: 's4', n: 4, name: 'AI 怎么用', start: 16.5, end: 26.75 };

const { clamp, lerp, easeOutCubic, hash1, alpha } = K;

// ── 段 1 · t（0–4.5 · 6 镜 × 0.75）────────────────────────────────
// 一个读数撑全程（6 镜共享同一底，换的只有字幕）→ 切点几乎不可见。
export function buildS1(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;

  const base = (ctx, gt) => {
    rawText(ctx, 't', W / 2, 830, { fonts: fm, size: 700, weight: 700, color: alpha(p.ink, 0.05) });
    rawText(ctx, 't =', W / 2 - 300, 430, { fonts: fm, size: 64, weight: 600, color: alpha(p.ink, 0.55), align: 'right' });
    rawText(ctx, gt.toFixed(3), W / 2 + 40, 500, { fonts: fm, size: 230, weight: 700, color: p.ink });
    rawText(ctx, `frame ${String(Math.round(gt * 30)).padStart(5, '0')}`, W / 2, 620, { fonts: fm, size: 42, weight: 500, color: alpha(p.ink, 0.6) });
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(gt * 3.2));
    ctx.fillStyle = p.accent;
    ctx.fillRect(W / 2 + 370, 478, 36, 36);
    ctx.restore();
  };

  const LINES = ['一个数。', '从 0 开始。', '它一直走。', '120 秒，3600 帧。', '它叫 t。', '每一帧，都是它的一个值。'];
  const IDS = ['p1-zero', 'p1-go', 'p1-run', 'p1-num', 'p1-name', 'p1-val'];
  const B = [0, 0.75, 1.5, 2.25, 3.0, 3.75, 4.75];

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      base(ctx, gt);
      if (i === 4) {
        // 「它叫 t。」——粒子向中心汇聚 + 呼吸环
        const lt = t - a;
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.75);
        ctx.beginPath();
        for (let k = 0; k < 70; k++) {
          const sd = k * 4.91 + 0.7;
          const ang = hash1(sd) * Math.PI * 2 + t * 0.25;
          const r0 = 340 + hash1(sd + 2) * 560;
          const pr = easeOutCubic(clamp((lt - hash1(sd + 5) * 0.3) / 0.55));
          const r = lerp(r0, 16, pr) + Math.sin(t * 1.7 + k * 0.3) * 9 * pr;
          ctx.rect(W / 2 + Math.cos(ang) * r - 3, 510 + Math.sin(ang) * r * 0.62 - 3, 6, 6);
        }
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = alpha(p.accent, 0.4);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(W / 2, 510, 250 + 36 * Math.sin(t * 2.1), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      K.textFlow(ctx, LINES[i], W / 2, 850, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 54, weight: 600, color: i === 4 ? p.accent : p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 2 · 一句话（4.5–8.5 · 5 镜：0.75×4 + 1.0）───────────────────
// 同一张底：左 t → 虚线 → 右帧窗。5 镜只换字幕。
export function buildS2(env, t0 = 4.75) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const base = (ctx, t) => {
    K.pack('grid', ctx, t, e, { d: 0.5 });
    rawText(ctx, 't', 430, 650, { fonts: fm, size: 360, weight: 700, color: alpha(p.accent, 0.9) });
    const bx = 1120, by = 300, bw = 620, bh = 420;
    ctx.save();
    ctx.strokeStyle = alpha(p.ink, 0.3);
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.restore();
    const on = easeOutCubic(clamp(t / 0.35));
    if (on > 0) {
      ctx.save();
      ctx.globalAlpha = on;
      ctx.strokeStyle = alpha(p.accent, 0.9);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bx + bw / 2, by + bh / 2, 70 + 14 * Math.sin(t * 2.4), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.strokeStyle = alpha(p.ink, 0.25);
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.lineDashOffset = -t * 60;
    ctx.beginPath();
    ctx.moveTo(640, 510);
    ctx.lineTo(bx, 510);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  };

  const LINES = ['给它一个 t。', '它画一帧。', '给它一串 t。', '它还你一整片。', '3600 帧，30 帧/秒。'];
  const IDS = ['p2-arg', 'p2-frame', 'p2-str', 'p2-film', 'p2-num'];
  const B = [0, 0.75, 1.5, 2.25, 3.0, 3.75];

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      base(ctx, t);
      K.textFlow(ctx, LINES[i], W / 2, 170, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 58, weight: 700, color: i === 3 ? p.accent : p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 3 · 人怎么用（8.5–16.5 · 10 镜）────────────────────────────
// 说一句 → 打一行字 → 拆 23 段 → 先排段 → 看一版 → 指哪改哪 → 改这里 → 预览立刻变 → 点头 → 成片
export function buildS3(env, t0 = 8.5) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const LINES = ['说一句。', '打一行字。', '拆成 23 段 · 120 秒。', '先排段，再动笔。', '看一版。', '指哪，改哪。', '改这里。', '预览立刻变。', '点头。', '成片。'];
  const IDS = ['p3-say', 'p3-type', 'p3-split', 'p3-plan', 'p3-review', 'p3-point', 'p3-edit', 'p3-fix', 'p3-nod', 'p3-ship'];
  const B = [0, 0.75, 1.5, 2.25, 3.5, 4.25, 5.0, 5.75, 6.5, 7.25, 8.0];

  const inputBox = (ctx, t, typed) => {
    const bx = 260, by = 400, bw = 1400, bh = 160;
    ctx.save();
    ctx.strokeStyle = alpha(p.ink, 0.34);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.restore();
    corners(ctx, bx, by, bx + bw, by + bh, { color: alpha(p.accent, 0.8), lw: 3, c: 22 });
    const full = '做一支宣传片。';
    const nch = Math.max(0, Math.min(full.length, Math.floor(typed * 5.4)));
    const shown = full.slice(0, nch);
    rawText(ctx, shown, bx + 44, by + 100, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'left' });
    if (Math.floor(typed * 3) % 2 === 0) {
      ctx.save();
      ctx.font = `600 58px ${f.sans}`;
      const tw = ctx.measureText(shown).width;
      ctx.fillStyle = alpha(p.accent, 0.9);
      ctx.fillRect(bx + 48 + tw, by + 44, 5, 68);
      ctx.restore();
    }
  };

  const segBar = (ctx, t, lt) => {
    const n = 23, x0 = 200, x1 = 1720, gap = 6;
    const bw = (x1 - x0 - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const on = clamp((lt - 0.06 - i * 0.022) / 0.16);
      const bx = x0 + i * (bw + gap);
      ctx.save();
      ctx.strokeStyle = alpha(p.ink, 0.2);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, 500, bw, 90);
      if (on > 0) {
        ctx.fillStyle = alpha(p.accent, on < 1 ? 0.25 + 0.45 * on : 0.5 + 0.2 * Math.sin(t * 3.2 - i * 0.4));
        ctx.fillRect(bx, 500, bw, 90);
      }
      ctx.restore();
    }
  };

  const previewWin = (ctx, t, lt) => {
    const x0 = 360, y0 = 250, w = 1200, h = 480;
    ctx.save();
    ctx.strokeStyle = alpha(p.ink, 0.36);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x0, y0, w, h);
    ctx.restore();
    rawText(ctx, 'preview', x0 + 22, y0 - 14, { fonts: fm, size: 28, weight: 600, color: alpha(p.ink, 0.5), align: 'left' });
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 + 2, y0 + 2, w - 4, h - 4);
    ctx.clip();
    const ccx = x0 + w / 2, ccy = y0 + h / 2;
    const grow = easeOutCubic(clamp(lt / 0.45));
    const R = 120 + 12 * Math.sin(t * 2.2) + 40 * grow;
    ctx.strokeStyle = alpha(p.accent, 0.8);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ccx, ccy, R, 0, Math.PI * 2);
    ctx.stroke();
    rawText(ctx, 'Kotonoha', ccx, ccy + 12, { fonts: f, size: 52 + 44 * grow, weight: 700, color: p.ink });
    // 扫描线（在动）
    ctx.fillStyle = alpha(p.accent, 0.12);
    ctx.fillRect(x0, y0 + ((t * 0.5) % 1) * h, w, 3);
    ctx.restore();
  };

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      const lt = t - a;
      if (i === 0 || i === 1) {
        K.pack('grid', ctx, t, e, { d: 0.5 });
        inputBox(ctx, t, 0.15 + t * 0.62 + i * 0.9);
      } else if (i === 2 || i === 3) {
        K.pack('grid', ctx, t, e, { d: 0.4 });
        segBar(ctx, t, i === 2 ? lt : 2.0);
      } else if (i === 4 || i === 5 || i === 6 || i === 7) {
        previewWin(ctx, t, lt + (i >= 4 ? 0.5 : 0));
        if (i === 5) {
          // 光标
          const cp = easeOutCubic(clamp(lt / 0.5));
          const cx = lerp(1500, 960, cp), cy = lerp(820, 520, cp);
          ctx.save();
          ctx.fillStyle = p.ink;
          ctx.beginPath();
          ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 34); ctx.lineTo(cx + 9, cy + 26); ctx.lineTo(cx + 15, cy + 42); ctx.lineTo(cx + 22, cy + 39); ctx.lineTo(cx + 16, cy + 23); ctx.lineTo(cx + 28, cy + 23); ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        if (i === 6) {
          rawText(ctx, 'size 140 → 220', 960, 800, { fonts: fm, size: 44, weight: 600, color: p.accent });
        }
        if (i === 7) {
          rawText(ctx, 'size 220', 960, 800, { fonts: fm, size: 44, weight: 600, color: p.accent });
        }
      } else {
        // 点头 / 成片
        ctx.save();
        ctx.strokeStyle = alpha(p.accent, 0.9);
        ctx.lineWidth = 10;
        ctx.beginPath();
        const k = easeOutCubic(clamp(lt / 0.3));
        ctx.moveTo(860, 560);
        ctx.lineTo(860 + 60 * k, 560 + 62 * k);
        ctx.lineTo(860 + 60 * k + 180 * k, 560 + 62 * k - 180 * k);
        ctx.stroke();
        ctx.restore();
        if (i === 9) rawText(ctx, 'Kotonoha', 960, 420, { fonts: f, size: 130, weight: 700, color: p.ink });
      }
      K.textFlow(ctx, LINES[i], W / 2, 170, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 56, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 4 · AI 怎么用（16.5–26.75 · 13 镜）──────────────────────────
// 读档 → 三件 → 写一场 → 写六行 → 挑一个词 → K.pack → 自己先验 → check → pick → pack-demo → 红灯就改 → 改完再验 → 交回来
export function buildS4(env, t0 = 16.5) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const LINES = [
    'AI 怎么用：先读档。', '形制 · 模板 · 待办', '照着档，写一场。', '写六行。', '挑一个词。', "K.pack('eclipse')",
    '自己先验。', 'check.mjs · 0 notes', 'pick-selftest · 15/15', 'pack-demo · 34/34', '红灯就改。', '改完再验。', '再交回来。',
  ];
  const IDS = ['p4-read', 'p4-docs', 'p4-write', 'p4-code', 'p4-word', 'p4-pack', 'p4-verify', 'p4-check', 'p4-pick', 'p4-packdemo', 'p4-fix', 'p4-try', 'p4-ship'];
  const B = [0, 0.75, 1.5, 2.25, 3.0, 3.75, 4.5, 5.25, 6.0, 6.75, 7.5, 8.25, 9.25, 10.25];

  const docs = ['design-shape.md', 'prompt-video-template.md', 'todo.md'];
  const CODE = ['K.shot({', "  id: 'p1-count',", '  draw(ctx, t) {', "    K.pack('eclipse', ctx, t, e);", '  },', '})'];

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      const lt = t - a;
      if (i === 0) {
        K.pack('grid', ctx, t, e, { d: 0.45 });
        for (let k = 0; k < docs.length; k++) {
          const x = 150, y = 380 + k * 150, w = 740, h = 104;
          const on = clamp((lt - 0.05 - k * 0.12) / 0.2);
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.1 + 0.3 * on);
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, w, h);
          ctx.fillStyle = alpha(p.accent, 0.12 * on);
          ctx.fillRect(x, y, w * on, h);
          ctx.restore();
          rawText(ctx, docs[k], x + 26, y + 68, { fonts: fm, size: 40, weight: 600, color: alpha(p.ink, 0.1 + 0.85 * on), align: 'left' });
        }
      } else if (i === 1) {
        K.pack('grid', ctx, t, e, { d: 0.4 });
        K.bg.grain(ctx, t, W, H, { n: 32000, a: 0.07 });
        const names = ['形制', '模板', '待办'];
        for (let k = 0; k < 3; k++) {
          const x = 260 + k * 500;
          ctx.save();
          ctx.strokeStyle = alpha(p.accent, 0.7);
          ctx.lineWidth = 3;
          ctx.strokeRect(x, 420, 400, 240);
          ctx.restore();
          rawText(ctx, names[k], x + 200, 560, { fonts: f, size: 76, weight: 700, color: p.ink });
          rawText(ctx, docs[k], x + 200, 640, { fonts: fm, size: 26, weight: 500, color: alpha(p.ink, 0.6) });
        }
      } else if (i === 2 || i === 3) {
        const x0 = 260, y0 = 260, w = 1400, h = 560;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.34);
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x0, y0, w, h);
        ctx.restore();
        rawText(ctx, 'src/scenes/<film>/act1.js', x0 + 22, y0 - 14, { fonts: fm, size: 28, weight: 600, color: alpha(p.ink, 0.5), align: 'left' });
        const chars = Math.floor((i === 2 ? t - 1.5 : 1.2 + lt) * 110);
        let used = 0;
        for (let k = 0; k < CODE.length; k++) {
          const line = CODE[k];
          const rest = Math.max(0, Math.min(line.length, chars - used));
          used += line.length + 1;
          if (rest > 0) rawText(ctx, line.slice(0, rest), x0 + 34, y0 + 90 + k * 72, { fonts: fm, size: 40, weight: 500, color: k === 3 ? p.accent : p.ink, align: 'left' });
        }
      } else if (i === 4 || i === 5) {
        const px = 620, py = 300, pw = 680, ph = 460;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.3);
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, pw, ph);
        ctx.beginPath();
        ctx.rect(px + 2, py + 2, pw - 4, ph - 4);
        ctx.clip();
        K.pack('eclipse', ctx, t, e, { x: (px + pw / 2) / W, y: (py + ph / 2) / H, r: 150 });
        ctx.restore();
        rawText(ctx, 'eclipse', px + 16, py - 14, { fonts: fm, size: 30, weight: 600, color: alpha(p.accent, 0.85), align: 'left' });
        if (i === 5) rawText(ctx, "K.pack('eclipse', ctx, t, e)", 960, 850, { fonts: fm, size: 38, weight: 500, color: alpha(p.ink, 0.8) });
      } else if (i >= 6 && i <= 9) {
        // 验证：一行一条（大）
        const rows = [
          ['check.mjs', '0 notes'],
          ['pick-selftest', '15 / 15'],
          ['pack-demo', '34 / 34'],
          ['three-selftest', '15 / 15'],
        ];
        const hiRow = i === 7 ? 0 : i === 8 ? 1 : i === 9 ? 2 : -1;
        for (let k = 0; k < rows.length; k++) {
          const y = 340 + k * 120;
          const hot = k === hiRow;
          rawText(ctx, rows[k][0], 480, y, { fonts: fm, size: hot ? 52 : 40, weight: 600, color: hot ? p.ink : alpha(p.ink, 0.6), align: 'left' });
          rawText(ctx, rows[k][1], 1420, y, { fonts: fm, size: hot ? 52 : 40, weight: 700, color: hot ? p.accent : alpha(p.accent, 0.5), align: 'right' });
        }
        if (i === 6) {
          ctx.save();
          ctx.strokeStyle = alpha(p.accent, 0.25);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(480, 250); ctx.lineTo(1420, 250);
          ctx.stroke();
          ctx.restore();
        }
      } else if (i === 10 || i === 11) {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        rawText(ctx, '红灯', 600, 560, { fonts: f, size: 150, weight: 700, color: alpha(p.accent, 0.9) });
        rawText(ctx, '→', 960, 560, { fonts: f, size: 120, weight: 700, color: alpha(p.ink, 0.6) });
        rawText(ctx, '改', 1320, 560, { fonts: f, size: 150, weight: 700, color: p.ink });
      } else if (i === 12) {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        rawText(ctx, 'Kotonoha', 960, 540, { fonts: f, size: 150, weight: 700, color: p.ink });
      }
      K.textFlow(ctx, LINES[i], W / 2, 170, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 56, weight: 700, color: i === 12 ? p.accent : p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}
