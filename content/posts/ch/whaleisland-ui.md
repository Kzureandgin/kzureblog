# Whaleisland UI：两个文件搭起一套网站架构

> 最近看到一套很有意思的前端方案：Whaleisland UI。它把液态玻璃、悬浮任务栏、页面导航、JSON 右键菜单、主题系统与五级设备响应式打包进两个零依赖文件。
> 在 HTML 里引用两个网址就能用——像 Tailwind CDN 那样，不用构建、不用安装。这套方案由 Whaleisland 与 AI 共同完成，仓库在 [Gingfish/WhaleislandUI](https://github.com/Gingfish/WhaleislandUI.git)。

## 1. 它想解决什么问题

传统网站有一个固定套路：顶部放一条导航栏，页面内容放在下面，滚动时导航栏要么固定要么消失。Whaleisland UI 提出的主张是：**悬浮任务栏即网站路由中枢，取代固定顶栏**。

导航不再是一条占据页面顶部的横条，而是一个可以吸附到上下左右四边的悬浮坞。它同时承担导航、工具入口、主题切换、语言切换，甚至返回顶部。把固定的屏幕空间还给内容，把自定义能力交给开发者。

这套方案的关键取舍是：不提供高对比度模式，主题色与圆角全部由 JSON 自定义；全局无阴影，所有 `box-shadow` / `text-shadow` 强制为 `none`，高光只用真实的 `border` 表达。

## 2. 两个文件 + 一个 JSON

整个 UI 由三份文件组成：

```
dist/whaleisland-ui.css   设计令牌 + 全部组件样式（约 100 KB）
dist/whaleisland-ui.js    全部交互逻辑，UMD，暴露 window.WhaleislandUI（约 71 KB）
config.json               所有配置集中在这里
```

CSS 负责设计令牌和组件样式，JS 负责交互，配置完全独立到 JSON。HTML 里不需要写任何配置脚本，库会在初始化前先加载 JSON，避免默认配置闪烁。

### CDN 快速开始

把 `dist/` 两个文件和 `config.json` 推到仓库后，任何 HTML 只要三行：

```html
<html data-fans-config="https://cdn.jsdelivr.net/gh/Gingfish/WhaleislandUI@latest/config.json">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/Gingfish/WhaleislandUI@latest/dist/whaleisland-ui.css">
<script src="https://cdn.jsdelivr.net/gh/Gingfish/WhaleislandUI@latest/dist/whaleisland-ui.js" defer></script>
```

本地开发则把 `data-fans-config` 指向本地 `config.json`，CSS 和 JS 引用 `dist/` 下的文件即可。全局对象是 `window.WhaleislandUI`，`window.FansUI` 作为旧版别名保留。

配置优先级从高到低：`#fans-config` 内联 JSON > `window.FANS_CONFIG` > `window.SITE_CONFIG` > `data-fans-config` 独立 JSON 文件。

## 3. 液态玻璃的视觉参数

Whaleisland UI 的玻璃质感有明确的数值：

- 不透明度 50%
- 模糊 50px
- 饱和度 180%
- 上下极细高光边框
- 弹窗遮罩与面板模糊 60px

这些值都可以在 `config.json` 的 `glass.opacity / blur / saturate` 中调整。配合全局无阴影的约束，界面呈现出一种干净、克制的层次感——不靠投影堆叠，而靠边框和模糊区分层级。

## 4. 任务栏：四边吸附与拆合

任务栏是整套 UI 的核心。它支持：

- `dock.edge`：初始吸附边，可选 `top` / `right` / `bottom` / `left`；
- `dock.offset`：沿边位置，0–1；
- `dock.split`：左右边缘时拆分为导航坞 + 功能坞；
- `dock.shape`：`pill` 长条或 `disk` 圆盘；
- `dock.height` / `dock.margin`：高度与距边缘距离；
- `dock.autoHide`：向下滚动时自动隐藏；
- `dock.storageKey`：位置本地存储键。

运行时可以通过 API 直接调整：

```js
WhaleislandUI.dock.render()          // 重建
WhaleislandUI.dock.snap('left')      // 吸附到左边
WhaleislandUI.dock.combine()         // 合并
WhaleislandUI.dock.split()           // 拆分
WhaleislandUI.dock.shape('disk')     // 切成圆盘
WhaleislandUI.dock.height(56)        // 调整高度
```

## 5. 右键菜单完全由 JSON 定义

这是我认为最实用的设计之一。右键菜单不写死在代码里，而是由 `config.json` 的 `contextMenu.items` 数组定义：

```json
"contextMenu": {
  "builtin": true,
  "items": [
    { "type": "label", "label": "快捷入口" },
    { "label": "回到首页", "icon": "home", "action": "link", "value": "#top" },
    { "label": "复制文本", "icon": "copy", "action": "copy", "value": "固定文本" },
    { "type": "separator" },
    { "label": "切换米色主题", "icon": "palette", "action": "theme", "value": "sepia" },
    { "label": "任务栏贴左", "icon": "arrowLeft", "action": "dock", "value": "left" }
  ]
}
```

`action` 支持 `link` `open` `copy` `emit` `fn` `theme` `dock` `top` `reload` `print` `confirm`，也可以自定义。`when` 字段限定菜单项出现的场景：`page` `link` `image` `selection` `editable` `dock`，可以是数组。`tone: danger` 用于危险操作样式。

自定义 `action` 会派发 `fans:menu-action` 事件，`fn` 动作可调用全局函数（支持 `Obj.method` 点号路径）。`builtin: true` 表示在 JSON 菜单项之后追加内置项。

## 6. 页面导航：路由与多页面

Whaleisland UI 支持两种导航模式：

**单页路由**：`router.enabled: true`，注册路由表后任务栏自动高亮当前视图。`router.mode` 可选 `hash` 或 `history`。API 包括 `router.register` / `navigate` / `back` / `forward` / `before` / `after`，支持路由守卫与后置钩子。

**多 HTML 页面**：把任务栏导航项的 `href` 写成真实 HTML 文件，库会按当前文件名自动高亮。仓库里的功能测试场就是四页架构：`index.html` / `dialogs.html` / `appearance.html` / `data.html`，多个页面共用同一份 `config.json`。

此外 `pageNav.toc: true` 会自动扫描 `h2, h3` 生成右侧目录，可收缩、滚动高亮，状态本地记忆；`breadcrumb` 生成面包屑。两者互不依赖，可任意组合。

## 7. 主题、设备与 Cookie

主题支持 `light` / `dark` / `sepia` / `null`，`null` 时优先读本地存储，否则跟随系统。设备档位支持 `auto` / `watch` / `phone` / `fold` / `tablet` / `desktop`，`auto` 按视口宽度自动判定。

Cookie 同意横幅由 `cookie.enabled` 控制，提供 `WhaleislandUI.cookie.get()` / `canUse('prefs')` / `openSettings()` / `reset()` 接口。外链跳转确认由 `externalConfirm` 配置，默认 5 秒倒计时。

## 8. 适合谁用

如果你在做一个静态站点、文档站、个人主页或者小型产品官网，又不想引入构建工具，Whaleisland UI 提供了一条很直接的路径：两个文件、一份 JSON、几行 HTML。它的取舍也很明确——不追求极致的可访问性配置（无高对比度模式），把视觉风格和交互结构交给开发者通过 JSON 定制。

> 新一代网站架构的核心变化：导航不再是页面的固定配件，而是可移动、可组合的交互中枢。

## 相关链接

- 仓库：https://github.com/Gingfish/WhaleislandUI.git
- 互动教学：`tutorial.html`
- 开发者指南：`TUTORIAL.md`
