import { useEffect, useRef, useState } from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { createMapRestore } from "../data/mapRestore";
import {
  businessAge,
  categoryName,
  currencySymbol,
  points,
} from "../data/points";
import styles from "../styles";

// Mesmo centro e mapa de frontend/web/js/mapa.js.
export const centroDiadema = [-23.69, -46.622];

const mapPoints = points
  .filter((point) => point.latitude != null && point.longitude != null)
  .map((point) => ({
    id: point.id,
    name: point.nome,
    latitude: point.latitude,
    longitude: point.longitude,
    address: point.endereco,
    hours: point.horario,
    icon: point.icone,
    type: point.tipo,
    premium: point.premium,
    verified: point.negocio_verificado,
    paid: point.categorias.some((category) => category.remunerado),
    rating: point.avaliacao,
    age: businessAge(point.data_abertura),
    categories: point.categorias.map((category) => ({
      name: categoryName(category.id),
      paid: category.remunerado,
    })),
  }));

// Apenas dados públicos entram neste HTML. O escape evita fechar a tag script.
const mapData = JSON.stringify(mapPoints).replace(/</g, "\\u003c");
const makeMapHtml = (interactive) => `
<!doctype html>
<html lang="pt-BR">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
  <style>
    html, body, #mapa { width: 100%; height: 100%; margin: 0; font-family: system-ui, sans-serif; }
    .map-pin { position: relative; width: 60px; height: 68px; color: #17684f; filter: drop-shadow(0 5px 6px #173d3550); }
    .map-pin svg { display: block; width: 60px; height: 68px; overflow: visible; }
    .map-pin svg path { fill: currentColor; stroke: white; stroke-width: 3; stroke-linejoin: round; }
    .map-pin.public { color: #2876a8; }
    .map-pin.paid { color: #9b6b0b; }
    .map-pin.premium svg path { stroke: #f1cc6e; stroke-width: 4; }
    .map-pin.selected { color: #bd3d34; }
    .pin-symbol { position: absolute; left: 0; top: 17px; width: 60px; text-align: center; color: white; font-size: 19px; font-weight: 800; line-height: 1.4; }
    .pin-symbol.recycle { font-size: 25px; font-weight: 400; line-height: 1.1; }
    .verified-check { position: absolute; right: 1px; top: 1px; display: grid; place-items: center; width: 19px; height: 19px; border: 2px solid white; border-radius: 50%; background: #0c5547; color: white; font-size: 11px; font-weight: 800; box-shadow: 0 2px 5px #173d3540; }
    .leaflet-control-zoom a { width: 44px !important; height: 44px !important; line-height: 44px !important; font-size: 25px !important; }
    .leaflet-popup-content-wrapper { border-radius: 18px; box-shadow: 0 12px 32px #163c2d44; }
    .leaflet-popup-content { width: min(290px, calc(100vw - 76px)) !important; margin: 0; }
    .popup-body { padding: 17px 16px 14px; cursor: pointer; }
    .popup-head { display: flex; align-items: center; gap: 10px; padding-right: 12px; }
    .popup-icon { display: grid; place-items: center; flex: none; width: 45px; height: 45px; border-radius: 13px; background: #e3f0e7; color: #17684f; font-size: 23px; }
    .popup-title { color: #143b32; font-size: 16px; line-height: 1.25; font-weight: 800; }
    .popup-gem { color: #a46c2d; font-size: 15px; margin-left: 4px; white-space: nowrap; }
    .popup-distance { color: #5f7067; font-size: 11px; margin-top: 2px; }
    .popup-line { display: flex; align-items: flex-start; gap: 7px; color: #49635a; font-size: 12px; margin-top: 5px; line-height: 1.35; }
    .popup-line .bi { flex: none; color: #17684f; font-size: 13px; }
    .popup-rating { color: #8b5e20; font-weight: 700; margin-top: 10px; }
    .popup-categories { display: grid; gap: 4px; margin-top: 10px; }
    .popup-category { width: fit-content; max-width: 100%; padding: 4px 7px; border-radius: 6px; background: #edf5ee; color: #286a56; font-size: 11px; line-height: 1.35; font-weight: 700; }
    .popup-category.paid { background: #fff1d8; color: #986713; }
    .popup-action { display: flex; justify-content: space-between; width: 100%; margin-top: 12px; padding: 10px 0 0; border: 0; border-top: 1px solid #dce8df; background: transparent; color: #17684f; font-size: 13px; font-weight: 800; text-align: left; }
    #watermark {
      position: fixed;
      top: 50%; left: 50%;
      transform: translate(-50%, -50%) rotate(-25deg);
      z-index: 400;
      color: rgba(12, 85, 71, .3);
      font: 800 22px system-ui, sans-serif;
      letter-spacing: .08em;
      text-transform: uppercase;
      white-space: nowrap;
      pointer-events: none;
    }
  </style>
</head>
<body>
  <div id="mapa"></div>
  <div id="watermark">APP EM CONSTRUÇÃO</div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const centroDiadema = ${JSON.stringify(centroDiadema)};
    const mapa = L.map('mapa', { dragging: ${interactive}, touchZoom: ${interactive}, doubleClickZoom: false, scrollWheelZoom: false, zoomControl: false }).setView(centroDiadema, 14);
    L.control.zoom({ position: 'topright', zoomInTitle: 'Aproximar mapa', zoomOutTitle: 'Afastar mapa' }).addTo(mapa);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(mapa);
    const points = ${mapData};
    const markers = {};
    let selectedId = null;
    let currentOrigin = null;
    const iconClasses = { reciclagem: 'bi-recycle', pilhas: 'bi-battery-charging', eletronicos: 'bi-cpu', eletrodomesticos: 'bi-plug' };
    const distanceFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

    function distance(point) {
      if (!currentOrigin) return 'Distância indisponível';
      const radians = Math.PI / 180;
      const latitude = (point.latitude - currentOrigin.latitude) * radians;
      const longitude = (point.longitude - currentOrigin.longitude) * radians;
      const arc = Math.sin(latitude / 2) ** 2 + Math.cos(point.latitude * radians) * Math.cos(currentOrigin.latitude * radians) * Math.sin(longitude / 2) ** 2;
      return distanceFormat.format(6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc))) + ' km';
    }

    function icon(point, selected) {
      const shape = point.premium ? 'premium' : '';
      const color = point.paid ? 'paid' : point.type === 'publico' ? 'public' : '';
      const path = point.premium
        ? 'M30 5 L57 19 L57 42 L30 65 L3 42 L3 19 Z'
        : 'M30 5 C5 5 2 32 13 45 L30 65 L47 45 C58 32 55 5 30 5 Z';
      const symbol = point.paid ? '${currencySymbol}' : '♻';
      const check = point.verified && !point.premium ? '<small class="verified-check" aria-hidden="true">✓</small>' : '';
      return L.divIcon({ className: '', iconSize: [60, 68], iconAnchor: [30, 65], popupAnchor: [0, -62],
        html: '<div class="map-pin ' + shape + ' ' + color + (selected ? ' selected' : '') + '"><svg viewBox="0 0 60 68" aria-hidden="true"><path d="' + path + '"/></svg><span class="pin-symbol' + (point.paid ? '' : ' recycle') + '">' + symbol + '</span>' + check + '</div>' });
    }

    function popup(point) {
      const box = document.createElement('div');
      box.className = 'popup-body';
      box.setAttribute('role', 'button');
      box.setAttribute('tabindex', '0');
      const openCard = () => window.sendMapState('card:' + point.id);
      box.addEventListener('click', openCard);
      box.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openCard();
        }
      });
      function line(text, className, iconClass) {
        const element = document.createElement('div');
        element.className = className;
        if (iconClass) {
          const icon = document.createElement('i');
          icon.className = 'bi ' + iconClass;
          icon.setAttribute('aria-hidden', 'true');
          element.appendChild(icon);
        }
        const value = document.createElement('span');
        value.textContent = text;
        element.appendChild(value);
        box.appendChild(element);
      }
      const head = document.createElement('div');
      head.className = 'popup-head';
      const iconBox = document.createElement('span');
      iconBox.className = 'popup-icon';
      const iconElement = document.createElement('i');
      iconElement.className = 'bi ' + (iconClasses[point.icon] || 'bi-recycle');
      iconElement.setAttribute('aria-hidden', 'true');
      iconBox.appendChild(iconElement);
      const heading = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'popup-title';
      title.textContent = point.name;
      if (point.premium) {
        const gem = document.createElement('i');
        gem.className = 'bi bi-gem popup-gem';
        gem.setAttribute('aria-label', 'Melhor parceiro');
        title.appendChild(gem);
      }
      const distanceText = document.createElement('div');
      distanceText.className = 'popup-distance';
      distanceText.textContent = distance(point);
      heading.append(title, distanceText);
      head.append(iconBox, heading);
      box.appendChild(head);
      const ratingText = !point.rating ? 'Avaliações indisponíveis' : point.rating.total ? '★ ' + point.rating.media.toFixed(1).replace('.', ',') + ' · ' + point.rating.total + ' avaliações' : '☆ Sem avaliações';
      line(ratingText, 'popup-line popup-rating');
      if (point.age) line(point.age, 'popup-line', 'bi-calendar-check');
      line(point.address, 'popup-line', 'bi-geo-alt');
      if (point.hours) line(point.hours, 'popup-line', 'bi-clock');
      const categories = document.createElement('div');
      categories.className = 'popup-categories';
      point.categories.forEach((category) => {
        const item = document.createElement('span');
        item.className = 'popup-category' + (category.paid ? ' paid' : '');
        item.textContent = category.name + (category.paid ? ' (${currencySymbol})' : '');
        categories.appendChild(item);
      });
      box.appendChild(categories);
      const action = document.createElement('span');
      action.className = 'popup-action';
      action.textContent = 'Mais informações';
      box.appendChild(action);
      box.setAttribute('aria-label', [
        point.name,
        point.premium ? 'Melhor parceiro' : null,
        distance(point),
        ratingText,
        point.age,
        point.address,
        point.hours,
        ...point.categories.map((category) => category.name + (category.paid ? ' (${currencySymbol})' : '')),
        'Mais informações',
      ].filter(Boolean).join('. '));
      return box;
    }

    function toggleMapSize() {
      window.sendMapState(${interactive} ? 'collapse' : 'expand');
    }
    mapa.on('dblclick', toggleMapSize);

    points.forEach((point) => {
      const marker = L.marker([point.latitude, point.longitude], { icon: icon(point, false) }).addTo(mapa);
      marker.bindPopup(popup(point));
      marker.on('click', () => {
        // O popup vinculado já alterna entre abrir e fechar no mesmo marcador.
        if (selectedId === point.id) return;
        window.selectPoint(point.id);
        window.ReactNativeWebView?.postMessage('marker:' + point.id);
      });
      marker.on('dblclick', toggleMapSize);
      markers[point.id] = marker;
    });

    window.selectPoint = function(id) {
      selectedId = Number(id);
      points.forEach((point) => markers[point.id].setIcon(icon(point, point.id === selectedId)));
      if (markers[selectedId]) {
        mapa.panTo(markers[selectedId].getLatLng(), { animate: false });
        markers[selectedId].openPopup();
      }
    };
    window.filterPoints = function(ids, fit) {
      const bounds = [];
      points.forEach((point) => {
        const marker = markers[point.id];
        if (ids.includes(point.id)) {
          marker.addTo(mapa);
          bounds.push(marker.getLatLng());
        }
        else marker.remove();
      });
      if (fit && bounds.length) {
        const margin = Math.min(90, Math.max(80, Math.round(mapa.getSize().x * 0.22)));
        mapa.fitBounds(L.latLngBounds(bounds), {
          paddingTopLeft: [margin, margin],
          paddingBottomRight: [Math.max(100, margin), margin],
          maxZoom: 16,
          animate: false,
        });
      }
    };
    window.setOrigin = function(value) {
      currentOrigin = value;
      points.forEach((point) => markers[point.id].setPopupContent(popup(point)));
    };
    window.sendMapState = function(action) {
      const center = mapa.getCenter();
      const state = {
        center: [center.lat, center.lng],
        zoom: mapa.getZoom(),
        selectedId,
        popupOpen: selectedId != null && markers[selectedId]?.isPopupOpen(),
      };
      window.ReactNativeWebView?.postMessage(action + ':' + JSON.stringify(state));
    };
    window.restoreMapState = function(state) {
      selectedId = state.selectedId;
      points.forEach((point) => markers[point.id].setIcon(icon(point, point.id === selectedId)));
      mapa.closePopup();
      mapa.setView(state.center, state.zoom, { animate: false });
      if (state.popupOpen && markers[selectedId]) {
        const popup = markers[selectedId].getPopup();
        popup.options.autoPan = false;
        markers[selectedId].openPopup();
        popup.options.autoPan = true;
      }
    };
    ${interactive ? "mapa.on('moveend zoomend popupopen popupclose', () => window.sendMapState('changed'));" : ""}
  </script>
</body>
</html>`;

const mapHtml = makeMapHtml(false);
const expandedMapHtml = makeMapHtml(true);

export default function Map({
  active,
  selectedId,
  reopenBalloon,
  reopenExpanded,
  visibleIds,
  filtersActive,
  filterKey,
  origin,
  onSelect,
}) {
  const webView = useRef(null);
  const expandedWebView = useRef(null);
  const expandedStartState = useRef(null);
  const latestExpandedState = useRef(null);
  const pendingEmbeddedState = useRef(null);
  const expandedReady = useRef(false);
  const expandedSession = useRef(0);
  const collapseFallback = useRef(null);
  const restore = useRef(null);
  if (!restore.current)
    restore.current = createMapRestore((script) =>
      webView.current?.injectJavaScript(script),
    );
  const [expanded, setExpanded] = useState(false);
  const currentExpandedSession = expandedSession.current;
  useEffect(
    () => () => {
      clearTimeout(collapseFallback.current);
      restore.current.dispose();
    },
    [],
  );
  useEffect(() => {
    if (!expanded && pendingEmbeddedState.current) {
      // O WebView embutido pode estar pausado até o modal terminar de fechar.
      restore.current.begin(pendingEmbeddedState.current);
    }
  }, [expanded]);
  useEffect(() => {
    if (selectedId) {
      const script = `window.selectPoint(${Number(selectedId)}); true;`;
      webView.current?.injectJavaScript(script);
      expandedWebView.current?.injectJavaScript(script);
    }
  }, [selectedId]);
  useEffect(() => {
    if (reopenBalloon > 0 && selectedId) {
      if (reopenExpanded) {
        expandedSession.current++;
        setExpanded(true);
      } else
        webView.current?.injectJavaScript(
          `window.selectPoint(${Number(selectedId)}); true;`,
        );
    }
  }, [reopenBalloon]);
  useEffect(() => {
    refreshEmbeddedMap();
  }, [active]);
  useEffect(() => {
    const script = `window.filterPoints(${JSON.stringify(visibleIds)}, ${filtersActive}); true;`;
    webView.current?.injectJavaScript(script);
    expandedWebView.current?.injectJavaScript(script);
  }, [filterKey]);
  useEffect(() => {
    const script = `window.setOrigin(${JSON.stringify(origin)}); true;`;
    webView.current?.injectJavaScript(script);
    expandedWebView.current?.injectJavaScript(script);
  }, [origin?.latitude, origin?.longitude]);

  function handleMessage(event, source, session) {
    if (source === "expanded" && session !== expandedSession.current) return;
    const message = event.nativeEvent.data;
    const separator = message.indexOf(":");
    const action = separator < 0 ? message : message.slice(0, separator);
    const detail = separator < 0 ? "" : message.slice(separator + 1);
    if (action === "expand" && source === "embedded" && !expanded) {
      // Um novo gesto pode chegar antes da confirmação da restauração anterior.
      expandedStartState.current =
        pendingEmbeddedState.current || parseMapState(detail);
      restore.current.dispose();
      pendingEmbeddedState.current = null;
      latestExpandedState.current = expandedStartState.current;
      expandedReady.current = false;
      expandedSession.current++;
      setExpanded(true);
      return;
    }
    if (action === "expandedReady" && source === "expanded" && expanded) {
      expandedReady.current = true;
      return;
    }
    if (
      action === "changed" &&
      source === "expanded" &&
      expanded &&
      expandedReady.current
    ) {
      latestExpandedState.current =
        parseMapState(detail) || latestExpandedState.current;
      return;
    }
    if (action === "restored" && source === "embedded") {
      if (restore.current.acknowledge(detail))
        pendingEmbeddedState.current = null;
      return;
    }
    if (action === "collapse" && source === "expanded" && expanded) {
      clearTimeout(collapseFallback.current);
      collapseFallback.current = null;
      pendingEmbeddedState.current = expandedReady.current
        ? parseMapState(detail) || latestExpandedState.current
        : latestExpandedState.current;
      expandedReady.current = false;
      setExpanded(false);
      return;
    }
    const cardSeparator = action === "card" ? detail.indexOf(":") : -1;
    const pointId = cardSeparator < 0 ? detail : detail.slice(0, cardSeparator);
    if (
      (action === "card" || action === "marker") &&
      Number.isSafeInteger(Number(pointId))
    ) {
      if (action === "card" && expanded && cardSeparator >= 0) {
        expandedStartState.current = parseMapState(
          detail.slice(cardSeparator + 1),
        );
        latestExpandedState.current = expandedStartState.current;
      }
      if (action === "card") {
        clearTimeout(collapseFallback.current);
        collapseFallback.current = null;
        setExpanded(false);
      }
      onSelect(Number(pointId), action === "card", expanded);
    }
  }

  function parseMapState(detail) {
    try {
      const state = JSON.parse(detail);
      const [latitude, longitude] = state.center;
      const id = state.selectedId;
      if (
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90 ||
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180 ||
        !Number.isFinite(state.zoom) ||
        state.zoom < 0 ||
        state.zoom > 19 ||
        (id != null && !visibleIds.includes(id))
      )
        return null;
      return {
        center: [latitude, longitude],
        zoom: state.zoom,
        selectedId: id,
        popupOpen: state.popupOpen === true,
      };
    } catch {
      return null;
    }
  }

  function syncMap(ref, state, signalReady = false) {
    ref.current?.injectJavaScript(
      `mapa.invalidateSize(); window.filterPoints(${JSON.stringify(visibleIds)}, ${filtersActive && !state}); window.setOrigin(${JSON.stringify(origin)}); ${selectedId ? `window.selectPoint(${Number(selectedId)});` : ""} ${state ? `window.restoreMapState(${JSON.stringify(state)});` : ""} ${signalReady ? "window.ReactNativeWebView?.postMessage('expandedReady');" : ""} true;`,
    );
  }

  function refreshEmbeddedMap() {
    if (active)
      webView.current?.injectJavaScript(
        "requestAnimationFrame(() => mapa.invalidateSize()); true;",
      );
  }

  function closeExpandedMap() {
    if (expandedReady.current && expandedWebView.current) {
      if (collapseFallback.current) return;
      collapseFallback.current = setTimeout(() => {
        collapseFallback.current = null;
        pendingEmbeddedState.current = latestExpandedState.current;
        expandedReady.current = false;
        setExpanded(false);
      }, 1000);
      expandedWebView.current.injectJavaScript(
        "window.sendMapState('collapse'); true;",
      );
    } else {
      pendingEmbeddedState.current = latestExpandedState.current;
      expandedReady.current = false;
      setExpanded(false);
    }
  }

  return (
    <View style={styles.mapFrame}>
      {Platform.OS === "web" ? (
        <iframe
          title="Mapa de Diadema, São Paulo"
          srcDoc={mapHtml}
          style={styles.mapWeb}
        />
      ) : (
        <WebView
          ref={webView}
          onLayout={refreshEmbeddedMap}
          accessibilityLabel="Mapa interativo de EcoPontos"
          accessibilityHint="Toque duas vezes no mapa para abrir em tela cheia"
          originWhitelist={["*"]}
          source={{ html: mapHtml }}
          scrollEnabled={false}
          setBuiltInZoomControls={false}
          onMessage={(event) => handleMessage(event, "embedded")}
          onLoadEnd={() => {
            syncMap(webView, pendingEmbeddedState.current);
            if (pendingEmbeddedState.current)
              restore.current.begin(pendingEmbeddedState.current);
          }}
          userAgent="EcoMapaPrototype/0.0.2 (+https://ecomapa.app)"
          style={styles.mapNative}
          containerStyle={styles.mapNative}
        />
      )}
      {Platform.OS !== "web" && (
        <>
          <Modal
            visible={expanded}
            animationType="slide"
            onRequestClose={closeExpandedMap}
          >
            <SafeAreaView style={styles.mapModal}>
              <View style={styles.mapModalHeader}>
                <Text style={styles.mapModalTitle}>Mapa de EcoPontos</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={closeExpandedMap}
                  style={styles.mapModalClose}
                >
                  <Text style={styles.mapModalCloseText}>Voltar</Text>
                </Pressable>
              </View>
              {expanded && (
                <WebView
                  ref={expandedWebView}
                  accessibilityLabel="Mapa de EcoPontos em tela cheia"
                  accessibilityHint="Toque duas vezes para voltar ao mapa na página"
                  originWhitelist={["*"]}
                  source={{ html: expandedMapHtml }}
                  scrollEnabled={false}
                  setBuiltInZoomControls={false}
                  key={currentExpandedSession}
                  onMessage={(event) =>
                    handleMessage(event, "expanded", currentExpandedSession)
                  }
                  onLoadEnd={() => {
                    if (currentExpandedSession === expandedSession.current)
                      syncMap(
                        expandedWebView,
                        expandedStartState.current,
                        true,
                      );
                  }}
                  userAgent="EcoMapaPrototype/0.0.2 (+https://ecomapa.app)"
                  style={styles.mapNative}
                />
              )}
            </SafeAreaView>
          </Modal>
        </>
      )}
    </View>
  );
}
