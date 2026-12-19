# Kzureblog 26H6 1205 Release Notes

This is the first official release of Kzureblog, codenamed **26H6** and dated **1205**. It brings the scattered pages, styles and interactions together into a deployable static blog: no backend, no build step, data in JSON and posts in Markdown.

## What's in this release

- **Unified site identity**: the site name and description are now Kzureblog, with Kzure kept as the author credit.
- **Liquid glass UI**: taskbar, context menu, search dialog, cookie settings and confirm dialog share a frosted glass look — no center highlight, 60% opacity, 11px blur.
- **WinUI3-style navigation**: horizontal docks center on top/bottom; vertical docks on left/right show icons only with hover tips. Selected items get an indicator and pages fade in on switch.
- **Independent annotation bar**: the annotation toolbar no longer merges into the taskbar, so it no longer jumps when the dock rebuilds. The taskbar has an annotation toggle.
- **Cookie consent**: a first-visit consent dialog and a settings modal in the About page, split into necessary, preferences and storage.
- **SEO skeleton**: the homepage source includes static H1/H2 and JSON-LD so crawlers can read the site without executing JavaScript.

## Notes

- The post index lives in `data/posts.json`; content is split into `content/posts/ch/` and `content/posts/en/`.
- Site name, navigation and SEO text live in `data/site.json`.
- Covers live in `assets/covers/` and match the post `id`.
- Maintenance mode is controlled by `maintenanceMode`; the maintenance page lives in `test/`.

## Getting started

Open the homepage to browse by category. Use the taskbar to reach Archive, Tags, Categories, About, Links, Guestbook and Bookmarks. Search supports keywords plus category, tag and date filters. On a post, the annotation bar draws directly on the article, with pen, highlighter, eraser, line, dashed line, whiteboard and PDF export.

Open Cookie settings from the About page to change preferences, or use the taskbar buttons to switch theme and language.

> Simplicity is not the goal. It is what remains after careful trade-offs.

## Next

- More post types and cover templates
- A richer on-site search experience
- Optional pre-rendering so each post can be indexed independently
