#!/usr/bin/env python3
"""Monta drafts/CON-25.json (Resolução CONTRAN 969/2022, arts. 46 a 65)."""
import json
import os
import re
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

MD = """# CON-25 — Resolução 969/2022 — dublê, PNU, sanções e vigência

## Objetivo

Fechar o estudo da Resolução CONTRAN nº 969/2022 nos pontos que o edital cobra: guarda e acesso aos registros do estabelecimento, punição pela falta de escrituração, o processo administrativo de troca de placas em caso de clonagem, a convivência entre a PNU e a PIV e a vigência da norma.

## 1. Guarda dos registros (arts. 46 a 48)

A via original da ordem de serviço e seus complementos ficam arquivadas no estabelecimento, em meio físico ou digital, por doze meses contados do primeiro dia do mês subsequente ao da emissão (art. 46). O termo inicial não é a data da emissão: o prazo começa no dia 1º do mês seguinte.

As listagens vistadas pelo órgão executivo de trânsito, ou os arquivos digitais correspondentes, ficam arquivadas por cinco anos (art. 47). São prazos distintos: doze meses para a ordem de serviço e cinco anos para as listagens.

Autoridades de trânsito e autoridades policiais têm acesso às ordens de serviço, ao controle informatizado e às listagens sempre que solicitarem. Se os registros forem físicos, não podem retirá-los do estabelecimento (art. 48). Consulta, não apreensão.

## 2. Falta de escrituração (art. 49)

Quatro condutas recebem a multa prevista para as infrações gravíssimas: falta de escrituração dos livros do art. 41, atraso em realizá-la, fraude e recusa de exibição. A punição é independente das demais cominações legais. O art. 60, VI, repete a hipótese e a enquadra no art. 238 do CTB.

## 3. Processo de troca de placas por clonagem (arts. 50 a 55)

### 3.1 Instauração

Comprovada a existência de outro veículo automotor circulando com a mesma combinação alfanumérica de PIV, a troca das placas é feita mediante processo administrativo instaurado pelo órgão ou entidade executivo de trânsito de registro do veículo (art. 50). O processo começa com requerimento do proprietário, acompanhado da documentação comprobatória (art. 51). Instaurado o processo e enquanto não houver a troca, insere-se a restrição administrativa "suspeita de clonagem" no cadastro do veículo original; a retirada dessa restrição é facultada a pedido do proprietário (art. 51, parágrafo único).

### 3.2 Documentos (art. 52)

O requerimento é instruído com cópias (documento de identificação e CPF, ou contrato social e CNPJ; CRLV-e; notificação de autuação indevida, se houver; imagem do veículo quando a infração foi registrada por sistema automático; microfilme do auto lavrado por agente; recurso interposto), fotografias coloridas da frente, da traseira e das laterais, com descrição dos pontos divergentes, informações que comprovem a existência do dublê, cópia do expediente que autorizou a remarcação do chassi quando a gravação não for original, laudo de vistoria de identificação veicular e laudo pericial do Instituto de Criminalística competente. Os originais dos documentos de identificação e do recurso podem ser solicitados no curso do processo, assim como outros documentos (parágrafo único).

### 3.3 Conclusão (art. 53)

Concluído o processo com a comprovação da clonagem, o órgão estadual ou do Distrito Federal insere "CL" ao final do VIN e do número do motor no registro do veículo original; cria novo registro no RENAVAM, com novo número e nova PIV; realiza novo emplacamento; retira os dados do proprietário do registro cujo VIN termine em CL, lançando a expressão "Registro de veículo clonado"; anota essa restrição; e dá baixa por clonagem nesse registro. Havendo gravame financeiro, a instituição credora é oficiada e responde exclusivamente pela inclusão da restrição sobre a nova placa; havendo restrição judicial ou "RFB", o juízo e a Receita Federal são informados.

### 3.4 Débitos, migração e pontuação (arts. 54, 55 e 62)

A troca exige o pagamento de todos os débitos, impostos, taxas e multas vinculados ao registro, exceto os gerados pelo veículo dublê ou clone (art. 54). Os procedimentos em curso relativos às infrações do veículo original migram para o novo cadastro, e a pontuação das multas comprovadamente cometidas pelo clone é excluída do prontuário do proprietário ou condutor (art. 55 e parágrafo único). As infrações do clone são registradas para o veículo que possua os caracteres CL ao final do VIN, para eventual atribuição de responsabilidade (art. 62).

## 4. PNU, PIV especiais e vigência (arts. 56 a 65)

O sistema de PIV é exigido no primeiro emplacamento e, para veículos em circulação, na substituição de placa por mudança de categoria ou por furto, extravio, roubo ou dano, na mudança de Município ou de Unidade da Federação e na instalação da segunda placa traseira (art. 56, § 1º).

Quem circula com PNU pode manter a placa até o sucateamento e optar pela PIV a qualquer tempo; é vedado aos órgãos estaduais e aos estampadores exigir a troca fora daquelas hipóteses (art. 57 e § 2º). Adotada a PIV, os caracteres originais permanecem no cadastro e constam no campo "placa anterior" do CRLV-e, e o veículo continua consultável pelas duas combinações (§ 1º).

Empresas credenciadas antes da Resolução seguem prestando serviços até o fim do prazo, vedada a prorrogação em desacordo com a norma (art. 58). Para as PIV especiais do Anexo I, o órgão máximo executivo de trânsito da União adequa os sistemas RENAVAM e RENAINF (art. 59). Os Anexos ficam disponíveis no sítio desse órgão (art. 63). Ficam revogadas a Deliberação nº 260/2022 e dezenove Resoluções anteriores (art. 64). A vigência começou em 1º de julho de 2022 (art. 65).

## 5. Sanções (arts. 60 e 61)

O descumprimento da Resolução sujeita o infrator, conforme o caso, às penalidades do CTB: art. 221 para PIV em desacordo com as especificações de elementos, material, cores ou dimensões, QR Code arranhado ou desgastado que impeça a leitura, uso indevido de PIV-Fab, PIV-Exp, placa de representação ou de coleção, PNU sem lacre ou com tarjeta irregular; art. 230, I, para QR Code violado, adulterado, raspado, suprimido ou falsificado, lacre violado, placa com inscrição diferente do registro ou não registrada; art. 230, III, para dispositivo que neutralize medidor ou dificulte a leitura; art. 230, IV, para veículo sem qualquer das placas ou que encobre a traseira sem a segunda PIV; art. 230, VI, para caracteres ilegíveis; art. 238 para a falta de escrituração; e art. 250, III, para PIV traseira apagada à noite. Uma sanção não afasta outras previstas no CTB. O órgão máximo executivo da União define parâmetros e procedimentos (art. 61).

## 6. Exemplos de aplicação

1. Ordem de serviço emitida em 20 de agosto de 2022: o prazo de guarda corre de 1º de setembro de 2022 e termina em 31 de agosto de 2023.
2. Requerimento de troca de placas por clonagem sem o laudo pericial do Instituto de Criminalística: o processo fica incompleto, porque o art. 52, VI, exige esse laudo.

## 7. Erros comuns

- Contar os doze meses da data da emissão, e não do primeiro dia do mês seguinte.
- Achar que a autoridade policial pode levar a ordem de serviço física: o art. 48 veda a retirada.
- Atribuir a instauração do processo ao órgão municipal ou à autoridade que autuou: compete ao órgão de registro do veículo.
- Supor que o veículo original é baixado: a baixa por clonagem é do registro com VIN terminado em CL.
- Exigir a troca da PNU de quem ainda circula com ela.

## Carrossel

- AT-CON-226
- AT-CON-227
- AT-CON-228
- AT-CON-229
- AT-CON-230
- AT-CON-231
- AT-CON-232
- AT-CON-233
"""

TAUGHT = [
    "prazo de arquivamento da via original da ordem de serviço e seus complementos: doze meses do primeiro dia do mês subsequente ao da emissão, em meio físico ou digital (art. 46)",
    "arquivamento das listagens vistadas e dos arquivos digitais correspondentes pelo prazo de cinco anos (art. 47)",
    "acesso de autoridades de trânsito e policiais às ordens de serviço, ao controle informatizado e às listagens, vedada a retirada dos registros físicos (art. 48)",
    "multa de infração gravíssima para falta de escrituração, atraso, fraude e recusa de exibição dos livros do art. 41, independentemente das demais cominações legais (art. 49 e art. 60, VI)",
    "instauração do processo de troca de PIV por clonagem pelo órgão executivo de trânsito de registro do veículo, mediante requerimento do proprietário (arts. 50 e 51)",
    "restrição administrativa de suspeita de clonagem, com retirada facultada a pedido do proprietário (art. 51, parágrafo único)",
    "documentos que instruem o requerimento, incluídos o laudo de vistoria de identificação veicular e o laudo pericial do Instituto de Criminalística (art. 52)",
    "providências ao fim do processo: CL no VIN e no motor, novo registro no RENAVAM, nova PIV, novo emplacamento, restrição de registro de veículo clonado e baixa por clonagem (art. 53)",
    "ofício à instituição credora em caso de gravame financeiro e comunicação ao juízo e à Receita Federal (art. 53, §§ 1º a 3º)",
    "pagamento de débitos antes da troca, exceto os gerados pelo veículo dublê ou clone (art. 54)",
    "migração dos procedimentos em curso para o novo cadastro e exclusão da pontuação das multas do clone (art. 55)",
    "registro das infrações do clone para o veículo com CL ao final do VIN (art. 62)",
    "exigência da PIV no primeiro emplacamento e nas hipóteses do art. 56, § 1º",
    "PNU mantida até o sucateamento, adoção voluntária da PIV e vedação de exigir a troca (art. 57)",
    "empresas credenciadas até o fim do prazo, PIV especiais do Anexo I, anexos disponíveis no sítio do órgão máximo executivo, revogações e vigência em 1º de julho de 2022 (arts. 58 a 65)",
    "sanções do art. 60, com destaque para a distinção entre QR Code arranhado (art. 221) e QR Code violado ou adulterado (art. 230, I)",
]

Q = []

Q.append({
    "id": "AT-CON-226",
    "statement": "Sobre a guarda dos registros da Resolução CONTRAN nº 969/2022, julgue as assertivas.\n"
                 "I. A via original da ordem de serviço e seus complementos devem ser arquivadas pelo estabelecimento por doze meses, contados do primeiro dia do mês subsequente ao de sua emissão, em meio físico ou digital.\n"
                 "II. As listagens vistadas pelo órgão executivo de trânsito, ou os arquivos digitais correspondentes, devem ser arquivadas pelo prazo de cinco anos.\n"
                 "III. Autoridades de trânsito e policiais podem retirar do estabelecimento a via física da ordem de serviço, mediante recibo.\n"
                 "IV. O prazo de cinco anos das listagens vistadas conta-se do primeiro dia do mês subsequente ao da vistoria.\n"
                 "Estão corretas:",
    "options": [
        "I e III.",
        "II e IV.",
        "I e II.",
        "II, III e IV.",
        "I, III e IV.",
    ],
    "correct_index": 2,
    "explanation": "O art. 46 fixa doze meses para a via original da ordem de serviço e seus complementos, contados do primeiro dia do mês subsequente ao da emissão, admitido o arquivamento em meio físico ou digital, o que confirma a assertiva sobre a ordem de serviço. O art. 47 fixa cinco anos para as listagens vistadas e os arquivos digitais correspondentes, o que confirma a assertiva sobre as listagens. A assertiva sobre retirada por autoridade policial contraria o art. 48: há acesso sempre que solicitado, mas é vedado retirar do estabelecimento os registros físicos. A assertiva que desloca o termo inicial das listagens para o primeiro dia do mês subsequente ao da vistoria não tem base no art. 47, que fixa apenas o prazo de cinco anos. Por isso, apenas as assertivas sobre a ordem de serviço e sobre as listagens estão corretas.",
    "difficulty": "MEDIO",
    "device": "arts. 46 a 48",
    "subtopic": "prazos de guarda e acesso aos registros",
})

Q.append({
    "id": "AT-CON-227",
    "statement": "Durante fiscalização em um estabelecimento que mantém ordens de serviço em pastas físicas, um agente de trânsito informa ao responsável que levará os documentos para análise na sede do órgão. Nos termos do art. 48 da Resolução CONTRAN nº 969/2022, o agente",
    "options": [
        "pode consultar as ordens de serviço, o controle informatizado e as listagens sempre que solicitar, mas não pode retirá-las enquanto forem físicas.",
        "pode retirar as ordens de serviço, desde que assine recibo e devolva os documentos ao estabelecimento em até trinta dias.",
        "só terá acesso aos registros se apresentar ordem judicial, pois a consulta alcança apenas as listagens já vistadas pelo órgão, e não as ordens de serviço arquivadas.",
        "pode retirar as ordens de serviço somente para instruir processo de clonagem, mediante requerimento do proprietário do veículo.",
        "depende de autorização do órgão executivo de trânsito estadual para consultar o controle informatizado, inacessível às autoridades policiais.",
    ],
    "correct_index": 0,
    "explanation": "O art. 48 assegura às autoridades de trânsito e às autoridades policiais acesso às ordens de serviço, ao controle informatizado e às listagens sempre que as solicitarem, vedando a retirada do estabelecimento quando os registros forem físicos. O acesso não depende de recibo nem de prazo de devolução, porque a retirada é proibida. Também não se exige ordem judicial: a norma cria acesso direto e amplo, e não restrito às listagens. A retirada não é autorizada para instruir processo de clonagem, que se inicia por requerimento do proprietário acompanhado de documentação (art. 51). A consulta ao controle informatizado não depende de autorização do órgão estadual e alcança as autoridades policiais. Consultar, sim; levar, não.",
    "difficulty": "FACIL",
    "device": "art. 48",
    "subtopic": "acesso de autoridades e vedação de retirada",
})

Q.append({
    "id": "AT-CON-228",
    "statement": "Assinale a afirmativa incorreta a respeito das consequências da falta de escrituração dos livros de registro de que trata a Resolução CONTRAN nº 969/2022.",
    "options": [
        "A falta de escrituração dos livros é punida com a multa prevista para as infrações gravíssimas.",
        "A recusa de exibição dos livros é punida apenas com advertência por escrito, por se tratar de falta de natureza formal.",
        "O atraso na escrituração dos livros sujeita o estabelecimento à multa prevista para as infrações gravíssimas.",
        "A fraude na escrituração dos livros é punida com a multa prevista para as infrações gravíssimas, independentemente das demais cominações legais.",
        "A recusa de exibição dos livros é punida com a multa prevista para as infrações gravíssimas, sem prejuízo das demais cominações legais.",
    ],
    "correct_index": 1,
    "explanation": "O art. 49 pune com a multa prevista para as infrações gravíssimas a falta de escrituração dos livros do art. 41, o atraso, a fraude e a recusa de exibição, independentemente das demais cominações legais; o art. 60, VI, repete a hipótese e a enquadra no art. 238 do CTB. Não existe sanção de advertência isolada para a recusa de exibição, que recebe o mesmo tratamento das demais condutas. As afirmativas que descrevem falta de escrituração, atraso e fraude reproduzem corretamente a multa de infração gravíssima. A que trata da recusa de exibição como multa gravíssima, sem prejuízo das demais cominações, também está correta. A única incorreta é a que substitui a multa por advertência.",
    "difficulty": "FACIL",
    "device": "art. 49 e art. 60, VI",
    "subtopic": "sanção pela falta de escrituração dos livros",
})

Q.append({
    "id": "AT-CON-229",
    "statement": "Comprovada a existência de outro veículo automotor circulando com combinação alfanumérica de PIV igual à do veículo original, a troca das placas, conforme o Capítulo X da Resolução CONTRAN nº 969/2022,",
    "options": [
        "será determinada de ofício pela autoridade de trânsito que constatar a clonagem, independentemente de requerimento do proprietário e de prévia instrução do pedido.",
        "será instaurada pelo órgão executivo de trânsito do Município onde ocorreu a infração, com base no auto de infração lavrado.",
        "dependerá de autorização do órgão máximo executivo de trânsito da União, que definirá a nova combinação alfanumérica.",
        "será realizada por processo administrativo instaurado pelo órgão executivo de trânsito de registro do veículo, a partir de requerimento do proprietário.",
        "será realizada por meio de processo judicial, cabendo ao juízo competente determinar a substituição dos caracteres de identificação e comunicar o órgão de trânsito.",
    ],
    "correct_index": 3,
    "explanation": "O art. 50 determina que a troca das PIV, com substituição de caracteres alfanuméricos de identificação, seja feita mediante processo administrativo instaurado pelo órgão ou entidade executivo de trânsito de registro do veículo. O art. 51 acrescenta que o processo tem início com requerimento do proprietário, acompanhado da documentação comprobatória. Não há instauração de ofício pela autoridade que constata a clonagem, nem competência do órgão municipal do local da infração, nem do órgão máximo executivo da União para autorizar a troca, nem do juízo para determiná-la. Instaurado o processo e antes da troca, insere-se a restrição de suspeita de clonagem, facultada a retirada a pedido do proprietário (art. 51, parágrafo único).",
    "difficulty": "MEDIO",
    "device": "arts. 50 e 51",
    "subtopic": "instauração do processo de troca de PIV por clonagem",
})

Q.append({
    "id": "AT-CON-230",
    "statement": "Um proprietário apresenta requerimento de instauração do processo administrativo de troca de placas por suspeita de clonagem. Entre os documentos exigidos pelo art. 52 da Resolução CONTRAN nº 969/2022, consta",
    "options": [
        "laudo pericial elaborado pelo Instituto de Criminalística competente, com as características do veículo.",
        "laudo técnico emitido por oficina credenciada pelo órgão executivo de trânsito municipal, atestando a originalidade da pintura.",
        "certidão negativa de débitos expedida pelo órgão executivo de trânsito estadual e renovada a cada noventa dias.",
        "cópia do boletim de ocorrência policial, único documento admitido para comprovar a existência do clone.",
        "autorização prévia do órgão máximo executivo de trânsito da União para a remarcação do chassi, em qualquer hipótese.",
    ],
    "correct_index": 0,
    "explanation": "O art. 52, VI, exige laudo pericial elaborado pelo Instituto de Criminalística competente, com as características do veículo. O inciso V pede laudo de vistoria de identificação veicular; o inciso II, fotografias coloridas da frente, da traseira e das laterais; o inciso I, cópias do documento de identificação e CPF ou do contrato social e CNPJ, do CRLV-e e da notificação de autuação indevida, entre outros. Não se exige laudo de oficina credenciada pelo Município, nem certidão negativa de débitos: o art. 54 condiciona a troca ao pagamento de débitos, o que é providência distinta. O boletim de ocorrência não é documento único nem previsto. A cópia do expediente de remarcação do chassi só se exige quando a gravação não é original (inciso IV).",
    "difficulty": "MEDIO",
    "device": "art. 52",
    "subtopic": "documentos que instruem o requerimento",
})

Q.append({
    "id": "AT-CON-231",
    "statement": "Concluído o processo administrativo com a comprovação da existência de veículo dublê ou clone, o órgão executivo de trânsito do Estado adota as providências do art. 53 da Resolução CONTRAN nº 969/2022. NÃO está entre elas",
    "options": [
        "inserir os caracteres \"CL\" ao final do VIN e do número do motor no registro do veículo original.",
        "criar novo registro no sistema RENAVAM para o veículo original, com as mesmas informações do registro anterior, exceto os caracteres CL, gerando novo número e nova PIV.",
        "realizar novo emplacamento do veículo original com a nova PIV.",
        "anotar a restrição administrativa \"Registro de veículo clonado\" no registro cujo VIN termine em \"CL\".",
        "cancelar em definitivo o registro do veículo original, que passa a ser identificado apenas pelos caracteres \"CL\".",
    ],
    "correct_index": 4,
    "explanation": "O art. 53, I a VI, manda inserir CL ao final do VIN e do número do motor, criar novo registro no RENAVAM com novo número e nova PIV, emplacar novamente o veículo original, retirar os dados do proprietário do registro cujo VIN termina em CL, anotar a restrição de registro de veículo clonado e dar baixa por clonagem nesse registro. O veículo original não é cancelado: recebe novo registro e nova placa, mantendo o proprietário. A baixa recai sobre o registro com VIN terminado em CL. Havendo gravame, a credora é oficiada e responde pela inclusão da restrição na nova placa (§ 1º); restrição judicial e restrição da Receita Federal são comunicadas (§§ 2º e 3º). As infrações do clone são registradas para o veículo com CL (art. 62).",
    "difficulty": "DIFICIL",
    "device": "art. 53, I a VI",
    "subtopic": "providências ao fim do processo de clonagem",
})

Q.append({
    "id": "AT-CON-232",
    "statement": "Antes de efetivar a troca das placas do veículo original, o órgão executivo de trânsito verifica a existência de débitos e de infrações em curso. Nos termos dos arts. 54, 55 e 62 da Resolução CONTRAN nº 969/2022,",
    "options": [
        "a troca exige o pagamento de todos os débitos vinculados ao registro, inclusive os gerados pelo veículo dublê ou clone.",
        "a troca exige o pagamento de todos os débitos, impostos, taxas e multas vinculados ao registro, exceto os gerados pelo veículo dublê ou clone.",
        "a troca independe de quitação de débitos, pois a instauração do processo administrativo suspende a exigibilidade das multas do veículo original.",
        "apenas as multas devem ser quitadas antes da troca, ficando os impostos e as taxas a cargo do novo registro criado no RENAVAM.",
        "a quitação é exigida somente quando houver gravame financeiro sobre o veículo, hipótese em que a instituição credora responde pelos débitos.",
    ],
    "correct_index": 1,
    "explanation": "O art. 54 condiciona a troca ao pagamento de todos os débitos, impostos, taxas e multas vinculados ao registro do veículo, exceto os gerados pelo veículo dublê ou clone. Incluir as multas do clone entre os débitos exigidos contraria a exceção. Não há dispensa geral por instauração do processo, nem quitação limitada às multas, nem exigência restrita aos casos de gravame: o art. 53, § 1º, apenas manda oficiar a credora para suspender ou cancelar a restrição financeira, que responde pela inclusão da restrição na nova placa. O art. 55 migra os procedimentos em curso para o novo cadastro e exclui do prontuário a pontuação das multas comprovadamente do clone; o art. 62 registra as infrações do clone para o veículo com CL.",
    "difficulty": "MEDIO",
    "device": "arts. 54, 55 e 62",
    "subtopic": "débitos, migração de procedimentos e pontuação",
})

Q.append({
    "id": "AT-CON-233",
    "statement": "Um proprietário de veículo em circulação, emplacado no padrão antigo (PNU), procura o órgão executivo de trânsito estadual e ouve que a substituição pela PIV seria obrigatória desde a vigência da Resolução. A orientação correta, à luz da Resolução CONTRAN nº 969/2022, é que",
    "options": [
        "a substituição é obrigatória para todos os veículos em circulação desde a vigência da Resolução, fixada em 1º de julho de 2022.",
        "a substituição é obrigatória no prazo de cinco anos, contados da publicação, sob pena de cancelamento do registro do veículo.",
        "o veículo pode circular com a PNU até o sucateamento, sendo facultativa a adoção da PIV, vedada a exigência de troca fora das hipóteses do art. 56, § 1º.",
        "a PNU pode ser mantida, mas o proprietário que optar pela PIV perde a possibilidade de consultar o veículo pela combinação alfanumérica anterior, excluída do cadastro.",
        "a exigência de troca pode ser feita pelo estampador credenciado, responsável por atualizar o cadastro estadual do veículo.",
    ],
    "correct_index": 2,
    "explanation": "O art. 57 permite que o veículo em circulação com PNU mantenha a placa até o sucateamento e opte pela PIV a qualquer tempo, ressalvado o art. 56, § 1º; o § 2º veda aos órgãos estaduais e aos estampadores exigir a substituição. A vigência em 1º de julho de 2022 (art. 65) não criou obrigação de troca para toda a frota. Não há prazo de cinco anos nem cancelamento do registro por manter a PNU: cinco anos é o prazo de guarda das listagens vistadas (art. 47). Adotada a PIV, os caracteres originais permanecem no cadastro e no campo placa anterior do CRLV-e, com consulta pelas duas combinações (art. 57, § 1º). O estampador não pode exigir a troca (art. 57, § 2º).",
    "difficulty": "DIFICIL",
    "device": "arts. 56, 57 e 65",
    "subtopic": "PNU até o sucateamento e vigência",
})

data = {
    "lote": "CON-25",
    "topic_key": "CON-25",
    "lesson": {
        "title": "CON-25 — Resolução 969/2022 — dublê, PNU, sanções e vigência",
        "content_markdown": MD,
        "taught_points": TAUGHT,
    },
    "questions": Q,
}

# --- verificações de contrato ---
def wc(s):
    return len(re.findall(r"\b[\wÀ-ÿ'-]+\b", s))

problems = []
n = wc(MD)
if not (700 <= n <= 1200):
    problems.append(f"aula com {n} palavras")
for q in Q:
    st, ex, opts = q["statement"], q["explanation"], q["options"]
    if not (30 <= len(st) <= 700):
        problems.append(f"{q['id']} enunciado {len(st)}")
    if not (350 <= len(ex) <= 900):
        problems.append(f"{q['id']} comentário {len(ex)}")
    if len(opts) != 5:
        problems.append(f"{q['id']} opções {len(opts)}")
    lens = [len(o) for o in opts]
    mean = sum(lens) / 5
    if lens[q["correct_index"]] > 1.55 * mean:
        problems.append(f"{q['id']} correta muito longa {lens}")
    if re.search(r"\b(?:[Aa]lternativa|[Oo]pção|[Ll]etra)\s+[A-E]\b", ex):
        problems.append(f"{q['id']} cita letra")

pos = {}
for q in Q:
    pos[q["correct_index"]] = pos.get(q["correct_index"], 0) + 1
print("gabarito:", pos, "max:", max(pos.values()) / len(Q))
print("dificuldades:", {d: sum(1 for q in Q if q["difficulty"] == d) for d in ("FACIL", "MEDIO", "DIFICIL")})
print("palavras da aula:", n)
for q in Q:
    lens = [len(o) for o in q["options"]]
    print(q["id"], "st", len(q["statement"]), "ex", len(q["explanation"]), "correta_longest?", lens[q["correct_index"]] == max(lens), lens)
print("problems:", problems)

out = os.path.join(ROOT, "drafts", "CON-25.json")
json.dump(data, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("gravado", out)
