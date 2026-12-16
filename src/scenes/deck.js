// deck.js — 「Majordomo 自述」卡片渲染器：卡片表 → shots（一卡一镜，start 按序累加）。
// 每卡 = 片内时间 t 的纯函数：背景光晕 + 内容（title / chapter / line / list / end）+ 常驻装饰。
// 常驻装饰：左上章标 · 右上 Kotonoha · 左下声波（每帧在动——check 的 still 判据）· 右下计数 · 底部进度条。
import { clamp, lerp, prog, easeOutCubic, easeInOutCubic } from '../engine/geom.js';
import { alpha } from '../engine/palette.js';
import { text, textBlock, wrapLines } from '../engine/type.js';
import { CARDS, TOTAL } from './deck-data.js';

export function buildDeck({ cfg, W, H }) {
  const shots = [];
  let turn = 0, tag = '';
  for (let i = 0; i < CARDS.length; i++) {
    const c = CARDS[i];
    const start = turn, end = turn + c.dur;
    turn = end;
    if (c.type === 'chapter') tag = `${c.num} · ${c.text}`;
    else if (c.type === 'end') tag = '';
    shots.push(makeShot(c, { cfg, W, H, start, end, tag, idx: i, count: CARDS.length }));
  }
  return { shots, total: TOTAL };
}

function makeShot(c, o) {
  const { cfg, W, H, start, end, tag, idx, count } = o;
  return {
    id: `card-${String(idx).padStart(2, '0')}`,
    start,
    end,
    fadeOut: 0.35,
    fadeEase: 'smooth',
    draw(ctx, t) {
      const k = t - start;
      drawGlow(ctx, t, cfg, W, H);
      if (c.type === 'title') drawTitle(ctx, c, k, cfg, W, H);
      else if (c.type === 'chapter') drawChapter(ctx, c, k, cfg, W, H);
      else if (c.type === 'list') drawList(ctx, c, k, cfg, W, H);
      else if (c.type === 'end') drawEnd(ctx, c, k, cfg, W, H);
      else drawLine(ctx, c, k, cfg, W, H);
      drawDecor(ctx, t, cfg, W, H, tag, idx, count);
    },
  };
}

// 背景光晕：缓慢漂移（纯 t）
function drawGlow(ctx, t, cfg, W, H) {
  const p = cfg.palette;
  const gx = W / 2 + Math.cos(t * 0.06) * W * 0.12;
  const gy = H / 2 + Math.sin(t * 0.05) * H * 0.1;
  const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 760);
  g.addColorStop(0, alpha(p.accent, 0.1));
  g.addColorStop(1, alpha(p.accent, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// 多行块：按行数垂直居中（textBlock 的 y 是第一行基线）；末行 ≤2 字时缩字号重排（防孤字）
function blockCentered(ctx, str, cx, cy, { fonts, size, weight = 400, color = '#fff', maxWidth = 0, lineHeight = 1.3 }) {
  let sz = size;
  let lines = maxWidth > 0 ? wrapLines(ctx, str, maxWidth, { fonts, size: sz, weight }) : String(str).split('\n');
  for (let i = 0; i < 4 && maxWidth > 0 && lines.length > 1; i++) {
    if ([...lines[lines.length - 1]].length > 2) break;
    sz = Math.round(sz * 0.92);
    lines = wrapLines(ctx, str, maxWidth, { fonts, size: sz, weight });
  }
  const lh = Math.round(sz * lineHeight);
  const y0 = cy - ((lines.length - 1) * lh) / 2;
  textBlock(ctx, lines.join('\n'), cx, y0, { fonts, size: sz, weight, color, align: 'center' });
  return lines.length;
}

function sizeFor(s) {
  const n = [...String(s)].length;
  if (n <= 6) return 132;
  if (n <= 12) return 108;
  if (n <= 18) return 86;
  if (n <= 26) return 70;
  if (n <= 36) return 60;
  return 52;
}

function drawTitle(ctx, c, k, cfg, W, H) {
  const p = cfg.palette, f = cfg.fonts;
  const p1 = easeOutCubic(prog(k, 0, 0.8));
  ctx.globalAlpha = p1;
  text(ctx, c.text, W / 2, 560 + (1 - p1) * 30, { fonts: f, size: 188, weight: 700, color: p.ink });
  ctx.globalAlpha = 1;

  const p2 = easeOutCubic(prog(k, 0.5, 1.2));
  ctx.globalAlpha = p2;
  text(ctx, c.sub, W / 2, 670 + (1 - p2) * 20, { fonts: f, size: 54, weight: 400, color: alpha(p.ink, 0.75) });
  ctx.globalAlpha = 1;

  const p3 = easeInOutCubic(prog(k, 0.8, 1.6));
  ctx.fillStyle = p.accent;
  ctx.fillRect(W / 2 - 240, 730, 480 * p3, 8);

  // 小方块：全卡线性横移
  const kk = clamp(k / c.dur);
  ctx.fillRect(lerp(120, W - 156, kk), 860, 36, 36);
}

function drawChapter(ctx, c, k, cfg, W, H) {
  const p = cfg.palette, f = cfg.fonts;
  const p1 = easeOutCubic(prog(k, 0, 0.5));
  ctx.globalAlpha = p1;
  text(ctx, c.num, W / 2, 470 + (1 - p1) * 24, { fonts: f, size: 210, weight: 700, color: p.accent });
  ctx.globalAlpha = 1;

  const p2 = easeOutCubic(prog(k, 0.2, 0.8));
  ctx.globalAlpha = p2;
  text(ctx, c.text, W / 2, 650 + (1 - p2) * 20, { fonts: f, size: 120, weight: 700, color: p.ink });
  ctx.globalAlpha = 1;

  const p3 = easeInOutCubic(prog(k, 0.4, 1.0));
  ctx.fillStyle = alpha(p.ink, 0.35);
  ctx.fillRect(W / 2 - 180, 720, 360 * p3, 6);
}

function drawLine(ctx, c, k, cfg, W, H) {
  const p = cfg.palette, f = cfg.fonts;
  const n = [...c.text].length;
  const size = Math.max(52, Math.min(sizeFor(c.text), Math.floor((W * 0.76) / n)));
  const yC = c.sub ? H * 0.44 : H * 0.5;

  const pin = easeOutCubic(prog(k, 0, 0.55));
  ctx.globalAlpha = pin;
  blockCentered(ctx, c.text, W / 2, yC + (1 - pin) * 24, { fonts: f, size, weight: 700, color: p.ink, maxWidth: W * 0.78 });
  ctx.globalAlpha = 1;

  if (c.sub) {
    const p2 = easeOutCubic(prog(k, 0.3, 1.0));
    ctx.globalAlpha = p2 * 0.8;
    blockCentered(ctx, c.sub, W / 2, yC + 150, { fonts: f, size: 44, weight: 400, color: p.ink, maxWidth: W * 0.74 });
    ctx.globalAlpha = 1;
  }
}

function drawList(ctx, c, k, cfg, W, H) {
  const p = cfg.palette, f = cfg.fonts;
  const n = c.items.length;
  const size = n <= 4 ? 64 : 56;
  const lh = Math.round(size * 1.9);
  const y0 = H / 2 - ((n - 1) * lh) / 2;
  for (let i = 0; i < n; i++) {
    const pi = easeOutCubic(prog(k, 0.15 + i * 0.35, 0.15 + i * 0.35 + 0.45));
    ctx.globalAlpha = pi;
    text(ctx, c.items[i], W / 2, y0 + i * lh + (1 - pi) * 16, { fonts: f, size, weight: 600, color: p.ink });
  }
  ctx.globalAlpha = 1;
}

function drawEnd(ctx, c, k, cfg, W, H) {
  const p = cfg.palette, f = cfg.fonts;
  const pin = easeOutCubic(prog(k, 0, 0.8));
  ctx.globalAlpha = pin;
  blockCentered(ctx, c.text, W / 2, 500 + (1 - pin) * 24, { fonts: f, size: 96, weight: 700, color: p.ink, maxWidth: W * 0.78 });
  ctx.globalAlpha = 1;

  if (c.sub) {
    const p2 = easeOutCubic(prog(k, 0.45, 1.2));
    ctx.globalAlpha = p2 * 0.7;
    text(ctx, c.sub, W / 2, 640, { fonts: f, size: 44, weight: 400, color: p.ink });
    ctx.globalAlpha = 1;
  }

  const p3 = easeInOutCubic(prog(k, 0.6, 1.4));
  ctx.fillStyle = p.accent;
  ctx.fillRect(W / 2 - 180, 700, 360 * p3, 6);
}

// 常驻装饰：所有卡片同一套（callsite 固定 → key 跨卡稳定）
function drawDecor(ctx, t, cfg, W, H, tag, idx, count) {
  const p = cfg.palette, f = cfg.fonts;

  if (tag) text(ctx, tag, 96, 92, { fonts: f, size: 30, weight: 500, color: alpha(p.ink, 0.5), align: 'left' });

  // 声波：26 根竖条，每帧在动（纯 t，确定性）
  const n = 26, bw = 8, gap = 9, x0 = 96, base = H - 110;
  ctx.fillStyle = alpha(p.accent, 0.55);
  for (let i = 0; i < n; i++) {
    const s = Math.sin(t * 4.4 + i * 0.62) * Math.sin(t * 1.7 + i * 0.31);
    const hh = 8 + Math.abs(s) * 52;
    ctx.fillRect(x0 + i * (bw + gap), base - hh, bw, hh);
  }

  text(ctx, `${idx + 1} / ${count}`, W - 96, H - 78, { fonts: f, size: 28, weight: 400, color: alpha(p.ink, 0.45), align: 'right' });

  ctx.fillStyle = alpha(p.ink, 0.12);
  ctx.fillRect(0, H - 36, W, 3);
  ctx.fillStyle = alpha(p.accent, 0.9);
  ctx.fillRect(0, H - 36, Math.min(W, W * (t / TOTAL)), 3);

  // 右上水印（最后画 → hit 先命中它）
  text(ctx, 'Kotonoha', W - 96, 92, { fonts: f, size: 30, weight: 500, color: alpha(p.ink, 0.45), align: 'right' });
}
