import sys, json
h=open('app.html',encoding='utf8').read()
libs=open('node_modules/xlsx-js-style/dist/xlsx.bundle.js',encoding='utf8').read()
eng=open('engine.js',encoding='utf8').read()
lib=json.dumps(json.load(open('lib-default.json',encoding='utf8')),ensure_ascii=False,indent=1).replace('</','<\\/')
for x in (libs,eng,lib): assert '</script' not in x.lower(), 'script tag'
assert h.count('/*ENGINE*/')==2 and h.count('/*LIBS*/')==1 and h.count('/*LIBDATA*/')==1
h=h.replace('/*LIBS*/',libs,1).replace('/*LIBDATA*/',lib,1).replace('/*ENGINE*/',eng)
open(sys.argv[1],'w',encoding='utf8').write(h); print(len(h))
