# Auditoria do edital

## Fonte e alcance

EVIDENCE: cópia enviada de `edital_de_abertura_001_2026_1705642(1).pdf` (565.203 bytes, 15 páginas), edição extra DOE PE de 29/09/2026. Documento obtido pelo usuário via PCI; texto preserva marca do espelho. Ainda falta confrontar os bytes/assinatura com AOCP/CEPE. `SOURCE_LEDGER` SRC-001; identidade/limites no [manifesto da cópia](EDITAL_COPY_AUDIT.md). Anexo II QOM/Clínica Geral na página 14 (CE-20 continua na coluna direita); tabela 10.3 na página 5; redação páginas 6–7; cronograma páginas 12–13. O PDF inclui início do edital 002/2026 para bombeiros após anexos PMPE; esse trecho foi excluído da matriz.

## Achados abertos

| ID | Gravidade | Evidência | Decisão |
|---|---|---|---|
| ED-001 | HIGH | Tabela 10.3 prevê Português, mas seção comum QOM/QOD inicia em História PE | BLOCKED_PENDING_OFFICIAL_CONFIRMATION; não transportar programa QOPM |
| ED-002 | MEDIUM | Gestão enumera 1–10 e 12–22; item 11 ausente | Preservar ordinal; não inventar GS-11; comparar PDF original/retificação |
| ED-003 | HIGH | Espelho do DOE ainda sem confronto direto com publicação oficial e retificações | Matriz extraída, não congelada |
| ED-004 | MEDIUM | Item 10.1.3 menciona língua estrangeira, mas tabela QOM não a contém | Não acrescentar idioma ao curso; pedir confirmação documental se persistir |

## Regras extraídas

Tabela 10.3: 15 LP + 5 História; 15 Gestão + 5 Saúde Pública; 30 CE. Cada questão 1 ponto, objetiva 70 e redação 30. Item 10.1.4: 30% por bloco (6/20, 6/20, 9/30), nenhuma área zerada e ≥21/70 no total. Passar mínimos não garante classificação ou correção da redação.

Item 11.20: objetiva e redação juntas em 5h. Redação: dissertação (12.2), mínimo 9/30 (12.3.b), 15–20 linhas (12.6), rubrica 8/8/7/7 (tabela 12.2). Para cargo 402, tabela 12.1 limita correção a posições 60 AC, 6 PcD, 24 pretos/pardos, 6 indígenas, 6 quilombolas, respeitando regras de empate e ausência de remanejamento; valores de correção não são vagas do cargo.

Item 1.4.2: legislação vigente em 29/09/2026. Anexo I: prova prevista em 21/02/2027; horário/local em 02/02/2027 e cartão em 15/02/2027. Turno tarde para cargo 402 (tabela 2.1); não inventar hora exata.

Status: PARTIAL_VERIFICATION. Não há validação oficial do programa de Português nem declaração de ausência de retificações.

## Atualização 006 — confronto textual primário

EVIDENCE: SRC-015, matéria oficial CEPE, páginas 1 e 26. ED-001 e ED-002 também ocorrem no texto primário; continuam abertos. ED-003 passa de comparação primária pendente para PRIMARY_ANNEX_TEXT_COMPARED_RETIFICATIONS_INCOMPLETE: os 62 tópicos explícitos conferidos, matriz ainda NOT_FROZEN. Comparação de bytes/assinatura e auditoria integral das regras continuam pendentes. ED-004 não foi resolvido nesta leitura. O programa QOPM não substitui o QOM.

## Atualização 018 — cópia e matriz rastreáveis

Reaberta a mesma cópia SRC-001: tabela/anexo visualmente conferidos, 62/62 textos normalizados coincidem, hash registrado. Isso reforça a extração anterior sem resolver ED-001–004. O PDF contém marca PCI e nenhum campo de assinatura foi detectado pelo parser; validação criptográfica continua NOT_RUN. Não promover esta cópia a bytes oficiais. [Relatório](EDITAL_COPY_AUDIT.md).

## Consulta e esclarecimento 036

Nova consulta não resolveu ED-001/002/004 nem completou ED-003. [Rascunho](CLARIFICATION_REQUEST.md) reúne as três perguntas, sem envio ou protocolo. Retificações INCOMPLETE e matriz NOT_FROZEN preservadas; checkpoint aplica a proibição de autoria antes do marco 1. Não usar resumos comerciais para definir programa ausente.

## Confronto AOCP e retificação — lote 038

SRC-061 (abertura primária AOCP) confirma os 62 textos da matriz; página PDF14/impressa26. SRC-062 primeiro termo lido, sem alteração do Anexo II/10.1.3. ED-003 parcialmente resolvido quanto à leitura da primária; bytes/assinatura e inventário completo de atos ainda pendentes. ED-001/002/004 continuam abertos; ED-005/006 registram conflitos TAF/cronograma. [Auditoria](RETIFICATION_01_REVIEW.md). Matriz NOT_FROZEN, sem inferir programa LP, item GS-11 ou idioma QOM.
