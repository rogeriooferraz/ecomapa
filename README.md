# EcoMapa

O **EcoMapa** é uma plataforma proposta para facilitar a localização de
EcoPontos públicos e privados para resíduos eletro-eletrônicos.

A iniciativa busca reunir informações sobre locais que recebem as diversas
categorias de resíduos, como pilhas, baterias, lâmpadas, eletrônicos e
eletrodomésticos.

## Contexto acadêmico

O EcoMapa é desenvolvido como **Projeto Integrador** da turma de
**Programação de Dispositivos Móveis — período vespertino**, do
**IFSP Campus Diadema**.

O projeto pretende aproximar a população de EcoPontos e coletores,
facilitando o descarte correto de resíduos eletrônicos e o acesso a informações
relevantes sobre os locais disponíveis.

## Proposta inicial

O escopo do projeto inclui:

- localização de EcoPontos próximos ao usuário;
- busca por tipo de resíduo;
- identificação de categorias a partir dos dados dos coletores;
- filtros gerados a partir das informações disponíveis;
- informações sobre pontos públicos e privados;
- consulta a dados de contato e atendimento;
- cadastro de usuários e coletores;
- cadastro e validação de EcoPontos;
- tela de cadastro de EcoPontos.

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
como `Eletrodomésticos`, e usados para destacar EcoPontos que informem
atendimento especializado para esse tipo de item.

As categorias e opções de filtro devem refletir os dados informados pelos
coletores cadastrados, evitando apresentar opções sem EcoPontos
correspondentes.

O protótipo exibe um mapa interativo centrado em Diadema, usando Leaflet e
mosaicos do OpenStreetMap, sem chave de API. O código do mapa fica em
`frontend/web/js/mapa.js`, e o crédito aos colaboradores do OpenStreetMap
aparece no mapa.

Nesta demonstração, a página mostra seis EcoPontos inteiramente fictícios.
Cinco aparecem no mapa; todos aparecem em cartões logo abaixo dele.
Um EcoPonto sem coordenadas aparece apenas nos cartões. Os balões compactos
exibem nome, tempo de mercado, avaliação e categorias. O convite `Mais informações`
leva ao cartão escolhido na mesma página. Os cartões mostram imagem ilustrativa,
um diamante após o nome dos EcoPontos em destaque, tempo de mercado, contato
direto, categorias remuneradas por material, informações adicionais e ações Mapa, Avaliar e Detalhes.

A lista permite busca, filtros por categoria, tipo público/privado e serviços
(descarte gratuito, pagamento pelo resíduo ou coleta agendada), e ordenação por
distância aproximada da localização inferida pelo IP (padrão), nome,
avaliação, quantidade de avaliações ou tempo de atuação. O protótipo não usa GPS. Sem localização
de rede, a distância fica indisponível; o mapa
continua centrado em Diadema para apresentar os dados fictícios. A consulta
direta a `ipwho.is` é opcional para a visualização e não envia dados à API
EcoMapa. A futura localização por GPS precisará de permissão própria.
O histórico do navegador restaura o balão aberto ao voltar de detalhes ou
avaliações quando ele estava aberto. Os cartões ficam em uma coluna em todas as larguras.
O texto de informações adicionais tem limite de 300 caracteres. O cadastro fica em uma
página própria, com tipo público/privado, serviços, CNPJ, comprovante do CNPJ,
razão social, responsável legal, endereço legal e identidade em PDF
para análise. Uma foto JPG, PNG ou WebP opcional pode ser pré-visualizada
com até 1 MB e no mínimo 1200 × 675 pixels. O envio permanece desabilitado
no protótipo. Os campos ficam em uma coluna e as categorias usam caixas de
seleção nativas.

Os dados fictícios seguem o formato da API em
`frontend/web/data/pontos-demo.json` e `frontend/web/data/avaliacoes/`,
inclusive comentários fictícios. Os URLs fictícios de imagem são resolvidos
para ilustrações locais; os totais e as médias de avaliação correspondem aos
comentários de demonstração.

`ecopoints.json`, na raiz do repositório, é a base offline comum e
editável. Ela contém 34 EcoPontos de Diadema compilados pela equipe. Os
frontends acrescentam seis exemplos fictícios identificados por `(demo)` quando
`incluir_pontos_demo` está ativo. Acrescente itens completos e
atualize `total` e `tamanho` para a quantidade de itens. Cada `id` é o identificador único e positivo do EcoPonto
no futuro banco de dados; não é o ID do funcionário. O app importa esse arquivo
diretamente. Cada registro traz `origem: "admin"`; os frontends retiram
esse campo ao montar o EcoPonto público. O ID da conta do funcionário fica
somente no registro privado do futuro backend. Para usar somente os dados
comuns em uma publicação com EcoPontos reais, altere
`incluir_pontos_demo` para `false`. Os seis exemplos antigos deixam de
aparecer no mapa e nos cartões.
Quando o e-mail não estiver disponível, omita `email`. O campo
`google_maps_url` pode guardar uma referência ao local. Na tela de detalhes,
“Como chegar” abre uma rota quando o link completo fornece um destino válido;
sem ele, o botão fica desativado. Confirme informações operacionais antes de
uma visita.

Antes de servir o site localmente, execute
`node frontend/web/js/import-data.js` para gerar a cópia estática em
`frontend/web/data/ecopoints.json`. O workflow de publicação faz isso também.
Essa cópia é pública e inclui `origem`; não adicione a ela histórico, ID de
funcionário ou documentos privados.
Os frontends preservam os IDs do arquivo nos cartões, links e avaliações.
Ao importar estes registros no banco, preserve os mesmos IDs e evite colisões
com os exemplos fictícios (`201` a `206`) enquanto eles estiverem ativos.
A versão web lê o arquivo local do
site sem consultar a API, mas precisa carregar os arquivos estáticos do site.
Publique nesse arquivo somente dados de EcoPontos previamente conferidos
pela equipe; a futura moderação do backend não participa desta demonstração.
A tela de
avaliações filtra os comentários por nota e
permite experimentar entrada, criação e edição de avaliação em modo de
demonstração. A prévia fica somente na aba,
desaparece ao recarregar e não altera a média pública ilustrativa.
Isso não autentica ninguém nem publica dados. Não há consulta à API EcoMapa,
pagamentos ou navegação GPS.
`Entrar` e `Criar conta` abrem uma caixa de diálogo com opções de acesso,
cadastro e recuperação de senha. Os campos e envios permanecem desabilitados;
o ícone de configurações também abre uma prévia sem preferências ativas.
`frontend/web/js/modelo-pontos.js` contém regras puras de coordenadas,
distância, categorias, ordenação e moeda que poderão ser adaptadas no
frontend mobile; a interface Leaflet e o DOM continuam específicos da web.

## Comportamento em telas menores

Em celulares e computadores, os filtros ocupam uma coluna e os cartões
aparecem depois do mapa. Em telas maiores, o mapa recebe uma coluna lateral
com legenda e explicação de remuneração; essa coluna some em telas pequenas.
O vermelho identifica o marcador selecionado e a borda marrom identifica o cartão.
EcoPontos em destaque usam marcador angular sem estrela extra e um diamante após o nome.
Cada frontend mantém `logo.svg` (assinatura horizontal) e `mark.svg`
(somente o ícone) em seu próprio diretório `assets/brand/`. O aplicativo
usa `logo.png` no cabeçalho. O ícone de instalação continua com
o desenho do globo.

## Arquivos de estilo

A página principal usa CSS próprio em `frontend/web/css/style.css` e
Leaflet 1.9.4. A página de cadastro ainda usa Bootstrap 5.3.8 via CDN.
`frontend/web/css/watermark.css` contém a marca d'água temporária.

Para uma futura ação `Como chegar`, manter `Mapa` para retornar ao
balão do EcoMapa e abrir um aplicativo externo de navegação por coordenadas
em uma ação separada. Leaflet desenha mapa e rotas, mas o cálculo de rota e
as instruções dependem de um serviço de roteamento, como OSRM, ou de um app
externo. Esta integração não faz parte do protótipo.

## Protótipo mobile

`frontend/mobile/` contém o protótipo React Native/Expo com mapa, balões,
cartões e telas de cadastro e avaliações. A
[instrução de visualização](frontend/mobile/README.md) mostra como abri-lo no
Expo Go. O mapa usa o OpenStreetMap; o envio de dados e a autenticação ainda
não têm integração com a API.

## Estrutura do projeto

```text
ecomapa/
├── .github/
├── .gitignore
├── ecopoints.json
├── docs/
│   ├── CONTRIBUTING.md
│   └── CONTRIBUTORS.md
├── frontend/
│   ├── mobile/
│   │   ├── App.js
│   │   ├── assets/
│   │   │   ├── brand/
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
│       │   ├── brand/
│       │   ├── icons/
│       │   └── points/
│       ├── cadastro.html
│       ├── css/
│       ├── favicon.ico
│       ├── favicon.svg
│       ├── index.html
│       ├── tests/
│       │   └── mapa.test.js
│       ├── js/
│       │   ├── cadastro.js
│       │   ├── conta-demo.js
│       │   ├── mapa.js
│       │   ├── modelo-pontos.js
│       │   └── import-data.js
│       ├── data/
│       │   ├── avaliacoes/
│       │   └── pontos-demo.json
│       └── site.webmanifest
└── README.md
```

`frontend/web/` é a raiz do site publicado. Os caminhos entre páginas, estilos e
ícones são relativos a essa pasta. `docs/` reúne a documentação do projeto;
`.gitignore` e `README.md` permanecem na raiz. `frontend/web/js/mapa.js`
inicializa o mapa e renderiza os mesmos pontos na lista.

Cada frontend mantém os próprios SVGs em `assets/brand/`, no formato e no
caminho exigidos pela plataforma. A preparação do site copia apenas a base
offline de EcoPontos; os arquivos de marca já pertencem a cada frontend.
Em ambos os frontends, `assets/icons/` reúne os demais ícones de
identidade visual.
No site, `css/` e `js/` contêm arquivos com nomes minúsculos que
descrevem sua função (`style.css`, `mapa.js`). O arquivo
`js/import-data.js` é executado pelo Node antes de publicar o site;
os arquivos de favicon e o manifesto ficam na raiz publicada. No protótipo React Native, arquivos de
componentes e telas usam `PascalCase` (`Map.js`, `Home.js`), e arquivos de estilo
usam nomes minúsculos (`styles/index.js`). Diretórios e imagens usam nomes
minúsculos em ambos. Respeite maiúsculas e minúsculas nos caminhos.

## Visualização local

Na raiz do repositório, execute:

```sh
node frontend/web/js/import-data.js
python3 -m http.server 8000 --directory frontend/web
```

Depois, abra `http://localhost:8000/`. Não é necessário instalar dependências
para visualizar as páginas; Bootstrap e Leaflet são carregados por CDN, e os
mosaicos do mapa vêm do OpenStreetMap.

As regras de coordenadas e resumo de avaliação podem ser verificadas com
`node --test frontend/web/tests/mapa.test.js`.

## Publicação

O workflow `.github/workflows/pages.yml` publica o conteúdo de `frontend/web/` no
GitHub Pages quando há alterações na branch `main`. O domínio `ecomapa.app` está
configurado nas opções do GitHub Pages.
