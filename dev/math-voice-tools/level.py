"""raw/ 파일을 앞뒤 자르고 파일마다 측정한 크기로 -16 LUFS에 정확히 맞춘 뒤 다시 zip으로 묶는다."""
import pathlib, re, subprocess, zipfile
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / '구구단_목소리'
T = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08'
TRIM = f'{T},areverse,{T},areverse'
def lufs(path, af):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', af + ',ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
for raw in sorted((ROOT / 'raw').glob('*.mp3')):
    g = -16 - lufs(raw, TRIM)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af',
                    f'{TRIM},volume={g:.2f}dB,alimiter=limit=0.89,aresample=44100', '-ac', '1', '-b:a', '128k',
                    str(OUT / raw.name)], check=True)
with zipfile.ZipFile(ROOT / '구구단_목소리.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(OUT.iterdir()):
        z.write(p, f'구구단_목소리/{p.name}')
