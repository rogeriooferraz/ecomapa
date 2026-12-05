# Como contribuir

O EcoMapa é desenvolvido de forma colaborativa. Faça alterações pontuais,
relacionadas a um único objetivo, para facilitar a revisão.

## Registre sua participação

Ao começar a colaborar, adicione seu nome de usuário público ao arquivo
[`CONTRIBUTORS.md`](CONTRIBUTORS.md), se concordar em aparecer na lista.
Mantenha a lista em ordem alfabética, sem diferenciar letras maiúsculas de
minúsculas. Não registre nomes completos, áreas de atuação ou tarefas nesse
arquivo.

## Prepare a contribuição

1. Atualize sua cópia do repositório.
2. Escolha uma tarefa com um objetivo claro.
3. Crie uma branch com um nome que descreva a tarefa, como
   `interface/filtros-laterais`.

## Faça a alteração

- Use nomes claros para os arquivos e mantenha o conteúdo organizado e
  consistente com o projeto.
- Use português do Brasil nos textos de interface, na documentação e nos
  comentários escritos pela equipe. Preserve nomes de API, identificadores de
  código e textos de terceiros quando a tradução alterar seu significado.
- Atualize a documentação quando a mudança afetar o conteúdo, a organização
  ou o uso do projeto.
- Não inclua outros dados pessoais ou informações sensíveis no repositório.

## Revise a alteração

Mantenha testes representativos junto ao código público. Para o backend,
use `backend/tests/test_<assunto>.py` e funções `test_<comportamento>` do
pytest; para componentes mobile funcionais, use `*.test.js` perto do
componente. Cubra contratos, regras puras e limites críticos de publicação
com dados sintéticos. Os testes públicos devem ser pequenos e repetíveis,
sem rede ou credenciais por padrão. A suíte privada `ecomapa-validation`
organiza os testes independentes e mais amplos por recurso, integração e
regressão em `tests/features/<recurso>/`.

Execute os testes públicos pertinentes e relate o que ainda depende de um
serviço Flask/PostgreSQL ou de um dispositivo. Uma verificação estática do
OpenAPI não comprova a execução da API.

Antes de preparar o commit, confira se a mudança atende ao objetivo, se os
arquivos e textos seguem as regras acima e se não há alterações sem relação
com a tarefa. Execute as verificações pertinentes e examine o diff completo.

## Escreva a mensagem de commit

Escreva a mensagem em português do Brasil. No assunto, use um verbo
estritamente na 3ª pessoa do singular do presente do indicativo (ex.:
`Adiciona`, `Corrige`, `Remove`, `Altera`, `Substitui`, `Atualiza`,
`Refatora`). Use frase normal, com até 50 caracteres, sem prefixo de
tipo/escopo e sem ponto final.

Identifique no assunto a mudança principal e seu alvo, para que o histórico
seja compreensível sem abrir o diff. Nomeie o artefato, comportamento ou área
afetada quando o alvo puder ficar ambíguo: prefira `Esclarece regras de
commit` a `Esclarece regras`. Deixe detalhes e motivos no corpo.

Separe o assunto do corpo com uma linha em branco. No corpo, explique o que
mudou e por quê, com linhas de até 72 caracteres. Mantenha cada commit
coerente; não misture mudanças independentes. Esta convenção vale para novos
commits e não exige reescrever o histórico existente.

Use um parágrafo para cada assunto distinto no corpo da mensagem, com uma
linha em branco entre parágrafos. Evite frases evidentes como "inclui
documentação e testes"; cite documentos ou testes específicos somente
quando explicarem uma mudança ou decisão relevante.

Exemplo de mensagem antes do trailer gerado por `--signoff`:

```text
Adiciona protótipo mobile

Cria duas telas para orientar a equipe de design. Reproduz o mapa e os
textos do site sem integração funcional.
```

Ao sugerir uma mensagem, examine primeiro o diff preparado no índice. Se não
houver alterações preparadas, examine o diretório de trabalho, incluindo
arquivos novos. Se ele também estiver limpo, examine `git show HEAD`.

## Crie o commit

Adicione somente os arquivos da mudança e use `git commit --signoff` para
gerar o trailer `Signed-off-by` com a identidade configurada no Git. Não
escreva esse trailer manualmente. Confira a mensagem final e o trailer com
`git show -s --format=full HEAD`. Um commit não autoriza a implantação.

## Compartilhe a contribuição

Quando pertinente, abra um Pull Request pequeno e objetivo para revisão.
Não reúna mudanças independentes no mesmo Pull Request.
