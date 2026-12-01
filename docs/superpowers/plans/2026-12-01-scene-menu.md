# 场景选择页 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** URL 无 `?img=` 参数时显示场景选择页（纯文字列表），点击后 SPA 内切换到全景查看器，URL 同步更新，浏览器返回键可回菜单。

**Architecture:** 新增纯数据模块 `src/scenes.js`（13 个场景）与纯函数模块 `src/router.js`（URL→img 解析），二者用 Node 内置 `node --test` 覆盖；`src/main.js` 负责视图路由：有 img 时 `new Viewer`，无 img 时渲染 `#menu` 列表，`pushState`/`popstate` 驱动切换，查看器销毁用 `viewer.destroy()`（v5 API，已在 index.d.ts 确认）。导航栏首位加自定义按钮（`NavbarCustomButton`：`{ title, content, onClick }`）回菜单。

**Tech Stack:** Vite 5、原生 ES module、`@photo-sphere-viewer/core@^5.14.1`、`node:test`（Node 20 内置，无需新依赖）。

**Spec:** `docs/superpowers/specs/2026-12-01-scene-menu-design.md`

## Global Constraints

- 场景数据格式统一为 `{ name: string, img: string }`；`img` 必须是 `https://` 开头的直链，不校验可达性。
- 全景图 URL 不做校验（保持现有行为）。
- UI 文案用中文；代码 4 空格缩进 ES module。
- 不引入任何新 npm 依赖；测试只用 `node:test`。
- `package.json` 添加 `"type": "module"`（使 ESM 源码可被 node 直接测试；Vite 不受影响）。

## Review Focus

1. `?img=`（空值）→ 期望视同无参数，进菜单。测试：`imgFromSearch` 返回 `null`（Task 1）。
2. URL 编码过的 img（含 `%3A` 等）→ 期望 decode 后正确加载。测试：`imgFromSearch('?img=https%3A%2F%2Fx')` 返回 `'https://x'`（Task 1）。
3. 多次切换后的返回键（菜单→场景A→场景B→返回→返回）→ 每步视图与 URL 一致，viewer 正确销毁不报错。手动验证（Task 3）。
4. 快速连续点击场景 → 旧 viewer 先 destroy，不叠加两个 viewer。手动验证（Task 3）。
5. 旧分享直链 `?img=xxx` → 行为与改造前一致，直接进查看器。手动验证（Task 3）。

---

### Task 1: 数据与纯函数模块（scenes.js / router.js）+ 测试

**Files:**
- Create: `src/scenes.js`
- Create: `src/router.js`
- Test: `src/scenes.test.js`
- Modify: `package.json`（scripts 前加 `"type": "module"`）

**Interfaces:**
- Produces: `scenes.js` 导出 `export const scenes /* Array<{ name: string, img: string }> */`，共 13 项，顺序如下（`img` 逐字复制，不可改动）：
  1. `Home` — `https://oss.ashes.vip/Home_temp.jpg`
  2. `Home（新）` — `https://oss.ashes.vip/HOME_TEMP_NEW.jpg`
  3. `北京公园` — `https://oss.ashes.vip/AGC_20230405_153706611.PHOTOSPHERE.jpg`
  4. `学校操场` — `https://oss.ashes.vip/AGC_20230616_182518030.PHOTOSPHERE.jpg`
  5. `蒙古王城` — `https://oss.ashes.vip/mmexport1688562365530.jpg`
  6. `绿山水` — `https://oss.ashes.vip/3d/PANO_20210718_104351_BurialYes.jpg`
  7. `冰上` — `https://oss.ashes.vip/3d/AGC_20240210_150835749.PHOTOSPHERE.jpg`
  8. `草原风车` — `https://oss.ashes.vip/3d/PXL_20220717_075447164.PHOTOSPHERE.jpg`
  9. `青软` — `https://oss.ashes.vip/3d/PXL_20220901_205256431.PHOTOSPHERE.jpg`
  10. `颐和园` — `https://oss.ashes.vip/3d/AGC_20230603_094214382.PHOTOSPHERE.jpg`
  11. `香山` — `https://oss.ashes.vip/3d/PXL_20261109_114255882.PHOTOSPHERE.jpg`
  12. `未命名` — `https://oss.ashes.vip/3d/PXL_20261109_120135110.PHOTOSPHERE.jpg`
  13. `示例` — `https://oss.ashes.vip/PXL_20220601_085820493.PHOTOSPHERE.jpg`（原写死的 defaultImg）
- Produces: `router.js` 导出 `export function imgFromSearch(search: string): string | null` — 入参为 `location.search` 形式的字符串（可含 `?`），返回 decode 后的 `img` 参数值；无参数、空值或不含 `img` 时返回 `null`。

- [ ] **Step 1: 写失败测试 `src/scenes.test.js`**

用 `node:test` + `node:assert/strict`，动态 `import('./scenes.js')` 与 `import('./router.js')`。断言：
- `scenes.length === 13`；每项有 string 类型的 `name` 与 `img`；所有 `img` 以 `'https://'` 开头；`img` 无重复。
- `imgFromSearch('') === null`
- `imgFromSearch('?img=') === null`
- `imgFromSearch('?other=1') === null`
- `imgFromSearch('?img=https%3A%2F%2Fx') === 'https://x'`
- `imgFromSearch('?img=https://a&b=2') === 'https://a'`

- [ ] **Step 2: 运行确认失败**

Run: `node --test src/scenes.test.js`
Expected: FAIL（模块不存在，ERR_MODULE_NOT_FOUND）

- [ ] **Step 3: 实现**

- `package.json`：`"name"` 之前加 `"type": "module"`。
- `src/scenes.js`：按 Interfaces 逐字写 13 项数据。
- `src/router.js`：用 `new URLSearchParams(search)`，`const v = params.get('img')`，`v` 存在且非空才 `return v`，否则 `return null`。

- [ ] **Step 4: 运行确认通过**

Run: `node --test src/scenes.test.js`
Expected: PASS（全部断言通过）

- [ ] **Step 5: Commit**

```bash
git add package.json src/scenes.js src/router.js src/scenes.test.js
git commit -m "feat: 场景配置与 URL 解析纯函数模块"
```

### Task 2: index.html 菜单容器与样式

**Files:**
- Modify: `index.html`

**Interfaces:**
- Consumes: 无（纯静态容器）。
- Produces: `<div id="menu" hidden></div>`（位于 `#viewer` 之后），`main.js` Task 3 往其中填充列表并切换 `hidden`。样式类：菜单显示时全屏覆盖（`position: fixed; inset: 0;`），黑底白字。

- [ ] **Step 1: 修改 index.html**

`<div id="viewer"></div>` 之后加 `<div id="menu" hidden></div>`；`<style>` 内追加：

```css
#menu {
    position: fixed;
    inset: 0;
    background: #000;
    overflow-y: auto;
    padding: 40px 16px;
    z-index: 100;
}
#menu h1 {
    color: #fff;
    text-align: center;
    font-size: 20px;
    margin-bottom: 24px;
    font-weight: normal;
}
#menu button {
    display: block;
    width: 100%;
    max-width: 480px;
    margin: 0 auto 12px;
    padding: 14px 16px;
    background: #1a1a1a;
    color: #fff;
    border: 1px solid #333;
    border-radius: 8px;
    font-size: 16px;
    cursor: pointer;
}
#menu button:hover {
    background: #2a2a2a;
}
```

- [ ] **Step 2: 构建验证**

Run: `npm run build`
Expected: 构建成功无报错

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat: 场景选择页容器与样式"
```

### Task 3: main.js 视图路由（SPA 切换）

**Files:**
- Modify: `src/main.js`（整体重写，保留 `getQueryVariable` 移除——由 `imgFromSearch` 取代）

**Interfaces:**
- Consumes: `scenes`（Task 1）、`imgFromSearch(search)`（Task 1）、`index.html` 的 `#menu`（Task 2）。
- Produces: 无导出（入口脚本）。

- [ ] **Step 1: 实现 main.js**

结构（4 空格缩进）：
- `import { Viewer } from '@photo-sphere-viewer/core'`、`import { GyroscopePlugin }`、`import '@photo-sphere-viewer/core/index.css'`、`import { scenes } from './scenes.js'`、`import { imgFromSearch } from './router.js'`。
- 模块级状态：`let viewer = null`。
- `function showViewer(img)`：若 `viewer` 存在先 `viewer.destroy()`、置 `null`；`#menu.hidden = true`；`new Viewer({ container: document.getElementById('viewer'), panorama: img, touchmoveTwoFingers: false, defaultZoomLvl: 50, plugins: [[GyroscopePlugin, { touchmove: true }]], navbar: [{ id: 'scene-menu-btn', title: '场景列表', content: '⌂', onClick: () => goMenu() }, 'zoom', 'gyroscope', 'fullscreen'] })`。
- `function showMenu()`：若 `viewer` 存在先 `viewer.destroy()`、置 `null`；`#menu.hidden = false`；`renderMenu()`。
- `function renderMenu()`：清空 `#menu`，先加 `<h1>选择全景场景</h1>`，再为每个 scene 建 `<button>`（`textContent = name`，`onclick = () => openScene(s.img)`）。
- `function openScene(img)`：`history.pushState({ img }, '', '?img=' + encodeURIComponent(img))`，然后 `showViewer(img)`。
- `function goMenu()`：`history.pushState({ img: null }, '', location.pathname)`，然后 `showMenu()`。
- `function syncFromUrl()`：`const img = imgFromSearch(location.search)`；有则 `showViewer(img)`，无则 `showMenu()`。
- `window.addEventListener('popstate', syncFromUrl)`；启动调用 `syncFromUrl()`。

- [ ] **Step 2: 构建验证**

Run: `npm run build`
Expected: 构建成功无报错

- [ ] **Step 3: 浏览器手动验证（npm run dev）**

覆盖 Review Focus 3/4/5：
- 打开 `http://localhost:5173/`（无参数）→ 显示 13 项菜单。
- 点击「北京公园」→ URL 变为 `?img=https%3A%2F%2Foss.ashes.vip%2F...`，查看器加载。
- 导航栏最左有「⌂」按钮，点击回菜单且 URL 变回 `/`。
- 菜单→场景A→⌂→场景B→浏览器返回→返回→返回：每步视图与 URL 一致，控制台无报错。
- 快速连点两个场景：不出现异常叠加（控制台无 destroy 相关报错）。
- 直接打开旧格式 `http://localhost:5173/?img=https://oss.ashes.vip/3d/PXL_20220717_075447164.PHOTOSPHERE.jpg` → 直接进查看器，无菜单。

- [ ] **Step 4: Commit**

```bash
git add src/main.js
git commit -m "feat: 无参数时显示场景选择页，SPA 内切换查看器"
```
