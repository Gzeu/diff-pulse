# Diff Pulse

[![CI](https://github.com/gzeu/diff-pulse/actions/workflows/ci.yml/badge.svg)](https://github.com/gzeu/diff-pulse/actions/workflows/ci.yml)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Understand any unified diff at a glance: per-file churn, risk signals, sensitive paths and a clean Markdown summary for code review.

![Workbench](assets/screenshot-desktop.png)

_Interactive workbench — open `index.html` or enable GitHub Pages._

## Features


- **Unified diff parser** with hunk tracking and added/removed line counts per file.
- **Risk signals**: `.env`, lockfiles, CI workflows, migrations, large deletions and secret-shaped additions.
- **Markdown & JSON summaries** ready for pull requests and release notes.
- **Offline workbench** with paste, file load, copy and download.

## Quick start

```bash
git clone https://github.com/gzeu/diff-pulse.git
cd diff-pulse
npm test
node cli.js --help
```

## Usage

```bash
node cli.js changes.diff
node cli.js - --json < changes.diff
```

### CLI

```bash
node cli.js [path|->] [--format md|json] [--strict]
```

### Library API

```js
import { parseDiff, renderMarkdown } from "./src/core.js";

const report = parseDiff(diffText);
console.log(renderMarkdown(report));
```

## Browser workbench

Open `index.html` locally (or enable GitHub Pages) for the interactive, offline workbench. No data leaves your browser.

## Development

```bash
npm test
```

## License

MIT — see [LICENSE](LICENSE). Security policy: [SECURITY.md](SECURITY.md).

---

## Related local-first tools

- [commit-guard](https://github.com/Gzeu/commit-guard)
- [json-lens](https://github.com/Gzeu/json-lens)
- [config-diff](https://github.com/Gzeu/config-diff)

Built as part of the local-first, zero-dependency toolkit family: deterministic CLI + browser workbench, no accounts or API keys.
