# AGENTS.md — 3dImg

全景图（Photo Sphere / 360°）Web 查看器：通过 `?img=<图片URL>` 查询参数在浏览器中渲染全景照片。

## Project

- 栈：Vite 5 + 原生 JavaScript（无框架），依赖 `@photo-sphere-viewer/core` + `@photo-sphere-viewer/gyroscope-plugin`（three 为其传递依赖）。
- 入口：`index.html` → `src/main.js`（唯一源码文件，创建 `Viewer` 实例）。
- 注意：README 提到 "aframe和vue" 已过时，实际用 Photo Sphere Viewer，不要据此引入 aframe/vue。
- 本机 Node 在 `/usr/local/bin/node`（v20）。

## Commands

- `npm run dev` — Vite 开发服务器
- `npm run build` — 产物输出到 `dist/`（无 lint 配置）
- `npm run preview` — 预览构建产物
- `node --test src/` — 单元测试（scenes/router 纯函数，6 例）

## Architecture

- `src/main.js`：入口与视图路由。URL 有 `?img=` 时创建 Photo Sphere Viewer（构造后用 `setPanorama` 加载，失败 `.catch` 吞掉由 PSV 显示错误提示）；无参数时渲染 `#menu` 场景列表。切换经 `history.pushState`/`popstate` 同步，`destroyViewer()` 统一销毁（try/catch 包住加载中途 destroy 的 reject）。
- `src/scenes.js`：场景配置文件（`{ name, img }` 数组）——新增/改名场景只改这里。
- `src/router.js`：`imgFromSearch(search)` 纯函数，`URLSearchParams` 解析并 decode `?img=`，空/缺失返回 `null`。
- `index.html`：全屏容器 `#viewer`（查看器）与 `#menu`（场景选择页，`hidden` 切换），黑底白字列表样式内联。

## Conventions

- 全景图来源是任意 HTTPS 直链，代码不做 URL 校验——改动时保持这一行为。
- 部署必须用 HTTPS，否则 GyroscopePlugin（陀螺仪）不可用（README 明确要求）。
- 新增 UI 文案/注释用中文；代码风格保持现有 4 空格缩进、无分号省略的普通 ES module 写法。

## Notes

