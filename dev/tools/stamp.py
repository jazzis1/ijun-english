"""올리기 전에: pack/ 을 site/audio/ 로 복사하고, 녹음 묶음 내용으로 만든 버전(AV)을 site/index.html 에 찍는다."""
import hashlib, pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parent.parent
h = hashlib.sha1()
for old in (ROOT / 'site' / 'audio').glob('*.json'): old.unlink()
for f in sorted((ROOT / 'pack').glob('*.json')):
    h.update(f.read_bytes()); shutil.copy(f, ROOT / 'site' / 'audio' / f.name)
av = h.hexdigest()[:8]
src = (ROOT / 'index.html').read_text()
assert src.count("const AV = 'dev';") == 1
(ROOT / 'site' / 'index.html').write_text(src.replace("const AV = 'dev';", f"const AV = '{av}';"))
print('AV', av)
