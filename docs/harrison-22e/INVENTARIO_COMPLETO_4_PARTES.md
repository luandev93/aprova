# Harrison 22E — inventário completo das quatro remessas

Data de auditoria: 2026-11-07. Material recebido do usuário; **somente preparação editorial e staging**, sem publicação nem distribuição.

## Pacotes originais (hash SHA-256)

| Pacote | Partes | Capítulos indexados | Figuras | SHA-256 |
|---|---:|---:|---:|---|
| 1/4 | 5 | 157 | 467 | `cdfa14f9a44621b55ff91da713cde6a10086c4b911c7c942b343973c30a29db6` |
| 2/4 | 5 | 116 | 535 | `1117afaebf99e4a07f97383f0aa33e6a21685c71a084f77e7cd38d69c2b2cbcd` |
| 3/4 | 7 | 125 | 473 | `a5f641b1bab2fcd3534b9cc0555269daa9b01f80d2e09c1cbf1220498ee43d68` |
| 4/4 | 3 | 107 | 451 | `29b0be160fda5f0cf866c1cc57e6a099e5aed35296d250581834a2c7a285a606` |
| **Total** | **20** | **505** | **1.926** | — |

## Partes na ordem pedagógica real

| Parte | Título extraído | Capítulos | Entradas | PNG | ZIP |
|---|---|---|---:|---:|---:|
| 01 | A Profissão da Medicina | 1–13 | 13 | 32 | 1 |
| 02 | Manifestações Cardeais e Apresentação de Doenças | 14–70 | 57 | 234 | 3 |
| 03 | Farmacologia | 71–72 | 2 | 6 | 2 |
| 04 | Oncologia e Hematologia | 73–123 | 51 | 179 | 4 |
| 05 | Doenças Infecciosas | 124–242 | 119 | 348 | 1 |
| 06 | Distúrbios do Sistema Cardiovascular | 243–294 | 52 | 301 | 2 |
| 07 | Distúrbios do Aparelho Respiratório | 295–310 | 16 | 46 | 1 |
| 08 | Medicina Intensiva | 311–318 | 8 | 29 | 3 |
| 09 | Distúrbios do Rim e do Trato Urinário | 319–331 | 13 | 35 | 3 |
| 10 | Distúrbios do Sistema Gastrointestinal | 332–359 | 28 | 163 | 4 |
| 11 | Distúrbios imunomediados, inflamatórios e reumatológicos | 360–387 | 28 | 109 | 4 |
| 12 | Endocrinologia e Metabolismo | 388–432 | 45 | 169 | 2 |
| 13 | Distúrbios Neurológicos | 433–468 | 36 | 114 | 3 |
| 14 | Envenenamento, overdose de drogas e envenenamento | 469–472 | 4 | 12 | 2 |
| 15 | Transtornos Associados a Exposições Ambientais | 473–478 | 6 | 26 | 1 |
| 16 | Genes, Meio Ambiente e Doenças | 479–484 | 6 | 41 | 3 |
| 17 | Medicina Global | 485–487 | 3 | 15 | 1 |
| 18 | Envelhecimento | 488–489 | 2 | 18 | 3 |
| 19 | Medicina Consultiva | 490–492 | 3 | 2 | 3 |
| 20 | Tópicos Emergentes em Medicina Clínica | 493–505 | 13 | 47 | 2 |
| **Total** | — | **1–505** | **505** | **1.926** | — |

## Conferências de integridade efetuadas

- Os 20 arquivos Markdown cobrem exatamente as partes 01–20, sem partições repetidas.
- Há 505 identificadores de capítulo únicos e consecutivos, de 1 a 505.
- Todas as 1.926 referências de imagem apontam a um PNG existente em seu pacote de origem.
- As 1.926 imagens têm assinatura PNG válida, sem arquivos duplicados por SHA-256.
- O capítulo 170 foi confirmado no índice e no corpo da Parte 05. Estava escrito `Capitulo` (sem acento); o parser foi corrigido.
- A figura `imagens_parte_02/fig_22-1_p195_2.png` possui sufixo de página válido; parser e endpoint privado ajustados.
- Nenhuma entrada de questão ou gabarito foi encontrada/validada para liberação, portanto o importador cria **zero questões**.
- Os títulos de capítulo são entradas de sumário, mas os limites textuais entre capítulos **não foram validados**; não declarar 505 aulas completas nem dividir por heurística.
- A correspondência **visual/semântica** de cada figura e legenda, além da qualidade médica/editorial da tradução, ainda precisa ser revisada.
- Triagem de legendas em **1.926 imagens**: **1.818** têm referência textual no padrão `**FIGURA N**` no respectivo Markdown; **108** não têm correspondência exata nesse formato. Isso **não comprova legenda ausente**: conferir formatações alternativas e associação real antes da liberação. A checagem é reproduzível com `scripts/harrison22e_caption_audit.py`.
- Os ZIPs originais não são copiados para o GitHub. Somente hashes, inventário, código e documentação são versionados.

## Integração atual

- Branch: `feat/harrison-22e-ava-staging-2026-11-07`; base: `content/pmpe-harrison-section-i-complete`.
- Módulo `harrison-22e` e curso `harrison-22e-medicina` criados **inativos/não publicados** pela migration 000029 em um banco de homologação/CI.
- Rota administrativa privada de pré-visualização, com índice por parte, busca, tabelas, progresso de leitura **não persistente** e imagens protegidas.
- Arquivos ZIP podem ser montados somente em staging no diretório configurado em `APROVA_HARRISON22E_ZIP_DIR`, mantendo os quatro nomes originais; o backend mapeia partes à remessa correta.
- O importador idempotente preserva o conteúdo integral em **20 leituras de parte**, sem inferir limites de capítulo ou substituir dados prévios.
- Dados de alunos, respostas, tentativas e progresso existentes não foram modificados.

## Pendências reais para cumprir o critério integral

1. Importar as quatro remessas reais em banco de homologação verificado, com armazenamento privado dos PNG, sem ativar o módulo.
2. Validar a interface em execução, desktop/mobile, navegação, renderização, permissão de acesso e persistência de progresso em usuário sintético.
3. Construir o mapa de limites **revisados** para 505 capítulos e, só então, implantar capítulos/aulas individuais. Não presumir que o índice equivale à divisão já validada do corpo.
4. Revisar tradução, medicina, imagens, legendas, tabelas, referências, direitos autorais e política de disponibilização.
5. Não publicar, migrar produção, conceder acesso ou realizar deploy sem autorização expressa.

## Comandos seguros

```bash
python3 scripts/harrison22e_prepare.py --zip /originais/Harrison_22E_PTBR_parte2_de_4.zip --out /tmp/h22-audit
python3 scripts/harrison22e_import_staging.py --zip /originais/Harrison_22E_PTBR_parte2_de_4.zip
# Sem --apply: dry-run, zero conexão com banco.
```

Para importar conteúdo real em staging, seguir `docs/harrison-22e/STATUS_2026-11-07.md` e exigir variáveis `APROVA_IMPORT_TARGET` e allowlists do ambiente de testes.

