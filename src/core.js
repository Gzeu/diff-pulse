/* Diff Pulse - unified diff analyzer */

const RISK_PATHS = [
  /\.env(?:\.|$)/i,
  /(^|[\/])package-lock\.json$/,
  /(^|[\/])yarn\.lock$/,
  /(^|[\/])\.github\/workflows\//,
  /(^|[\/])migrations?\//,
  /\.sql$/i,
  /(^|[\/])id_rsa/,
  /\.pem$/i
];
const RISK_LABELS = ['Sensitive file', 'Lockfile change', 'Lockfile change', 'CI workflow change', 'Database migration', 'SQL script', 'Private key file', 'Certificate / key'];
const SECRET_SHAPES = [/github_pat_[A-Za-z0-9_]{20,}/, /AKIA[0-9A-Z]{16}/, /sk-(?:proj-|ant-)?[A-Za-z0-9_-]{24,}/];

function makeFile(path) {
  return { path, added: 0, removed: 0, hunks: 0, risk: 0, signals: [] };
}

export function parseDiff(diff) {
  const files = [], risks = [];
  let current = null;
  for (const line of String(diff || '').split(/\r?\n/)) {
    let m = line.match(/^diff --git a\/(.+?) b\/(.+)$/);
    if (m) {
      current = makeFile(m[2]);
      files.push(current);
      continue;
    }
    m = line.match(/^\+\+\+\s+b\/(.+)$/);
    if (m) {
      if (!current) { current = makeFile(m[1].trim()); files.push(current); }
      else current.path = m[1].trim();
      continue;
    }
    if (/^---\s+a\//.test(line)) continue;
    if (!current) continue;
    if (/^@@ /.test(line)) { current.hunks++; continue; }
    if (/^\+/.test(line)) {
      current.added++;
      const body = line.slice(1);
      if (body.length > 200) flag(current, risks, 'Long added line (>200 chars)', 1);
      if (SECRET_SHAPES.some(re => re.test(body))) flag(current, risks, 'Possible secret in added line', 4);
    } else if (/^-/.test(line)) {
      current.removed++;
    }
  }
  for (const f of files) {
    RISK_PATHS.forEach((re, i) => { if (re.test(f.path)) flag(f, risks, RISK_LABELS[i], 2); });
    if (f.removed > 100) flag(f, risks, 'Large deletion (' + f.removed + ' lines)', 2);
  }
  const totals = files.reduce((a, f) => ({ added: a.added + f.added, removed: a.removed + f.removed, hunks: a.hunks + f.hunks }), { added: 0, removed: 0, hunks: 0 });
  const score = Math.min(100, risks.reduce((a, r) => a + r.weight * 10, 0));
  return { files, risks, totals, score, level: score >= 40 ? 'high' : score >= 15 ? 'medium' : 'low' };
}

function flag(file, risks, label, weight) {
  file.risk += weight;
  file.signals.push(label);
  risks.push({ file: file.path, label, weight });
}

export function renderMarkdown(report) {
  const lines = ['# Diff Pulse', '', '**' + report.files.length + ' files** · +' + report.totals.added + ' / -' + report.totals.removed + ' · risk: **' + report.level + '** (' + report.score + '/100)', ''];
  if (report.risks.length) {
    lines.push('## Risk signals', '');
    report.risks.slice(0, 20).forEach(r => lines.push('- ' + r.file + ': ' + r.label));
    lines.push('');
  }
  lines.push('## Files', '', '| File | + | - | Hunks |', '| --- | ---: | ---: | ---: |');
  report.files.forEach(f => lines.push('| ' + f.path + ' | ' + f.added + ' | ' + f.removed + ' | ' + f.hunks + ' |'));
  return lines.join('\n');
}

export function renderJson(report) { return JSON.stringify(report, null, 2); }
