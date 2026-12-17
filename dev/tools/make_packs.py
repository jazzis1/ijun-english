"""audio/<id>.mp3 를 묶음으로 만든다: 공통 대사는 pack/core.json, 챕터 대사는 pack/<챕터>.json.
pack/index.json 은 {id: 묶음 이름}. 앱은 처음에 core 만 받고, 챕터 묶음은 그 챕터에 들어갈 때 받는다."""
import base64, json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
lines = json.loads((ROOT / 'lines.json').read_text())
packs, index = {}, {}
for l in lines:
    f = ROOT / 'audio' / (l['id'] + '.mp3')
    if not f.exists(): continue
    g = l.get('g', 'core')
    packs.setdefault(g, {})[l['id']] = base64.b64encode(f.read_bytes()).decode()
    index[l['id']] = g
out = ROOT / 'pack'
out.mkdir(exist_ok=True)
for old in out.glob('*.json'): old.unlink()
for g, d in packs.items():
    (out / f'{g}.json').write_text(json.dumps(d))
(out / 'index.json').write_text(json.dumps(index))
print(len(index), 'clips in', len(packs), 'packs')
