#!/usr/bin/env python3
"""Build a quarantined reuse inventory; never produce an import manifest."""
import argparse
import hashlib
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs/pmpe-qom-clinica-geral-2026'
POOL = DOC / 'reuse-exu'


def encoded(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()


def digest(value):
    return hashlib.sha256(encoded(value)).hexdigest()


def signature(q):
    def norm(s):
        return re.sub(r'\s+', ' ', unicodedata.normalize('NFKC', s).casefold()).strip()
    return digest([norm(q['statement']), sorted(norm(o['body']) for o in q['options'])])


# These are a first pass over the statement, marked answer and general explanation.
# They are not a full review of every original distractor or an independent review.
NOTES = {
1:'Café/fácil/médico: classificação tônica coerente; simplificar opções e cronologia.',
2:'Lâmpada/público/xícara: regra das proparoxítonas coerente.',
3:'Ninguém termina em em, não em ens; corrigir enumeração da resposta e do comentário.',
4:'Ditongo aberto tônico não está na última sílaba dessas paroxítonas; corrigir gabarito textual.',
5:'Pára é forma de parar, não de pausar; não tratar pôde/pôr como lista exaustiva de todo diferencial.',
6:'Explicação original inventa restrição sobre consoantes que iniciam sílaba própria; aplicar exceção nh.',
7:'Sairmos não tem i seguido de outra vogal na mesma sílaba; constituiu exige análise específica de iu. Reter.',
8:'Fôrma é facultativo no próprio acordo; referência apenas a alguns dicionários é insuficiente.',
9:'Tórax/órgão/vírus: paroxítonas x/ão/us; simplificar justificativa.',
10:'Grafias corretas em I/II/IV; evitar controvérsia classificatória de ditongos crescentes como objeto do item.',
11:'Flui pode ser monossílabo; não enquadrar indistintamente flui e constitui como oxítonas polissilábicas.',
12:'Pôde/pode: contraste pretérito perfeito/presente coerente.',
13:'A proposição I descreve i como tônico final em constituiu; comentário insuficiente sobre iu. Reter.',
14:'Viável: predicativo do objeto/adjunto adnominal; contraste preservável.',
15:'Competente uniforme e ansioso biforme: núcleo coerente.',
16:'Hábil/cortês/feliz uniformes: núcleo coerente; repetição específico específico em opção.',
17:'Cardiológico pode concorrer no contexto problema de coração; excluir opção por referência à especialidade não basta.',
18:'Adjetivos uniformes variam em número; I/III/IV coerentes, mas regra dos compostos requer ressalvas.',
19:'Azul-marinho é invariável, mas marinho não é substantivo no mecanismo invocado; justificativa falsa.',
20:'Grande médico/homem grande: leitura contextual subjetiva/física coerente.',
21:'Distribuição dos particípios não é exclusiva: FUNAG admite ter/haver aceito ou aceitado. Reter generalização.',
22:'Luso-brasileiras: primeiro elemento invariável; revisar alcance do sempre para esses compostos.',
23:'Verde-escuras/amarelo-canário/surdos-mudos: combinação I/II/IV coerente no núcleo.',
24:'Pobre mulher/mulher pobre: contraste contextual aproveitável; corrigir pontuação das citações.',
25:'Não declarar tinha entregue sempre incorreto; há usos admitidos de particípio irregular com ter. Reter.',
26:'26 letras incluindo k/w/y: confirmado na Base I; cronologia original imprecisa.',
27:'Cardoso/Chaves/Cunha: ordem confirmada por a/h/u; explicitar a sequência.',
28:'Ambito sem acento aparece como palavra válida; falta declarar critério de desempate quando formas diferem apenas por diacrítico.',
29:'Mar/mares/maresia: prefixos completos sucessivos; ordenação coerente.',
30:'I/III/IV sob ordenação por letra-base; declarar convenção em vez de universalizar colação.',
31:'Gu/qu não são letras extras; ordenação letra a letra coerente. Enunciado diz todas iniciadas por dígrafos: são gu/qu iniciais nesses exemplos.',
32:'Caixa não decide sob a convenção tradicional declarada; não estender a todos os algoritmos computacionais.',
33:'Chave/churrasco/cinza: h antes de i e a antes de u; núcleo coerente.',
34:'Dígrafos e cedilha: I/III/IV sob critério por letras-base, sem deslocar ç depois de d.',
35:'Amora não é prefixo de amoroso/amortecedor; quinta posição a/o/t desempata.',
36:'K entre j/l, w entre v/x e y entre x/z: posições confirmadas na Base I.',
37:'Convenção de nomes pelo prenome versus sobrenome depende da lista; comparação geral com países anglófonos sem suporte.',
38:'Justa/equânime: aproximação contextual formal aproveitável; não sinonímia perfeita.',
39:'Raso/fundo: oposição de profundidade coerente; corrigir nessa situação específico.',
40:'Barato/econômico: sinonímia aproximada no contexto de preço, sem regra absoluta sobre renda.',
41:'Novamente expressa repetição, não gradação; defeito central do raciocínio, além de simplificação de estado civil.',
42:'Sinonímia imperfeita e antonímia gradual: I/II/III coerentes; prefixação não determina naturalidade.',
43:'Claro compreensível versus iluminado: polissemia contextual coerente; não transformar nublado em oposto universal de claro.',
44:'Faleceu/bateu as botas: registro distinto; evitar normalizar expressão insensível na comunicação com familiares.',
45:'Comando impõe inadequação de incapaz de ser ignorado sem fundamentá-la; reformulação estilística não prova erro semântico.',
46:'Magro/esquelético: intensidade e conotação contextuais; rever claramente negativa como absoluto.',
47:'Barata/econômica: valor pejorativo explicitado no contexto sustenta a análise.',
48:'Entrar/sair são ações de direção inversa; classificação automática como complementar binária sem intermediário não se sustenta.',
49:'Duro em sentidos diferentes requer antônimos distintos; I/II/IV coerentes como introdução, com ressalva de domínio técnico.',
50:'Meta literal: até40% até fim do próximo semestre, não previsão de efetiva realização.',
51:'Dúvida atribuída ao tempo de contratação; não generalizar como fato externo ao texto.',
52:'Divergência de confiança é inferência autorizada; não implica fracasso certo da meta.',
53:'A em sobre a viabilidade é artigo; comando original chama indevidamente de pronome e exige referente.',
54:'Mais dedicado é irônico perante não fazer nada/adiar/desculpas; núcleo coerente.',
55:'Ideia central: descompasso entre investimento e percepção, com duas hipóteses; não causalidade demonstrada.',
56:'Embora/ainda que: relação concessiva preservada; conferir concordância verbal na troca concreta.',
57:'Ele possui dois antecedentes humanos possíveis; chamar de ambiguidade referencial, sem equipará-la à lexical.',
58:'Dicotomia compreensão apenas literal/interpretação inferencial é didática e excessivamente rígida; falta suporte teórico declarado.',
59:'Rápido demais já é avaliação direta; gabarito afirma ausência de afirmações diretamente opinativas. Reter.',
60:'Ceticismo e desgaste por promessas antigas: inferência plausível; não prova de conduta da administração atual.',
61:'Crítica implícita não comprova por si linguagem não denotativa; proposição IV pode concorrer e alterar combinação.',
62:'Orçamento semelhante/resultados distintos: evidência explicitada no texto, sem comprovação externa de causalidade.',
63:'O que sugere que marca inferência não categórica; substituir hedgeado por formulação portuguesa clara.',
64:'Quantidade e gestão de recursos: ideia central preservável; não confundir evidência com tese.',
65:'Semente antecipada: leitura figurada de preparação perante oportunidade incerta; texto fictício de origem declarada.',
66:'Receita injuntiva: exemplos citados são imperativos; não chamar lave/refogue de infinitivos.',
67:'A gosto delega escolha ao leitor; medida exata padroniza quantidade, não garante resultado idêntico.',
68:'Releitura/profundidade versus extensão: contraste coerente no relato, sem regra geral contra variedade de leituras.',
69:'Nunca leu outro livro na vida extrapola o histórico informado; núcleo coerente.',
70:'Haver existencial impessoal e problemas objeto: núcleo coerente.',
71:'Exemplo água é bom preservável; gabarito diz seguidas de substantivo, invertendo a posição na construção.',
72:'Anexos adjetivo concorda com documentos; distinguir locução em anexo de alegado anexo advérbio isolado.',
73:'Diretor e coordenadora antepostos: plural no exemplo; não transformar em regra sem exceções de sujeitos equivalentes.',
74:'I/II/IV coerentes nos usos literais e impessoais especificados.',
75:'A maioria dos entrevistados admite concordância singular/plural; classificar como expressão partitiva.',
76:'Um dos funcionários que se destacaram: plural justificado; comentário reconhece outras leituras no singular.',
77:'Muito obrigada para única enunciadora: núcleo coerente no agradecimento flexionado.',
78:'Adjetivo anteposto concorda apenas com o mais próximo é absoluto excessivo; delimitar adjunto e exceções antes de adjudicar III.',
79:'40% e entrevistados são plurais; não justificar aprovou só por foco quantitativo. Retido para fonte específica.',
80:'Núcleo mais próximo é diretor, não secretária; concordância por atração é admitida com sujeito posposto.',
81:'Faz dez anos: fazer temporal impessoal; núcleo coerente.',
82:'Professor e diretora são terceira pessoa, não pessoas de tratamento distintas; melhorar terminologia da proposição III.',
83:'Gabarito diz apenas com o mais próximo e simultaneamente permite plural; contraditório, e exemplo artificial. Reter.',
84:'Grande parte dos equipamentos: concordância partitiva com núcleo ou especificador; núcleo coerente.',
85:'Deve haver/fazia dez anos: impessoalidade mantém auxiliar no singular; I/III coerentes.',
86:'Vírgula não separa sujeito do verbo; intercalação não licencia vírgula isolada entre os dois.',
87:'Maria é vocativo e requer isolamento nesse chamado; núcleo coerente.',
88:'Arroz, feijão, macarrão e óleo: enumeração simples; não estender a proibição de vírgula antes de e a outros casos.',
89:'No exemplo declarativo com pergunta indireta usa-se ponto; nunca é excessivo se a frase inteira for outra pergunta direta.',
90:'I/III/IV coerentes; intercalada é isolada, sem ruptura direta sujeito/verbo.',
91:'Restritiva delimita o grupo, mas não prova a existência de outros funcionários não atrasados ou não advertidos.',
92:'Troca mecânica por ponto e vírgula após ficou definido que pode produzir estrutura artificial; editar a enumeração antes.',
93:'Vírgula antes de mas ligando orações: núcleo coerente e fonte institucional obtida.',
94:'Dois-pontos introduzem enumeração/citação/explicação; ponto e vírgula não se restringe ao texto corrido.',
95:'Explicativa não implica um único motorista no mundo/contexto; pode retomar indivíduo identificado entre vários. Reter justificativa.',
96:'Expressão participial adjetiva explicativa, não aposto nominal; acrescentar vírgula após diferentes.',
97:'Segundo os pesquisadores é atribuição de fonte; vírgula recomendável. Argumento de leitura como sujeito é frágil após segundo.',
98:'Intercalada, enumeração complexa e portanto deslocado: I/III/IV coerentes.',
99:'Antes de ligar o aparelho é oração adverbial reduzida anteposta; isolamento por vírgula coerente.',
100:'Me como objeto de viu; evitar proibição geral de pronomes retos em complementos e formalidade automática de a mim.'
}
HOLDS = {7,11,13,17,19,21,25,28,37,41,45,48,58,59,61,78,79,83,91,92,95}


def build():
    source_bytes = (POOL / 'portuguese-source-snapshot.json').read_bytes()
    assert hashlib.sha256(source_bytes).hexdigest() == '2033622246b05d3925f0f1b5df51a7c008a80a96d111e65aed62f3e769ec83e8', 'Source snapshot changed'
    snapshot = json.loads(source_bytes)
    source = snapshot['questions']
    edits = json.loads((POOL / 'adaptation-edits-066.json').read_text())['edits']
    edit_map = {e['source_number']:e for e in edits}
    assert len(source) == 200 and len(NOTES) == 100 and len(edit_map) == 20
    assert not HOLDS.intersection(edit_map)
    identity = {k:v for k,v in snapshot.items() if k != 'questions'}
    identity['source_commit'] = '1138717a7c1b8cc7866a727c369eccff464de7a3'
    records = []
    signatures = defaultdict(list)
    adapted = []
    for number, item in enumerate(source, 1):
        q = item['question']; ref = f'EXU-LP-{number:03}'
        assert len(q['options']) == 5 and sum(o['is_correct'] for o in q['options']) == 1
        assert q['statement'].strip() and q['explanation'].strip()
        assert {o['position'] for o in q['options']} == {1,2,3,4,5}
        assert all(o['body'].strip() for o in q['options'])
        assert q['review_status'] == 'PENDENTE'
        sig = signature(q); signatures[sig].append(ref)
        flags = []
        if any(re.search(r'Essa (?:leitura|afirmação|alternativa)|Essa interpretação|não corresponde|equivocad', o['body']) for o in q['options']):
            flags.append('POTENTIAL_ANSWER_LEAKAGE_OR_PADDING_REQUIRES_MANUAL_REVIEW')
        if 'desde 2016' in q['statement'] + q['explanation']:
            flags.append('CHRONOLOGY_REQUIRES_REWRITE_2009_TRANSITION_END_2015')
        lengths = [len(o['body']) for o in q['options']]
        key = next(i for i,o in enumerate(q['options']) if o['is_correct'])
        if lengths[key] == max(lengths): flags.append('CORRECT_OPTION_IS_LONGEST_OR_TIED')
        records.append({
            'reference_id':ref, 'source_locator':f"subjects[0].lessons[{item['lesson_index']}].questions[{item['question_index']}]",
            'source_topic':item['topic_keys'][0], 'source_lesson':item['lesson'],
            'original_question_sha256':digest(q), 'statement_options_signature_sha256':sig,
            'source_review_status':q['review_status'], 'source_type_is_not_validation':True,
            'mechanical_checks':'PASS_FIVE_OPTIONS_ONE_KEY_EXPLANATION', 'automated_flags':flags,
            'first_pass_scope':'STATEMENT_MARKED_ANSWER_GENERAL_EXPLANATION' if number <=100 else 'NOT_SEMANTICALLY_READ',
            'first_pass_note':NOTES.get(number),
            'disposition':'ADAPTATION_DRAFTED_BLOCKED' if number in edit_map else 'HOLD_SEMANTIC_DEFECT_OR_AMBIGUITY' if number in HOLDS else 'NUCLEUS_TRIAGED_FULL_ALTERNATIVE_REVIEW_PENDING' if number<=100 else 'PENDING_SEMANTIC_TRIAGE',
            'pmpe_syllabus_match':'PENDING_OFFICIAL_PORTUGUESE_PROGRAM',
            'full_original_alternative_review':'NOT_COMPLETED',
            'rights':'USER_AUTHORIZED_REUSE_OF_OWN_MODULE_THIRD_PARTY_PASSAGES_NOT_CLEARED',
            'approval':'BLOCKED', 'counts_toward_pmpe_staging':False
        })
        if number not in edit_map: continue
        edit = edit_map[number]
        assert len(edit['options']) == 5 and 0 <= edit['correct'] < 5
        assert len({o[0].strip() for o in edit['options']}) == 5
        assert all(o[0].strip() and o[1].strip() for o in edit['options'])
        draft = {
            'reference_id':f'PMPE-REUSE-{ref}', 'origin_reference_id':ref,
            'origin_question_sha256':digest(q), 'origin':identity,
            'source_type':'REUSED_EXISTING_APROVA_AUTHORIAL_CONTENT_ADAPTED',
            'statement':edit['statement'],
            'options':[{'position':i+1,'body':o[0],'is_correct':i==edit['correct'],'rationale':o[1]} for i,o in enumerate(edit['options'])],
            'explanation':edit['options'][edit['correct']][1],
            'change_reason':edit['note'], 'review_basis':edit['basis'],
            'source_topic':item['topic_keys'][0], 'pmpe_topic_id':None,
            'difficulty':'PROVISIONAL_FACIL_NOT_AOCP_CALIBRATED',
            'review_status':'BLOCKED_PENDING_SYLLABUS_AND_INDEPENDENT_REVIEW',
            'counts_toward_pmpe_staging':False, 'publication_allowed':False,
            'editorial_first_author_pass':'STEM_AND_ALL_FIVE_OPTIONS_AND_RATIONALES_INSPECTED',
            'independent_review':'NOT_RUN', 'rights_review':'PENDING',
        }
        draft['full_content_sha256'] = digest(draft)
        adapted.append(draft)
    staging_sigs = set()
    state = json.loads((DOC/'status.json').read_text())
    for name in state['staging_manifests']:
        manifest = json.loads((ROOT/name).read_text())
        staging_sigs.update(signature(q) for s in manifest['subjects'] for l in s['lessons'] for q in l['questions'])
    audit = {
        'checkpoint':'066', 'reviewed_at':'2026-10-21',
        'reviewer':'Codex; primeira passagem editorial assistida; sem revisão independente',
        'provenance':identity, 'source_snapshot_sha256':hashlib.sha256((POOL/'portuguese-source-snapshot.json').read_bytes()).hexdigest(),
        'inventory_count':len(records), 'first_pass_nucleus_count':100,
        'first_pass_full_original_alternative_review_count':0,
        'adaptation_drafts_count':len(adapted), 'adapted_option_rationales':sum(len(q['options']) for q in adapted),
        'semantic_holds_count':len(HOLDS), 'dispositions':dict(Counter(r['disposition'] for r in records)),
        'topic_inventory':dict(Counter(r['source_topic'] for r in records)),
        'automated_flag_counts':dict(Counter(f for r in records for f in r['automated_flags'])),
        'source_answer_distribution':dict(Counter('ABCDE'[next(i for i,o in enumerate(x['question']['options']) if o['is_correct'])] for x in source)),
        'adaptation_answer_distribution':dict(Counter('ABCDE'[next(i for i,o in enumerate(x['options']) if o['is_correct'])] for x in adapted)),
        'duplicate_source_groups':[v for v in signatures.values() if len(v)>1],
        'source_exact_matches_in_344_staged':[r['reference_id'] for r in records if r['statement_options_signature_sha256'] in staging_sigs],
        'adaptation_exact_matches_in_344_staged':[r['reference_id'] for r in adapted if signature(r) in staging_sigs],
        'semantic_deduplication':'PENDING; same grammar rule or shared passage can still duplicate educational value',
        'pmpe_staged_before':344, 'pmpe_staged_after':344,
        'approved_count':0, 'approved_goal':2200, 'approved_remaining':2200,
        'next_cumulative_review_at':440, 'distance_to_cumulative_review':96,
        'completed_100_new_staged_cycle':False,
        'grants_publication':False, 'production_database_inspected':False,
        'records':records
    }
    return {'audit-066.json':audit, 'adaptations-066.json':{
        'format':'EDITORIAL_REUSE_QUARANTINE_NOT_IMPORT_MANIFEST',
        'user_authorization':'Reaproveitar e adaptar Português do próprio módulo Médico Exu no GitHub; sem autorização para produção.',
        'portuguese_program':'UNCONFIRMED', 'grants_publication':False, 'questions':adapted}}


def main():
    parser = argparse.ArgumentParser(); parser.add_argument('--check', action='store_true'); args=parser.parse_args()
    for name,value in build().items():
        content=json.dumps(value,ensure_ascii=False,indent=2)+'\n'; path=POOL/name
        if args.check:
            if not path.exists() or path.read_text()!=content: raise SystemExit(f'Stale reuse artifact: {name}')
        else:path.write_text(content)
    print('PASS: 200 inventoried;100 nucleus triaged;20 adaptation drafts;100 option rationales;0 added to staging/approval')


if __name__=='__main__':main()
