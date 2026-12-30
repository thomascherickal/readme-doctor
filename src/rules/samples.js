export const WEAK = `# my project

TODO write this. Click [here](http://example.com/thing) to see.

\`\`\`
python main.py
\`\`\`
`;

export const MIDDLING = `# Receipt Sorter

A small script that reads scanned receipts and files them by month and shop.

## Why

Sorting a year of paper receipts by hand took me a whole weekend every April, and I always lost some.

## Install

\`\`\`bash
pip install -r requirements.txt
\`\`\`

## Usage

\`\`\`bash
python sort.py scans/
\`\`\`

## Result

It now files a full year of receipts while I make a cup of tea.

## Licence

MIT
`;

export const STRONG = `# Build Cache

[![build](https://img.shields.io/badge/build-passing-green)](https://example.com/ci)

A command line tool that reuses test results so that everyday builds finish much sooner.

[Live demo](https://example.com/demo)

![Terminal showing a cached test run finishing in nine seconds](docs/run.png)

## Problem

Every small change to our service ran the whole test suite again. People waited forty minutes, so they batched changes, and bugs became harder to find and fix.

## Approach

The tool hashes each test file together with everything it imports. If the hash has been seen before, the stored result is reused. We chose file hashes over timestamps because timestamps change on every fresh checkout.

## Stack

Built with Python, SQLite for the cache and GitHub Actions for the pipeline.

## Run

\`\`\`bash
pip install build-cache
build-cache init
\`\`\`

## Usage

Point it at your test folder and run it as you would run the tests. The first run fills the cache.

\`\`\`bash
build-cache run tests/
\`\`\`

## Tests

\`\`\`bash
pytest
\`\`\`

## Result

Median build time on our main service fell by 38% over the first month, and nobody has had to clear the cache by hand.

## Licence

MIT

## Author

Written by a developer who likes short builds. Questions are welcome on [my website](https://example.com).
`;
