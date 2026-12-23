// act4.js — 「Kotonoha 宣传片」v2 · 段 9–10：拾取 pick / 声（82–106 s）
import { K } from '../../engine/kit.js';
import { chrome, rawText, corners, breathe, MONO } from './util.js';

export const S9 = { id: 's9', n: 9, name: '拾取', start: 82, end: 98 };
export const S10 = { id: 's10', n: 10, name: '声', start: 98, end: 103 };

const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

// ── 段 9 · 拾取（82–98）─────────────────────────────────────────
export function buildS9(env, t0 = 82) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  // 元素场：18 列 × 7 行 小块（同一 path → 1 条 record）
  const field = (ctx, t, dim = 1) => {
    const cols = 18, rows = 7;
    for (let pass = 0; pass < 2; pass++) {
      ctx.save();
      ctx.fillStyle = pass ? alpha(p.accent, (0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.1))) * dim) : alpha(p.ink, 0.16 * dim);
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const sd = i * 7.13 + j * 3.71 + 0.4;
          const acc = (i + j * 3) % 7 === 0;
          if ((pass === 1) !== acc) continue;
          const x = 120 + i * 96 + (hash1(sd) - 0.5) * 14;
          const y = 250 + j * 86 + (hash1(sd + 2) - 0.5) * 12;
          const s = 10 + hash1(sd + 5) * 16;
          ctx.rect(x, y, s, s);
        }
      }
      ctx.fill();
      ctx.restore();
    }
  };

  const cursor = (ctx, x, y, s = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = p.ink;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(15, 42);
    ctx.lineTo(22, 39); ctx.lineTo(16, 23); ctx.lineTo(28, 23);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const local = [
    // 9a · 元素场（0–2.8）
    K.shot({
      id: 'p9-field', start: 0, end: 2.8, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        field(ctx, t, 1);
        // 扫描带
        const sy = 220 + ((t * 0.55) % 1) * 560;
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.2);
        ctx.fillRect(80, sy, W - 160, 4);
        ctx.restore();
        // 随机几个被框住（角标）
        for (let k = 0; k < 3; k++) {
          const i = Math.floor(t * 2 + k) % 18;
          const j = (i * 3 + k * 2) % 7;
          const x = 120 + i * 96 - 12, y = 250 + j * 86 - 12;
          corners(ctx, x, y, x + 56, y + 56, { color: alpha(p.accent, 0.8), lw: 2.5, c: 12 });
        }
        rawText(ctx, `records  ${String(1200 + Math.round(t * 30)).padStart(4, '0')}`, W - 120, 170, { fonts: fm, size: 34, weight: 600, color: alpha(p.accent, 0.9), align: 'right' });
        K.textFlow(ctx, '每一个东西，都留着一条出处。', W / 2, 170, t, 0.3, 2.55, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.5, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 9b · 点中（2.8–6.4）
    K.shot({
      id: 'p9-pick', start: 2.8, end: 6.4, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 2.8;
        field(ctx, t, 0.4);
        // 标题（被点的元素）
        K.textFade(ctx, 'Kotonoha', W / 2, 560, t, 2.95, 6.3, { fonts: f, size: 160, weight: 700, color: p.ink, align: 'center', dIn: 0.3, dOut: 0.25 });
        // 光标飞入 → 停在标题上
        const cp = easeOutCubic(clamp((lt - 0.15) / 0.75));
        const cx = lerp(1740, 1120, cp), cy = lerp(900, 520, cp);
        cursor(ctx, cx, cy, 1.6);
        // 点击：圈 + 框
        if (lt >= 0.95) {
          const hit = clamp((lt - 0.95) / 0.4);
          K.sh.ring(ctx, 960, 500, 60 + 420 * easeOutCubic(hit), { color: alpha(p.accent, 0.85), lw: 4, a: 1 - hit });
          corners(ctx, 430, 380, 1490, 640, { color: p.accent, lw: 4, c: 34 });
          rawText(ctx, 'src/scenes/promo/act4.js:88:9 | text | Kotonoha | 1', W / 2, 740, { fonts: fm, size: 34, weight: 600, color: p.accent });
        }
        // 选中之后仍要动：呼吸环
        if (lt >= 1.4) {
          ctx.save();
          ctx.strokeStyle = alpha(p.accent, 0.3);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(960, 500, 400 + 30 * Math.sin(t * 2.2), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        K.textFlow(ctx, '点它。', W / 2, 170, t, 3.0, 6.2, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 9c · 回到那一行（6.4–10.0）
    K.shot({
      id: 'p9-line', start: 6.4, end: 10.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        // 左：元素
        K.textFade(ctx, 'Kotonoha', 500, 520, t, 6.55, 9.9, { fonts: f, size: 108, weight: 700, color: p.ink, align: 'center', dIn: 0.3, dOut: 0.25 });
        corners(ctx, 250, 400, 750, 580, { color: p.accent, lw: 3.5, c: 26 });
        // 右：代码窗
        const CODE = [
          '// src/scenes/promo/act4.js',
          'export function buildS9(env, t0 = 82) {',
          '  ...',
          '  K.textFade(ctx, \'Kotonoha\', 500, 520, t, 6.55, 9.9,',
          '    { fonts: f, size: 108, weight: 700, color: p.ink });',
          '  ...',
          '}',
        ];
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.3);
        ctx.lineWidth = 2;
        ctx.strokeRect(900, 300, 880, 500);
        ctx.restore();
        for (let i = 0; i < CODE.length; i++) {
          const ly = 370 + i * 62;
          const hot = i === 3 || i === 4;
          if (hot) {
            ctx.save();
            ctx.fillStyle = alpha(p.accent, 0.14);
            ctx.fillRect(906, ly - 42, 868, 56);
            ctx.restore();
          }
          rawText(ctx, String(38 + i).padStart(2, ' ') + '  ' + CODE[i], 926, ly, { fonts: fm, size: 30, weight: 500, color: hot ? p.accent : alpha(p.ink, 0.72), align: 'left' });
        }
        // 连线：元素右边 → 高亮行
        ctx.save();
        ctx.strokeStyle = alpha(p.accent, 0.8);
        ctx.lineWidth = 2;
        ctx.setLineDash([9, 8]);
        ctx.lineDashOffset = -t * 90;
        ctx.beginPath();
        ctx.moveTo(756, 490);
        ctx.lineTo(900, 490);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        // 代码窗里的光标块（闪）
        ctx.save();
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 9);
        ctx.fillStyle = p.accent;
        ctx.fillRect(1088, 300 + 500 - 44, 14, 30);
        ctx.restore();
        K.textFlow(ctx, '点它，回到那一行。', W / 2, 170, t, 6.6, 9.9, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 9d · 改一个数（10.0–14.0）
    K.shot({
      id: 'p9-nudge', start: 10.0, end: 14.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 10.0;
        const step = Math.floor(clamp((lt - 0.3) / 0.5, 0, 3));
        const dx = step * 8;                       // 0 → 8 → 16 → 24
        // 左：元素随 dx 右移
        K.textFade(ctx, 'Kotonoha', 470 + dx, 520, t, 10.15, 13.9, { fonts: f, size: 108, weight: 700, color: p.ink, align: 'center', dIn: 0.3, dOut: 0.25 });
        corners(ctx, 220 + dx, 400, 720 + dx, 580, { color: p.accent, lw: 3.5, c: 26 });
        // 右：dx 读数 + 按键
        rawText(ctx, `dx = +${dx}`, 1340, 420, { fonts: fm, size: 92, weight: 700, color: p.accent });
        rawText(ctx, 'Alt + →', 1340, 500, { fonts: fm, size: 46, weight: 600, color: alpha(p.ink, 0.75) });
        // 步进刻度（4 格）
        for (let k = 0; k < 4; k++) {
          ctx.save();
          ctx.fillStyle = alpha(k <= step ? p.accent : p.ink, k <= step ? 0.85 : 0.16);
          ctx.fillRect(1130 + k * 110, 560, 70, 12);
          ctx.restore();
        }
        // 流动轨道（让这一段一直在动）
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.18);
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = -t * 120;
        ctx.beginPath(); ctx.moveTo(220, 700); ctx.lineTo(1700, 700); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        const mx = 220 + ((lt * 420) % 1480);
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.8);
        ctx.fillRect(mx, 692, 26, 16);
        ctx.restore();
        K.textFlow(ctx, '改一个数。画面跟着走。', W / 2, 170, t, 10.2, 13.9, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 9e · 没有别人（14.0–16.0）
    K.shot({
      id: 'p9-end', start: 14.0, end: 16.0, fadeIn: 0.15, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        const names = 'Remotion · HyperFrames · Motion Canvas · Revideo · moviepy · editly · manim · vapoursynth';
        rawText(ctx, names, W / 2, 760, { fonts: fm, size: 30, weight: 500, color: alpha(p.ink, 0.4) });
        K.textSlam(ctx, '8 个候选框架', W / 2, 400, t, 14.2, { fonts: f, size: 96, weight: 700, color: p.ink, align: 'center' });
        K.textSlam(ctx, '0 个有这一层。', W / 2, 560, t, 14.55, { fonts: f, size: 110, weight: 700, color: p.accent, align: 'center' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 10 · 声（98–106 · 五轨 → 混成一条）───────────────────────
export function buildS10(env, t0 = 98) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  // 五条音轨 = theme.js 的五个声部（一个乐器一条 · 名字照 theme.js）
  const TRACKS = [
    { name: 'pad', zh: '铺底', kind: 0 },
    { name: 'bass', zh: '低音', kind: 1 },
    { name: 'pluck', zh: '拨弦', kind: 2 },
    { name: 'bell', zh: '钟', kind: 3 },
    { name: 'hat', zh: '踩镲', kind: 4 },
  ];
  const BAR_W = 180;
  // 一小节里该轨的音符块（dx, w）—— 对应 theme.js 的节奏型
  const notesOf = (kind, b) => {
    if (kind === 0) return [[4, 172]];
    if (kind === 1) return [[4, 162]];
    if (kind === 2) return [[4, 22], [49, 22], [94, 22], [139, 22]];
    if (kind === 3) return (b % 4 === 0) ? [[4, 90]] : [];
    return [[41, 8], [86, 8], [131, 8], [176, 8]];
  };

  const local = [
    K.shot({
      id: 'p10-tracks', start: 0, end: 5.4, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.textFlow(ctx, '一个乐器，一条音轨。', W / 2, 150, t, 0.3, 5.1, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.3 });

        const x0 = 300, x1 = 1740, y0 = 230, rh = 148;
        // 8 小节竖线
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.12);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let b = 0; b <= 8; b++) {
          const bx = x0 + b * BAR_W;
          ctx.moveTo(bx, y0); ctx.lineTo(bx, y0 + rh * 5 - 20);
        }
        ctx.stroke();
        ctx.restore();

        // 播放头：约 5.3 s 走完 8 小节
        const ph = (t * 0.19) % 1;
        const hx = x0 + ph * (x1 - x0);

        for (let i = 0; i < TRACKS.length; i++) {
          const tr = TRACKS[i];
          const ry = y0 + i * rh;
          // 乐器名（左）· 中文小注
          K.textFade(ctx, tr.name, 70, ry + 60, t, 0.3 + i * 0.22, 5.3, { fonts: fm, size: 54, weight: 700, color: p.ink, align: 'left', dIn: 0.25, dOut: 0.25 });
          K.textFade(ctx, tr.zh, 70, ry + 100, t, 0.4 + i * 0.22, 5.3, { fonts: f, size: 28, weight: 500, color: alpha(p.ink, 0.5), align: 'left', dIn: 0.25, dOut: 0.25 });
          // 音符块：两遍（没走到 = 暗 · 走到 = 亮）
          for (let pass = 0; pass < 2; pass++) {
            ctx.save();
            ctx.fillStyle = pass ? p.accent : alpha(p.ink, 0.22);
            ctx.beginPath();
            for (let b = 0; b < 8; b++) {
              for (const [dx, w] of notesOf(tr.kind, b)) {
                const bx = x0 + b * BAR_W + dx;
                const on = bx + w <= hx;
                if ((pass === 1) !== on) continue;
                const hh = tr.kind === 4 ? 10 : 26;
                ctx.rect(bx, ry + 46, w, hh);
              }
            }
            ctx.fill();
            ctx.restore();
          }
          // 每轨一个电平条（在响 · 呼吸）
          const lv = 0.35 + 0.5 * Math.abs(Math.sin(t * (1.2 + i * 0.35) + i));
          ctx.save();
          ctx.fillStyle = alpha(p.accent, 0.55);
          ctx.fillRect(1792, ry + 64 - 30 * lv, 8, 30 * lv);
          ctx.restore();
        }
        // 播放头线
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.9);
        ctx.fillRect(hx - 2, y0 - 10, 4, rh * 5 + 10);
        ctx.restore();
        rawText(ctx, '8 小节 · 72 BPM · 5 轨', W / 2, 1000, { fonts: fm, size: 30, weight: 500, color: alpha(p.ink, 0.55) });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p10-mix', start: 5.4, end: 8.0, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        // 五轨名字（同一行）→ 混成一条
        for (let i = 0; i < TRACKS.length; i++) {
          const bx = 120 + i * 344;
          const on = clamp((t - (5.6 + i * 0.12)) / 0.25);
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.25 + 0.3 * on);
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, 250, 300, 96);
          ctx.restore();
          K.textFade(ctx, TRACKS[i].name, bx + 150, 312, t, 5.6 + i * 0.12, 7.9, { fonts: fm, size: 44, weight: 700, color: i === 0 ? p.accent : p.ink, align: 'center', dIn: 0.25, dOut: 0.25 });
        }
        K.textFlow(ctx, '混成一条。', W / 2, 470, t, 5.9, 7.9, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.3, dOut: 0.25 });
        K.sh.bars(ctx, t, 300, 860, 56, { bw: 12, gap: 14, h: 220, color: p.accent, a: 0.6 });
        rawText(ctx, 'theme.js → synth.mjs → promo-score.wav', W / 2, 980, { fonts: fm, size: 32, weight: 600, color: alpha(p.accent, 0.9) });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
