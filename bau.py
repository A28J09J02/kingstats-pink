# Baut index.html aus src/: python3 bau.py
import pathlib,datetime
H=pathlib.Path(__file__).parent;q=lambda n:(H/"src"/n).read_text()
v=datetime.datetime.now().strftime("%d.%m.%Y, %H:%M")
js="\n".join(q(n) for n in["kern.js","figur.js","speicher.js","health.js","koerper.js","lernen.js","wetter.js","suche.js","scan.js","rand.js","melden.js"])
o=f"""<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>KingStats Pink</title>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="KingStats"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#0e0f11"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; connect-src 'self' https://api.github.com https://world.openfoodfacts.org https://search.openfoodfacts.org https://api.open-meteo.com https://geocoding-api.open-meteo.com; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; media-src 'self' blob: mediastream:; object-src 'none'; base-uri 'none'; form-action 'none'">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<style>{q('figur.css')}{q('app.css')}</style></head><body><div id="page">
<div id="phone"><main id="main"></main><nav id="tabs" aria-label="Bereiche"></nav><div id="bote"></div><div id="dim"></div><section id="sheet" role="dialog" aria-label="Fenster"></section><div id="toast"></div><div id="feier" aria-hidden="true"></div><div id="jubel"></div><div id="lade"></div></div></div>
<script>const VERSION="{v}";
{js}</script><script>{q('app.js')}</script></body></html>"""
(H/"version.txt").write_text(v);(H/"index.html").write_text(o);print(len(o))
