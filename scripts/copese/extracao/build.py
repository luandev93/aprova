"""Monta o conjunto canônico das questões COPESE (extração + gabarito oficial)."""
import json,re,unicodedata,os,sys
D=os.path.dirname(os.path.abspath(__file__))
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/copese_all.json'
Q=json.load(open('/tmp/copese_qs.json')); G=json.load(open('/tmp/copese_gab.json')); T=json.load(open('/tmp/timon.json'))
RAW=json.load(open('/tmp/copese/content/raw/copese-acs/manifest.json'))
CERT={c['pasta']:c for c in RAW['certames']}
G['timon-ma-2016/prova-acs.pdf']={k:('Nula' if v=='N' else v) for k,v in T['definitivo'].items()}
porto_c="D A C B B C C D A D D A C B B C D B C A D N D C D C B A N D".split()
G['porto-nacional-to-2019/prova-acs.pdf']={str(i+1):v for i,v in enumerate(porto_c+"A C D C A D B A C D".split())}
G['porto-nacional-to-2019/prova-agente-combate-endemias.pdf']={str(i+1):v for i,v in enumerate(porto_c+"D C B D B N B C A D".split())}
PRELIM=('oeiras-pi-2022','uniao-pi-2022')
def fixq(s):
    s=s.replace('―','“').replace('‖','”').replace('‗','‘')
    s=re.sub(r'\s*\d+\s+UFT/COPESE[^\n]*','',s); s=re.sub(r'\s*ANOTAÇÕES\s*$','',s)
    s=re.sub(r'\s*\S*\s*Prefeitura Municipal de [^\n]*?Concurso P[úu]blico[^\n]*','',s,flags=re.I)
    s=re.sub(r'\s*(CONHECIMENTOS ESPEC[ÍI]FICOS( DO CARGO)?|LEGISLA[ÇC][ÃA]O DO SUS|L[ÍI]NGUA PORTUGUESA|MATEM[ÁA]TICA|NO[ÇC][ÕO]ES DE INFORM[ÁA]TICA)\s*$','',s)
    s=re.sub(r'([.;:])\s+\d{1,2}\s*$',r'\1',s)
    s=re.sub(r'[ \t]{2,}',' ',s); return re.sub(r' *\n *','\n',s).strip()
def disc(pasta,n,cargo):
    if pasta=='fms-teresina-pi-2009': s='LP' if n<=10 else 'fora:Matemática' if n<=20 else 'INF' if n<=30 else 'ESP'
    elif pasta=='timon-ma-2016': s='LP' if n<=10 else 'fora:Matemática' if n<=20 else 'ESP'
    elif pasta=='palmas-to-saude-2024': s='LP' if n<=10 else 'fora:Hist/Geo TO' if n<=15 else 'SP' if n<=25 else 'fora:Leg. municipal' if n<=30 else 'ESP'
    elif pasta in ('guarai-to-2016','porto-nacional-to-2019'): s='LP' if n<=10 else 'INF' if n<=15 else 'fora:Regionais TO' if n<=20 else 'fora:Leg. municipal' if n<=30 else 'ESP'
    elif pasta=='palmas-to-semus-2014': s='ESP'
    else: s='LP' if n<=10 else 'SP' if n<=20 else 'ESP'
    return ('CP' if cargo=='acs' else 'ACE') if s=='ESP' else s
def norm(s):
    s=unicodedata.normalize('NFKD',s.lower()); s=''.join(c for c in s if not unicodedata.combining(c)); return re.sub(r'[^a-z0-9]+',' ',s).strip()
recs=[]; seen={}
for f in sorted(Q, key=lambda f:(0 if 'endemias' not in f and 'ace' not in f else 1, f)):
    pasta,fn=f.split('/'); cargo='ace' if ('endemias' in fn or '-ace' in fn) else 'acs'; c=CERT[pasta]
    for n,q in sorted(Q[f].items(), key=lambda x:int(x[0])):
        n=int(n); g=(G.get(f) or {}).get(str(n)); flags=[]
        if g is None or g.upper().rstrip('*') in ('N','NULA','ANULADA'): key=None; flags.append('anulada')
        else: key=g.rstrip('*')
        opts=[{'letter':L,'body':fixq(q['opts'][L])} for L in 'ABCDE' if L in q['opts']]
        exp=4 if pasta in ('guarai-to-2016','porto-nacional-to-2019') else 5
        if len(opts)!=exp or any(len(o['body'])<2 for o in opts): flags.append('alternativa_quebrada')
        if key and key not in [o['letter'] for o in opts]: flags.append('gabarito_fora_das_alternativas')
        st=fixq(q['stem'])
        if len(st)<25: flags.append('enunciado_curto')
        if re.search(r'figura|imagem|gr[aá]fico|ilustra|[íi]cone|observe a (planilha|tabela|figura)',(st+' '.join(o['body'] for o in opts)).lower()): flags.append('pode_ter_imagem')
        d=disc(pasta,n,cargo)
        if d=='LP' and re.search(r'\btexto\b|linha',st.lower()): flags.append('precisa_texto_base')
        rec=dict(id=f'copese:{pasta}:{cargo}:{n:02d}',certame=pasta,banca=c['banca'],orgao=c['orgao'],edital=c.get('edital'),ano=int(c['data_prova'][:4]),
                 cargo=cargo.upper(),numero=n,disciplina=d,gabarito=key,gabarito_tipo='preliminar' if pasta in PRELIM else 'definitivo',
                 statement=st,options=opts,fonte_pdf=f'content/raw/copese-acs/{f} (ramo content/copese-acs-raw)',flags=flags)
        k=norm(st)[:200]+'|'+norm(' '.join(o['body'] for o in opts))[:200]
        if k in seen: seen[k].setdefault('tambem_em',[]).append(rec['id']); continue
        seen[k]=rec; recs.append(rec)
json.dump(recs,open(OUT,'w'),ensure_ascii=False,indent=1)
import collections
print(len(recs),collections.Counter((r['disciplina'],r['gabarito_tipo']) for r in recs if r['gabarito']))
