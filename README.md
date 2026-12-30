# README Doctor

Score your portfolio README against 24 rules and see what to fix. Free, private and offline.

**Use it:** https://thomascherickal.github.io/readme-doctor/

![README Doctor on a desktop screen](./docs/screenshots/desktop.webp)

## What it does

Parses your Markdown, scores it, and lists fixes by the points they are worth. It reads text only: it cannot tell whether a link works or a claim is true.

## Run it

```bash
npm start
```

## Test it

```bash
npm install
```

```bash
npm test
```

`npm test` checks file length, runs unit and integration tests with 100% coverage, then browser tests on desktop, phone and tablet sizes. `npm run mutate` plants faults in the rules and checks a test fails for each.

## Privacy

Everything stays in your browser. No accounts, analytics, cookies or AI, and no network requests except for the app's own files.

## Licence

MIT, copyright Thomas Cherickal.

The heading fonts in `styles/fonts/` are bundled with the app and keep their own open licences, listed in `styles/fonts/OFL.txt`.
