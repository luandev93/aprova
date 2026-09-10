# APROVA — Curso Técnico de Enfermagem Trindade/PE 2026

> Estado editorial do workstream de conteúdo. Este documento não autoriza
> importação, publicação ou deploy.

## Repositório e isolamento

- Repositório: `luandev93/aprova`
- Branch editorial: `codex/tecnico-enfermagem-trindade-2026-content`
- Branch-base: `claude/aprova-app-structure-build-sjjy5p`
- Currículo: `content/tecnico-enfermagem-trindade-pe-2026-curriculum.json`
- Slug previsto do curso: `tecnico-enfermagem-trindade-pe-2026`
- Slug previsto do módulo: `tecnico-enfermagem`

A branch foi criada diretamente da canônica atual. Antes de integrar ou criar
migration, confirmar novamente as branches remotas, a ancestralidade e a maior
numeração de migration existente.

## Autoridade editorial

A única matriz obrigatória é o Edital nº 001/2026 do Município de Trindade/PE,
publicado pelo Instituto IGEDUC em 04/09/2026:

- Anexo I: requisitos e atribuições do cargo;
- Anexo II.F: conhecimentos gerais de nível médio e técnico;
- Anexo II.I: conhecimentos específicos de Técnico de Enfermagem.

Cursos comerciais não substituem o edital.

## Cargo

- 32 vagas: 30 de ampla concorrência e 2 para pessoas com deficiência;
- jornada de 30 horas semanais;
- Ensino Médio completo;
- certificado de Curso Técnico em Enfermagem;
- registro ativo e regular no COREN no momento da posse;
- atuação técnica sob orientação e supervisão do enfermeiro.

Toda aula profissional deve respeitar esse limite. Não atribuir ao técnico
consulta de enfermagem, prescrição, direção, planejamento privativo ou
supervisão própria do enfermeiro.

## Prova

| Disciplina | Questões | Peso |
|---|---:|---:|
| Língua Portuguesa | 10 | 20% |
| Informática | 10 | 20% |
| Conhecimentos Profissionais — Técnico de Enfermagem | 15 | 30% |
| Saúde Pública | 15 | 30% |
| **Total** | **50** | **100%** |

## Reutilização confirmada

O edital de Técnico repete literalmente os conteúdos já usados no curso ACS em
três disciplinas:

| Disciplina | Tópicos oficiais | Aulas reutilizadas | Questões reutilizadas |
|---|---:|---:|---:|
| Língua Portuguesa | 9 | 14 | 140 |
| Informática | 15 | 15 | 150 |
| Saúde Pública | 15 | 15 | 150 |
| **Subtotal** | **39** | **44** | **440** |

Português possui nove entradas no edital, mas quatorze aulas granulares no
acervo do ACS. Essa diferença é intencional e não representa conteúdo ausente.

## Conteúdo profissional a produzir

A disciplina profissional tem peso de 15/50 e exige vinte unidades específicas:

1. atendimento e acolhimento na unidade;
2. sinais vitais;
3. administração de medicamentos;
4. curativos e feridas;
5. preparação de materiais;
6. coleta para exames laboratoriais;
7. testes e procedimentos compatíveis com as atribuições;
8. auxílio em consultas, exames e procedimentos;
9. acompanhamento durante atendimento e observação;
10. higiene, conforto, alimentação e mobilidade;
11. vacinação e imunização;
12. identificação e comunicação de alterações clínicas;
13. orientação sobre cuidados básicos e procedimentos;
14. limpeza e desinfecção de materiais e equipamentos;
15. controle e armazenamento de medicamentos e insumos;
16. prevenção e controle de infecções;
17. equipamentos de proteção individual;
18. registros em prontuários e sistemas;
19. educação em saúde, campanhas e ações coletivas;
20. trabalho integrado com a equipe de saúde.

Cada unidade deve conter aula robusta e banco inicial de dez questões com cinco
alternativas, um único gabarito, explicação pedagógica, dificuldade, tags e
proveniência. A distribuição inicial desejada é 30% fácil, 40% média e 30%
difícil.

## Relação com o curso Enfermeiro

O curso Enfermeiro pode fornecer fontes, estrutura e conceitos comuns, mas não
será reutilizado automaticamente na disciplina profissional. Cada unidade deve
ser adaptada à execução técnica, à prescrição existente, aos protocolos locais,
à comunicação de alterações e à supervisão do enfermeiro.

Essa separação evita ensinar atribuições privativas do enfermeiro como se fossem
autonomia do técnico.

## Cobertura atual

| Disciplina | Tópicos | Cobertos | Pendentes |
|---|---:|---:|---:|
| Língua Portuguesa | 9 | 9 | 0 |
| Informática | 15 | 15 | 0 |
| Conhecimentos Profissionais | 20 | 10 | 10 |
| Saúde Pública | 15 | 15 | 0 |
| **Total** | **59** | **49** | **10** |

Unidades profissionais 1–10 concluídas e validadas: atendimento e acolhimento; sinais vitais; medicamentos; curativos e feridas; preparação de materiais; coleta laboratorial; testes e procedimentos compatíveis com as atribuições; auxílio em consultas, exames e procedimentos; acompanhamento durante atendimento e observação; higiene, conforto, alimentação e mobilidade. Ao concluir as vinte unidades profissionais, o manifesto esperado terá 64
aulas, 640 questões e 3.200 alternativas.

## Validações e gates

Após cada unidade:

1. validar JSON;
2. confirmar dez questões e cinquenta alternativas;
3. confirmar cinco alternativas e um gabarito por questão;
4. verificar IDs únicos, explicações, dificuldades, tags e fontes;
5. conferir o limite de atuação do técnico;
6. atualizar currículo e este handoff;
7. fazer commit pequeno e descritivo.

Ao final:

1. gerar manifesto schema v3 de forma reproduzível;
2. executar o gerador novamente e confirmar ausência de diff inesperado;
3. executar `go test ./...` e o dry-run do importador;
4. confirmar 4 disciplinas, 64 aulas, 640 questões e 3.200 alternativas;
5. realizar auditoria técnica independente por outra IA, integral e baseada em
   fontes oficiais atuais;
6. bloquear qualquer item cuja dose, calendário, contraindicação, procedimento,
   fluxo ou norma não esteja confirmado;
7. executar lint e build do frontend antes de integração/publicação.

## Estados separados

- **Versionado no GitHub:** currículo inicial e este handoff.
- **Configurado no Google Cloud:** nenhuma alteração deste workstream.
- **Publicado em produção:** nada deste curso.
- **Importação:** bloqueada.
- **Deploy/release:** bloqueado até autorização expressa.

## Commits

- `691d8acd06bdf991e4d138e9f531ac4d95635772` — matriz curricular oficial e estratégia de reutilização.
- `0551fd4277389b908140b8914cdbd4591227c35a` — handoff editorial inicial.
- `bd00678a30448e9eaa0125a986b349b0f2b4de7b` — Profissionais 1, atendimento e acolhimento.
- `28d1024ed52d907be649084c6c558fe9d1bb8432` — cobertura atualizada para 40/59.
- `2e8d58177467f56026798ba1fd953ef505aea318` — Profissionais 2, verificação e registro de sinais vitais.
- `2312ccda368dcece89f819c4e9183c6a83aa1c39` — remoção preventiva de referência não confirmada.
- `6c0995ffd505fb758baa72d89a2f5916e474ed57` — cobertura atualizada para 41/59.
- `5a727d5ad5e4a5ffd22f9420def24f3ed77d0df6` — Profissionais 3, administração segura de medicamentos.
- `8901d746dfb949c175d44904fbdba9a2616ebe76` — cobertura atualizada para 42/59.
- `b360678e0668eab954bd9ce7da8152fcef4e9e4f` — Profissionais 4, curativos e cuidados com feridas.
- `44cad43a4aa23fe8643e4dbbad6c08a4df092525` — cobertura atualizada para 43/59.
- `fc5afe5920a39246126b6248e0b32b36ebf0a095` — Profissionais 5, preparação e organização de materiais.
- `1d84716c5c54fd2b5bec05fab4beeef2e2ac1a23` — cobertura atualizada para 44/59.
- `55ff4a2b56730cf398609ebb3ce7b5f8e527677c` — Profissionais 6, coleta de materiais para exames laboratoriais.
- `174facd5f5472579d5f47ed7cacd5686e53ace0d` — cobertura atualizada para 45/59.
- `aea0025b1d965ecea8350eaa3c57771a974a1af0` — Profissionais 7, testes e procedimentos compatíveis com as atribuições.
- `73a8657c04fdf895c0b85380497e3b1ec7522205` — cobertura atualizada para 46/59.
- `d2e8bfcf0e8c564dc990e284abc22e1d45dba73e` — Profissionais 8, auxílio em consultas, exames e procedimentos.
- `3af40ae26667af6902465bac2c77959abd2fdca5` — cobertura atualizada para 47/59.
- `fd71fa834e6de14f4f9d0abade47c2701b3a60e0` — Profissionais 9, acompanhamento durante atendimento e observação.
- `ee7feb3441e1f06136e46ad1fd4001178c8f46b1` — cobertura atualizada para 48/59.
- `9c36de676301e1e45fe6993703bdac9e01857e9d` — Profissionais 10, higiene, conforto, alimentação e mobilidade.
- `8a698c881d86b660be2460ceb5e1c9949b399ef3` — cobertura atualizada para 49/59.
