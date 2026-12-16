# Kotonoha — 工程根

> 项目档案 → `ccbp:Project/Kotonoha/` · 形制 → `ccbp:Project/Kotonoha/design-shape.md`（v2）
> 2026-12-16 建档 · **M2 最小闭环已跑通**（5 s 标题卡 → `out/m2.mp4`）。

| 路径 | 内容 |
|:--|:--|
| `raw/` | 原始证据区（只读 · 候选 JSON 9 件 + 参考件 + 20 仓 clone） |
| `config.json` · `src/` · `preview.html` · `tools/` | 引擎骨架（M2）：`src/engine/{frame,geom,palette,type}.js` · `src/scenes/{index,01_title}.js` · `tools/{server,export}.mjs` |
| `out/` | 产出（不入仓）：`m2.mp4` · `m2-sheet.png` |
| `notes/` · `work/` | 学习笔记 / 练习与实验（`work/` 多为 gitignore） |

## 常用命令

- 预览：`node tools/server.mjs` → `http://127.0.0.1:5173/preview.html`（端口被占会顺延，看 stdout）
- 导出：`node tools/export.mjs --out out/m2.mp4`
- 检查图：`node tools/export.mjs --sheet out/m2-sheet.png --times 0,0.4,1,1.6,2.5,4.9 --cols 3`
