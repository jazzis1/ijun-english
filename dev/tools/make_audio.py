"""lines.json의 대사를 OpenAI 음성으로 만들어 audio/<id>.mp3 와 audio/index.json 으로 저장한다.
사용: python3 tools/make_audio.py [--voice coral] [--only ko|en] [--limit N]
API 키는 환경 변수 OPENAI_API_KEY 또는 작업 환경의 보안 저장소(프록시가 넣어 줌)에서 온다."""
import argparse, json, os, pathlib, concurrent.futures as cf, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
EN_TONE = ('A gentle, soft-spoken female kindergarten teacher talking to a 7-year-old Korean boy. Warm and kind, calm medium-low pitch, '
 'not high-pitched, not squeaky. Smile in the voice. Speak English clearly like a native English teacher. Praise warmly, happy but not shrill.')
# 한국어: 비교 페이지의 B 말투에서 추임새(숨소리, 웃음, 감탄 소리)를 뺀 것
KO_TONE = ('You are a real Korean kindergarten teacher in her early 30s, sitting right next to a 7-year-old boy and playing a game with him. '
 'Talk, do not read. Use the natural, relaxed intonation of everyday spoken Korean (Seoul), with soft sentence endings that rise and fall naturally, '
 'like 반말 to a child you love. Medium-low, warm, soft voice; never high-pitched, never announcer-like, never theatrical. '
 'Say exactly the given words: do not add any filler sounds, breaths, laughs, sighs or extra exclamations. Unhurried.')
TONE = {'ko': KO_TONE, 'en': EN_TONE}

def make(line, voice):
    out = ROOT / 'audio' / (line['id'] + '.mp3')
    if out.exists():
        return line['id'], 'skip'
    body = json.dumps({'model': 'gpt-4o-mini-tts', 'voice': voice, 'input': line['text'],
                       'instructions': TONE[line['lang']], 'response_format': 'mp3'}).encode()
    req = urllib.request.Request('https://api.openai.com/v1/audio/speech', data=body, headers={
        'Authorization': 'Bearer ' + os.environ.get('OPENAI_API_KEY', 'sk-placeholder'),
        'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=120) as r:
        out.write_bytes(r.read())
    return line['id'], 'ok'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', default='marin')
    ap.add_argument('--only')
    ap.add_argument('--limit', type=int)
    a = ap.parse_args()
    lines = json.loads((ROOT / 'lines.json').read_text())
    if a.only:
        lines = [l for l in lines if l['lang'] == a.only]
    if a.limit:
        lines = lines[:a.limit]
    (ROOT / 'audio').mkdir(exist_ok=True)
    with cf.ThreadPoolExecutor(6) as ex:
        for f in cf.as_completed([ex.submit(make, l, a.voice) for l in lines]):
            try:
                print(*f.result())
            except Exception as e:
                print('error', e)
    done = sorted(p.stem for p in (ROOT / 'audio').glob('*.mp3'))
    (ROOT / 'audio' / 'index.json').write_text(json.dumps(done))
    print('index', len(done))

main()
