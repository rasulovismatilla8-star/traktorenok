"""Озвучка фраз ведущего нейроголосами Microsoft (edge-tts) -> assets/voice/<host>/*.mp3 + index.json.
В сервис отправляются только тексты фраз игры (без имён и данных ребёнка)."""
import asyncio, json, hashlib, os, sys
import edge_tts

VOICES = {'girl': ('ru-RU-SvetlanaNeural', '+6Hz'), 'boy': ('ru-RU-DmitryNeural', '+14Hz')}
phrases = json.load(open('tools/phrases.json', encoding='utf-8'))
phrases.sort(key=lambda t: (t.endswith('!') and ' ' not in t, t))   # сначала фразы, потом короткие названия и имена

async def one(sem, text, voice, pitch, path):
    if os.path.exists(path) and os.path.getsize(path) > 500: return True
    async with sem:
        for _ in range(3):
            try:
                await edge_tts.Communicate(text, voice, rate='-6%', pitch=pitch).save(path)
                return os.path.getsize(path) > 500
            except Exception as e:
                await asyncio.sleep(2)
    return False

def index_only():
    """python tools/voicegen.py index — собрать index.json из того, что уже записано"""
    for host in VOICES:
        d = f'assets/voice/{host}'
        idx = {t: hashlib.md5(t.encode('utf-8')).hexdigest()[:12] + '.mp3' for t in phrases}
        idx = {t: f for t, f in idx.items() if os.path.exists(f'{d}/{f}') and os.path.getsize(f'{d}/{f}') > 500}
        json.dump(idx, open(f'{d}/index.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print(host, len(idx), 'of', len(phrases))

async def main():
    sem = asyncio.Semaphore(8)
    for host, (voice, pitch) in VOICES.items():
        d = f'assets/voice/{host}'; os.makedirs(d, exist_ok=True)
        idx, jobs = {}, []
        for t in phrases:
            fn = hashlib.md5(t.encode('utf-8')).hexdigest()[:12] + '.mp3'
            idx[t] = fn
            jobs.append(one(sem, t, voice, pitch, f'{d}/{fn}'))
        res = await asyncio.gather(*jobs)   # что не записалось (сервис ограничивает скорость), доберёт повторный запуск
        idx = {t: fn for (t, fn), ok in zip(idx.items(), res) if ok}
        json.dump(idx, open(f'{d}/index.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print(host, len(idx), 'of', len(phrases))

index_only() if 'index' in sys.argv else asyncio.run(main())
