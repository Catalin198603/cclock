"""Check cClock's static localized page parity. Run: pip install lxml; python scripts/check_i18n.py."""
from collections import Counter
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree as ET
import sys
from lxml import html

root = Path(__file__).resolve().parents[1]
languages = ('en', 'de', 'es', 'fr', 'pt')
ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9',
      'x': 'http://www.w3.org/1999/xhtml'}
sitemap = ET.parse(root / 'sitemap-v2.xml')
groups = {e.find('s:loc', ns).text: {
    a.get('hreflang'): a.get('href') for a in e.findall('x:link', ns)}
    for e in sitemap.findall('s:url', ns)}

def page_path(url):
    p = unquote(urlsplit(url).path).lstrip('/')
    return p + 'index.html' if not p or p.endswith('/') else p + '.html'

def resolve(url, href):
    p = urlsplit(urljoin(url, href))
    return p._replace(query='', fragment='').geturl(), unquote(p.fragment)

errors = []
def check(condition, message):
    if not condition:
        errors.append(message)

docs = {}
for url, alternates in groups.items():
    path = page_path(url)
    try:
        docs[url] = html.fromstring((root / path).read_text(encoding='utf-8'))
    except (OSError, ValueError) as exc:
        errors.append(f'{path}: {exc}')
        continue
    doc = docs[url]
    lang = doc.get('lang')
    check(lang in languages and alternates.get(lang) == url, f'{path}: incorrect language')
    check(set(alternates) == set(languages) | {'x-default'}, f'{path}: missing language variants')
    check(alternates.get('x-default') == alternates.get('en'), f'{path}: incorrect x-default')
    check(all(groups.get(v) == alternates for v in alternates.values()), f'{path}: asymmetric sitemap')
    check(doc.xpath('//link[@rel="canonical"]/@href') == [url], f'{path}: canonical')
    check({a.get('hreflang'): a.get('href') for a in doc.xpath('//link[@rel="alternate"][@hreflang]')} == alternates,
          f'{path}: inconsistent hreflang')
    check(len(doc.xpath('//h1')) == len(doc.xpath('//title')) == 1, f'{path}: duplicate/missing h1 or title')
    check(bool(doc.xpath('//meta[@name="description"]/@content')), f'{path}: missing description')
    check(not any('noindex' in a.lower() for a in doc.xpath('//meta[@name="robots"]/@content')), f'{path}: noindex')
    ids = doc.xpath('//*[@id]/@id')
    check(len(ids) == len(set(ids)), f'{path}: duplicate ids')

def semantic_links(url, elements):
    result = []
    for a in elements:
        dest, fragment = resolve(url, a.get('href'))
        if dest in groups:
            result.append((groups[dest]['en'], fragment))
    return result

menu = [('https://cclock.eu/timer', ''),
        ('https://cclock.eu/classroom-timer', ''),
        ('https://cclock.eu/timer-with-music', ''),
        ('https://cclock.eu/timer', 'preset-timers'),
        ('https://cclock.eu/time-calculator', '')]
for url, doc in docs.items():
    path = page_path(url)
    lang = doc.get('lang')
    for a in doc.xpath('//a[@href]'):
        dest, fragment = resolve(url, a.get('href'))
        if dest in docs:
            target = docs[dest]
            if fragment:
                check(bool(target.xpath('//*[@id=$id or @name=$id]', id=fragment)), f'{path}: missing anchor {dest}#{fragment}')
            if a.xpath('ancestor::main') and not a.get('hreflang'):
                check(target.get('lang') == lang, f'{path}: wrong-language link {dest}')
    panels = doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," timer-options ")]')
    if panels:
        check(len(panels) == 1 and semantic_links(url, panels[0].xpath('./a[@href]')) == menu,
              f'{path}: menu order or duplicate links')
        check(all(docs.get(resolve(url, a.get('href'))[0]) is not None and
                  docs[resolve(url, a.get('href'))[0]].get('lang') == lang for a in panels[0].xpath('./a[@href]')),
              f'{path}: menu language')
    for element in doc.xpath('//main//p|//main//li|//main//h2|//main//h3'):
        check('?.' not in ' '.join(element.text_content().split()), f'{path}: duplicate question punctuation')

def structure(doc):
    return Counter(e.tag for e in doc.xpath('//main//h1|//main//h2|//main//h3|//main//h4|//main//p|//main//li'))
for url, doc in docs.items():
    if doc.get('lang') != 'en':
        continue
    for lang in languages[1:]:
        other = groups[url].get(lang)
        if other not in docs:
            errors.append(f'{url}: missing {lang} page')
            continue
        check(structure(doc) == structure(docs[other]), f'{other}: content structure differs from EN')
        check(semantic_links(url, doc.xpath('//main//a[@href]')) ==
              semantic_links(other, docs[other].xpath('//main//a[@href]')),
              f'{other}: content links or their order differ from EN')
if errors:
    print('\n'.join(errors), file=sys.stderr)
    sys.exit(1)
print(f'PASS: {len(docs)} pages, {sum(d.get("lang") == "en" for d in docs.values())} page groups; metadata, structure, internal links and dropdowns match.')
