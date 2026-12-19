#!/usr/bin/env python3
"""Build Terrasaura into its playable page, ready for GitHub Pages.

src/index.html is the page itself. Every line of the form
    <!--@include some/file-->
(the whole line, including its line break) is replaced by that file's contents,
with source line endings normalized to LF across platforms.

It also writes sw.js (the service worker that makes the game installable and
playable offline) from src/sw.js, filled in with the list of files the game
loads and a hash of all of them, so every change to the game is a new version.

    python build.py                    -> index.html and sw.js next to this script
    python build.py out.html           -> out.html (and sw.js beside it)
    python build.py --check old.html   -> build, then say whether it matches old.html byte for byte
"""
import hashlib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
INCLUDE = re.compile(r'<!--@include ([^\s>]+)-->\n')

# the files the page loads at run time (folder, file endings). Anything else in these folders is left out.
GAME_FILES = [
    ('img', ('.webp', '.png')),
    ('video', ('.mp4',)),
    ('icons', ('.png',)),
    ('sfx/a', ('.mp4',)),
    ('sfx/m', ('.mp4',)),
    ('sfx/n', ('.mp4',)),
    ('sfx/u', ('.mp4',)),
    ('sfx/v', ('.mp4',)),
]


def read(path):
    with open(path, encoding='utf-8', newline=None) as f:
        return f.read()


def build():
    page = read(os.path.join(SRC, 'index.html'))
    missing = [m.group(1) for m in INCLUDE.finditer(page) if not os.path.isfile(os.path.join(SRC, m.group(1)))]
    if missing:
        sys.exit('missing source files: ' + ', '.join(missing))
    return INCLUDE.sub(lambda m: read(os.path.join(SRC, m.group(1))), page)


def game_files(base):
    out = []
    for folder, ends in GAME_FILES:
        d = os.path.join(base, folder)
        if not os.path.isdir(d):
            print(f'note: no {folder}/ folder next to the page')
            continue
        for name in sorted(os.listdir(d)):
            if name.lower().endswith(ends) and os.path.isfile(os.path.join(d, name)):
                out.append(folder + '/' + name)
    return out


def write_sw(base, html):
    files = game_files(base) + ['manifest.webmanifest']
    h = hashlib.sha256(html.encode('utf-8'))
    for p in files:
        full = os.path.join(base, p)
        if os.path.isfile(full):
            with open(full, 'rb') as f:
                h.update(p.encode('utf-8'))
                h.update(hashlib.sha256(f.read()).digest())
    version = h.hexdigest()[:12]
    sw = read(os.path.join(SRC, 'sw.js'))
    sw = sw.replace("'__VERSION__'", repr(version)).replace('__ASSETS__', json.dumps(files))
    with open(os.path.join(base, 'sw.js'), 'w', encoding='utf-8', newline='') as f:
        f.write(sw)
    return version, len(files)


def main(argv):
    check = None
    if argv and argv[0] == '--check':
        check = argv[1]
        argv = argv[2:]
    out = argv[0] if argv else os.path.join(ROOT, 'index.html')
    html = build()
    with open(out, 'w', encoding='utf-8', newline='') as f:
        f.write(html)
    print(f'built {out} ({len(html.encode("utf-8")):,} bytes)')
    version, n = write_sw(os.path.dirname(os.path.abspath(out)), html)
    print(f'wrote sw.js: version {version}, {n} files')
    if check:
        with open(check, 'rb') as f:
            same = f.read() == html.encode('utf-8')
        print('identical to ' + check if same else 'DIFFERENT from ' + check)
        return 0 if same else 1
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
