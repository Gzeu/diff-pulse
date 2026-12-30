#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import { parseDiff, renderMarkdown, renderJson } from './src/core.js';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log('diff-pulse — unified diff analyzer\n\nUsage: node cli.js [path|->] [--format md|json] [--strict]');
  process.exit(0);
}
const format = args.includes('--format') && args[args.indexOf('--format') + 1] === 'json' ? 'json' : 'md';
const strict = args.includes('--strict');
const target = args.find(a => !a.startsWith('-') && a !== 'json') || '-';
const text = target === '-' ? readFileSync(0, 'utf8') : (existsSync(target) ? readFileSync(target, 'utf8') : '');
const report = parseDiff(text);
console.log(format === 'json' ? renderJson(report) : renderMarkdown(report));
process.exit(strict && report && report.level === 'high' ? 1 : 0);
