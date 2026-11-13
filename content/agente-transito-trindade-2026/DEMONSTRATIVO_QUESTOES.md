# Demonstrativo de questões — Agente de Trânsito de Trindade/PE

Atualizado em 13/11/2026. Contagem do [corpus fornecido](referencias/corpus-igeduc-fornecido.txt) e dos exercícios autorais desta branch.

## Revisão parcial enviada em 13/11/2026

O [novo anexo](referencias/corpus-igeduc-revisao-parcial.txt) é uma revisão do acervo recebido. Traz 50 questões de Jati e 38 de Flores. Afogados da Ingazeira e Paulista aparecem em notas, com o conteúdo mantido no arquivo anterior. As 88 questões desta revisão já fazem parte da contagem do acervo.

| Prova | Situação |
| --- | --- |
| Jati | 50 questões, com validação informada pelo usuário. Conferir disponibilidade dos textos-base para exibição ao aluno. |
| Flores | 17 divergências na comparação direta por número com o [gabarito definitivo](https://anexos.cdn.selecao.net.br/uploads/797/concursos/110/anexos/313e1cb7-da52-4022-a409-98c1018c4818.pdf). O caderno oficial tem 40 posições, com 14 e 26 anuladas, e o anexo tem 38 posições consecutivas. Reconciliar enunciado por enunciado antes de usar as letras. No exemplo da CNH cassada (37 no anexo), C descreve infração leve, enquanto D é compatível com o art. 162, II, do CTB. |
| Afogados da Ingazeira | Identificação informada no anexo. Gabarito técnico indicado no próprio arquivo. |
| Paulista | [Gabarito definitivo localizado](https://anexos.cdn.selecao.net.br/uploads/797/concursos/113/anexos/bcc2bd7b-cbda-41e9-b894-909a3766e627.pdf). Cruzar com o tipo de caderno antes de aplicar as respostas. |

A publicação desta revisão permanece pendente de reconciliação dos itens e montagem do conteúdo para o aluno.

## Reaproveitamento do acervo validado do APROVA

Foram incorporadas **170 questões de Português** do Auxiliar Administrativo, com os IDs originais, cinco alternativas, gabarito e comentário. A seleção cobre sete tópicos previstos no Anexo II.F. O [arquivo de questões](reaproveitamento/portugues-auxiliar.json) registra a origem por tópico.

| Tópico | Incorporadas |
| --- | ---: |
| Acentuação gráfica | 18 |
| Coerência textual | 22 |
| Coesão textual | 24 |
| Concordância nominal | 26 |
| Concordância verbal | 28 |
| Ortografia oficial | 28 |
| Pontuação | 24 |
| **Total** | **170** |

A matriz do Auxiliar registra outros 70 itens de Português (interpretação e crase) e 180 de Informática em tópicos também previstos no edital. Os arquivos individuais desses 250 itens ainda precisam ser localizados para incorporação. As 170 questões estão disponíveis na branch para seleção dos simulados. A contagem do piloto autoral abaixo continua própria.

| Acervo recebido | Questões | Formato | Gabaritos informados |
| --- | ---: | --- | --- |
| Jati/CE | 50 | A–D | A 14 · B 8 · C 16 · D 12 |
| Prova sem identificação | 100 | V/F | V 56 · F 44 |
| Flores/PE | 38 | A–D | A 9 · B 10 · C 10 · D 9 |
| Paulista/PE | 50 | A–D | A 15 · B 9 · C 12 · D 14 |
| **Total bruto** | **238** | **138 A–D e 100 V/F** | **238 registros** |

A triagem estrutural confirmou a numeração consecutiva em cada bloco e uma marcação de gabarito por item. As 138 questões de múltipla escolha têm quatro opções e a letra informada existe no item. A conferência com os cadernos, gabaritos definitivos e fontes oficiais segue pendente. As frequências acima descrevem o arquivo recebido.

| Disciplina | Meta do piloto | Rascunhos | Aprovadas na revisão editorial |
| --- | ---: | ---: | ---: |
| Português | 10 | 3 | 0 |
| Informática | 10 | 3 | 0 |
| CTB | 15 | 6 | 0 |
| CONTRAN | 15 | 0 | 0 |
| **Total** | **50** | **12** | **0** |

Há **420 registros** na branch, somando 170 reaproveitados, 238 de referência e 12 autorais. O piloto tem **12 de 50 rascunhos**. A aula de [Português](README.md) já explica pontos que coincidem com respostas dos exercícios. Na montagem do piloto, os itens devem ser apresentados com seu texto-base e o comentário após a resolução.

## Informática — lote inicial

**INF-01.** Uma equipe mantém os relatórios em uma pasta sincronizada entre os computadores. Um servidor apaga um arquivo nessa pasta e a exclusão é propagada. Para recuperar o conteúdo mesmo depois de expirado o prazo da lixeira da plataforma, qual medida atende a esse cenário?

A. Ativar a sincronização em um terceiro computador da equipe.  
B. Programar cópias em um repositório independente, com retenção de versões.  
C. Criar um atalho para a pasta sincronizada na área de trabalho.  
D. Transferir a pasta sincronizada para outro disco do mesmo computador.  
E. Configurar o aplicativo para sincronizar em intervalos maiores.

**INF-02.** Em uma planilha, B2 contém o total de vistorias registradas na primeira região. F1 contém o mesmo fator de ajuste para todas as regiões. A fórmula em C2 será copiada para C3 e C4, usando o total da linha correspondente e sempre o fator de F1. Qual fórmula atende ao objetivo?

A. `=$B$2*F1`  
B. `=B$2*$F1`  
C. `=B2*F$2`  
D. `=B2*$F$1`  
E. `=$B$2*$F$1`

**INF-03.** O setor precisa enviar por e-mail um comunicado a vários destinatários externos. Cada pessoa deve receber a mensagem sem que os endereços dos demais destinatários apareçam no cabeçalho que ela recebe. A equipe fará um único envio. Em qual campo devem ser inseridos os endereços externos?

A. Cco.  
B. Cc.  
C. Para.  
D. Responder a.  
E. Assunto.

### Gabarito comentado

- **INF-01 — B.** Uma cópia independente com retenção permite recuperar uma versão anterior. A replica a exclusão em outro dispositivo. C aponta para a mesma pasta. D altera o local de armazenamento. E apenas adia a propagação.
- **INF-02 — D.** B2 muda de linha e os cifrões mantêm F1 fixa. A fixa B2 e deixa F1 variar. B fixa a linha de B2 e deixa variar a linha do fator. C usa a linha 2 para o fator. E fixa também o total em B2.
- **INF-03 — A.** Cco oculta a lista de destinatários desse campo para os demais destinatários. Cc e Para exibem endereços. Responder a define o destino das respostas. Assunto identifica o tema da mensagem.

O lote está em revisão. A próxima contagem deve manter separadas a triagem do corpus, a autoria e a aprovação editorial.

O [lote inicial de CTB](aulas/ctb-lote-01.md) registra três aulas breves e os IDs das seis questões vinculadas.
