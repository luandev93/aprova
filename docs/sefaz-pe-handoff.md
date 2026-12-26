# Handoff — fidelidade das aulas do SEFAZ PE (Auditor Fiscal)

Data: 26/12/2026. Objetivo ainda **não concluído**. Este documento passa o estado
real para outra sessão/IA continuar sem repetir o que já foi validado e publicado.

## 1. decisões do proprietário

- As matérias restantes devem ser processadas **no Colab/Google Drive**, não no
  ambiente local com Claude/Gemini. A pasta dos PDFs no Drive é
  `SEFAZ PE - Auditor Fiscal - Estrategia - PDFs`.
- Acesso ao Colab é pela sessão Google do proprietário. Depois de iniciar, o
  trabalho deve ser só de acompanhamento horário.
- Não usar Qwen, subagentes, `-replace`, nem trocar/reutilizar `key` de questão.
- Não arquivar questões, não trocar gabaritos, não alterar alternativas nem
  progresso dos alunos.
- Publicar somente com GO explícito do proprietário, com backup lógico, ensaio
  `-sync -dry-run`, gravação e segunda passada idempotente.
- Evitar novos arquivos temporários e abrir/fechar o mínimo de janelas.
- Em updates, usar barras horizontais de progresso.
- Não revisar de novo os lotes já fechados (Português, Legislação I/II, Custos,
  Direito Civil A06, RLM e Direito Tributário).

## 2. estado do repositório e da produção

- Repositório público: `https://github.com/luandev93/aprova` (não precisa de
  `GITHUB_TOKEN` no Colab).
- Base: `fix/harrison-frontend-polish-2026-11-14`, HEAD `eeb3da18`.
- Produção (última verificação): API `aprova-api-00172-yem @ f77f9525`; Web
  `aprova-web-00197-tec @ f2e940b4`. O último lote reconstruiu o importador,
  mas não mudou API/Web.
- Banco: PostgreSQL 16 na VM privada `aprova-db`.
- Lotes já publicados: RLM e Direito Tributário. Backups:
  - RLM: `gs://aprova-33-db-backups-681658596417/publicar/2026-12-26/cfc6bbe8/antes-080436.dump`
  - Direito Tributário: `gs://aprova-33-db-backups-681658596417/publicar/2026-12-26/e573806f/antes-110437.dump`
- A última carga foi idempotente: 321 aulas e 20.021 questões atualizadas, 0
  criadas, 0 arquivadas, 0 trocas de gabarito, 0 alternativas reordenadas e 0
  objetos de questão alterados.

## 3. o que já está publicado

- **Raciocínio Lógico Matemático:** 19/19 aulas com teoria formalizada; 5
  tabelas restauradas; 1.211 negritos, 4.360 marcações de cor e 2 itálicos; 248
  marcadores. PR #90 (conteúdo) e #91 (docs).
- **Direito Tributário:** 17/17 aulas com teoria formalizada (A00–A15 via Claude,
  A16 Simples Nacional via Gemini); 28 tabelas restauradas; 3.649 negritos,
  23.672 marcações `<span>` e 105 itálicos; 280 marcadores. PR #92 (conteúdo) e
  #93 (docs).
- Os dois lotes preservam 20.021 chaves e 0 objetos de questão alterados.
- Testes usados: 20 cenários do leitor, 12 de impressão e 13 de tópicos.
- Documentos: [sefaz-pe-fidelidade-pdf.md](sefaz-pe-fidelidade-pdf.md) e
  [sefaz-pe-module.md](sefaz-pe-module.md).

### pendências dentro dos lotes publicados

- Comentários de questões, ênfase/cor/negrito dentro de tabelas e quadros que o
  extrator não aplicou para não perder conteúdo. Detalhes nos dois documentos
  acima (ex.: RLM A12 p. 64; DT A15 p. 7 e A16). Não considerar o curso inteiro
  fechado por causa dos 77/321.

## 4. andamento nesta sessão (não publicado)

- **Auditoria Fiscal — tabelas:** 43 tabelas restauradas nas 17 aulas; 322
  marcadores; 20.021 chaves e 0 objetos de questão alterados. Falta formalizar
  a teoria e restaurar negrito/cor/itálico. Commit `0b33dabb`, branch
  `sefaz-auditoria-fidelidade`, **PR #95 em rascunho**.
- **Pipeline do Colab:** backend `--backend gemini` e `--strict` no
  `content/tools/sefaz_formalize.py`, notebook
  [sefaz-pe-colab.ipynb](sefaz-pe-colab.ipynb) e este handoff. Branch
  `sefaz-colab-pipeline`, commit `287ca0ab` mais o commit deste handoff,
  **PR #94 em rascunho**.
- **O notebook não foi executado.** A sessão headless usada para tentar abrir o
  Colab chegou à tela de login; não houve conclusão de autenticação, não foi
  criada chave Gemini e não há job do Colab rodando. Nada do pipeline Colab foi
  publicado.

## 5. o que falta

### conteúdo

- **Auditoria Fiscal:** formalização da teoria + ênfase/cor/negrito. As tabelas
  já estão no PR #95.
- **Demais 11 disciplinas** (215 aulas de teoria): Contabilidade Pública (17),
  Contabilidade Geral P1 (23), Contabilidade Geral P2 (27), Direito Financeiro
  (17), Direito Administrativo (18), Direito Constitucional (21), Direito
  Empresarial (12), Direito Penal (9), Estatística (15), Economia e Finanças
  Públicas (28) e Tecnologia da Informação (28).
- **Direito Civil:** 12 aulas sem teoria ainda pendentes de estrutura/comentários.
- Em todo o curso: comentários de questões, ênfase/cor/negrito dentro de tabelas
  e quadros não restaurados.

### progresso de teoria

77/321 aulas com teoria formalizada: Português (15), Legislação I (4), Legislação
II (14), Custos (7), RLM (19), Direito Tributário (17) e Direito Civil A06 (1).
Restam **232 aulas de teoria** nas 12 disciplinas acima.

## 6. ferramentas

- `content/tools/sefaz_pdf_restore.py` — extrai tabelas com `pdfplumber` e
  negrito/cor/itálico com `pymupdf`. Flags importantes: `--subject`, `--lesson`,
  `--apply`, `--skip-tables`, `--skip-style`, `--pdf-base`.
  - Há filtro para não transformar texto jurídico em tabela, confronto de
    palavras inteiras e guarda de perda de tokens. Não remova essas salvaguardas.
- `content/tools/sefaz_formalize.py` — formaliza a teoria em blocos, valida
  marcadores/títulos/listas/tabelas/números/tags/linhas de tabela e propaga as
  mudanças para a fonte.
  - Default: Claude CLI (`/home/luandev/.local/bin/claude`).
  - No Colab: `--backend gemini --gemini-model gemini-2.5-flash` (ou outro modelo
    disponível) com `GEMINI_API_KEY`.
  - `--strict` sai com erro se alguma aula não for formalizada.
- `docs/sefaz-pe-colab.ipynb` — orquestra, por disciplina: tabelas → teoria →
  ênfase → checkpoint no Drive. Usa a branch `sefaz-colab-pipeline`. Se o PR #94
  for absorvido pela base, ajuste `BRANCH` para a base.
- `scripts/publicar.sh` — publicação. Para conteúdo:
  `scripts/publicar.sh --conteudo sefaz-pe-auditor-fiscal-2026 --migracao-aplicada 39`.
  Só com GO; o script faz backup, ensaio `-sync -dry-run`, gravação e segunda
  passada. Nunca use `-replace`.

## 7. fluxo recomendado para o próximo lote

1. Abrir o notebook no Colab com a sessão Google do proprietário.
2. Adicionar `GEMINI_API_KEY` nos Segredos do Colab; o repositório é público, então
   `GITHUB_TOKEN` não é obrigatório.
3. Confirmar a pasta
   `/content/drive/MyDrive/SEFAZ PE - Auditor Fiscal - Estrategia - PDFs`.
4. Para continuar Auditoria Fiscal a partir do PR #95, o agente deve escolher:
   - mesclar a branch com o pipeline e rodar só formalização + ênfase; ou
   - rodar o notebook do zero, ciente de que as tabelas serão extraídas de novo.
   O notebook atual não tem uma opção “tabelas já feitas”; se for usar o PR #95,
   pule a fase de tabelas para essa disciplina.
5. Acompanhar o notebook e os checkpoints no Drive; depois validar o lote com:
   - chaves de questão iguais e 0 objetos alterados;
   - contagem de marcadores e tabelas;
   - tags HTML fechadas, `**` par, linhas de tabela preservadas;
   - voz residual apenas em termos técnicos/citações;
   - testes de leitor/impressão/tópicos.
6. Atualizar a documentação, abrir PR contra a base e publicar só depois do GO.

## 8. comandos de validação que funcionaram nesta sessão

```bash
cd apps/web/tests/carousel
node lesson-pages.test.mjs
node print-lesson.test.mjs
node topic-study.test.mjs
```

Validação de integridade do lote (rodar na raiz):

```python
import json, subprocess
cur = json.load(open('content/sefaz-pe-auditor-fiscal-2026-v3.json'))
base = json.loads(subprocess.check_output(
    ['git', 'show', 'HEAD:content/sefaz-pe-auditor-fiscal-2026-v3.json']))
flat = lambda m: {q['key']: q for s in m['subjects'] for l in s['lessons'] for q in l['questions']}
A, B = flat(base), flat(cur)
print(len(B), set(A) == set(B), sum(A[k] != B[k] for k in A))
```

Contagem de marcadores/tabelas/tags no lote deve ser comparada com o estado
anterior; não substituir tabela sem a guarda de perda de tokens.

## 9. riscos e armadilhas conhecidos

- A extração de tabela já gerou falsos positivos em texto jurídico e perdeu
  tokens em um quadro; os filtros atuais cobrem isso.
- O formalizador não é estritamente idempotente; rodar de novo em conteúdo já
  formalizado reescreve a teoria. Evite repetir a fase de teoria.
- A Aula 16 de Direito Tributário foi feita via Gemini porque o Claude atingiu
  limite de uso na época; não repetir esse lote.
- O `GEMINI_API_KEY` **não** está configurado. A sessão web do Gemini não é uma
  API key; criar/uso da chave exige decisão do proprietário.
- O notebook do Colab usa `drive.mount` e a sessão Google do proprietário; não
  foi autenticado na tentativa headless.
- A branch do notebook aponta para `sefaz-colab-pipeline`. Se o PR #94 for
  mesclado, a branch continua existindo, mas a base passa a ser a referência
  natural.

## 10. o que precisa do proprietário

- Abrir/autenticar o Colab (ou autorizar a sessão Google) e fornecer a
  `GEMINI_API_KEY`, se for usar o notebook.
- Confirmar se o PR #95 (tabelas de Auditoria) deve ser usado como ponto de
  partida.
- Dar o GO para mesclar os PRs #94/#95 e, posteriormente, para publicar.
- Definir se quer acompanhamento horário manual ou um job de checagem; não houve
  job iniciado nesta sessão.
