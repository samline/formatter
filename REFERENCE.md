# Website reference

[package-landing-docs](https://github.com/samline/package-landing-docs) owns the shared design, components and behavior. Follow its [adaptation guide](https://github.com/samline/package-landing-docs/blob/main/ADAPTATION.md). Use this package for API behavior, examples, integration details and branding.

Run `bun run site:check:design` from the package root. The local `design-reference.json` records the template baseline and reviewed fingerprints. Compare changes with the current template and verify Home, Examples and Docs before updating any fingerprint. Keep common fixes in the template first.

## Formatter integration

Keep phone support opt-in. Use the core script for non-phone scenarios and the phone entry for phone examples. Check copied examples against the matching builds and keep the active docs link reachable in the mobile Drawer.
