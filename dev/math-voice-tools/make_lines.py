"""수학 앱 안내 대사 19개를 marin 목소리로 만들고, 구구단과 같은 -16 LUFS로 맞춰 zip으로 묶는다."""
import json, os, pathlib, re, subprocess, zipfile, concurrent.futures as cf, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / 'raw_lines', ROOT / '수학앱_대사'
LINES = {
 'hi': '이준아, 안녕! 오늘은 어느 나라로 가 볼까?',
 'fly': '문제를 풀면 배가 날아가!',
 'arrive': '우와, 도착했다!',
 'ferry': '친구들이 축구를 보러 가야 한대. 배에 태워 줄래?',
 'more': '배가 한 척 더 왔어!',
 'guess': '이번에는 모두 몇 마리일까?',
 'sail': '모두 탔다! 출발!',
 'match': '자, 이제 승부차기야!',
 'goal1': '골인! 정말 멋지다!',
 'goal2': '그렇지! 잘했어!',
 'saved': '아이고, 막혔네! 그림을 보고 천천히 세어 볼까?',
 'oops': '아깝다! 그림을 보고 한번 세어 봐.',
 'slow': '천천히 해도 괜찮아.',
 'last': '마지막 공이야! 힘내!',
 'caught': '와, 새 친구가 생겼어!',
 'evo': '어? 몬스터가 진화했어!',
 'dan': '한 단을 다 외웠네! 정말 대단해!',
 'again': '또 이겼네! 정말 잘한다!',
 'end': '이준아, 오늘 여행 정말 재밌었다! 이제 눈도 좀 쉬고, 다음에 또 만나!',
}
TONE = ('A gentle, soft-spoken female kindergarten teacher talking warmly to a 7-year-old Korean boy. '
        'Calm medium-low pitch, not high-pitched, not squeaky. Smile in the voice. Speak Korean naturally like a '
        'native Korean teacher, kindly and unhurried, never rushed. Praise warmly and sound genuinely delighted, '
        'happy but not shrill. When comforting after a mistake, sound reassuring and soft.')
T = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08'
TRIM = f'{T},areverse,{T},areverse'

def lufs(path):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', TRIM + ',ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])

def make(key, text):
    raw = RAW / f'{key}.mp3'
    if not raw.exists():
        body = json.dumps({'model': 'gpt-4o-mini-tts', 'voice': 'marin', 'input': text,
                           'instructions': TONE, 'response_format': 'mp3'}).encode()
        req = urllib.request.Request('https://api.openai.com/v1/audio/speech', data=body, headers={
            'Authorization': 'Bearer ' + os.environ.get('OPENAI_API_KEY', 'proxy-injected'),
            'Content-Type': 'application/json'})
        with urllib.request.urlopen(req, timeout=120) as r:
            raw.write_bytes(r.read())
    g = -16 - lufs(raw)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af',
                    f'{TRIM},volume={g:.2f}dB,alimiter=limit=0.89,aresample=44100', '-ac', '1', '-b:a', '128k',
                    str(OUT / f'{key}.mp3')], check=True)
    return key

RAW.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True)
with cf.ThreadPoolExecutor(6) as ex:
    for f in cf.as_completed([ex.submit(make, k, t) for k, t in LINES.items()]):
        print(f.result(), end=' ')
(OUT / '목록.txt').write_text(''.join(f'{k}.mp3\t{t}\n' for k, t in LINES.items()))
with zipfile.ZipFile(ROOT / '수학앱_대사.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(OUT.iterdir()):
        z.write(p, f'수학앱_대사/{p.name}')
print('\ndone', len(LINES))
