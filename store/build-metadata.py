#!/usr/bin/env python3
"""Generate the fastlane metadata tree from store/listing.md + store/screenshots.

listing.md is the tracked source of truth for every App Store field. The fastlane
metadata tree it produces lives under app/ios/App/fastlane/, which is INSIDE the
gitignored generated Capacitor tree -- so it does not survive a regeneration of
app/ios and must never be hand-edited. Edit listing.md, re-run this, and the tree
is rebuilt exactly.

    python3 store/build-metadata.py

Then, from app/ios/App:  fastlane deliver --skip_binary_upload --skip_submission
"""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'store', 'listing.md')
BASE = os.path.join(ROOT, 'app', 'ios', 'App', 'fastlane')

# App Store hard limits -- exceeding any of these is rejected at upload, not at review
LIMITS = {'name.txt': 30, 'subtitle.txt': 30, 'promotional_text.txt': 170,
          'keywords.txt': 100, 'description.txt': 4000}

SUPPORT_URL = 'https://iankainoa42.github.io/cascadeian/support.html'
PRIVACY_URL = 'https://iankainoa42.github.io/cascadeian/privacy.html'


def block(src, header, fenced=False):
    m = re.search(r'##\s*' + re.escape(header) + r'[^\n]*\n(.*?)(?=\n## |\n---|\Z)', src, re.S)
    if not m:
        return None
    body = m.group(1)
    if fenced:
        f = re.search(r'```\n(.*?)```', body, re.S)
        return f.group(1).strip() if f else None
    lines = [l for l in body.strip().splitlines() if not l.strip().startswith('>')]
    t = '\n'.join(lines).strip()
    b = re.match(r'^`([^`]+)`', t)   # single-line fields are written as `backticked` values
    return b.group(1).strip() if b else t


def main():
    src = open(SRC).read()
    meta = os.path.join(BASE, 'metadata')
    loc, rev, shots = (os.path.join(meta, 'en-US'),
                       os.path.join(meta, 'review_information'),
                       os.path.join(BASE, 'screenshots', 'en-US'))
    for d in (loc, rev, shots):
        os.makedirs(d, exist_ok=True)

    fields = {
        'name.txt': 'Hex Squad Tactics',
        'subtitle.txt': block(src, 'Subtitle (30 char max)'),
        'promotional_text.txt': block(src, 'Promotional Text (170 char max — editable anytime without review)'),
        'keywords.txt': block(src, 'Keywords (100 char max, comma-separated, no spaces)'),
        'description.txt': block(src, 'Description (4000 char max)'),
        'support_url.txt': SUPPORT_URL,
        'privacy_url.txt': PRIVACY_URL,
        'release_notes.txt': 'First release.',
    }

    bad = []
    for k, v in fields.items():
        if not v:
            bad.append(f'{k}: could not be parsed out of listing.md')
            continue
        v = v.strip()
        lim = LIMITS.get(k)
        if lim and len(v) > lim:
            bad.append(f'{k}: {len(v)} chars exceeds the App Store limit of {lim}')
        open(os.path.join(loc, k), 'w').write(v + '\n')

    notes = block(src, 'Review notes (App Review Information → Notes)', fenced=True)
    if not notes:
        bad.append('review notes: not found in listing.md')
    else:
        open(os.path.join(rev, 'notes.txt'), 'w').write(notes + '\n')
    open(os.path.join(rev, 'email_address.txt'), 'w').write('iankainoa42@gmail.com\n')
    open(os.path.join(rev, 'first_name.txt'), 'w').write('Ian\n')
    open(os.path.join(rev, 'last_name.txt'), 'w').write('Richardson\n')
    for f in ('demo_user.txt', 'demo_password.txt'):
        open(os.path.join(rev, f), 'w').write('\n')   # no login -- deliver still wants the files present

    # App-level fields. These live at metadata/ root, not under the locale dir, and until
    # 2026-08-11 this script emitted none of them -- so ASC still read copyright=nil and
    # primaryCategory=nil after a "full" regeneration, and a first submission cannot pass
    # review validation without them. Sourced from listing.md like everything else.
    for fname, header in (('copyright.txt', 'Copyright'),
                          ('primary_category.txt', 'Primary Category'),
                          ('primary_first_sub_category.txt', 'Primary Subcategory One'),
                          ('primary_second_sub_category.txt', 'Primary Subcategory Two')):
        v = block(src, header)
        if not v:
            bad.append(f'{fname}: "## {header}" not found in listing.md')
        else:
            open(os.path.join(meta, fname), 'w').write(v.strip() + '\n')

    # The App Review contact phone is the only field no automation can supply. deliver will
    # happily submit without it and ASC rejects the submission at validation, so fail here
    # -- loudly and by name -- rather than 20 minutes into an upload.
    phone = block(src, 'App Review Phone')
    if not phone or phone.strip() == 'REPLACE_WITH_YOUR_PHONE':
        bad.append('review_information/phone_number.txt: set "## App Review Phone" in '
                   'listing.md to a real number -- ASC requires it for a first submission')
    else:
        open(os.path.join(rev, 'phone_number.txt'), 'w').write(phone.strip() + '\n')

    n = 0
    for dev, pre in (('iphone-6.9', 'iPhone69'), ('ipad-13', 'iPadPro13')):
        d = os.path.join(ROOT, 'store', 'screenshots', dev)
        if not os.path.isdir(d):
            bad.append(f'screenshots/{dev}: directory missing')
            continue
        for f in sorted(os.listdir(d)):
            if f.endswith('.png'):
                shutil.copy(os.path.join(d, f), os.path.join(shots, f'{pre}-{f}'))
                n += 1
    if n == 0:
        bad.append('no screenshots copied -- Apple requires at least one per supported device family')

    for k in fields:
        p = os.path.join(loc, k)
        if os.path.exists(p):
            print(f'  {k:24} {len(open(p).read().strip()):5} chars' + (f'  (limit {LIMITS[k]})' if k in LIMITS else ''))
    print(f'  screenshots{"":14}{n:5} files')

    if bad:
        print('\nPROBLEMS:')
        for b in bad:
            print('  -', b)
        sys.exit(1)
    print('\nOK. From app/ios/App:  fastlane deliver --skip_binary_upload --skip_submission')


if __name__ == '__main__':
    main()
