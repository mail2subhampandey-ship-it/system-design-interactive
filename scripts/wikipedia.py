"""Copy a Wikipedia article, word for word, into deep/ as a "go deeper" page.

python3 scripts/wikipedia.py "Domain Name System" domain-name-system "Source(s) and further reading" content-delivery-network
                             article title        parent page        heading the link goes under    next page
Needs beautifulsoup4 and pandoc. Left out: pictures, side boxes, footnote numbers and the closing lists (See also, References...).
"""
import json, os, re, subprocess, sys, urllib.parse, urllib.request
from bs4 import BeautifulSoup, Comment

title, parent, section, nxt = sys.argv[1:5]
q = urllib.parse.urlencode(dict(action='parse', page=title, prop='text|revid', format='json', formatversion=2, redirects=1))
req = urllib.request.Request('https://en.wikipedia.org/w/api.php?' + q, headers={'User-Agent': 'docs-copy/1.0'})
# Wikipedia limits how often it can be asked: set WIKI_JSON to reuse a saved API answer
d = json.load(open(os.environ['WIKI_JSON']) if os.environ.get('WIKI_JSON') else urllib.request.urlopen(req, timeout=30))['parse']
title, rev = d['title'], d['revid']
url = 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_'), safe="()_,'")
root = BeautifulSoup(d['text'], 'html.parser').find(class_='mw-parser-output')
END = {'See also', 'Notes', 'References', 'Citations', 'Sources', 'Bibliography', 'Further reading', 'External links', 'Explanatory notes', 'Notes and references'}
for h in root.select('div.mw-heading2'):
    if h.h2.get_text(strip=True) in END:
        for x in list(h.next_siblings): x.extract()
        h.decompose()
        break
for c in root.find_all(string=lambda t: isinstance(t, Comment)): c.extract()
for sel in ('style', 'script', 'link', 'meta', 'figure', 'img', '.reference', '.Inline-Template', '.mw-editsection', '.infobox', '.sidebar', '.navbox', '.toc',
            '.shortdescription', '.ambox', '.metadata', '.navbar', '.noprint', '.thumb', '.portalbox', '.mw-empty-elt', '.reflist', '.mw-references-wrap'):
    for x in root.select(sel): x.decompose()
for p in root.select('div.mw-highlight'):
    pre = BeautifulSoup('<pre></pre>', 'html.parser').pre; pre.string = p.get_text().strip('\n'); p.replace_with(pre)
for h in root.select('div.mw-heading'):
    t = h.find(re.compile('^h[1-6]$')); t.string = t.get_text(); t.attrs = {}; h.replace_with(t)
for a in root.find_all('a'):
    a.attrs = {'href': urllib.parse.urljoin(url, a['href'])} if a.get('href') else {}
    if not a.attrs or not a.get_text(strip=True): a.unwrap()
for x in root.select('.hatnote'):
    if re.search('redirects? here|other uses', x.get_text()): x.decompose()
for x in root.select('.hatnote, .templatequotecite'): x.name = 'p'
for x in root.find_all(['span', 'abbr', 'bdi', 'cite', 'small']): x.unwrap()
for x in root.find_all(True):
    if x.name != 'a': x.attrs = {k: v for k, v in x.attrs.items() if k in ('colspan', 'rowspan', 'start')}
root.smooth()
open(sys.argv[5], 'w').write(re.sub(r'\s+', '', root.get_text())) if len(sys.argv) > 5 else None
for x in root.find_all('dt'): x.name = 'strong'; x.wrap(BeautifulSoup('<dt></dt>', 'html.parser').dt)
# Markdown has no merged cells or table titles: keep those tables as HTML
tables = []
for t in root.find_all('table'):
    if t.find_parent('table') or not (t.caption or t.find(colspan=True) or t.find(rowspan=True)): continue
    tables.append(re.sub(r'\s*\n\s*', ' ', str(t)))
    p = BeautifulSoup('<p></p>', 'html.parser').p; p.string = f'TABLE{len(tables) - 1}HERE'; t.replace_with(p)
html = re.sub(r'</?div>', '', root.decode_contents())
md = subprocess.run(['pandoc', '-f', 'html', '-t', 'gfm', '--wrap=none'], input=html, text=True, capture_output=True, check=True).stdout.strip()
md = re.sub(r'TABLE(\d+)HERE', lambda m: '<div class="wide">' + tables[int(m[1])] + '</div>', md)
slug = 'wikipedia-' + re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
old = f'https://en.wikipedia.org/w/index.php?title={urllib.parse.quote(title.replace(" ", "_"))}&oldid={rev}'
open(f'deep/{slug}.md', 'w').write(f'''---
title: "{title}: the Wikipedia article"
parent: {parent}
section: {section}
next: {nxt}
label: Go deeper: read the full Wikipedia article
instead: opening Wikipedia
menu: Wikipedia article
author: Wikipedia contributors
source: {old}
license: CC BY-SA 4.0
licenseUrl: https://creativecommons.org/licenses/by-sa/4.0/
changes: Text unchanged; pictures, side boxes, footnote numbers and the closing lists are left out.
---

{md}

For the pictures, references and latest version, see [the article on Wikipedia]({url}). Its authors are listed in [the article's history]({url}?action=history).
''')
print(slug, rev, len(md.split()), 'words')
