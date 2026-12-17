"""말투 비교용 샘플: A 지금 말투, B·C 새 말투(자연스러운 대화체)."""
import json, os, pathlib, concurrent.futures as cf, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / 'samples2'
OLD_TONE = ('A gentle, soft-spoken female kindergarten teacher talking to a 7-year-old Korean boy. Warm and kind, calm medium-low pitch, '
 'not high-pitched, not squeaky. Smile in the voice. Speak Korean naturally like a native Korean teacher and English clearly like a native '
 'English teacher. Praise warmly, happy but not shrill.')
B_TONE = ('You are a real Korean kindergarten teacher in her early 30s, sitting right next to a 7-year-old boy and playing a game with him. '
 'Talk, do not read. Use the natural, relaxed intonation of everyday spoken Korean (Seoul), with soft sentence endings that rise and fall naturally, '
 'like 반말 to a child you love. Medium-low, warm, soft voice; never high-pitched, never announcer-like, never theatrical. '
 'Short exclamations should sound like a real spontaneous reaction, with a small breath or a little laugh where it fits. Unhurried.')
C_TONE = B_TONE + (' Be a little more playful and animated, like you are genuinely excited with him, but still soft and gentle.')
LINES = [  # (이름, 지금 문장, 새 문장)
 ('잡았다', '잡았다!', '와아~ 잡았다! 진짜 잘 던졌어!'),
 ('아깝다', '아깝다! 가운데로 던져 봐!', '아이고, 아깝다~ 이번엔 가운데를 잘 보고 던져 볼까?'),
 ('세게', '조금 더 세게 던져 볼까?', '음~ 조금만 더 힘껏 던져 볼까?'),
 ('멈춤', '별 열매가 잠깐 쉬고 있어. 지금이야!', '어? 별 열매가 잠깐 멈췄다! 지금이야, 던져 봐!'),
 ('따라말하기', '이번엔 이준이 차례! 선생님 말이 끝나면, 따라 말해 봐!', '이번엔 이준이 차례야. 선생님 말 잘 듣고, 따라서 말해 볼래?'),
 ('한번더', '한 번만 더 들어 보고, 말해 볼까?', '음~ 거의 비슷했어! 한 번만 더 듣고 말해 볼까?'),
 ('괜찮아', '괜찮아! 이 단어는 다음에 또 같이 연습해 보자.', '괜찮아, 괜찮아~ 이 단어는 다음에 또 같이 해 보자!'),
 ('소개', '이건 사과야!', '이건~ 사과야! 빨갛고 맛있는 사과!'),
]
def tts(text, tone, out):
    if out.exists(): return
    body = json.dumps({'model': 'gpt-4o-mini-tts', 'voice': 'marin', 'input': text, 'instructions': tone, 'response_format': 'mp3'}).encode()
    req = urllib.request.Request('https://api.openai.com/v1/audio/speech', data=body, headers={
        'Authorization': 'Bearer ' + os.environ.get('OPENAI_API_KEY', 'proxy-injected'), 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=120) as r: out.write_bytes(r.read())
OUT.mkdir(exist_ok=True); jobs = []
with cf.ThreadPoolExecutor(6) as ex:
    for i, (n, old, new) in enumerate(LINES):
        jobs += [ex.submit(tts, old, OLD_TONE, OUT / f'{i}-A.mp3'), ex.submit(tts, new, B_TONE, OUT / f'{i}-B.mp3'), ex.submit(tts, new, C_TONE, OUT / f'{i}-C.mp3')]
    for j in jobs: j.result()
json.dump(LINES, open(OUT / 'lines.json', 'w'), ensure_ascii=False)
print('ok', len(list(OUT.glob('*.mp3'))))
