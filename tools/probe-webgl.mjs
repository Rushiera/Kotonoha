// WebGL 环境探针：无头 Chrome（playwright-core · channel chrome）里 WebGL2/WebGL 能否建上下文并读到像素。
//   node tools/probe-webgl.mjs
// 用途：three.js 层（src/engine/three-layer.js）的前提核验——导出的每一帧都要过这条链。
import { createRequire } from 'node:module';

const req = createRequire(import.meta.url);
const { chromium } = req('playwright-core');

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  await page.goto('about:blank');
  const r = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const gl2 = c.getContext('webgl2');
    const gl = gl2 || c.getContext('webgl');
    if (!gl) return { ok: false };
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    gl.clearColor(1, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const px = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return {
      ok: true,
      webgl2: !!gl2,
      version: gl.getParameter(gl.VERSION),
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      px: [...px],
      maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE),
    };
  });
  console.log(JSON.stringify(r));
} finally {
  await browser.close();
}
