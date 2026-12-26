"""Пересобирает sw.js: список кода и материалов для офлайн-кэша. Запуск: python tools/gensw.py"""
import os, json
core = ['./', './index.html', './manifest.webmanifest']
for d, ext in [('css', '.css'), ('js', '.js'), ('js/lib', '.js'), ('js/sections', '.js')]:
    core += ['./' + d + '/' + f for f in sorted(os.listdir(d)) if f.endswith(ext)]
for d in ['fonts', 'icons']:
    core += ['./' + d + '/' + f for f in sorted(os.listdir(d))]
assets = []
for d in ['assets/3d', 'assets/sfx', 'assets/snaps', 'assets/voice']:
    for dp, _, fs in os.walk(d):
        # в папке с index.json берём только то, на что он ссылается (старые записи и снимки не нужны)
        if 'index.json' in fs: fs = ['index.json'] + sorted(set(json.load(open(os.path.join(dp, 'index.json'), encoding='utf-8')).values()) & set(fs))
        assets += ['./' + os.path.join(dp, f).replace('\\', '/') for f in fs if f.lower().endswith(('.glb', '.gltf', '.bin', '.png', '.webp', '.ogg', '.json', '.mp3'))]
assets.sort()
src = open('sw.js', encoding='utf-8').read()
head, rest = src.split('const CORE = ', 1)
tail = rest.split('self.addEventListener', 1)[1]
ver = int(head.split("traktorenok-v")[1].split("'")[0])
head = head.replace(f"traktorenok-v{ver}'", f"traktorenok-v{ver + 1}'")
out = head + 'const CORE = ' + json.dumps(core, indent=1) + ';\n/* 3D-модели, звуки и голос ведущего: тоже заранее, чтобы офлайн всё было на месте */\nconst ASSETS = ' + json.dumps(assets, indent=0) + ';\n\nself.addEventListener' + tail
open('sw.js', 'w', encoding='utf-8').write(out)
print(len(core), len(assets), 'v' + str(ver + 1))
