// Runs a Python script with whatever interpreter exists: python3 (Linux/macOS) or python / py (Windows,
// where "python3" is often only the Microsoft Store alias). Usage: node tools/py.js script.py [args]
const { spawnSync } = require('child_process');
const args = process.argv.slice(2);
for (const exe of ['python3', 'python', 'py']) {
  const probe = spawnSync(exe, ['-c', 'import sys; sys.exit(0 if sys.version_info >= (3, 8) else 1)'], { stdio: 'ignore' });
  if (probe.status !== 0) continue;
  const r = spawnSync(exe, args, { stdio: 'inherit' });
  process.exit(r.status === null ? 1 : r.status);
}
console.error('Python 3.8+ not found (tried python3, python, py).');
process.exit(1);
