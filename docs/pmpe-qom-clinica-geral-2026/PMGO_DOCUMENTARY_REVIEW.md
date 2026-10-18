# Reconciliação documental PMGO — checkpoint 035

06/10/2026. Clínica Geral, edital 003/2022, tipo 01. As 50 posições do ledger coincidem com a seção do cargo, página 5, no definitivo de 19/08 (SRC-006). A seção do documento de 09/08 (SRC-060) apresenta os mesmos 50 símbolos. Comparação textual; não comparação de hashes ou revisão médica.

O novo documento SRC-059, pareceres publicados em 19/08, mantém na página 3 as anulações Q24/Q25/Q28 já registradas em SRC-007, de 09/08. São os únicos pareceres nessa seção de Clínica Geral. Não transferir alterações da seção Cirurgia Geral imediatamente anterior.

| Tipo 01 | Tipo 02 | Tipo 03 | Tipo 04 | Motivo resumido nos pareceres |
|---:|---:|---:|---:|---|
| 24 | 25 | 26 | 27 | Duas alternativas corretas |
| 25 | 26 | 27 | 28 | Sem alternativa correta |
| 28 | 29 | 30 | 31 | Informação insuficiente no enunciado |

As três anuladas conservam P8 FAIL, símbolo X e resposta null. Nas outras 47 posições, P8 passa a PASS_DOCUMENTARY com definitivo e pareceres vinculados. Isso registra o resultado histórico desta conferência; não certifica validade clínica atual, todos os recursos possíveis ou revisão independente.

## Busca do caderno primário

SRC-005 e a página paralela da Escola de Governo foram consultadas. O link “2º Tenente” encaminha para AOCP /concursos/419, mas a leitura direta expõe apenas navegação. A indexação de 419 descreve CBMGO, gerando conflito de identidade. Não usar essa rota como prova de vínculo PMGO nem inferir arquivos por nome. O caderno SRC-008 permanece espelho; booklet_primary_verified=false nas 50 referências.

Zero novas referências e zero aprovações. Caderno primário, revisão clínica e independente, deduplicação, aderência e direitos continuam pendentes. A investigação das versões fica em [pmgo-documentary-audit.json](pmgo-documentary-audit.json).

[Pareceres 19/08](https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/190822-PareceresTenente-910.pdf) · [Key 09/08](https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/090822-GabDef-Tenente-d5b.pdf) · [Key 19/08](https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/190822-GabDefTenente-961.pdf).

## Primeiro lote médico — checkpoint 041

[Cinco comentários de Clínica Geral e 25 análises A–E](CLINICAL_REVIEW_BATCH_001.md), PMGO Q11–15: síndrome nefrótica, doença péptica, gota, insuficiência cardíaca/choque e dengue. Corrigidas Q12 (intestinal → doença péptica; caso=true), Q14 (pé diabético/CE-06 → insuficiência cardíaca e choque/CE-02, aderência ampla) e Q15 (leptospirose → dengue; caso=true). As outras 35 referências médicas PMGO ainda exigem reconferência temática. Q11/Q12/Q13 retidas por contexto clínico/generalização/unicidade; Q14/Q15 exigem revisão de classificação e gravidade. Gabaritos históricos preservados.

Agora há 10 comentários HP + 5 CE, com 50 + 25 análises de alternativas. São rascunhos de revisão de anteriores, não inéditas ou itens importáveis. Zero aprovadas, zero publicáveis; 269 referências e 128 pareamentos mantidos. Revisão independente, direitos e comparação com caderno primário pendentes. CI checkpoint 040 confirmado success: https://github.com/luandev93/aprova/actions/runs/39050939780 .

## Reconferência temática médica — checkpoint 042

[40/40 referências médicas PMGO relidas por número](PMGO_THEMATIC_REVIEW.md): cinco no lote 041 e 35 agora. Neste checkpoint, 29 tópicos e 28 indicadores de caso corrigidos; demais descrições refinadas. São 13 casos individualizados no conjunto, não 40. Não houve revisão clínica independente ou mudança de gabaritos; Q24/25/28 permanecem anuladas.

Q23 é sorologia HBV, não ética. CE-11 perde sua única candidata: coleta corrigida para **61/62**, uma lacuna real, zero aprovadas. 269 referências e 128 pareamentos mantidos. Estatísticas temáticas antigas deste caderno não devem sustentar predição. CI lote 041 success: https://github.com/luandev93/aprova/actions/runs/39053010006 .

## Extração do PDF enviado — checkpoint045

[Extração concluída](PMGO_UPLOAD_EXTRACTION.md):69 páginas, quatro tipos,200 posições objetivas/1000 alternativas;50 objetivas únicas(40 específicas,8 Português,2 Goiás) e1 discursiva. Texto-base e destaques preservados; correspondências entre tipos no manifesto. Arquivos completos de leitura/JSON/ZIP preparados para o usuário. Sem gabarito nestePDF; respostasnull na extração.

Não são50 referências novas: o tipo01 já estava no catálogo. Mantidos270 achados,128 pareamentos históricos e zero aprovadas/publicáveis. Nenhuma importação/publicação. CI044 success: https://github.com/luandev93/aprova/actions/runs/39054644180 .
