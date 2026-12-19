# Hello, Kzure Lab

This is the first post. It was born from a simple idea: **I wanted a blog entirely my own**.

No backend, no database, no dependency-heavy framework. Open the browser and it's just static files: HTML for structure, CSS for looks, JavaScript to assemble the data into pages.

## Why rebuild from scratch

Using an existing blog engine would be faster, but what I actually wanted was simple:

- Data should be readable by humans — preferably JSON;
- Posts should exist independently of the system — Markdown in folders;
- Visually restrained — no emoji overload or flashy components;
- Site-wide icons as vectors — crisp and controllable.

So I built one that grew from my own habits. It doesn't imitate anyone; it just is.

> Simplicity isn't the goal. Simplicity is what remains after careful trade-offs.

## How it works

Read JSON from `data/` for indexes, read Markdown from `content/posts/` for the body, and the rendering layer stitches them together. Three steps, that's it.

You may have noticed the headings, lists, quotes and code blocks in this post are all parsed by the built-in Markdown component.

### What's next

- Archives, categories and tags reorganize posts along three dimensions;
- Links and About pages will follow;
- Video, music and raw HTML content types will appear on this site.

Slow is smooth, smooth is fast.
