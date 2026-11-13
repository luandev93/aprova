# INF-03 — Backup de dados

## 1. Finalidade
Backup é uma cópia mantida para permitir recuperação quando dados são perdidos, corrompidos ou comprometidos.

## 2. Backup completo
Copia todo o conjunto selecionado.
- vantagem: restauração simples;
- desvantagem: maior tempo e uso de armazenamento por execução.

## 3. Backup incremental
Copia dados alterados desde o **último backup**, seja ele completo ou incremental.
- vantagem: cópias menores e mais rápidas;
- desvantagem: uma recuperação completa pode exigir o full e toda a cadeia de incrementais posteriores.

## 4. Backup diferencial
Copia dados alterados desde o **último backup completo**.
- cresce a cada execução até o próximo full;
- recuperação normalmente usa o full e o diferencial mais recente.

## 5. Comparação
Exemplo:
- domingo: full;
- segunda: incremental I1;
- terça: incremental I2.

Para restaurar terça em cadeia incremental: Full + I1 + I2.

Em diferencial:
- domingo: full;
- segunda: D1;
- terça: D2.

Para restaurar terça: Full + D2.

## 6. Regra 3-2-1
Uma estratégia clássica recomenda:
- 3 cópias dos dados;
- 2 tipos de mídia;
- 1 cópia fora do local principal.

## 7. Ransomware
Backups acessíveis pelo mesmo ambiente comprometido podem ser apagados ou criptografados. Por isso, recomenda-se manter cópias offline/isoladas quando apropriado e testar restauração.

## 8. Teste de restauração
Backup concluído sem erro não prova que a recuperação funcionará. Procedimentos de restauração devem ser testados.

## 9. Armadilhas IGEDUC
- incremental ≠ diferencial;
- sincronização ≠ backup independente;
- “último backup” no incremental ≠ “último full”;
- ter uma cópia não significa ter estratégia de recuperação.

## Fonte

Acervo APROVA do curso Auxiliar Administrativo — Trindade/PE 2026, revisto para o Anexo II.F do Edital 001/2026 (Igeduc).


## Carrossel

- APROVA-AUX-INF-BKP-004
- APROVA-AUX-INF-BKP-010
- APROVA-AUX-INF-BKP-009
- APROVA-AUX-INF-BKP-008
- APROVA-AUX-INF-BKP-002
- APROVA-AUX-INF-BKP-003
- APROVA-AUX-INF-BKP-005
- APROVA-AUX-INF-BKP-007
- APROVA-AUX-INF-BKP-006
- AT-INF-001
