import re, json, subprocess
B='/tmp/copese/content/raw/copese-acs/'
ANS=re.compile(r'^(?:[A-E]\*?|Nula|NULA|ANULADA|Anulada)$')
def lines(f): return subprocess.run(['pdftotext','-layout',B+f,'-'],capture_output=True,text=True).stdout.split('\n')
def grab(L,start,want):
    """scan from start; pair number rows and answer rows"""
    out={}; nums=None; i=start
    while i<len(L) and len(out)<len(want):
        toks=[t for t in L[i].split() if not (len(t)>3 and t.isalpha() and t.upper() not in ('NULA','ANULADA'))]
        if toks and all(t.isdigit() for t in toks):
            nums=[int(t) for t in toks]
        elif toks and nums and all(ANS.match(t) for t in toks):
            if len(toks)==len(nums):
                for n,a in zip(nums,toks): out[n]=a
            else: out['_err_%d'%i]=' '.join(toks)
            nums=None
        i+=1
    return out
def find(L,pat,after=0):
    for i,l in enumerate(L):
        if i>=after and re.search(pat,l,re.I): return i
    raise Exception('nf '+pat)
R={}
def blk(f,pat,n=50,after=0):
    L=lines(f); i=find(L,pat,after); return grab(L,i+1,range(1,n+1))
R['beneditinos-pi-2022/prova-acs.pdf']=blk('beneditinos-pi-2022/gabarito-definitivo-retificado.pdf','AGENTE COMUNIT')
R['bom-jesus-pi-2015/prova-acs.pdf']=blk('bom-jesus-pi-2015/gabarito-definitivo-manha.pdf','AGENTE COMUNIT')
R['bom-jesus-pi-2015/prova-agente-endemias.pdf']=blk('bom-jesus-pi-2015/gabarito-definitivo-manha.pdf','AGENTE DE ENDEMIAS')
R['demerval-lobao-pi-2017/prova-acs.pdf']=blk('demerval-lobao-pi-2017/gabarito-02-saude-definitivo.pdf','AGENTE COMUNIT')
R['demerval-lobao-pi-2017/prova-agente-combate-endemias.pdf']=blk('demerval-lobao-pi-2017/gabarito-02-saude-definitivo.pdf','AGENTE DE COMBATE')
R['fms-teresina-pi-2009/prova-fms.pdf']=blk('fms-teresina-pi-2009/gabarito-fms.pdf','GABARITO')
R['luis-correia-pi-2016/prova-acs.pdf']=blk('luis-correia-pi-2016/gabarito-definitivo.pdf','AGENTE COMUNIT')
R['luis-correia-pi-2016/prova-agente-endemias.pdf']=blk('luis-correia-pi-2016/gabarito-definitivo.pdf','AGENTE DE ENDEMIAS')
R['oeiras-pi-2022/prova-acs.pdf']=blk('oeiras-pi-2022/gabaritos-edital-01-2022.pdf','AGENTE COMUNIT')
R['oeiras-pi-2022/prova-agente-municipal-saude-endemias.pdf']=blk('oeiras-pi-2022/gabaritos-edital-01-2022.pdf','AGENTE MUNICIPAL DE SA')
R['uniao-pi-2022/prova-acs-tipos-10-15.pdf']=blk('uniao-pi-2022/gabaritos-edital-05-2022.pdf','AGENTE COMUNIT')
for d,acs,ace,acehdr in [('guarai-to-2016','prova-acs.pdf','prova-agente-vigilancia-saude-ace.pdf','Agente de Vigil'),('palmas-to-saude-2024','prova-acs.pdf','prova-agente-combate-endemias.pdf','AGENTE DE COMBATE')]:
    gf=d+('/gabarito-nivel-medio-definitivo.pdf' if 'palmas' not in d else '/gabarito-definitivo.pdf')
    L=lines(gf); com=grab(L,0,range(1,31))
    a=dict(com); a.update(grab(L,find(L,'Agente Comunit')+1,range(31,41))); R[d+'/'+acs]=a
    b=dict(com); b.update(grab(L,find(L,acehdr)+1,range(31,41))); R[d+'/'+ace]=b
L=lines('palmas-to-semus-2014/gabarito-definitivo-cific.pdf'); R['palmas-to-semus-2014/prova-acs-cific.pdf']=grab(L,0,range(1,31))
json.dump(R,open('/tmp/copese_gab.json','w'),indent=1)
for k,v in R.items():
    errs=[x for x in v if str(x).startswith('_')]
    nulas=[n for n,a in v.items() if not str(n).startswith('_') and a[0] in 'NA' and len(a)>1]
    print(k,len([x for x in v if not str(x).startswith('_')]),'nulas',nulas,'err',[v[e] for e in errs])
