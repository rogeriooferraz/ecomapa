# Protótipo mobile

Este é um protótipo visual das duas páginas de `frontend/web/`: mapa/lista e
cadastro de coletor. A navegação entre elas funciona; busca, filtros, contas,
detalhes e envio de cadastro são apenas elementos visuais. Os pontos exibidos
são os mesmos textos de exemplo da página web, sem dados de coletores reais.

## Organização

- `App.js`: seleciona uma das duas telas.
- `screens/`: conteúdo das telas de mapa e cadastro.
- `components/`: mapa e elementos visuais usados pelas duas telas.
- `assets/icons/`: ícones do EcoMapa copiados de `frontend/web/images/icons/`.
- `styles/index.js`: estilos compartilhados.

Para acompanhar o código, comece por `App.js`: ele mostra a tela inicial ou
a tela de cadastro. Cada tela monta seus elementos com componentes básicos
do React Native. `components/Controls.js` reúne os botões, campos e opções
repetidos; apenas os botões com `onPress` navegam. O mapa fica em
`components/Map.js` porque usa HTML tanto no navegador quanto no celular.

Os três pontos fictícios ficam em `screens/Home.js`. As quatro categorias
aparecem diretamente nas duas telas para facilitar a revisão visual.
`styles/index.js` é um módulo JavaScript importado pelas telas e componentes;
`assets/` contém arquivos de imagem.

Arquivos que exportam componentes React usam `PascalCase` (`Map.js`,
`Home.js`); arquivos de estilo usam nomes minúsculos (`styles/index.js`).
Pastas e imagens usam nomes minúsculos. Os imports devem respeitar maiúsculas
e minúsculas também no Snack.

Não há pasta `functions/`: este protótipo não possui regras de negócio ou
funções reutilizáveis fora dos componentes. Crie uma pasta por finalidade
quando esse código existir.

## Ver no Expo Snack

1. Abra [snack.expo.dev](https://snack.expo.dev/) e selecione o SDK 58 na barra
   inferior. Confira essa versão também ao abrir um Snack já salvo: ele pode
   continuar configurado para o SDK 56. Para compartilhar um projeto salvo
   nessa versão, acrescente `&sdkVersion=58.0.0` ao endereço se ele já tiver
   `?platform=ios`, por exemplo.
2. Copie `App.js`, `styles/index.js`, as duas telas em `screens/`, os arquivos
   de `components/` e `assets/icons/logo.png`, preservando os caminhos.
   Se estiver atualizando um Snack anterior, remova `data.js`, `mockData.js`,
   `sampleData.js`, `screens.js`, `map.js`, `Map.native.js`, `Map.web.js` e
   `styles.js` da raiz.
3. Em **Dependencies**, adicione `react-native-webview` (versão 14.0.1),
   `react-native-safe-area-context` (versão ~5.11.1), `@expo/vector-icons`
   (versão ^15.0.2) e `expo-font` (versão ~58.0.12). Se o Snack listar
   `@expo/vector-icons/MaterialCommunityIcons`, remova essa entrada: ela é
   um caminho de importação da biblioteca, não outro pacote.
4. Confira as opções Web, Android e iOS. No celular, use o Expo Go.

O mapa usa o mesmo Leaflet e os mesmos blocos do OpenStreetMap do site,
centrados em Diadema. Em `components/Map.js`, o navegador usa um `iframe`;
Android e iOS usam `WebView`. É preciso acesso à internet. O mapa é somente
visual para que o gesto de deslizar continue rolando a tela; a atribuição do
OpenStreetMap aparece no próprio mapa. Nenhuma permissão de localização é
solicitada.

O cabeçalho usa `assets/icons/logo.png`, derivado do ícone de 192 px do site. O
arquivo `assets/icons/icon.png` preserva a versão opaca de 512 px como referência
para o futuro ícone do aplicativo; não é exibido pelo Expo Go nem configura
o ícone nativo neste protótipo. Ícones de categorias vêm de
`@expo/vector-icons`.

Os pontos e categorias são conteúdo visual do protótipo. Quando o contrato da
API e o ambiente de desenvolvimento estiverem prontos, a lista de pontos
aprovados e as categorias virão da API. O app então precisará buscar e adaptar
as respostas, tratar carregamento, lista vazia e falhas, e ligar busca, filtros
e cadastro aos endpoints acordados. Os textos de interface e os ícones podem
continuar nos componentes; os pontos fictícios devem sair do fluxo real.
As listas recebidas ficarão no estado React durante o uso do app. Se duas
telas precisarem dos mesmos dados, o estado poderá ficar no componente pai.
A chamada à API poderá ficar em um módulo de acesso a dados ou hook quando
houver contrato definido; não precisa de um componente visual com dados fixos
neste protótipo.

Para executar localmente, use Node.js 22.13+ e rode `npm install` e `npm start`
neste diretório. Os cenários de conferência do protótipo ficam no repositório
`ecomapa-validation`. Este protótipo não é o aplicativo integrado nem uma
validação em dispositivo.
