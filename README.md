<div align="center">

<img src="https://raw.githubusercontent.com/safecircleia/vigil/main/docs/assets/safecircle-logo.png" alt="SafeCircle" height="64">

# SafeCircle Docs

**Documentation for SafeCircle.**
The parent dashboard, the Android apps, the private beta and the developer API, in English and Spanish.

[Website](https://safecircle.tech) · [Dashboard](https://github.com/safecircleia/dashboard) · [Backend](https://github.com/safecircleia/backend)

</div>

<p align="center">
  <img alt="framework" src="https://img.shields.io/badge/framework-Next.js%2016-black.svg">
  <img alt="docs" src="https://img.shields.io/badge/docs-Fumadocs-0f172a.svg">
  <img alt="content" src="https://img.shields.io/badge/content-MDX-1b1f24.svg">
  <img alt="languages" src="https://img.shields.io/badge/languages-EN%20%7C%20ES-blue.svg">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-green.svg">
</p>

---

Documentation for [SafeCircle](https://safecircle.tech): the parent dashboard, the Android child and parent apps, the private beta and the developer API. Built with Next.js 16 and [Fumadocs](https://fumadocs.dev), in English and Spanish. The UI is ported from the SafeCircle dashboard (the "bleh" design system).

## Getting started

Requires [Bun](https://bun.sh).

```bash
bun install
bun run dev          # http://localhost:3000
```

| Script                | What it does                                                                    |
| --------------------- | ------------------------------------------------------------------------------- |
| `bun run build`       | Production build                                                                |
| `bun run types:check` | Generate Fumadocs / Next types, then `bun check` (TypeScript type check)        |
| `bun lint`            | Lint with the ESLint flat config in `eslint.config.mjs` (Bun runs it)           |
| `bun fmt`             | Format with the `[fmt]` options in `bunfig.toml` (`bun fmt --check` runs in CI) |
| `bun run test`        | `bun test --isolate` (settings store, prepaint script)                          |

> This is not the Next.js you know. Read the relevant guide in `node_modules/next/dist/docs/` before changing framework-level code (see `AGENTS.md`).

## Content

All pages live in `content/docs/`, in two languages side by side:

| File                         | Purpose                            |
| ---------------------------- | ---------------------------------- |
| `page.mdx`                   | English page                       |
| `page.es.mdx`                | Spanish page                       |
| `meta.json` / `meta.es.json` | Section title, icon and page order |

Top-level folders with `"root": true` become the tab row.

| Section       | Covers                                                       |
| ------------- | ------------------------------------------------------------ |
| `platform/`   | Dashboard, Android, iOS, parent app, Canopy OS, private beta |
| `developers/` | API and integration docs                                     |
| `ai/`         | On-device models and AI features                             |
| `support/`    | FAQ, known limitations, troubleshooting                      |

### Writing a page

1. Add `page.mdx` and `page.es.mdx` with `title`, `icon` and `description` frontmatter.
2. Add the slug to the folder's `meta.json` and `meta.es.json`.
3. Use the built-in MDX components: `Callout`, `Steps`/`Step`, `Tabs`/`Tab`, `Accordions`.
4. Link with the language prefix (`/en/docs/...`, `/es/docs/...`) and keep both languages in sync.
5. If you rename a heading, update inbound `#anchor` links (`grep -r "#old-anchor" content`).

## Code layout

| Path                                                                                   | What it is                                                                                                   |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `app/[lang]/layout.tsx`                                                                | Fonts, prepaint script, i18n provider and `DocsShell`                                                        |
| `app/[lang]/docs/[[...slug]]/page.tsx`                                                 | Article plus side column (page tree, table of contents, page actions)                                        |
| `app/[lang]/settings/`                                                                 | Appearance settings (themes, colours, fonts, seasonal, accessibility)                                        |
| `components/shell/`                                                                    | Masthead, hero, tab row, mobile bar, footer, search                                                          |
| `components/docs-sidebar/`, `components/toc/`                                          | Sidebar page tree and table of contents                                                                      |
| `components/shell/card`, `components/ui`, `components/settings`, `components/seasonal` | Ported from sc-dashboard                                                                                     |
| `layouts/`                                                                             | Docs layout variants                                                                                         |
| `styles/`                                                                              | Design tokens, themes, glass, motion, seasonal and `docs.css` (article, side column, Fumadocs token mapping) |
| `lib/settings/`                                                                        | Settings store (`sc_settings` in localStorage)                                                               |
| `lib/prepaint.ts`                                                                      | Inline script that themes the first frame; `lib/prepaint.test.ts` keeps it in sync with the store            |
| `lib/router.tsx`                                                                       | `Link` / `NavLink` / `useNavigate` shims over Next so ported components keep their react-router imports      |
| `i18n/`                                                                                | UI strings for the ported components (react-i18next), one JSON per namespace                                 |

## Notes

- The toolchain is Bun 1.5.0 (`packageManager`, pinned in CI). Tests run on `bun:test` with jsdom (`bunfig.toml`); `test-utils/bun-test.d.ts` loads its types.
- TypeScript is on 6.x and ESLint on 9.x: `typescript-eslint` does not support TypeScript 7 yet, and `eslint-config-next` does not support ESLint 10. ESLint stays for the lint rules that `eslint-config-next` runs.
- Seasonal effects follow the calendar (Halloween, winter, ...). Turn them off in Appearance › Seasonal.
- Old URLs under `/docs/getting-started/*` and `/docs/using-safecircle/*` redirect to the new pages (`next.config.mjs`).

## Security

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)

---

<p align="center">Part of <a href="https://safecircle.tech">SafeCircle</a></p>
