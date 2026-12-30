import { parseDiff, renderMarkdown } from '../src/core.js';
const input = document.getElementById('input'), output = document.getElementById('output');
let last = null;
function render() { last = parseDiff(input.value || ''); output.textContent = renderMarkdown(last); }
input.addEventListener('input', render);
document.getElementById('clearBtn').onclick = () => { input.value = ''; render(); };
document.getElementById('exampleBtn').onclick = () => { input.value = "diff --git a/api/auth.js b/api/auth.js\n--- a/api/auth.js\n+++ b/api/auth.js\n@@ -10,2 +10,4 @@\n-const token = \"old\";\n+const token = process.env.TOKEN;\n+console.log(token);"; render(); };
document.getElementById('loadBtn').onclick = () => document.getElementById('fileInput').click();
document.getElementById('fileInput').onchange = async e => { input.value = await e.target.files[0].text(); render(); };
document.getElementById('formatBtn').onclick = async () => { await navigator.clipboard.writeText(renderMarkdown(last)); };
document.getElementById('downloadBtn').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(last, null, 2)], { type: 'application/json' }));
  a.download = 'diff-pulse.json'; a.click();
};
