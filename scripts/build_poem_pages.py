#!/usr/bin/env python3
"""Generate individual SEO-friendly HTML pages for each Siyahi poem,
plus a sitemap covering every page. Run from repo root:  python scripts/build_poem_pages.py
Reads js/poems-data.js; writes poems/poem-<n>.html and sitemap.xml."""
import re, json, os, html, datetime, glob

ROOT = os.getcwd()
BASE = "https://saumitraphatak.github.io/siyahi-poetry"
CW   = "https://saumitraphatak.github.io/curious-writings/"
TODAY = datetime.date.today().isoformat()
GA = """  <!-- Google tag (gtag.js) — GA4 -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-WF3JRW8YEQ"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-WF3JRW8YEQ');
  </script>"""
LANG = {"marathi": "mr", "hindi": "hi", "english": "en"}
SAMEAS = [
    "https://www.curious96.com",
    "https://github.com/saumitraphatak",
    "https://www.instagram.com/curious_poem/",
    CW,
]

def load_poems():
    t = open("js/poems-data.js", encoding="utf-8").read()
    m = re.search(r'window\.SIYAHI_DATA\s*=\s*(\{.*\});?\s*$', t, re.S)
    return json.loads(m.group(1))["poems"]

def load_audio():
    try:
        return json.load(open("assets/audio/poems/manifest.json", encoding="utf-8"))
    except Exception:
        return {}

AUDIO = None

def desc_from(meaning, title, subtitle):
    base = (meaning or "").strip() or f"{title} — a poem from Siyahi by Saumitra S. Phatak."
    base = re.sub(r"\s+", " ", base)
    if len(base) > 155:
        base = base[:152].rsplit(" ", 1)[0] + "…"
    return base

def page(poem, prev, nxt):
    num = poem["number"]; pid = poem["id"]
    title = poem["title"]; subtitle = poem.get("subtitle", "")
    langs = poem.get("languages", [])
    theme = poem.get("theme", {})
    meaning = poem.get("meaning", "")
    content = poem.get("contentHtml", "")
    content = re.sub(r'<div class="poem-meaning">.*?</div>', "", content, flags=re.S)
    url = f"{BASE}/poems/{pid}.html"
    langattr = LANG.get(langs[0], "en") if len(langs) == 1 else "en"
    desc = desc_from(meaning, title, subtitle)
    e = html.escape
    _a = (AUDIO or {}).get(pid, {})
    _voice = _a.get("voice", "")
    voice_bit = f' <span class="pp-audio-voice">· Read by {e(_voice)}</span>' if _voice else ""
    # Only poems with a recording in the audio manifest get a player (new poems have none yet).
    audio_block = (
        f'''<div class="pp-audio">
        <span class="pp-audio-label">🎧 Listen to this poem{voice_bit}</span>
        <audio controls preload="none" src="../assets/audio/poems/poem-{num}.mp3"></audio>
        <a class="pp-audio-all" href="../book.html#listen">▶ Or play the whole collection as one audiobook</a>
      </div>'''
        if pid in (AUDIO or {}) else ""
    )
    lang_tags = " ".join(f'<span class="pp-lang">{e(l.title())}</span>' for l in langs)
    jsonld = json.dumps({
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "name": title,
        "headline": title,
        "alternativeHeadline": subtitle,
        "genre": "Poetry",
        "inLanguage": [LANG.get(l, l) for l in langs],
        "url": url,
        "description": desc,
        "keywords": theme.get("label", ""),
        "author": {"@type": "Person", "name": "Saumitra S. Phatak",
                   "url": "https://www.curious96.com", "sameAs": SAMEAS},
        "isPartOf": {"@type": "CollectionPage", "name": "Siyahi", "url": BASE + "/"},
    }, ensure_ascii=False)
    prev_html = f'<a class="pp-prev" href="{prev["id"]}.html">← {e(prev["title"])}</a>' if prev else "<span></span>"
    next_html = f'<a class="pp-next" href="{nxt["id"]}.html">{e(nxt["title"])} →</a>' if nxt else "<span></span>"
    meaning_block = f'<section class="pp-meaning"><h2>In other words</h2><p>{e(meaning)}</p></section>' if meaning else ""
    return f'''<!doctype html>
<html lang="{langattr}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
{GA}
  <title>{e(title)} — Siyahi | Poems by Saumitra S. Phatak</title>
  <meta name="description" content="{e(desc)}">
  <meta name="author" content="Saumitra S. Phatak">
  <meta name="theme-color" content="#18242d">
  <link rel="canonical" href="{url}">
  <link rel="manifest" href="../manifest.webmanifest">
  <link rel="icon" type="image/png" sizes="32x32" href="../assets/app/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/app/apple-touch-icon.png">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="Siyahi">
  <meta name="apple-mobile-web-app-status-bar-style" content="black">
  <script src="../js/pwa.js" defer></script>
  <meta property="og:type" content="article">
  <meta property="og:title" content="{e(title)} — Siyahi">
  <meta property="og:description" content="{e(desc)}">
  <meta property="og:url" content="{url}">
  <meta property="og:site_name" content="Siyahi">
  <meta property="og:image" content="{BASE}/assets/siyahi-cover.png">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">{jsonld}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Noto+Serif+Devanagari:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/styles.css">
</head>
<body class="pp-body">
  <header class="site-header">
    <a class="brand" href="../index.html" aria-label="Siyahi home"><span class="brand-mark" aria-hidden="true">सि</span><span>Siyahi</span></a>
    <nav class="header-actions" aria-label="Primary navigation">
      <a href="../index.html">All poems</a>
      <a href="../book.html">Book</a>
    </nav>
  </header>
  <main class="pp-main">
    <article class="pp-poem">
      <p class="pp-eyebrow"><a href="../index.html">{e(theme.get("label","Siyahi"))}</a> · Poem {num}</p>
      <h1 class="pp-title">{e(title)}</h1>
      {f'<p class="pp-subtitle">{e(subtitle)}</p>' if subtitle else ''}
      <div class="pp-langs">{lang_tags}</div>
      {content}
      {audio_block}
      {meaning_block}
      <p class="pp-cta"><a href="../index.html#{pid}">Read in the full collection →</a></p>
      <nav class="pp-nav">{prev_html}{next_html}</nav>
    </article>
  </main>
  <footer class="site-footer">
    <p><strong>Siyahi</strong> by Saumitra S. Phatak · <a href="../index.html">All poems</a></p>
    <p>Also by the author: <a href="{CW}">Curious Writings — personal essays &amp; a memoir</a></p>
  </footer>
</body>
</html>
'''

def main():
    global AUDIO
    AUDIO = load_audio()
    poems = sorted(load_poems(), key=lambda p: p["number"])
    os.makedirs("poems", exist_ok=True)
    for i, p in enumerate(poems):
        prev = poems[i-1] if i > 0 else None
        nxt = poems[i+1] if i < len(poems)-1 else None
        open(f"poems/{p['id']}.html", "w", encoding="utf-8").write(page(p, prev, nxt))
    print(f"wrote {len(poems)} poem pages")

    # Sitemap: homepage, book, stories, poems
    urls = [(BASE + "/", "1.0"), (BASE + "/book.html", "0.8"),
            (BASE + "/stories/index.html", "0.6"), (BASE + "/app.html", "0.4")]
    for s in sorted(glob.glob("stories/*.html")):
        if os.path.basename(s) != "index.html":
            urls.append((f"{BASE}/{s}", "0.5"))
    for p in poems:
        urls.append((f"{BASE}/poems/{p['id']}.html", "0.7"))
    body = "\n".join(
        f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>'
        for u, pr in urls)
    open("sitemap.xml", "w", encoding="utf-8").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemap.org/schemas/sitemap/0.9">\n'.replace("sitemap.org","sitemaps.org")
        + body + "\n</urlset>\n")
    print(f"sitemap: {len(urls)} urls")

    # Phone app: give the service worker a new BUILD id whenever content changes,
    # so installed copies fetch the new poems for offline reading.
    if os.path.exists("sw.js"):
        import hashlib, re as _re
        h = hashlib.sha1(open("js/poems-data.js", "rb").read())
        for p in poems:
            h.update(open(f"poems/{p['id']}.html", "rb").read())
        build = h.hexdigest()[:10]
        sw = open("sw.js", encoding="utf-8").read()
        sw2 = _re.sub(r"const BUILD = '[^']*';", f"const BUILD = '{build}';", sw, count=1)
        if sw2 != sw:
            open("sw.js", "w", encoding="utf-8").write(sw2)
        print(f"sw.js build: {build}")

if __name__ == "__main__":
    main()
