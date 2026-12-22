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

# The four supporting/legal routes are intentionally outside the SEO sitemap.
legal_routes = (
    ('/contact', '/de/kontakt', '/es/contacto', '/fr/contact', '/pt/contato'),
    ('/terms', '/de/nutzungsbedingungen', '/es/terminos', '/fr/conditions-utilisation', '/pt/termos'),
    ('/impressum', '/de/impressum', '/es/aviso-legal', '/fr/mentions-legales', '/pt/aviso-legal'),
    ('/privacy', '/de/datenschutz', '/es/privacidad', '/fr/confidentialite', '/pt/privacidade'),
)
scheme = 'https://cclock.eu'
legal = {scheme + route: (scheme + variants[0], lang)
         for variants in legal_routes for lang, route in zip(languages, variants)}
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

def semantic_links(url, elements, include_legal=False):
    result = []
    for a in elements:
        dest, fragment = resolve(url, a.get('href'))
        if dest in groups:
            result.append((groups[dest]['en'], fragment))
        elif include_legal and dest in legal:
            result.append((legal[dest][0], fragment))
    return result

menu = [('https://cclock.eu/timer', ''),
        ('https://cclock.eu/classroom-timer', ''),
        ('https://cclock.eu/timer-with-music', ''),
        ('https://cclock.eu/timer', 'preset-timers'),
        ('https://cclock.eu/time-calculator', '')]
footer = [(scheme + route, '') for route in ('/guides', '/about', '/contact', '/terms', '/impressum', '/privacy')]
non_tool = {scheme + route for route in ('/about', '/guides', '/pomodoro-technique',
    '/classroom-timer-guide', '/timer-stopwatch-alarm', '/study-routine',
    '/how-online-timers-work', '/time-zone-guide')}
for url, doc in docs.items():
    path = page_path(url)
    lang = doc.get('lang')
    switches = doc.xpath('//details[contains(concat(" ",normalize-space(@class)," ")," locale-switch ")]')
    check(len(switches) == 1, f'{path}: missing or duplicate language selector')
    if switches:
        actual = [(a.get('hreflang'), resolve(url, a.get('href')))
                  for a in switches[0].xpath('.//a[@href]')]
        expected = [(l, (groups[url][l], '')) for l in languages]
        check(actual == expected, f'{path}: incorrect language selector links or order')
    footers = doc.xpath('//footer')
    check(len(footers) == 1 and semantic_links(url, footers[0].xpath('.//a[@href]'), True) == footer,
          f'{path}: inconsistent footer links or order')
    for a in doc.xpath('//a[@href]'):
        dest, fragment = resolve(url, a.get('href'))
        in_switch = bool(a.xpath('ancestor::details[contains(concat(" ",normalize-space(@class)," ")," locale-switch ")]'))
        if not in_switch and dest in legal:
            check(legal[dest][1] == lang and a.get('hreflang') in (None, lang),
                  f'{path}: wrong-language legal link or hreflang {dest}')
        if not in_switch and dest in docs:
            check(docs[dest].get('lang') == lang, f'{path}: wrong-language navigation link {dest}')
        if urlsplit(dest).hostname == 'cclock.eu':
            route = unquote(urlsplit(dest).path).lstrip('/')
            candidates = [root / route, root / (route + '.html'), root / route / 'index.html']
            check(any(x.is_file() for x in candidates), f'{path}: missing local link target {dest}')
        if dest in docs:
            target = docs[dest]
            if fragment:
                check(bool(target.xpath('//*[@id=$id or @name=$id]', id=fragment)), f'{path}: missing anchor {dest}#{fragment}')
            if a.xpath('ancestor::main') and not a.get('hreflang'):
                check(target.get('lang') == lang, f'{path}: wrong-language link {dest}')
    panels = doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," timer-options ")]')
    check(bool(panels) == (groups[url]['en'] not in non_tool), f'{path}: missing or unexpected timer menu')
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
        for region in ('//header//a[@href]', '//nav//a[@href]'):
            def nav_links(d):
                return [a for a in d.xpath(region) if not a.xpath('ancestor::details[contains(concat(" ",normalize-space(@class)," ")," locale-switch ")]')]
            check(semantic_links(url, nav_links(doc), True) == semantic_links(other, nav_links(docs[other]), True),
                  f'{other}: navigation links or order differ from EN')
        check(structure(doc) == structure(docs[other]), f'{other}: content structure differs from EN')
        check(semantic_links(url, doc.xpath('//main//a[@href]')) ==
              semantic_links(other, docs[other].xpath('//main//a[@href]')),
              f'{other}: content links or their order differ from EN')
if errors:
    print('\n'.join(errors), file=sys.stderr)
    sys.exit(1)
print(f'PASS: {len(docs)} pages, {sum(d.get("lang") == "en" for d in docs.values())} page groups; metadata, structure, internal links, language selectors, navigation, footers and dropdowns match.')
