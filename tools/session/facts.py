"""SessionStart hook: print a few script-written facts so a fresh session starts oriented."""
import os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def git(*a):
    try:
        return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True, timeout=10).stdout.strip()
    except Exception:
        return ''


print('== Stage session facts ==')
print('branch:', git('rev-parse', '--abbrev-ref', 'HEAD'), '| ahead/behind origin:',
      git('rev-list', '--left-right', '--count', 'HEAD...@{u}').replace('\t', '/') or 'n/a')
dirty = [l for l in git('status', '--porcelain').splitlines() if l]
print('uncommitted files:', len(dirty))
print('last commits:')
for l in git('log', '--oneline', '-5').splitlines():
    print('  ' + l)
log = os.path.join(ROOT, '.claude', 'state', 'last_run.log')
if os.path.exists(log):
    with open(log, encoding='utf-8', errors='replace') as f:
        last = [l for l in f.read().splitlines() if l.strip()][-1:] or ['(empty)']
    print('last quiet run ended with:', last[0][:160])
h = os.path.join(ROOT, 'notes', 'status', 'handoff.md')
if os.path.exists(h):
    with open(h, encoding='utf-8') as f:
        head = f.read().splitlines()[:12]
    print('handoff (notes/status/handoff.md, first lines):')
    for l in head:
        print('  ' + l)
