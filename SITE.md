# Formatter website

Landing, Examples and Docs for `@samline/formatter` 3.3.0. The package runtime, exports, Node 20+ requirement, README, license and release history remain the package contract. Website tooling requires Node **22.12+**.

## Run locally

```sh
pnpm install --frozen-lockfile
bun run site:dev
```

Open <http://127.0.0.1:4350/formatter/>. Docs runs on 4351 and owns its development module origin; Landing redirects article links there. To exercise search and the production artifact:

```sh
bun run build
bun run site:build
bun run site:preview
```

- Home: <http://127.0.0.1:4350/formatter/>
- Examples: <http://127.0.0.1:4350/formatter/examples/>
- Docs: <http://127.0.0.1:4350/formatter/docs/>

The combined Pages artifact is `landing/dist/` (Pagefind search, sitemaps and redirects included). No backend is required.

## Maintain

- `project.config.json` owns site identity, public URL, accent palette, CDN script and package version. Keep the version aligned with `package.json`; the CDN URL is pinned to the release and only works once that version is published to npm.
- `shared/i18n/translations/en/demo.ts` is the single source for the twenty scenarios grouped by category (phones, numbers and money, dates and times, payment cards, custom masks and validation): options, samples, choices, paired `regex` rules, check-digit validators and the date-tools readout (`locale`, `strict` and `shift` kinds). `shared/lib/demo-runtime.ts` evaluates a scenario for the build-time HTML and the live script alike. `homePresets` selects the six shown on Home. `shared/components/Playground.astro` renders the live preview from it on Home, Examples and Docs; `shared/lib/demo-source.ts` and `demo-files.ts` generate the copied HTML / CDN and Package / ESM files from the same records. Previews import `@samline/formatter`, `/phone` and `/date`, which both Astro configs (and tsconfigs) alias to this checkout's `src/`.
- Landing copy lives in `landing/src/i18n/translations/en/`; article prose in `docs/src/content/docs/`; shared UI copy in `shared/i18n/`. Every value quoted in copy was traced through the built package; re-check them when behavior changes.
- `CHANGELOG.md` is the single release history and is loaded as `/docs/changelog/`.
- `content-audit.json` maps the retired Markdown (`docs/*.md`) and Starlight (`example/`) sources, pinned to their last commit, plus every public export, to reviewed destinations. Update it with API changes.
- `site-tools/assemble.mjs` merges the apps and keeps the old Starlight URLs (`/formatter/getting-started/`, `/formatter/reference/*`, `/formatter/guides/*`) as noindex redirects into `/formatter/docs/`.
- Website commands use the `site:` prefix. Runtime `build`, `test`, `test:package`, `typecheck` and `prepublishOnly` keep their roles. The npm `files` allowlist (`dist`, `CHANGELOG.md`) excludes the website; inspect `npm pack --dry-run` before publishing.
- `skills/formatter/SKILL.md` is the single package-integration skill source. `landing/src/pages/skills/formatter/SKILL.md.ts` serves it at `/skills/formatter/SKILL.md`; the Examples closing resources, the shared footer and the README link to it with `download="SKILL.md"`.
- Form selects use `shared/components/Select.astro`; native selects with default styling are not used.

## Verification

```sh
bun run typecheck && bun run test && bun run build && bun run test:package
bun run site:verify
bun run site:check:release
```

`site:verify` covers both Astro diagnostics, the protected visual contract, formatting, tooling tests, alternate base builds, combined link checks and the Playwright suite. The browser suite executes every scenario's copied files in both loading modes (twenty scenarios × two modes); the jsDelivr URL is served from the local `dist/` build, so it does not prove CDN availability or npm publication. Framework recipes (React/Vue/Svelte) were migrated and reviewed against the API but are not compiled by this suite.

## Theme provenance

Adapted from <https://github.com/samline/package-landing-docs.git>, commit `54822b6dc3ad6d81e611490bcf5302b5938aeef9`, embedded following the Drawer layout. The template owns the current design. See `REFERENCE.md` and `design-reference.json`. The maintainer-selected lime-green accent is `#4d7c0f` (light, chosen for text contrast on white) and `#a3e635` (dark), recorded in `content-audit.json.themeReview`. The shared logo was allowed to wrap so the longer scoped name fits 320 px at enlarged text.

## Performance

The PageSpeed contract in the template's AGENTS.md applies (95+ mobile, 100 desktop, 100 accessibility/best practices/SEO are goals, not measured results). No Lighthouse baseline has been recorded for this site yet. The live demo bundles the formatter and, because its phone scenario calls `registerPhone()`, libphonenumber metadata into the page script; measure Home before optimizing it further.

## Shared identity convention

README roles now match the canonical package template beyond section headings:
manager commands, API/entrypoint and guide tables, resource links and skill
source/download. The importer writes a reviewable README proposal and carries
its scaffold beside site-tools/configure.mjs; it preserves source evidence.

Document, Open Graph and Twitter titles compose an unbranded subject with
` — @samline/formatter` once. Docs index uses Documentation and Examples uses
Examples. Footer credit is explicit site.credit: samline, independent of npm
author metadata. Keep shared/lib/site-identity.mjs and the identity checker/library
in sync with ../package-landing-docs; its .agents/identity.md owns the convention.
