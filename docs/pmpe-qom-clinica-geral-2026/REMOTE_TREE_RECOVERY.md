# Recuperação da árvore remota

Checkpoint054 — 18/10/2026.

## Evidência

- Última árvore íntegra conhecida049:2d4be57ed898a237c60b18fa3b975794d96f89ca,4541 entradas.
- Árvore050:3f5dfbcdc3a8be2f545fb7007faca25f17bf2026,22 entradas.
- Árvore053:d4fbf128c1c6cf1fdae5e979a5ad3a7fbc812e86,34 entradas.

## Correção

Restaurar cada blob do049 ausente no053, preservando o SHA de todos os blobs presentes no053. Construção de diretórios de baixo para cima, sem depender de um checkout local incompleto. A união contém3781 blobs antes dos documentos deste checkpoint. Cada caminho/SHA foi comparado à árvore candidata recursiva.

A perda está localizada na passagem049→050; a causa exata da construção incompleta não foi comprovada. Não houve force-push nem reescrita dos commits. Os comentários dos checkpoints050–053 permanecem.

## Prevenção

Antes de mover a referência, comparar a árvore candidata com o pai: nenhum arquivo pode desaparecer sem alteração explicitamente planejada. Validar presença de apps/api/go.mod, workflow editorial, fontes e ambos os manifestos. Conferir o CI no SHA novo.

## Saldo

97 questões estruturadas e comentadas,0/3000 aprovadas; faltam3000. Recuperação técnica não aprova conteúdo nem constitui deploy.


CI054 confirmado: ambos os jobs (checkpoint e importador Go real em dry-run) passaram em https://github.com/luandev93/aprova/actions/runs/39096268518 . A validação do novo terceiro manifesto depende do CI055.
