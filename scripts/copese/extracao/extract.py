import subprocess, re, json, sys, os
BASE='/tmp/copese/content/raw/copese-acs'
def pinfo(f):
    out=subprocess.run(['pdfinfo',f],capture_output=True,text=True).stdout
    pages=int(re.search(r'Pages:\s+(\d+)',out).group(1))
    w,h=map(float,re.search(r'Page size:\s+([\d.]+) x ([\d.]+)',out).groups())
    return pages,w,h
def txt(f,p,x=None,W=None,h=None,layout=False):
    cmd=['pdftotext','-f',str(p),'-l',str(p)]
    if layout: cmd.append('-layout')
    if x is not None: cmd+=['-x',str(int(x)),'-y','0','-W',str(int(W)),'-H',str(int(h))]
    cmd+=[f,'-']
    return subprocess.run(cmd,capture_output=True,text=True).stdout
def extract(f,twocol):
    pages,w,h=pinfo(f)
    parts=[]
    for p in range(1,pages+1):
        if twocol:
            parts.append(txt(f,p,0,w/2,h)); parts.append(txt(f,p,w/2,w/2,h))
        else:
            parts.append(txt(f,p,layout=True))
    return '\n'.join(parts)
QRE_PI=re.compile(r'^\s{0,8}(\d{2})\s*\.\s+(\S.*)$')
QRE_UFT=re.compile(r'^\s*QUEST[ÃA]O\s+(\d{1,2})\s*$')
ORE=re.compile(r'^\s*\(([A-E])\)\s*(.*)$')
NOISE=re.compile(r'(Prova de conhecimentos\s*–|^\s*\d\s+Prova de|^\s*PROVA DE [A-ZÇÃÕÉÍÓÚ ]+|Página\s*\|?\s*\d+|^\s*Concurso .*Cargo:|^\s*CONCURSO P[ÚU]BLICO|^\s*\d{4}\s*$|^\s*Realização|^\s*RASCUNHO)',re.I)
def parse(text,twocol):
    qs={}; cur=None; curopt=None
    for line in text.split('\n'):
        if NOISE.search(line): continue
        m=(QRE_UFT if twocol else QRE_PI).match(line)
        if m:
            n=int(m.group(1))
            if 1<=n<=60 and (cur is None or n!=cur['n']) and n not in qs:
                cur={'n':n,'stem':(m.group(2) if not twocol else ''),'opts':{}}; qs[n]=cur; curopt=None; continue
        if cur is None: continue
        mo=ORE.match(line)
        if mo:
            pieces=re.split(r'\s{2,}\(([A-E])\)?\s+', '('+mo.group(1)+') '+mo.group(2))
            first=re.match(r'\(([A-E])\)\s*(.*)',pieces[0])
            seq=[(first.group(1),first.group(2))]+[(pieces[i],pieces[i+1]) for i in range(1,len(pieces)-1,2)]
            for L,T in seq:
                curopt=L; cur['opts'][L]=T.strip()
            continue
        s=line.strip()
        if not s: continue
        brk=re.match(r'^((I{1,3}|IV|VI{0,3}|IX|X)\s*[.–\-)]\s|\(\s*\)|[1-5]\s*[.)–-]\s|[a-e]\)\s|[-•]\s|(Assinale|Agora|Marque|Indique|A sequ[eê]ncia|Est[aá] correto)\b)',s)
        if curopt: cur['opts'][curopt]+=' '+s
        else: cur['stem']+=('\n' if brk else ' ')+s
    return qs
if __name__=='__main__':
    res={}
    for d in sorted(os.listdir(BASE)):
        p=os.path.join(BASE,d)
        if not os.path.isdir(p): continue
        for fn in sorted(os.listdir(p)):
            if fn.startswith('prova') and fn.endswith('.pdf'):
                f=os.path.join(p,fn); pages,w,h=pinfo(f)
                twocol = d.endswith(('-to-2016','-to-2019','-saude-2024'))
                t=extract(f,twocol); qs=parse(t,twocol)
                res[d+'/'+fn]=qs
                exp=4 if d.endswith(('-to-2016','-to-2019')) else 5
                bad=[n for n,q in qs.items() if len(q['opts'])!=exp or any(len(v)<1 for v in q['opts'].values())]
                print(d,fn,'q=',len(qs),'max=',max(qs) if qs else 0,'opts!=5:',bad[:15])
    json.dump(res,open('/tmp/copese_qs.json','w'),ensure_ascii=False,indent=1)
