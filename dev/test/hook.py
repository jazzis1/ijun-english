import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
s=s.replace("window.ALL_LINES = allLines;","window.ALL_LINES = allLines; window.__t = {S: () => S, CH, REG: () => REG, startLesson, next, L: () => L, shut, stopListen, showRegion: r => showRegion(r), showWorld: () => showWorld(), arena: r => arena(r)};",1)
open(p,'w',encoding='utf-8').write(s)
