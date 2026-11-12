# Harrison 20e — revisão do pacote de figuras (07/11/2026)

Fonte verificada: PDF da 20ª edição de *Harrison's Self-Assessment and Board Review* fornecido pelo usuário. Material examinado: `solucao_figuras_harrison20.zip`.

**Resultado:** 119 imagens PNG válidas, 119 referências do inventário, 118 questões, zero arquivos faltantes, zero IDs órfãos. Foram encontrados 94 PNGs correspondentes pixel a pixel a objetos de imagem do PDF. As outras 25 eram montagens de painéis e recortes vetoriais; no exame das imagens, **10 exigiram reparo** para remover elementos de outras questões, corrigir recortes ou a orientação e corrigir um ECG trocado.

| Figura | Defeito encontrado | Correção realizada no pacote corrigido |
|---|---|---|
| I-77 | Fotografia de retina misturada à questão I-76 | Extrarir a imagem isolada da retina |
| III-81 | Mistura da TC pulmonar e da face III-84 | Extrair apenas a TC; corrigir orientação |
| III-84 | Mistura da face e da TC III-81 | Extrair apenas a imagem da face; corrigir orientação |
| III-221 | Dorso misturado com fotografias de III-219 e texto | Extrair o dorso isolado; corrigir orientação |
| IV-33 | ECG incluía texto da questão precedente | Recortar exclusivamente o ECG |
| IV-37 | ECG incluía enunciados e alternativas | Recortar o ECG |
| IV-42 | ECG incluía enunciado/barra lateral | Recortar o ECG |
| IV-63A | ECG V1–V3 incluía texto/barra de seção | Recortar os três traçados |
| IV-66 | PNG continha IV-63A, não IV-66 | Extrair o ECG de fibrilação ventricular correto |
| V-3A | Gráfico continha parágrafo e barra lateral | Recortar o gráfico de fluxo-volume, com eixos |

**Duplicidade legítima:** III-172 e III-191 compartilham a mesma imagem também no PDF. **Exceção conhecida:** VII-14 tem figuras A e B; ambas estão no pacote.

O pacote com 119 PNGs corrigidos e `validacao_figuras.json` foi gerado na sessão e entregue na conversa; não foi enviado ao GitHub. O mapa `figure-media-map.json` agora possui `user_supplied_zip_path` para todas as figuras, mas `asset_path` permanece `null` para evitar URL enganosa. Nenhum arquivo visual foi instalado no frontend, e o módulo não foi publicado.

Para conectar imagens de fato é necessário comprovar direitos de distribuição, disponibilizar binários em storage/rota protegida, mapear imagens na persistência e API e testar acesso PMPE autorizado e negado, inclusive página de imagem direta. Mantêm-se os gates de release fechados.
