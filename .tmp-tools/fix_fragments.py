#!/usr/bin/env python3
# fix_fragments.py -- repair LaTeX text-mode hazards in the generated Java fragments.
# Usage: python fix_fragments.py [--apply]
#
# Fixes: (1) \verb with no delimiter -> \verb|snippet|   (2) ^ in a table's description column
#        (3) bare # in text mode -> \#
# Reports inspected-line totals and re-scans after applying, so "0 problems" can be trusted.
import re, sys, io, os

ROOT = r'G:\Desktop\Industrial Genesis\.tmp-tools'
FILES = ['java-part.tex', 'java-used-part.tex']
APPLY = '--apply' in sys.argv

CJK = r'\u3000-\u303f\u4e00-\u9fff\uff00-\uffef'
VERB_NODELIM = re.compile(r'\\verb(?![|!+@/])([ -~]+?)(?=\s*[' + CJK + r']|\s*$)')
ROW = re.compile(r'^\\verb\|[^|]*\| & (.*)\\\\$')


def strip_literal(line):
    """remove \verb|..| and \mintinline{..}{..} so their contents are not scanned as text"""
    s = re.sub(r'\\verb\|[^|]*\|', 'VERB', line)
    s = re.sub(r'\\mintinline\{[^}]*\}\{[^}]*\}', 'MINT', s)
    return s


def scan(lines):
    in_v = False
    inspected = 0
    res = dict(verb_nodelim=0, desc_caret=0, bare_hash=0, bare_dollar=0, samples=[])
    for idx, line in enumerate(lines):
        if re.match(r'^\s*\\begin\{(minted|verbatim|MintedVerbatim)\}', line):
            in_v = True
            continue
        if re.match(r'^\s*\\end\{(minted|verbatim|MintedVerbatim)\}', line):
            in_v = False
            continue
        if in_v:
            continue
        inspected += 1
        for m in VERB_NODELIM.finditer(line):
            res['verb_nodelim'] += 1
            if len(res['samples']) < 10:
                res['samples'].append('L%d verb-nodelim: %s' % (idx + 1, line[m.start():m.start() + 50]))
        m = ROW.match(line)
        if m and '^' in m.group(1):
            res['desc_caret'] += 1
            if len(res['samples']) < 14:
                res['samples'].append('L%d desc-caret: %s' % (idx + 1, m.group(1)))
        s = strip_literal(line).replace('\\$', '').replace('\\#', '')
        if '#' in s:
            res['bare_hash'] += 1
            if len(res['samples']) < 20:
                res['samples'].append('L%d bare-#: %s' % (idx + 1, s[:110]))
        if '$' in s:
            res['bare_dollar'] += 1
            if len(res['samples']) < 26:
                res['samples'].append('L%d bare-$: %s' % (idx + 1, s[:110]))
    res['inspected'] = inspected
    return res


def fix(lines):
    in_v = False
    counts = dict(repaired=0, caret=0, hash=0)
    for idx, line in enumerate(lines):
        if re.match(r'^\s*\\begin\{(minted|verbatim|MintedVerbatim)\}', line):
            in_v = True
            lines[idx] = line
            continue
        if re.match(r'^\s*\\end\{(minted|verbatim|MintedVerbatim)\}', line):
            in_v = False
            lines[idx] = line
            continue
        if in_v:
            continue
        # (1) \verb without delimiter
        while True:
            m = VERB_NODELIM.search(line)
            if not m:
                break
            snippet = m.group(1).strip()
            if not snippet:
                break
            line = line[:m.start()] + '\\verb|' + snippet + '|' + line[m.end():]
            counts['repaired'] += 1
        # (2) caret in the description column
        m = ROW.match(line)
        if m and '^' in m.group(1):
            d = m.group(1)
            d2 = d.replace('2^n', '2 的 n 次幂').replace('^', ' 的 ')
            line = line[:m.start(1)] + d2 + line[m.end(1):]
            counts['caret'] += 1
        # (3) bare # in text (only outside \verb|..| / \mintinline)
        parts = re.split(r'(\\verb\|[^|]*\||\\mintinline\{[^}]*\}\{[^}]*\})', line)
        for i in range(0, len(parts), 2):
            if '#' in parts[i] and '\\#' not in parts[i]:
                parts[i] = parts[i].replace('#', '\\#')
                counts['hash'] += 1
        line = ''.join(parts)
        lines[idx] = line
    return counts


for fname in FILES:
    path = os.path.join(ROOT, fname)
    with io.open(path, encoding='utf-8') as fh:
        raw = fh.read()
    lines = raw.split('\n')
    lines = [l[:-1] if l.endswith('\r') else l for l in lines]
    if lines and lines[-1] == '':
        lines = lines[:-1]

    print('===== %s =====' % fname)
    print('lines total=%d' % len(lines))
    before = scan(lines)
    print('BEFORE: inspected=%d verb_nodelim=%d desc_caret=%d bare_hash=%d bare_dollar=%d'
          % (before['inspected'], before['verb_nodelim'], before['desc_caret'],
             before['bare_hash'], before['bare_dollar']))
    for s in before['samples'][:6]:
        print('   ', s)

    if APPLY:
        c = fix(lines)
        print('FIXED: %s' % c)
        after = scan(lines)
        print('AFTER : inspected=%d verb_nodelim=%d desc_caret=%d bare_hash=%d bare_dollar=%d'
              % (after['inspected'], after['verb_nodelim'], after['desc_caret'],
                 after['bare_hash'], after['bare_dollar']))
        for s in after['samples'][:8]:
            print('   RESIDUAL', s)
        with io.open(path, 'w', encoding='utf-8', newline='') as fh:
            fh.write('\r\n'.join(lines))
        print('WROTE %s' % path)
    print()
