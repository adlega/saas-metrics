# Contributing

Thanks for helping. This library stays small: pure functions, zero runtime dependencies.

## Setup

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
