#!/usr/bin/env python3
# sanitize_fragments.py -- make the generated Java fragments LaTeX-safe, exhaustively.
# Usage: python sanitize_fragments.py [--apply]
#
# Handles, outside verbatim blocks and outside \verb|..| / \mintinline{..}{..}:
#   bare _ % & # $ ^ ~      -> escaped / replaced
#   **markdown bold**       -> \textbf{...}
#   \Foo  (unknown command) -> reported, e.g. \import from the file name !\import.js
# Reports how many lines it inspected, and re-scans after applying.
import re, sys, io, os

ROOT = r'G:\Desktop\Industrial Genesis\.tmp-tools'
FILES = ['java-part.tex', 'java-used-part.tex']
APPLY = '--apply' in sys.argv

# commands that legitimately appear in these fragments / the document preamble
KNOWN = set('''chapter section subsection subsubsection part textbf textit emph texttt verb mintinline
begin end item enumerate itemize caption hline endfirsthead endhead endfoot endlastfoot longtable
scriptsize setlength LTleft LTright heiti large linewidth bigskip smallskip medskip par newline
includegraphics label ref cite url href minted inputminted verbatim textbackslash textasciicircum
textasciitilde textless textgreater quad qquad hspace vspace centered center flushleft hfill
frac textrm textsf textsc underline footnote marginnote todo package documentclass usepackage
renewcommand newcommand definecolor usemintedstyle setminted geometry frontmatter mainmatter
backmatter appendix maketitle tableofcontents toprule midrule bottomrule multicolumn multirow
tabitem rowcolor cellcolor vbox hbox noindent indent itemsep parsep topsep arraystretch
'''.split())

SEG = re.compile(r'(\\verb\|[^|]*\||\\mintinline\{[^}]*\}\{[^}]*\})')


def scan(lines, report_unknown=True):
    in_v = False
    inspected = 0
    res = dict(underscore=0, percent=0, amp=0, hash=0, dollar=0, caret=0, tilde=0, bold=0,
               unknown_cmd=0, samples=[])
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
        parts = SEG.split(line)
        for i in range(0, len(parts), 2):
            s = parts[i]
            # ignore already-escaped forms
            s = s.replace('\\_', '').replace('\\%', '').replace('\\&', '').replace('\\#', '').replace('\\$', '')
            if '_' in s:
                res['underscore'] += 1
                if len(res['samples']) < 12:
                    res['samples'].append('L%d underscore: %s' % (idx + 1, s[:100]))
            if '%' in s:
                res['percent'] += 1
                if len(res['samples']) < 16:
                    res['samples'].append('L%d percent: %s' % (idx + 1, s[:100]))
            if '&' in s:
                res['amp'] += 1
            if '#' in s:
                res['hash'] += 1
            if '$' in s:
                res['dollar'] += 1
            if '^' in s:
                res['caret'] += 1
            if '~' in s:
                res['tilde'] += 1
            if report_unknown:
                for m in re.finditer(r'\\([A-Za-z]+)', s):
                    if m.group(1) not in KNOWN:
                        res['unknown_cmd'] += 1
                        if len(res['samples']) < 24:
                            res['samples'].append('L%d unknown-cmd \\%s: %s' % (idx + 1, m.group(1), s[:100]))
        if '**' in line:
            res['bold'] += 1
    res['inspected'] = inspected
    return res


def escape_segment(s, n):
    """escape LaTeX text-mode specials in one text segment (never the table & separator)"""
    if not s:
        return s
    orig = s
    s = re.sub(r'(?<!\\)_', r'\\_', s)
    s = re.sub(r'(?<!\\)%', r'\\%', s)
    s = re.sub(r'(?<!\\)#', r'\\#', s)
    s = re.sub(r'(?<!\\)\$', r'\\$', s)
    s = s.replace('^', '\\textasciicircum{}').replace('~', '\\textasciitilde{}')
    for k, ch in (('underscore', '_'), ('percent', '%'), ('hash', '#'),
                  ('dollar', '$'), ('caret', '^'), ('tilde', '~')):
        if ch in orig:
            n[k] = n.get(k, 0) + orig.count(ch)
    return s


def fix(lines):
    in_v = False
    n = dict(underscore=0, percent=0, amp=0, hash=0, dollar=0, caret=0, tilde=0, bold=0, import_fn=0)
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
        # 0. the file name !\import.js produces an undefined \import
        if '!\\import.js' in line:
            line = line.replace('!\\import.js', '\\verb|!\\import.js|')
            n['import_fn'] += 1
        # 1. markdown bold -> \textbf
        if '**' in line and line.count('**') >= 2:
            line = re.sub(r'\*\*([^*]+)\*\*', r'\\textbf{\1}', line)
            n['bold'] += 1
        # 2. escape specials outside \verb / \mintinline.
        #    IMPORTANT: in a table row the first " & " is the column separator -- never escape it.
        row = re.match(r'^(\\verb\|[^|]*\|) & (.*)\\\\$', line)
        if row:
            prefix, desc = row.group(1), row.group(2)
            suffix = '\\\\'
            segs = [desc]
            fixed = []
            for s in segs:
                fixed.append(escape_segment(s, n))
            line = prefix + ' & ' + ''.join(fixed) + suffix
        else:
            if '&' in line:
                n['amp_outside_row'] = n.get('amp_outside_row', 0) + 1
            parts = SEG.split(line)
            for i in range(0, len(parts), 2):
                parts[i] = escape_segment(parts[i], n)
            line = ''.join(parts)
        lines[idx] = line
    return n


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
    print('BEFORE inspected=%d  _=%d %%=%d &=%d #=%d $=%d ^=%d ~=%d bold=%d unknowncmd=%d'
          % (before['inspected'], before['underscore'], before['percent'], before['amp'],
             before['hash'], before['dollar'], before['caret'], before['tilde'],
             before['bold'], before['unknown_cmd']))
    for s in before['samples'][:14]:
        print('   ', s)

    if APPLY:
        c = fix(lines)
        print('FIXED %s' % c)
        after = scan(lines)
        print('AFTER  inspected=%d  _=%d %%=%d &=%d #=%d $=%d ^=%d ~=%d bold=%d unknowncmd=%d'
              % (after['inspected'], after['underscore'], after['percent'], after['amp'],
                 after['hash'], after['dollar'], after['caret'], after['tilde'],
                 after['bold'], after['unknown_cmd']))
        for s in after['samples'][:14]:
            print('   RESIDUAL', s)
        with io.open(path, 'w', encoding='utf-8', newline='') as fh:
            fh.write('\r\n'.join(lines))
        print('WROTE %s' % path)
    print()
