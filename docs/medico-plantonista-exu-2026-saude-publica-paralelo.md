# Handoff paralelo — Médico Plantonista Exu/PE 2026 — Saúde Pública

> Frente isolada de autoria dos tópicos `sp-*`. Base imutável de partida: `4cc0414e00c514035bacb58f08868aa16a660eaf`.
> Branch: `claude/medico-exu-saude-publica-paralelo`.
> Regra de concorrência: esta branch só cria/edita `content/medico-plantonista-exu/sp-*.json` e este handoff.
> Não altera currículo, manifesto principal, handoff/plano/runbook oficiais, scripts, builders, migrations, backend, frontend ou qualquer `cp-*`, `hg-*`, Português e Direito Administrativo.

## Status

| Tópico | Questões | Dificuldade | Formatos | Status |
|---|---:|---|---|---|
| sp-01 — Atenção Primária à Saúde | 17 | 5 fácil / 7 média / 5 difícil | 10 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-02 — Controle Social no SUS | 17 | 5 fácil / 7 média / 5 difícil | 13 padrão / 4 multi-item | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-03 — Determinantes Sociais da Saúde | 16 | — | — | PRÓXIMO |
| sp-04 a sp-18 | 250 | — | — | PENDENTE |

**Progresso desta frente:** 34 / 300 questões (11,3%); 2 / 18 aulas.

## Registro de commits

### 2026-09-23 — sp-01 Atenção Primária à Saúde — este commit

- Criado `content/medico-plantonista-exu/sp-01-atencao-primaria-a-saude.json`.
- Aula robusta com definição e escopo da APS, papel na RAS, principal x exclusiva porta de entrada, universalidade/equidade/integralidade, territorialização/adscrição, cuidado centrado na pessoa, resolutividade, longitudinalidade, coordenação, integração com Vigilância em Saúde e relação APS–ESF.
- 17 questões originais, todas com `review_status: "PENDENTE"`.
- Distribuição cognitiva: **5 FACIL / 7 MEDIO / 5 DIFICIL**.
- Formatos: **10 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes principais: Portaria GM/MS nº 2.436/2017 (PNAB, consolidada no Anexo XXII da Portaria de Consolidação GM/MS nº 2/2017); Decreto nº 7.508/2011, arts. 8º–13; Portaria GM/MS nº 3.493/2024; página oficial de legislação da SAPS atualizada em 03/07/2026.
- Atualização normativa conferida: a Portaria nº 3.493/2024 alterou o cofinanciamento federal da APS, sem substituir a definição organizativa da PNAB; ESF segue como estratégia prioritária, não como sinônimo exclusivo de APS.
- Anti-reuso: comparação lexical por shingles de 5 palavras contra arquivos de Atenção Primária e expansões de Saúde Pública existentes no snapshot-base, abrangendo ACE, ACS, Farmacêutico, Enfermeiro e Técnico de Enfermagem; **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**.
- Gate estrutural local: 17 IDs únicos; exatamente 4 distratores por questão; alternativas distintas; `error_type` presente; cenários completos nos casos clínicos; itens I/II em linhas próprias nos multi-item; zero citação de letra na explicação; zero frase-muleta bloqueada; aula > 4.000 caracteres.
- Problemas encontrados: os cursos existentes já exploram de forma direta longitudinalidade, coordenação, primeiro contato e resolutividade. Para evitar reaproveitamento superficial, o lote foi deslocado para diferenças cognitivas mais finas: principal x exclusiva porta, adscrição x barreira de acesso, frequência de consultas x longitudinalidade, referência x coordenação efetiva e integralidade x concentração de tecnologias.
- Nenhum import, publicação, migration ou alteração de produção foi realizado.

### 2026-09-23 — sp-02 Controle Social no SUS — este commit

- Criado `content/medico-plantonista-exu/sp-02-controle-social-no-sus.json`.
- Aula cobre conceito de controle social, Conselho x Conferência, paridade, autonomia dos segmentos, funcionamento, formulação/execução, transparência, prestação de contas, LC nº 141/2012, ouvidoria e coexistência com outros controles públicos.
- 17 questões originais, todas `PENDENTE`: **5 FACIL / 7 MEDIO / 5 DIFICIL**; formatos **13 padrao / 4 multi_item**.
- Fontes principais: Lei nº 8.142/1990; Resolução CNS nº 453/2012; LC nº 141/2012; Resolução CNS nº 765/2024 (Regimento atual do CNS); páginas oficiais do CNS sobre composição e Conferências, incluindo o processo da 18ª CNS.
- Separação de escopo: `sp-02` privilegia conceito e aplicação do controle social; o futuro `sp-07` ficará responsável pela leitura sistemática da Lei nº 8.142/1990, inclusive transferências intergovernamentais, evitando duplicar o banco.
- Anti-reuso: comparação de enunciados por shingles de 5 palavras contra os arquivos de Controle Social/Participação Social de ACE, ACS, Farmacêutico, Enfermeiro e Técnico de Enfermagem; **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**. Maior similaridade: 0.8%.
- Gate local: IDs únicos; 4 distratores distintos por item; referências presentes; zero vazamento de letra; zero frase-muleta bloqueada; multi-itens formatados corretamente; distribuição cognitiva atingida sem reclassificação artificial.
- Problema editorial tratado: os bancos anteriores já cobriam diretamente “Conselho permanente”, “Conferência a cada 4 anos”, paridade e ouvidoria. O novo lote desloca a cobrança para conflitos institucionais, autonomia representativa, coexistência de controles, transparência substantiva e ciclo de planejamento/prestação de contas.
- Nenhum currículo, manifesto, script, builder, migration, backend/frontend ou produção foi alterado.

## Próximo passo

Autorar `sp-03 — Determinantes Sociais da Saúde` com 16 questões, mantendo o isolamento e o mesmo gate editorial.
