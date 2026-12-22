#!/usr/bin/env python3
"""Trägt neue js-Dateien in index.html und js/manifest.json ein und setzt CACHE (und auf Wunsch BUILD).
Start: python3 dev/neu-datei.py [--build N] js/300-x.js ..."""
import re,sys,time
a=sys.argv[1:];build=None
if a and a[0]=='--build':build=a[1];a=a[2:]
h=open('index.html',encoding='utf8').read();m=open('js/manifest.json',encoding='utf8').read()
for f in a:
    if f'"{f}"' not in m:m=re.sub(r'"\n\]\s*$',f'",\n "{f}"\n]\n',m)
    if f'src="{f}"' not in h:
        i=h.rindex('<script src="js/');j=h.index('</script>',i)+9
        h=h[:j]+f'\n<script src="{f}"></script>'+h[j:]
open('index.html','w',encoding='utf8').write(h);open('js/manifest.json','w',encoding='utf8').write(m)
s=open('sw.js',encoding='utf8').read();s=re.sub(r"const CACHE='sus-\d+'",f"const CACHE='sus-{time.strftime('%Y%m%d%H%M',time.gmtime(time.time()+3600))}'",s,count=1);open('sw.js','w',encoding='utf8').write(s)
if build:
    p='js/05-v37-gemalte-kartensymbole.js';b=open(p,encoding='utf8').read();open(p,'w',encoding='utf8').write(re.sub(r'const BUILD=\d+',f'const BUILD={build}',b,count=1))
