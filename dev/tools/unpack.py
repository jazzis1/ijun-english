"""저장소의 목소리 묶음(audio/*.json)을 다시 낱개 파일(audio/<id>.mp3)로 푼다.
새 작업 폴더를 만들 때 한 번 돌리면, make_audio.py 가 이미 있는 대사는 건너뛰어서 새 대사만 녹음한다.
사용: python3 tools/unpack.py <저장소의 audio 폴더>"""
import base64, json, pathlib, sys
src = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).resolve().parent.parent / 'audio'
out.mkdir(exist_ok=True)
n = 0
for f in sorted(src.glob('*.json')):
    if f.name == 'index.json':
        continue
    for i, b in json.loads(f.read_text()).items():
        (out / (i + '.mp3')).write_bytes(base64.b64decode(b)); n += 1
print(n, 'files ->', out)
