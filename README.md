# EcoMapa

O **EcoMapa** é uma plataforma proposta para facilitar a localização de
pontos públicos e privados de coleta de resíduos eletro-eletrônicos.

A iniciativa busca reunir informações sobre locais que recebem as diversas
categorias de resíduos, como pilhas, baterias, lâmpadas, eletrônicos e
eletrodomésticos.

## Contexto acadêmico

O EcoMapa é desenvolvido como **Projeto Integrador** da turma de
**Programação de Dispositivos Móveis — período vespertino**, do
**IFSP Campus Diadema**.

O projeto pretende aproximar a população de pontos de coleta e coletores,
facilitando o descarte correto de resíduos eletrônicos e o acesso a informações
relevantes sobre os locais disponíveis.

## Proposta inicial

O escopo do projeto inclui:

- localização de pontos de coleta próximos ao usuário;
- busca por tipo de resíduo;
- identificação de categorias a partir dos dados dos coletores;
- filtros gerados a partir das informações disponíveis;
- informações sobre pontos públicos e privados;
- consulta a dados de contato e atendimento;
- cadastro de usuários e coletores;
- cadastro e validação de pontos de coleta;
- tela de cadastro de pontos de coleta.

O escopo poderá ser ajustado conforme a evolução do projeto.

O contrato estático da API mobile v1.0.0 está em
[`backend/`](backend/README.md). Ainda não há serviço Flask ou banco de
dados implementado neste repositório.
A origem pública planejada no contrato é `https://api.ecomapa.app`.
As rotas usam `API-Version: 1` ou assumem v1 quando o cabeçalho é omitido;
isso não indica que o endereço esteja ativo.

## Colaboração

As orientações para participação no projeto estão em
[`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md).

Cada integrante pode registrar sua participação em
[`docs/CONTRIBUTORS.md`](docs/CONTRIBUTORS.md).

## Interface

A interface é planejada para funcionar de forma responsiva em celulares,
tablets e computadores, priorizando a busca, os filtros e a visualização do
mapa conforme o espaço disponível em cada tela.

## Busca e categorização

A busca é orientada pelo resíduo que o usuário deseja descartar. Termos mais
específicos, como `geladeira`, podem ser associados à categoria correspondente,
como `Eletrodomésticos`, e usados para destacar pontos de coleta que informem
atendimento especializado para esse tipo de item.

As categorias e opções de filtro devem refletir os dados informados pelos
coletores cadastrados, evitando apresentar opções sem pontos de coleta
correspondentes.

O protótipo exibe um mapa interativo centrado em Diadema, usando Leaflet e
mosaicos do OpenStreetMap, sem chave de API. O código do mapa fica em
`frontend/web/js/mapa.js`, e o crédito aos colaboradores do OpenStreetMap
aparece no mapa.

Nesta demonstração, a página mostra três pontos de coleta inteiramente
fictícios. Dois aparecem no mapa e na lista; o terceiro, sem coordenadas,
aparece apenas na lista. Os detalhes incluem categorias, contato quando
disponível e três estados de avaliação: nota, ainda sem avaliações e resumo
indisponível. As estrelas são calculadas de `avaliacao.media`.

Os dados vêm de `frontend/web/js/pontos-demo.js`. Não há consulta à API nem
localização do usuário, e os pontos não representam locais de coleta reais.
Busca, filtros e acesso à conta continuam desativados nesta demonstração.

## Comportamento em telas menores

Em celulares, a interface prioriza a busca e o mapa. Categorias e filtros são
apresentados depois da área principal. Em telas maiores, essas opções passam
para uma barra lateral à esquerda, mantendo o mapa como elemento central da
navegação.

## Arquivos de estilo

As duas páginas usam o CSS minificado do Bootstrap 5.3.8 via CDN. O arquivo
`frontend/web/css/style.css` contém os estilos próprios do mapa interativo, e
`frontend/web/css/watermark.css` contém a marca d'água temporária.

## Protótipo mobile

`frontend/mobile/` contém duas telas visuais em React Native/Expo baseadas nas
páginas web. A [instrução de visualização](frontend/mobile/README.md) mostra
como abrir o protótipo no Expo Snack. O mapa usa o OpenStreetMap; busca,
filtros e envio de cadastro ainda não têm integração funcional.

## Estrutura do projeto

```text
ecomapa/
├── .github/
├── .gitignore
├── docs/
│   ├── CONTRIBUTING.md
│   └── CONTRIBUTORS.md
├── frontend/
│   ├── mobile/
│   │   ├── App.js
│   │   ├── assets/
│   │   │   └── icons/
│   │   ├── components/
│   │   ├── package.json
│   │   ├── screens/
│   │   ├── styles/
│   │   │   └── index.js
│   │   └── README.md
│   └── web/
│       ├── .nojekyll
│       ├── assets/
│       │   └── icons/
│       ├── cadastro.html
│       ├── css/
│       ├── favicon.ico
│       ├── favicon.svg
│       ├── index.html
│       ├── js/
│       │   ├── mapa.js
│       │   ├── modelo-pontos.js
│       │   └── pontos-demo.js
│       ├── site.webmanifest
│       └── tests/
│           └── mapa-web.test.js
└── README.md
```

`frontend/web/` é a raiz do site publicado. Os caminhos entre páginas, estilos e
ícones são relativos a essa pasta. `docs/` reúne a documentação do projeto;
`.gitignore` e `README.md` permanecem na raiz. `frontend/web/js/mapa.js`
inicializa o mapa e renderiza os mesmos pontos na lista.

Em ambos os frontends, `assets/icons/` reúne os ícones de identidade visual.
No site, `css/` e `js/` contêm arquivos com nomes minúsculos que
descrevem sua função (`style.css`, `mapa.js`); os arquivos de favicon e o
manifesto ficam na raiz publicada. No protótipo React Native, arquivos de
componentes e telas usam `PascalCase` (`Map.js`, `Home.js`), e arquivos de estilo
usam nomes minúsculos (`styles/index.js`). Diretórios e imagens usam nomes
minúsculos em ambos. Respeite maiúsculas e minúsculas nos caminhos.

## Visualização local

Na raiz do repositório, execute:

```sh
python3 -m http.server 8000 --directory frontend/web
```

Depois, abra `http://localhost:8000/`. Não é necessário instalar dependências
para visualizar as páginas; Bootstrap e Leaflet são carregados por CDN, e os
mosaicos do mapa vêm do OpenStreetMap.

As regras de coordenadas e resumo de avaliação podem ser verificadas com
`node --test frontend/web/tests/mapa-web.test.js`.

## Publicação

O workflow `.github/workflows/pages.yml` publica o conteúdo de `frontend/web/` no
GitHub Pages quando há alterações na branch `main`. O domínio `ecomapa.app` está
configurado nas opções do GitHub Pages.
