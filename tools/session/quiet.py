"""Run a command quietly: print only failures and a summary, keep the full log.

Usage: python tools/session/quiet.py -- <cmd> [args...]
Full output goes to .claude/state/last_run.log. Exit code is the command's.
"""
import os, re, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LOG = os.path.join(ROOT, '.claude', 'state', 'last_run.log')
BAD = re.compile(r'\b(FAIL|FAILED|Error|ERROR|Traceback|exception|not found|failure)', re.I)
SUMMARY = re.compile(r'(\d+ failure|\bpassed\b|\bfailed\b|built|exit)', re.I)


def main():
    for s in (sys.stdout, sys.stderr):  # Windows consoles default to cp1252
        try:
            s.reconfigure(encoding='utf-8', errors='replace')
        except (AttributeError, ValueError):
            pass
    argv = sys.argv[1:]
    if argv and argv[0] == '--':
        argv = argv[1:]
    if not argv:
        print(__doc__.strip()); return 2
    os.makedirs(os.path.dirname(LOG), exist_ok=True)
    t0 = time.time()
    shell = os.name == 'nt'  # lets npm/npx resolve on Windows
    cmd = subprocess.list2cmdline(argv) if shell else argv
    env = dict(os.environ, PYTHONIOENCODING='utf-8', PYTHONUTF8='1')  # child Pythons write UTF-8 into the pipe
    p = subprocess.run(cmd, cwd=ROOT, shell=shell, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env=env)
    out = p.stdout.decode('utf-8', 'replace')
    with open(LOG, 'w', encoding='utf-8') as f:
        f.write(out)
    lines = out.splitlines()
    bad = [l for l in lines if BAD.search(l) and not l.startswith('PASS ') and not re.search(r'\b0 failure', l)]
    tail = [l for l in lines[-15:] if SUMMARY.search(l)]
    passes = sum(1 for l in lines if l.startswith('PASS '))
    for l in bad[:40]:
        print(l)
    if len(bad) > 40:
        print(f'... {len(bad) - 40} more problem lines')
    for l in tail[-3:]:
        if l not in bad:
            print(l)
    if passes:
        print(f'{passes} PASS lines')
    print(f'exit {p.returncode} in {time.time() - t0:.0f}s; {len(lines)} lines in .claude/state/last_run.log')
    return p.returncode


if __name__ == '__main__':
    sys.exit(main())
