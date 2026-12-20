# Whaleisland UI: A Website Architecture in Two Files

> Recently I came across an interesting frontend approach: Whaleisland UI. It packages liquid glass, a draggable taskbar, page navigation, a JSON-driven context menu, a theme system and five-level device responsiveness into two zero-dependency files.
> Reference two URLs in your HTML and it works — like Tailwind CDN, with no build and no install. The kit is made by Whaleisland together with AI; the repo is at [Gingfish/WhaleislandUI](https://github.com/Gingfish/WhaleislandUI.git).

## 1. What problem does it solve

The traditional website has a fixed pattern: a bar at the top, content below. Whaleisland UI proposes a different idea: **the floating taskbar is the routing hub, replacing the fixed header**.

Navigation is no longer a horizontal strip occupying the top of the page. It becomes a floating dock that snaps to any of the four edges, handling navigation, tool entry points, theme and language switching, and back-to-top. Screen space goes back to content, and customization goes to the developer.

The trade-offs are explicit: no high-contrast mode, theme colors and radii defined entirely in JSON, and no shadows anywhere — all `box-shadow` / `text-shadow` are forced to `none`, with highlights expressed only through real `border`s.

## 2. Two files plus one JSON

The whole UI consists of three files:

```
dist/whaleisland-ui.css   design tokens + all component styles (~100 KB)
dist/whaleisland-ui.js    all interaction logic, UMD, exposes window.WhaleislandUI (~71 KB)
config.json               all configuration in one place
```

CSS handles tokens and components, JS handles interaction, and configuration lives entirely in JSON. No config script in HTML — the library loads the JSON before initializing to avoid a flash of default settings.

### CDN quick start

Once the two `dist/` files and `config.json` are pushed to a repo, any HTML only needs three lines:

```html
<html data-fans-config="https://cdn.jsdelivr.net/gh/Gingfish/WhaleislandUI@latest/config.json">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/Gingfish/WhaleislandUI@latest/dist/whaleisland-ui.css">
<script src="https://cdn.jsdelivr.net/gh/Gingfish/WhaleislandUI@latest/dist/whaleisland-ui.js" defer></script>
```

For local development, point `data-fans-config` at a local `config.json` and reference the `dist/` files. The global object is `window.WhaleislandUI`; `window.FansUI` remains as a legacy alias.

Configuration priority: inline `#fans-config` JSON > `window.FANS_CONFIG` > `window.SITE_CONFIG` > `data-fans-config` JSON file.

## 3. The liquid glass recipe

The visual parameters are concrete:

- Opacity 50%
- Blur 50px
- Saturate 180%
- Ultra-thin highlight borders on top and bottom
- Dialog overlays and panels blurred 60px

All of these are adjustable under `glass.opacity / blur / saturate` in `config.json`. With the no-shadow rule, the interface builds hierarchy through borders and blur rather than stacked shadows.

## 4. The taskbar: four-edge snapping and splitting

The taskbar is the core of the kit. It supports:

- `dock.edge`: initial edge — `top`, `right`, `bottom`, `left`
- `dock.offset`: position along the edge, 0–1
- `dock.split`: split into a navigation dock and tool dock on left/right edges
- `dock.shape`: `pill` or `disk`
- `dock.height` / `dock.margin`: height and distance from the edge
- `dock.autoHide`: hide on scroll down
- `dock.storageKey`: local storage key for position

Runtime API:

```js
WhaleislandUI.dock.render()
WhaleislandUI.dock.snap('left')
WhaleislandUI.dock.combine()
WhaleislandUI.dock.split()
WhaleislandUI.dock.shape('disk')
WhaleislandUI.dock.height(56)
```

## 5. A fully JSON-defined context menu

This is one of the most practical design choices. The context menu is not hardcoded; it is defined by `contextMenu.items` in `config.json`:

```json
"contextMenu": {
  "builtin": true,
  "items": [
    { "type": "label", "label": "Shortcuts" },
    { "label": "Back to top", "icon": "home", "action": "link", "value": "#top" },
    { "label": "Copy text", "icon": "copy", "action": "copy", "value": "fixed text" },
    { "type": "separator" },
    { "label": "Sepia theme", "icon": "palette", "action": "theme", "value": "sepia" },
    { "label": "Snap dock left", "icon": "arrowLeft", "action": "dock", "value": "left" }
  ]
}
```

`action` supports `link`, `open`, `copy`, `emit`, `fn`, `theme`, `dock`, `top`, `reload`, `print`, `confirm`, or custom values. `when` limits where an item appears: `page`, `link`, `image`, `selection`, `editable`, `dock`, as a string or array. `tone: danger` styles destructive actions.

Custom actions dispatch a `fans:menu-action` event; `fn` actions call global functions with dot-path support.

## 6. Page navigation: routing and multi-page

Two navigation modes are supported:

**SPA routing**: set `router.enabled: true`, register routes, and the taskbar highlights the current view. `router.mode` can be `hash` or `history`. The API includes `register`, `navigate`, `back`, `forward`, `before` and `after`, with guards and hooks.

**Multiple HTML pages**: write real file names into the taskbar `href`, and the library highlights the current file automatically. The repo's test field uses four pages — `index.html`, `dialogs.html`, `appearance.html`, `data.html` — sharing one `config.json`.

With `pageNav.toc: true`, the library scans `h2, h3` to build a collapsible right-side table of contents with scroll highlighting and persisted state. `breadcrumb` generates breadcrumbs. The two features are independent.

## 7. Themes, devices and cookies

Themes support `light`, `dark`, `sepia` and `null`; `null` reads local storage first, then follows the system. Devices support `auto`, `watch`, `phone`, `fold`, `tablet`, `desktop`, with `auto` detecting by viewport width.

Cookie consent is controlled by `cookie.enabled`, with `get()`, `canUse('prefs')`, `openSettings()` and `reset()`. External link confirmation is configured through `externalConfirm`, with a 5-second countdown by default.

## 8. Who is it for

If you are building a static site, documentation site, personal homepage or small product page and want to avoid a build tool, Whaleisland UI offers a direct path: two files, one JSON, a few lines of HTML. The trade-offs are clear — it does not chase maximum accessibility configuration, leaving visual style and interaction structure to the developer through JSON.

> The core change in this new architecture: navigation is no longer a fixed accessory of a page, but a movable, composable interaction hub.

## Links

- Repo: https://github.com/Gingfish/WhaleislandUI.git
- Interactive tutorial: `tutorial.html`
- Developer guide: `TUTORIAL.md`
