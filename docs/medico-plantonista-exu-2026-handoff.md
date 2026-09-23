# Handoff — Médico Plantonista · Exu/PE 2026

> Documento de status do workstream. **Todo commit desta frente atualiza este
> arquivo**: a tabela "Registro de progresso" ganha uma linha e os contadores
> de "Estado atual" são revisados. O plano de referência está em
> [`medico-plantonista-exu-2026-plano.md`](medico-plantonista-exu-2026-plano.md).

- **Branch:** `claude/questoes-ia-concursos-m8jn5d`, reiniciada a partir da linha
  de produção `claude/aprova-app-structure-build-sjjy5p` (`cf961c2`). O único
  commit anterior da branch (`0254b13`, timer de estudo) já existe equivalente
  na produção e continua preservado em `claude/aprova-gcp-infrastructure-5wia6r`.
- **Produção:** não alterada. Nenhuma migration aplicada, nenhum import, nenhuma
  publicação.

## Estado atual

| Frente | Status | Contador |
|---|---|---|
| F0 — Edital confirmado | **Parcial**: banca e estrutura OK; conteúdo programático pendente | 10 fatos confirmados, 4 pendentes |
| F1 — Currículo e calibração | Não iniciada (depende de F0) | 0 tópicos |
| F2 — Aulas | Não iniciada | 0 / 1 por tópico |
| F2 — Questões | Não iniciada | 0 / 1.200 (mínimo 1.000) |
| F3 — Plataforma (módulo, pontuação) | Não iniciada; numeração de migration depende da integração das branches abertas (plano §9.2) | 0 / 2 migrations |
| F4 — Auditorias antipadrão | Não iniciada | 0 / 14 travas novas |
| F5 — Import e publicação | Não iniciada | — |

## Edital — o que está confirmado

Fontes cruzadas (ver "Fontes" no fim). O PDF oficial não pôde ser aberto nesta
sessão: a política de rede do ambiente bloqueia `anexos-r2.selecao.net.br`,
`igeduc.org.br` e os portais que o espelham. Nada abaixo foi inferido; o que
não foi confirmado está na tabela seguinte.

| Fato | Valor | Confiança |
|---|---|---|
| Banca | **Instituto IGEDUC** (mesma banca de Trindade/PE) | Alta — todas as fontes |
| Edital | nº 001/2026 — Município de Exu (PE) | Alta |
| Retificação | Após decisão do TCE-PE: 305 → 321 vagas, 49 cargos; há ao menos duas versões do PDF (49 e 51 páginas) | Alta |
| Inscrições | 15/07/2026 a **02/10/2026** (prorrogadas); boleto até 05/10/2026 | Alta |
| Prova objetiva | **18/10/2026**, no município de Exu | Alta (reconfirmar após a retificação) |
| Formato | 50 questões, 5 alternativas (A–E), 1 correta | Alta |
| Pontuação | 20 de Conhecimentos Gerais × 1,25 = **25 pts**; 30 de Conhecimentos Específicos × 2,5 = **75 pts** | Alta |
| Aprovação | Mínimo de **70 pontos** e **não zerar nenhum grupo** | Alta |
| Títulos | Avaliação de títulos classificatória para nível superior | Alta |
| Remuneração do cargo | R$ 2.200,00 **por plantão** | Média — jornada citada por uma fonte como 24h semanais |

## Edital — o que NÃO está confirmado (bloqueia autoria)

1. **Conteúdo programático literal de Conhecimentos Específicos — Médico
   Plantonista** (Anexo de conteúdos). Nenhuma fonte acessível o reproduz.
2. **Composição dos 20 itens de Conhecimentos Gerais** para nível superior. As
   fontes divergem: uma cita Português, Matemática, Informática e Direito;
   outra, Português, Raciocínio Lógico e História/Geografia de Exu.
3. Vagas do cargo (ampla concorrência / PcD), requisitos exatos e jornada.
4. Se a data de 18/10/2026 foi mantida na versão retificada vigente.

**Ação necessária do responsável pelo produto** (uma das duas):

- liberar `anexos-r2.selecao.net.br` na política de rede do ambiente do Claude
  Code (Configurações do ambiente → acesso de rede), ou
- anexar o PDF vigente do edital (ou colar o texto do Anexo do Médico
  Plantonista e do quadro de provas de nível superior) nesta conversa.

Sem isso, a F1 não começa: o fluxo editorial do projeto exige que o currículo
seja transcrito do edital (`docs/content-authoring-handoff.md`, 9.3), e a
produção de questões sobre tópicos presumidos gera retrabalho e risco de cobrir
matéria que não cai.

## Registro de progresso

| # | Data | Commit | O que mudou | Próximo passo |
|---|---|---|---|---|
| 1 | 2026-09-23 | `a61153b` | Branch alinhada à produção; handoff criado com fatos do edital confirmados e pendências | Publicar o plano editorial e de implantação |
| 2 | 2026-09-23 | *este commit* | Plano publicado: dimensionamento (780 CE + 420 CG), calibração IGEDUC para Medicina, 18 travas antivício/antipadrão + testes cegos, implantação multiconcurso (slug com concurso, pontuação 1,25/2,5 com corte 70 e grupo zerado, import sem `-replace`), cronograma até 05/10 | **F0**: obter o Anexo do edital e transcrever o currículo |

## Pontos de atenção para quem continuar

- Esta branch parte de `cf961c2`. Há 330 commits em
  `content/auxiliar-administrativo-trindade-2026` ainda fora da linha de
  produção, incluindo `000024_mock_exam_feedback_mode`, que mexe no simulado.
  Documentos e conteúdo desta frente não conflitam com isso; o código de
  pontuação (F3) deve ser escrito sobre a linha canônica depois dessa
  integração.
- Colisão já existente: `000022_student_payment_status` (auxiliar/audit) e
  `000022_legal_acceptances` (programa-parceiros). Não é desta frente, mas
  bloqueia qualquer migration nova até ser resolvida.

## Fontes

- Portal de Prefeitura — retificação 321 vagas e prazos:
  https://portaldeprefeitura.com.br/oportunidades/concurso-prefeitura-exu-pernambuco-passa-a-oferecer-321-vagas/628856/
- Portal de Prefeitura — reabertura de inscrições até 02/10:
  https://portaldeprefeitura.com.br/oportunidades/concurso-prefeitura-exu-pernambuco-300-vagas-reabre-inscricoes/632149/
- Estratégia MED — concurso médico de Exu:
  https://med.estrategia.com/portal/concursos/concurso-medico-exu-pe-2026-edital/
- Estratégia Concursos — edital publicado:
  https://www.estrategiaconcursos.com.br/blog/concurso-prefeitura-exu/
- Gran Cursos — resumo do edital:
  https://blog.grancursosonline.com.br/concurso-exu-pe/
- PCI Concursos — retificação:
  https://www.pciconcursos.com.br/noticias/prefeitura-de-exu-pe-retifica-edital-de-concurso-publico
- Página oficial do concurso (IGEDUC): https://www.igeduc.org.br/informacoes/158/
- PDF do edital (versões indexadas, acesso bloqueado nesta sessão):
  https://anexos-r2.selecao.net.br/uploads/797/concursos/158/anexos/ed69ccba-c81d-46d6-937c-f6e47b03fa8d.pdf
  e https://anexos-r2.selecao.net.br/uploads/797/concursos/158/anexos/64107552-a400-4ae5-b8ac-98a78dd207b2.pdf
