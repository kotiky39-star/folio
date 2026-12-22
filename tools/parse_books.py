#!/usr/bin/env python3
"""Parse Project Gutenberg plain texts into the app's chapter JSON format."""
import json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
TEXTS = ROOT / 'tools' / 'texts'
OUT = ROOT / 'assets' / 'www' / 'books'

BOOKS = {
    'frankenstein': ('pg84.txt', re.compile(r'^(Letter|Chapter) \d+$')),
    'dracula':      ('pg345.txt', re.compile(r'^CHAPTER [IVXLC]+$')),
    'sherlock':     ('pg1661.txt', re.compile(r'^[IVX]+\. [A-Z][A-Z \u2019\'\-]+$')),
    'dorian':       ('pg174.txt', re.compile(r'^CHAPTER [IVXLC]+\.$')),
    'treasure':     ('pg120.txt', None),   # roman numeral + title line
    'gatsby':       ('pg64317.txt', None), # roman numeral alone, sequential
    'pride':        ('pg1342.txt', re.compile(r'^(?:CHAPTER|Chapter) [IVXLC]+\.?\]?$')),
}
ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV',
         'XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV','XXV','XXVI','XXVII',
         'XXVIII','XXIX','XXX','XXXI','XXXII','XXXIII','XXXIV']

def paragraphs(raw):
    m = re.search(r'\*\*\* START OF.*?\*\*\*(.*?)\*\*\* END OF', raw, re.S)
    body = m.group(1) if m else raw
    paras = []
    for chunk in re.split(r'\n\s*\n', body):
        text = ' '.join(line.strip() for line in chunk.splitlines())
        text = re.sub(r'\s+', ' ', text).strip()
        text = re.sub(r'\[Illustration[^\]]*\]', '', text).strip()
        text = text.replace('_', '')
        if text:
            paras.append(text)
    return paras

def title_case(s):
    small = {'a','an','the','of','in','on','and'}
    words = s.lower().split()
    return ' '.join(w if (w in small and i) else w.capitalize() for i, w in enumerate(words))

def parse(book_id, fname, heading_re):
    paras = paragraphs((TEXTS / fname).read_text(encoding='utf-8', errors='replace'))
    chapters, current = [], None
    expect_roman = 0
    i = 0
    while i < len(paras):
        p = paras[i]
        is_heading, title = False, None
        if heading_re and heading_re.match(p):
            is_heading = True
            if book_id == 'sherlock':
                num, rest = p.split('. ', 1)
                title = num + '. ' + title_case(rest)
            else:
                title = p
            if book_id in ('dracula', 'dorian', 'pride'):
                title = 'Chapter ' + p.split()[1].rstrip('.]')
        elif book_id == 'treasure':
            m = re.match(r'^([IVXLC]+) ([A-Z\u201c].{2,100})$', p)
            if m and m.group(1) in ROMAN:
                is_heading, title = True, f'{m.group(1)}. {m.group(2)}'
                expect_roman += 1
        elif book_id == 'gatsby' and expect_roman < 9 and p == ROMAN[expect_roman] \
                and i + 1 < len(paras) and len(paras[i+1]) > 60:
            is_heading, title = True, 'Chapter ' + p
            expect_roman += 1
        if book_id == 'treasure' and p.startswith('PART '):
            i += 1
            continue
        if is_heading:
            current = {'title': title, 'paragraphs': []}
            chapters.append(current)
        elif current is not None:
            current['paragraphs'].append(p)
        i += 1
    chapters = [c for c in chapters if c['paragraphs']]
    if book_id == 'treasure':  # source misprints XVII as XXVII
        for c in chapters:
            if c['title'].startswith('XXVII. Narrative Continued'):
                c['title'] = 'XVII.' + c['title'][6:]
    words = sum(len(p.split()) for c in chapters for p in c['paragraphs'])
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f'{book_id}.json').write_text(
        json.dumps({'id': book_id, 'chapters': chapters}, ensure_ascii=False), encoding='utf-8')
    print(book_id, 'chapters', len(chapters), 'words', words, 'minutes', round(words/170),
          '| first:', chapters[0]['title'], '| last:', chapters[-1]['title'])

if __name__ == '__main__':
    for book_id, (fname, rx) in BOOKS.items():
        parse(book_id, fname, rx)
