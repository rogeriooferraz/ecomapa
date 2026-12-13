# Protótipo mobile do EcoMapa

Este aplicativo Expo mostra a experiência de descoberta de EcoPontos em
Android e iOS. Usa EcoPontos e avaliações fictícios em arquivos JSON
com o formato previsto pela API v1. Não faz chamadas à API EcoMapa.

A marca do aplicativo fica em `assets/brand/`: `logo.svg` contém a
assinatura completa e `mark.svg` contém somente o ícone. O cabeçalho usa
`logo.png`, gerado a partir do SVG completo. `mark.png` fica disponível
para usos que precisem somente do ícone.

## Testar no Android com Expo Go

1. Instale o [Expo Go](https://expo.dev/go) no celular Android e conecte o
   celular e o computador à mesma rede Wi-Fi.
2. Use Node.js 26. Na pasta `frontend/mobile`, instale as
   dependências e inicie o servidor:

```bash
cd frontend/mobile
npm ci
npx expo login
npx expo start --lan
```

3. Mantenha o terminal aberto. No Expo Go, use **Scan QR code** para ler o QR
   code exibido no terminal. O endereço `exp://` mostrado ali também pode ser
   aberto no Expo Go.
4. Confira mapa, balões, cartões, filtros, detalhes e avaliações no aparelho.
   O mapa precisa de internet para carregar Leaflet e os mosaicos do
   OpenStreetMap.

### Se o celular não conectar pela rede local

Pare o servidor com `Ctrl+C` e inicie pelo túnel:

```bash
npx expo start --tunnel
```

Leia o novo QR code no Expo Go. No SDK 58, o túnel usa sua conta Expo; por
isso, execute `npx expo login` antes. Para usar um emulador Android aberto,
execute `npx expo start --android`. Use `npm ci` novamente depois de mudanças
no `package-lock.json`.

Para conferir apenas a compilação do JavaScript para Android, execute
`npx expo export --platform android`. Essa exportação não instala o app nem
substitui uma conferência visual no dispositivo.

## Teste interno pelo Google Play

Antes do primeiro envio, confirme o identificador `app.ecomapa.mobile` em
`app.json`: o Google Play não permite trocá-lo para este aplicativo depois do
primeiro arquivo enviado. O ícone e a versão também são definidos nesse arquivo.

1. Tenha contas no Expo e no Google Play Console. Crie o aplicativo no Play
   Console e configure uma lista de testadores em **Teste interno**.
2. Na pasta `frontend/mobile`, execute:

```bash
npm ci
npm install --global eas-cli
eas login
eas init
eas build --platform android --profile production
```

   Na primeira compilação, aceite a criação da chave de upload Android pelo
   Expo, se ainda não houver uma. O perfil `production` em `eas.json` usa
   Node.js 26, gera um Android App Bundle (`.aab`) e incrementa o código da
   versão no Expo.
3. Baixe o `.aab` pelo link da compilação. No Play Console, abra **Teste e
   lançamento → Teste → Teste interno**, crie uma versão, envie o arquivo,
   conclua as tarefas exigidas pelo painel e publique a versão no teste.
4. Copie o link de participação da aba **Testadores**. Cada testador deve
   entrar com a conta Google adicionada à lista, aceitar o convite e instalar
   o EcoMapa pela Play Store.
5. Abra o aplicativo instalado e confira mapa, balões, lista, filtros,
   detalhes, avaliações e cadastro no próprio aparelho. Registre qualquer
   falha observada antes de preparar outra versão de teste.

O teste interno usa o aplicativo instalado pela Play Store, sem Expo Go nem
servidor local. A primeira publicação pode demorar para disponibilizar o link.
Não envie chaves de assinatura ou credenciais ao repositório.

Referências: [primeira compilação com Expo](https://docs.expo.dev/build/setup/),
[primeiro envio manual ao Google Play](https://docs.expo.dev/submit/android-manual/)
e [configuração do teste interno](https://support.google.com/googleplay/android-developer/answer/9845334).

## O que já se pode mostrar

- Mapa com marcadores, balões e botão **Mais informações**, seguido por
  cartões em uma coluna. O balão mostra ícone, distância, horário e materiais
  remunerados; o marcador selecionado fica vermelho e o cartão
  recebe uma borda marrom.
- Busca, filtros, ordenação, cartões, detalhes e comentários fictícios.
  A tela de avaliações filtra os comentários por estrelas e deixa escolher
  uma nota e escrever um rascunho.
- Cadastro visual de EcoPonto por visitante ou responsável, com campos e
  escolhas correspondentes ao site; tela Sobre.

O envio de cadastro, documentos e avaliações fica desabilitado. Não existe
login ou senha neste protótipo, e nenhuma configuração de autenticação é
necessária para a apresentação no Expo Go. A etapa final de contas poderá
oferecer um código de seis dígitos por e-mail e **Sign in with Google**. O
usuário poderá explorar o mapa antes de entrar.

As distâncias são aproximadas quando a localização de rede está disponível.
Nenhuma permissão de GPS é solicitada. O pedido de GPS e a troca dos JSONs
pela API ficam para etapas separadas.

## Onde começar no código

`index.js` registra `App.js`, que escolhe uma tela por vez. `screens/` contém
as telas; `components/` contém mapa, cartões e controles repetidos.
`data/pontos-demo.json` e `data/avaliacoes/` são cópias dos exemplos da web.
`../../ecopoints.json`, na raiz do repositório, é a base offline comum com
34 EcoPontos de Diadema. O app a importa diretamente; o site usa uma
cópia estática gerada por `node frontend/web/js/import-data.js`.
Para acrescentar um EcoPonto à demonstração, adicione um objeto completo ao
array `itens`, atribua um ID positivo e único e atualize `total` e `tamanho`.
O ID
identifica o EcoPonto no futuro banco, não o funcionário que o cadastrou.
Use `origem: "admin"` em cada registro. Para retirar os seis EcoPontos
fictícios antigos de uma publicação com dados reais, defina
`incluir_pontos_demo` como `false` na base comum.
No momento, `incluir_pontos_demo` está ativo: os seis exemplos fictícios
aparecem com `(demo)` no nome. Omita `email` quando indisponível; os cartões
escondem o campo ausente. Na tela de detalhes, “Como chegar” abre uma rota no
Google Maps quando `google_maps_url` contém um link completo de busca, lugar
ou rota com destino; sem esse link, o botão fica desativado. Links encurtados
não contêm um destino legível sem uma consulta externa.
A interface preserva esses IDs nos cartões, links e avaliações. Ao importar
os registros no banco, preserve os IDs e evite colisões com os exemplos
fictícios (`201` a `206`). As avaliações desses registros começam
vazias. Não inclua IDs de funcionários nem documentos nesses arquivos públicos.
O arquivo mobile entra no pacote do app; para distribuir novos dados, gere uma
nova versão do pacote.
Antes de incluir dados reais, confira os dados públicos do EcoPonto: esta
base offline é publicada diretamente, sem passar pela futura moderação da API.
`data/points.js` reúne os rótulos e as regras simples de busca, distância e
ordenação. `styles/index.js` guarda as cores e estilos React Native.

O mapa usa Leaflet dentro de `react-native-webview` no Android/iOS. Ele é
centralizado nos exemplos de Diadema e não permite arrastar, para que a
rolagem vertical da tela funcione. Use os controles **+** e **−** para
aproximar ou afastar o mapa. Toque duas vezes no mapa para abri-lo em tela
cheia e usar os gestos de pinça e arrastar, sem mover a página. Um toque em
qualquer lugar do balão abre o cartão correspondente na lista. Fotos
ilustrativas foram convertidas dos SVGs da web para PNG porque o componente
`Image` do React Native não mostra SVGs
diretamente. A interface web nativa do Expo ainda não recebe os toques nos
balões dentro do `iframe`; a prioridade deste protótipo é Android.

O envio real exigirá validação e autorização no backend. Não coloque
credenciais, dados reais de usuários ou documentos reais nesses JSONs.
