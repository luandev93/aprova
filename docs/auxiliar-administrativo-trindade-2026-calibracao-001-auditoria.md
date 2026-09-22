# Auxiliar Administrativo — auditoria do lote de calibração 001

Atualizado: 2026-09-22.
Branch: `content/auxiliar-administrativo-trindade-2026`.

## Escopo

Primeiro lote editorial de calibração, ainda **não importável** e com `review_status=PENDENTE`.

Arquivos:
- `calibracao-lote-001-portugues.json`;
- `calibracao-lote-001-informatica.json`;
- `calibracao-lote-001-conhecimentos-profissionais.json`;
- `calibracao-lote-001-direito-administrativo.json`.

## Resultado estrutural

- questões produzidas: **40**;
- 10 por disciplina;
- alternativas: **200**;
- cinco alternativas por questão: **40/40**;
- exatamente uma correta: **40/40**;
- posições A–E completas: **40/40**;
- status editorial: **40 PENDENTE**;
- fonte declarada: **40 INEDITA_APROVA_VALIDADA** como identidade editorial prevista, sem apresentar nenhuma como transcrição oficial;
- duplicatas exatas internas: **0**.

## Gabarito

Distribuição intencional apenas para o lote de calibração:

| Letra | Questões |
|---|---:|
| A | 8 |
| B | 8 |
| C | 8 |
| D | 8 |
| E | 8 |

O equilíbrio exato deste lote é uma trava de amostra, não um padrão de sequência a ser repetido na produção. O banco final continuará buscando aproximadamente 18%–22% por letra sem alternância artificial.

## Dificuldade

| Nível | Questões |
|---|---:|
| Fácil | 12 |
| Médio | 16 |
| Difícil | 12 |

Proporção: **30% / 40% / 30%**, igual à meta editorial definida para o curso.

## Comparação com o acervo versionado

Universo versionado já inventariado:
- 7.753 questões nos oito manifests schema v3 principais;
- 1.116 questões em `desafio-simulado`.

Resultados para as 40 questões novas:
- sobreposição exata normalizada com os 7.063 manifests principais: **0**;
- sobreposição exata normalizada com as 1.116 questões de desafio: **0**;
- triagem lexical por Jaccard de palavras, limiar 0,55, contra os manifests principais: **0 candidatos**;
- triagem lexical por Jaccard de palavras, limiar 0,55, contra `desafio-simulado`: **0 candidatos**.

Limitação: comparação lexical não substitui auditoria semântica contra a exportação real do banco de produção nem revisão editorial humana/LLM de raciocínio, situação e distratores. O lote permanece PENDENTE.

## Aderência à calibração IGEDUC

O lote foi construído para reproduzir **características**, não texto:
- enunciado curto e funcional;
- situações de protocolo, atendimento, documentos, sistema e rotina de setor;
- assertivas I–III;
- sequência V/F convertida para alternativa;
- aplicação de regra jurídica a caso concreto;
- distratores por inversão de finalidade, competência, etapa, atributo, exceção ou absolutização.

As referências de inspiração estão registradas em `inspiration_refs` e o fundamento primário, quando necessário, em `source_basis`.

## Gate antes de validar o lote

Para converter qualquer item de PENDENTE para VALIDADA ainda falta:
1. revisão de correção material e atualidade das 40 respostas;
2. revisão de ambiguidade e defensabilidade de cada distrator;
3. revisão de linguagem e nível IGEDUC por disciplina;
4. comparação semântica com o baseline de produção, quando a exportação estiver disponível;
5. verificação de que nenhuma questão reproduz combinação distintiva de enunciado/distratores de prova histórica.

Até lá:
- produzidas: **40**;
- validadas: **0**;
- bloqueadas: **0**.
