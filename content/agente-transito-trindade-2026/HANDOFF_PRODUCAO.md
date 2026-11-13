# Comando para o harness de produção — Agente de Trânsito e home pública

Fonte de verdade: `content/agente-transito-trindade-2026/DEPLOY.md` (branch `content/agente-transito-trindade-2026`). Cole o bloco abaixo como instrução.

```
Execute a publicação do Aprova (projeto GCP aprova-33) até o estado final descrito, sem lacunas
e sem deixar nada em aberto. Leia DEPLOY.md da branch content/agente-transito-trindade-2026 antes
de qualquer ação: ele traz SHAs, hashes, ordem e critérios de aborto.

REGRAS ABSOLUTAS
- Não apagar nem alterar dado de aluno, acesso, tentativa, progresso, cobrança ou outro curso.
- Não bloquear acesso: migration e importação com lock_timeout/statement_timeout curtos, janela
  de baixo tráfego; se o lock não vier, aborte sem escrever.
- Nunca usar --replace. Nunca publicar curso nem liberar módulo (não autorizado).
- Sem Owner/Editor; sem credencial no repositório, em log ou em arquivo versionado.

PACOTE
- Conteúdo testado: SHA 5e179e066d72d77afb0fa584a2024ee9277302d1.
- Importar SOMENTE manifest/agente-transito-trindade-pe-2026.producao.json,
  SHA-256 75de7f4ceeb3bb5004c6d8f668f1e6c8de9276817ab902bf94d812021db90f6d.
  O manifesto completo é rejeitado pelo importador vivo (campo exam_weight_percent).
- Importador: compilar apps/api/cmd/content-import do release vivo da5b0de9 (não o de 7d52026).
- Migration do curso: 000036_agente_transito_module.up.sql (a 000029 é billing_legal_access).
- Depois de importar: ferramentas/pos_importacao_pesos.sql (pesos 20/20/30/30; sem ele o
  simulado sai 12/13/12/13).

ORDEM (aborte em qualquer falha, antes de escrever)
1 leitura: estado real; schema_migrations = 35; 000036 livre; slug do curso ausente; hash do manifesto.
2 preflight: comparar o schema real com o do release vivo (pg_dump -s), só leitura.
3 ensaio: ferramentas/ensaio_schema_vivo.sh numa cópia isolada; exigir PASS.
4 ferramentas/snapshot_tabelas.sh em produção, guardar (impressão digital das tabelas de alunos).
5 migration 000036 -> 6 dry-run (esperado: 4 subject(s), 88 lesson(s), 1010 question(s), 5050
  option(s)) -> 7 import sem --replace -> 8 pos_importacao_pesos.sql.
9 verificações do DEPLOY.md + snapshot_tabelas.sh de novo: tem de ser IDÊNTICO ao de antes.
10 parar com o curso is_published=false.

HOME: publicar a5bc80c (versão testada, escolhida pelo proprietário) como revisão nova do frontend
em canário; validar /, /login e uma chamada de API; rollback = devolver o tráfego à revisão anterior.

ACESSO: ainda falta conceder iap.tunnelResourceAccessor + compute.viewer e secretAccessor em
DATABASE_URL à aprova-deploy, e tokenCreator ao proprietário. Antes do túnel, verifique se o
firewall permite o IAP chegar ao banco (o registro de 01/09 só liberava SSH/22); alterar firewall
exige autorização própria.

ENTREGA: relatório com SHA implantado, hash do manifesto, saída de cada verificação, os dois
snapshots e a prova de que são idênticos, e qualquer item que tenha impedido o estado final.
Se algo impedir, pare e diga exatamente o que falta; não improvise.
```

## O que o proprietário ainda precisa decidir (fora do comando)

- **Publicar o curso e liberar o módulo:** autorização separada, depois dos seis testes de ponta a ponta de `DEPLOY.md`.
- **Conceder o acesso** descrito no comando.
