# Auxiliar Administrativo — auditoria do lote de calibração 001

Atualizado: 2026-09-22.
Branch: `content/auxiliar-administrativo-trindade-2026`.

## Escopo

Primeiro lote editorial de calibração, ainda **não importável** e com `review_status=PENDENTE`.

Distribuição reproduzida conforme a prova de Trindade/PE:
- Língua Portuguesa: 10;
- Informática: 10;
- Conhecimentos Profissionais: 15;
- Direito Administrativo: 15;
- total: **50**.

Arquivos:
- `calibracao-lote-001-portugues.json`;
- `calibracao-lote-001-informatica.json`;
- `calibracao-lote-001-conhecimentos-profissionais.json`;
- `calibracao-lote-001-direito-administrativo.json`.

As questões são originais APROVA inspiradas em estrutura, extensão, demanda cognitiva e armadilhas observadas no corpus IGEDUC. Não são transcrições de provas anteriores.

## Resultado estrutural

- questões produzidas: **50**;
- alternativas: **250**;
- cinco alternativas por questão: **50/50**;
- exatamente uma correta: **50/50**;
- posições A–E completas: **50/50**;
- status editorial: **50 PENDENTE**;
- fonte declarada: **50 INEDITA_APROVA_VALIDADA** como identidade editorial prevista;
- duplicatas exatas internas normalizadas: **0**.

## Gabarito

| Letra | Questões | Percentual |
|---|---:|---:|
| A | 10 | 20% |
| B | 10 | 20% |
| C | 10 | 20% |
| D | 10 | 20% |
| E | 10 | 20% |

O equilíbrio exato deste lote é uma trava de calibração. Na produção em escala, não repetir sequência previsível; manter a faixa agregada de aproximadamente 18%–22% por letra.

## Dificuldade

| Nível | Questões | Percentual |
|---|---:|---:|
| Fácil | 15 | 30% |
| Médio | 20 | 40% |
| Difícil | 15 | 30% |

### Por disciplina

| Disciplina | Questões | Fácil | Médio | Difícil |
|---|---:|---:|---:|---:|
| Língua Portuguesa | 10 | 4 | 3 | 3 |
| Informática | 10 | 4 | 5 | 1 |
| Conhecimentos Profissionais | 15 | 5 | 7 | 3 |
| Direito Administrativo | 15 | 2 | 5 | 8 |

A proporção 30/40/30 é controlada no conjunto, sem forçar cada disciplina a reproduzi-la isoladamente.

## Comparação com o acervo versionado

Universo versionado comparado:
- 7 manifests principais schema v3: **7.063 questões**;
- 6 bancos `desafio-simulado`: **1.116 questões**;
- total: **8.179 questões**.

Resultados para as 50 questões novas:
- sobreposição exata normalizada: **0**;
- triagem lexical por Jaccard de palavras, limiar de alerta **>= 0,55**: **0 candidatos**;
- duplicatas internas: **0**.

Limitações:
- comparação lexical não substitui revisão semântica de raciocínio, situação e distratores;
- não cobre questões existentes exclusivamente no PostgreSQL de produção;
- aprovação global de unicidade permanece bloqueada até a exportação real de produção.

## Evidência jurídica conferida

Os fundamentos do lote foram confrontados com fontes oficiais vigentes:
- Constituição Federal compilada — art. 37, caput e § 6º; arts. 70 e 71;
- Lei nº 8.429/1992 compilada — conceito amplo de agente público e exigência de dolo na redação atual;
- Lei nº 9.784/1999 — proporcionalidade, decadência do art. 54 e convalidação do art. 55;
- Lei nº 14.133/2021 — fiscalização contratual do art. 117 e regime sancionador;
- Código Civil — classificação dos bens públicos.

Pontos conferidos diretamente nas fontes oficiais:
- art. 117, §§ 1º e 2º, da Lei 14.133: registro de ocorrências, regularização e comunicação ao superior quando a providência exceder a competência do fiscal;
- art. 54 da Lei 9.784: decadência de cinco anos para anular ato favorável, salvo má-fé;
- art. 55 da Lei 9.784: possibilidade de convalidação de defeitos sanáveis sem lesão ao interesse público ou prejuízo a terceiros;
- art. 1º, §§ 1º a 3º, da Lei 8.429: exigência de conduta dolosa e insuficiência da mera voluntariedade;
- art. 37, § 6º, da Constituição: responsabilidade da pessoa jurídica e direito de regresso por dolo ou culpa;
- art. 71, I, da Constituição: apreciação das contas anuais do Presidente da República pelo TCU mediante parecer prévio.

## Perfil IGEDUC aplicado

Foram combinados formatos observados no corpus:
- pergunta direta;
- caso administrativo curto;
- assertivas I–III;
- sequência V/F convertida para alternativa;
- regra/exceção;
- identificação de conceito em contexto funcional;
- distratores por absolutização, inversão de finalidade, troca de competência, etapa errada e generalização indevida.

Como Trindade/APROVA exige cinco alternativas, itens históricos V/F e provas de quatro alternativas foram adaptados para A–E sem copiar a redação original.

## Gate antes de validar o lote

Para converter qualquer item de `PENDENTE` para `VALIDADA` ainda falta:
1. revisão editorial final de ambiguidade e defensabilidade de cada distrator;
2. comparação semântica contra o baseline GitHub completo;
3. comparação contra exportação real de produção;
4. confirmação de que nenhuma questão reproduz combinação distintiva de enunciado/distratores de prova histórica;
5. execução dos testes do importador em PostgreSQL isolado.

Até lá:
- produzidas: **50**;
- validadas globalmente: **0**;
- bloqueadas: **0**;
- banco de produção: **não alterado**.
