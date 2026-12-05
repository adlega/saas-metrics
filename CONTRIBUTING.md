# Contributing

Thanks for helping. This library stays small: pure functions, zero runtime dependencies.

## Setup

The development toolchain needs Node 22.18 or newer. The published package itself supports
Node 18 and newer; CI loads the built package on Node 18 and 20.

```sh
npm ci
npm run lint && npm run typecheck && npm test
```

`npm test` builds the package first, then runs the unit tests, the built-package import/require
test and the coverage check (100% lines, branches and functions for `src/`).

## Rules for changes

- One function, one formula. State the formula, the units (monthly or annual, fraction or percent)
  and the behaviour on zero, negative and non-finite input in the JSDoc.
- Add tests with hand-checked numbers and a comment saying where each expected value comes from.
- No runtime dependencies. No I/O, no globals, no side effects.
- Keep the README API table in step with the code, and add a CHANGELOG entry.

## Pull requests

Open an issue first for new functions. Keep pull requests focused. By contributing you agree that
your contribution is licensed under the MIT license.

## Releasing (maintainers)

A published GitHub release publishes the package to npm from GitHub Actions
(`.github/workflows/release.yml`) through npm trusted publishing, with a provenance statement.
No npm token is stored anywhere, and nothing runs from a local machine.

1. Bump `version` in `package.json` (and `package-lock.json`: `npm version X.Y.Z --no-git-tag-version`).
2. Add a dated `## [X.Y.Z] - YYYY-MM-DD` section to `CHANGELOG.md`. Commit and push to `main`.
3. Create the release with tag `vX.Y.Z` on GitHub (Releases → Draft a new release) or with
   `gh release create vX.Y.Z --title vX.Y.Z --notes "..."`.

The workflow checks that the tag equals the `package.json` version, that `CHANGELOG.md` has a dated
entry for it and that the tagged commit is on `main`. A pre-release, or a version with a `-` suffix,
goes to the `next` dist-tag instead of `latest`.
