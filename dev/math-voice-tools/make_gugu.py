"""구구단 2~9단 72문장을 OpenAI 음성(marin)으로 만들고, 소리 크기 맞추기·앞뒤 빈 소리 자르기 후 zip으로 묶는다."""
import json, os, pathlib, subprocess, zipfile, concurrent.futures as cf, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / 'raw', ROOT / '구구단_목소리'
D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구']
TONE = ('A gentle, soft-spoken female kindergarten teacher talking to a 7-year-old Korean boy. Warm and kind, '
        'calm medium-low pitch, not high-pitched, not squeaky. Smile in the voice. Speak Korean naturally like a '
        'native Korean teacher. This is a multiplication table chant for a child to repeat: say each word clearly '
        'and a little slowly, with a short natural pause before the answer.')

def num(n):
    t, o = divmod(n, 10)
    return (('' if t == 1 else D[t]) + '십' if t else '') + D[o]

def text(a, b):
    w = D[b]
    josa = '은' if (ord(w[-1]) - 0xAC00) % 28 else '는'
    return f'{D[a]} {w}{josa} {num(a * b)}'

def make(a, b):
    raw = RAW / f'{a}-{b}.mp3'
    if not raw.exists():
        body = json.dumps({'model': 'gpt-4o-mini-tts', 'voice': 'marin', 'input': text(a, b),
                           'instructions': TONE, 'response_format': 'mp3'}).encode()
        req = urllib.request.Request('https://api.openai.com/v1/audio/speech', data=body, headers={
            'Authorization': 'Bearer ' + os.environ.get('OPENAI_API_KEY', 'proxy-injected'),
            'Content-Type': 'application/json'})
        with urllib.request.urlopen(req, timeout=120) as r:
            raw.write_bytes(r.read())
    trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08'
    af = f'{trim},areverse,{trim},areverse,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', af, '-ac', '1',
                    '-b:a', '128k', str(OUT / f'{a}-{b}.mp3')], check=True)
    return f'{a}-{b}', text(a, b)

def main():
    RAW.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True)
    pairs = [(a, b) for a in range(2, 10) for b in range(1, 10)]
    with cf.ThreadPoolExecutor(6) as ex:
        res = dict(f.result() for f in cf.as_completed([ex.submit(make, a, b) for a, b in pairs]))
    lines = [f'{a}-{b}.mp3\t{a}×{b}={a*b}\t{res[f"{a}-{b}"]}' for a, b in pairs]
    (OUT / '목록.txt').write_text('\n'.join(lines) + '\n')
    with zipfile.ZipFile(ROOT / '구구단_목소리.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        for p in sorted(OUT.iterdir()):
            z.write(p, f'구구단_목소리/{p.name}')
    print('done', len(res))

main()
