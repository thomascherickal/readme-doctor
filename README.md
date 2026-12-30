# README Doctor

Score your portfolio README against 24 rules and see what to fix. Free, private and offline.

**Use it:** https://thomascherickal.github.io/readme-doctor/

![README Doctor on a desktop screen](./docs/screenshots/desktop.webp)

## What it does

README Doctor is a companion to Chapter 5 of [RECRUITED](https://thomascherickal.com/recruited). It scores a portfolio project's README out of 100 against 24 rules and lists fixes by the points they are worth. It reads text only: it cannot tell whether a link works or a claim is true.

## Features

- Paste Markdown or open a .md file, and the score updates as you type.
- Each fix has a reason, a line number and an example. Pass needs 85 or more and all six core rules in full.
- A loud alarm for anything shaped like a secret key, showing only its first four characters.
- A template builder with the book's five headings, and weak and strong examples.
- Three pinned projects with score history, and the fix list copied as check boxes for a GitHub issue.

## How to use it

Paste your README, read the first three fixes and tap one to jump to the line. Edit and watch the score move, then pin the project.

## Privacy and offline

Everything stays in your browser. Only the scores you pin are saved, in IndexedDB. Export and import your data as JSON from the Your data tab. No sign-in, analytics or cookies. After the first visit it works offline.

## Themes and sample data

Six themes: Dark, Light, Playful, Professional (the default), Artistic and Techno. The Sample Data tab adds example projects, and you can remove them again.

## Optional AI assistant

Works only with your own OpenRouter API key, never a subscription. Once used, the app talks only to openrouter.ai, and only with what you ask.

## Install

- Chrome or Edge: choose Install app.
- Android: browser menu, then Install app.
- iPhone or iPad: Share, then Add to Home Screen.

## Tech stack

Plain JavaScript modules with no build step, IndexedDB storage and a service worker.

## Run and test

```bash
npm start
```

```bash
npm install
```

```bash
npm test
```

`npm test` checks file length, runs unit and integration tests with 100% coverage, then browser tests on desktop, phone and tablet sizes. `npm run mutate` plants faults in the rules and checks a test fails for each.

## Licence

MIT, copyright Thomas Cherickal.

The heading fonts in `styles/fonts/` are bundled with the app and keep their own open licences, listed in `styles/fonts/OFL.txt`.
