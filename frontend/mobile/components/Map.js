import React from 'react';
import { Platform, View } from 'react-native';
import { WebView } from 'react-native-webview';
import styles from '../styles';

// Mesmo centro e mapa de frontend/web/js/mapa.js.
export const centroDiadema = [-23.69, -46.622];

const mapHtml = `
<!doctype html>
<html lang="pt-BR">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
  <style>
    html, body, #mapa { width: 100%; height: 100%; margin: 0; }
    #watermark {
      position: fixed;
      top: 50%; left: 50%;
      transform: translate(-50%, -50%) rotate(-35deg);
      z-index: 1100;
      color: rgba(25, 135, 84, .3);
      font: 700 24px system-ui, sans-serif;
      letter-spacing: .08em;
      text-transform: uppercase;
      white-space: nowrap;
      pointer-events: none;
    }
  </style>
</head>
<body>
  <div id="mapa"></div>
  <div id="watermark">App em construção</div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const centroDiadema = ${JSON.stringify(centroDiadema)};
    const mapa = L.map('mapa', { dragging: false, scrollWheelZoom: false, zoomControl: false }).setView(centroDiadema, 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(mapa);
  </script>
</body>
</html>`;

export default function Map() {
  return (
    <View style={styles.mapFrame} pointerEvents="none">
      {Platform.OS === 'web' ? (
        <iframe title="Mapa de Diadema, São Paulo" srcDoc={mapHtml} style={styles.mapWeb} />
      ) : (
        <WebView
          accessibilityLabel="Mapa de Diadema, São Paulo"
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          scrollEnabled={false}
          userAgent="EcoMapaPrototype/0.0.1 (+https://ecomapa.app)"
          style={styles.mapNative}
          containerStyle={styles.mapNative}
        />
      )}
    </View>
  );
}
