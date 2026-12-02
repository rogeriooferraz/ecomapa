# Protótipo mobile

Este é um protótipo visual das duas páginas de `frontend/web/`: mapa/lista e
cadastro de coletor. A navegação entre elas funciona; busca, filtros, contas,
detalhes e envio de cadastro são apenas elementos visuais. Os pontos exibidos
são os mesmos textos de exemplo da página web, sem dados de coletores reais.

## Ver no Expo Snack

1. Abra [snack.expo.dev](https://snack.expo.dev/) e selecione o SDK 58.
2. Substitua `App.js` pelo conteúdo deste diretório.
3. Em **Dependencies**, adicione `react-native-webview` (versão 14.0.1).
4. Selecione Android no Snack ou abra o projeto no Expo Go no celular.

O mapa usa o [embed do OpenStreetMap](https://www.openstreetmap.org/export/embed.html)
centrado em Diadema. É preciso acesso à internet. Ele é somente visual para
que o gesto de deslizar continue rolando a tela; a atribuição do OpenStreetMap
aparece no próprio mapa. Nenhuma permissão de localização é solicitada.

Para executar localmente, use Node.js 22.13+ e rode `npm install` e `npm start`
neste diretório.
Este protótipo não é o aplicativo integrado nem uma validação em dispositivo.
