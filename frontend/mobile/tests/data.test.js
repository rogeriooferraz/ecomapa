const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const mobile = path.resolve(__dirname, "..");
const web = path.resolve(mobile, "../web/data");
const mobileCnpj = require("../data/cnpj");
const webCnpj = require("../../web/js/cnpj");
const { createMapRestore } = require("../data/mapRestore");

test("detalhes oferecem rota somente com link válido do Google Maps", () => {
  const point = fs.readFileSync(path.join(mobile, "screens/Point.js"), "utf8");
  const data = fs.readFileSync(path.join(mobile, "data/points.js"), "utf8");
  assert.match(point, /directionsUrl\(point\.google_maps_url, point\)/);
  assert.match(point, /Linking\.openURL\(directions\)/);
  assert.match(point, /Como chegar/);
  assert.match(point, /onPress=\{directions \?/);
  assert.match(data, /https:\/\/www\.google\.com\/maps\/dir\//);
});

test("tela Sobre mantém uma apresentação concisa", () => {
  const about = fs.readFileSync(path.join(mobile, "screens/About.js"), "utf8");
  const home = fs.readFileSync(path.join(mobile, "screens/Home.js"), "utf8");
  assert.match(about, /Sobre o EcoMapa/);
  assert.equal((about.match(/<View style={styles.cardBodyOnly}>/g) || []).length, 1);
  assert.doesNotMatch(home, /onAbout/);
});

test("cabeçalho usa a assinatura completa da marca", () => {
  const mark = fs.readFileSync(path.join(mobile, "assets/brand/mark.svg"), "utf8");
  const logo = fs.readFileSync(path.join(mobile, "assets/brand/logo.svg"), "utf8");
  const header = fs.readFileSync(path.join(mobile, "components/Brand.js"), "utf8");
  assert.doesNotMatch(mark, /<text\b|<tspan\b/);
  assert.match(logo, /<text\b/);
  assert.match(header, /require\("\.\.\/assets\/brand\/logo\.png"\)/);
  assert.doesNotMatch(header, /mark\.png|<Text\b/);
  const png = fs.readFileSync(path.join(mobile, "assets/brand/logo.png"));
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  assert.ok(png.readUInt32BE(16) > 3 * png.readUInt32BE(20));
  for (const shape of ["rect", "path"]) {
    const iconShape = mark.match(new RegExp(`<${shape}\\b[^>]*\\/>`))?.[0];
    assert.ok(iconShape);
    assert.ok(logo.includes(iconShape));
  }
});

test("restauração espera confirmação e repete após pausa do WebView", () => {
  const state = {
    center: [-23.69, -46.622],
    zoom: 15,
    selectedId: 201,
    popupOpen: true,
  };
  const scripts = [];
  const timers = new Map();
  let nextTimer = 0;
  const restore = createMapRestore(
    (script) => scripts.push(script),
    (callback) => {
      const id = ++nextTimer;
      timers.set(id, callback);
      return id;
    },
    (id) => timers.delete(id),
  );
  const token = restore.begin(state);
  assert.equal(scripts.length, 1);
  assert.match(scripts[0], /"popupOpen":true/);
  const delayed = timers.values().next().value;
  timers.clear();
  delayed();
  assert.equal(scripts.length, 2);
  assert.equal(restore.acknowledge(token - 1), false);
  assert.equal(restore.acknowledge(token), true);
  assert.equal(timers.size, 0);
  restore.dispose();
});

test("uma nova transição descarta confirmações antigas", () => {
  const scripts = [];
  const timers = new Map();
  let nextTimer = 0;
  const restore = createMapRestore(
    (script) => scripts.push(script),
    (callback) => {
      const id = ++nextTimer;
      timers.set(id, callback);
      return id;
    },
    (id) => timers.delete(id),
  );
  const old = restore.begin({ popupOpen: true });
  const current = restore.begin({ popupOpen: false });
  assert.equal(restore.acknowledge(old), false);
  assert.equal(timers.size, 1);
  assert.equal(restore.acknowledge(current), true);
  assert.equal(timers.size, 0);
  restore.dispose();
});

test("restauração para de repetir quando o WebView não responde", () => {
  let injections = 0;
  const timers = new Map();
  let nextTimer = 0;
  const restore = createMapRestore(
    () => {
      injections++;
    },
    (callback) => {
      const id = ++nextTimer;
      timers.set(id, callback);
      return id;
    },
    (id) => timers.delete(id),
  );
  restore.begin({ popupOpen: true });
  for (let index = 0; index < 25 && timers.size; index++) {
    const [id, callback] = timers.entries().next().value;
    timers.delete(id);
    callback();
  }
  assert.equal(injections, 20);
  assert.equal(timers.size, 0);
  restore.dispose();
});

test("web e app aceitam o mesmo CNPJ, com ou sem pontuação", () => {
  for (const value of [
    "11.222.333/0001-81",
    "11222333000181",
    "12.abc.345/01de-35",
    "12ABC34501DE35",
  ]) {
    assert.equal(mobileCnpj.cnpjValido(value), true);
    assert.equal(
      mobileCnpj.normalizarCnpj(value),
      webCnpj.normalizarCnpj(value),
    );
    assert.equal(mobileCnpj.cnpjValido(value), webCnpj.cnpjValido(value));
  }
  for (const value of [
    "11.222.333/0001-82",
    "123",
    "00.000.000/0000-00",
    "11 222 333 0001 81",
  ]) {
    assert.equal(mobileCnpj.cnpjValido(value), false);
    assert.equal(mobileCnpj.cnpjValido(value), webCnpj.cnpjValido(value));
  }
});

test("os exemplos mobile usam os mesmos EcoPontos e avaliações da web", () => {
  const mobilePoints = JSON.parse(
    fs.readFileSync(path.join(mobile, "data/pontos-demo.json"), "utf8"),
  );
  const webPoints = JSON.parse(
    fs.readFileSync(path.join(web, "pontos-demo.json"), "utf8"),
  );
  assert.deepEqual(mobilePoints, webPoints);
  const sharedAdmin = JSON.parse(fs.readFileSync(path.join(mobile, "../../ecopoints.json"), "utf8"));
  assert.ok(sharedAdmin.itens.length >= 34);
  assert.equal(new Set(sharedAdmin.itens.map((point) => point.id)).size, sharedAdmin.itens.length);
  assert.equal(sharedAdmin.incluir_pontos_demo, true);
  assert.ok(sharedAdmin.itens.every((point) => point.origem === "admin"));
  assert.ok(sharedAdmin.itens.every((point) => !Object.hasOwn(point, "email") || typeof point.email === "string"));
  assert.ok(sharedAdmin.itens.every((point) => point.google_maps_url?.startsWith("https://")));
  assert.ok(mobilePoints.itens.every((point) => point.nome.endsWith(" (demo)")));
  assert.match(fs.readFileSync(path.join(mobile, "data/points.js"), "utf8"), /\.\.\/\.\.\/\.\.\/ecopoints\.json/);
  for (const point of mobilePoints.itens) {
    const file = `avaliacoes/${point.id}.json`;
    const mobileReviews = JSON.parse(
      fs.readFileSync(path.join(mobile, "data", file), "utf8"),
    );
    const webReviews = JSON.parse(
      fs.readFileSync(path.join(web, file), "utf8"),
    );
    assert.deepEqual(mobileReviews, webReviews);
    assert.equal(mobileReviews.total, point.avaliacao.total);
  }
});

test("o mapa separa a rolagem da página dos gestos em tela cheia", () => {
  const map = fs.readFileSync(path.join(mobile, "components/Map.js"), "utf8");
  assert.match(map, /const mapHtml = makeMapHtml\(false\)/);
  assert.match(map, /const expandedMapHtml = makeMapHtml\(true\)/);
  assert.match(map, /touchZoom: \$\{interactive\}/);
  assert.match(map, /mapa\.on\('dblclick', toggleMapSize\)/);
  assert.match(map, /marker\.on\('dblclick', toggleMapSize\)/);
  assert.match(map, /doubleClickZoom: false/);
  assert.match(
    map,
    /window\.sendMapState\(\$\{interactive\} \? 'collapse' : 'expand'\)/,
  );
  assert.match(
    map,
    /if \(action === 'collapse' && source === 'expanded' && expanded\)[\s\S]*closeExpandedMap\(\)/,
  );
  assert.match(
    map,
    /<Modal visible=\{expanded\} animationType="slide" onRequestClose=\{closeExpandedMap\}>/,
  );
  assert.doesNotMatch(map, /mapExpandButton/);
});

test("ao reduzir o mapa, preserva centro, zoom, seleção e balão", () => {
  const map = fs.readFileSync(path.join(mobile, "components/Map.js"), "utf8");
  assert.match(map, /center: \[center\.lat, center\.lng\]/);
  assert.match(map, /zoom: mapa\.getZoom\(\)/);
  assert.match(
    map,
    /popupOpen: selectedId != null && markers\[selectedId\]\?\.isPopupOpen\(\)/,
  );
  assert.match(map, /window\.restoreMapState = function\(state\)/);
  assert.match(
    map,
    /mapa\.setView\(state\.center, state\.zoom, \{ animate: false \}\)/,
  );
  assert.match(
    map,
    /if \(state\.popupOpen && markers\[selectedId\]\) \{[\s\S]*popup\.options\.autoPan = false;[\s\S]*markers\[selectedId\]\.openPopup\(\)/,
  );
  assert.match(
    map,
    /pendingEmbeddedState\.current = expandedReady\.current\s*\? parseMapState\(detail\) \|\| latestExpandedState\.current\s*: latestExpandedState\.current/,
  );
  assert.match(map, /restore\.current\.begin\(pendingEmbeddedState\.current\)/);
  assert.match(map, /restore\.current\.acknowledge\(detail\)/);
  assert.match(
    map,
    /expandedWebView\.current\.injectJavaScript\("window\.sendMapState\('collapse'\); true;"\)/,
  );
  assert.match(
    map,
    /syncMap\(expandedWebView, expandedStartState\.current, true\)/,
  );
  assert.match(
    map,
    /window\.ReactNativeWebView\?\.postMessage\('expandedReady'\)/,
  );
  assert.match(
    map,
    /action === 'expandedReady' && source === 'expanded' && expanded/,
  );
  assert.match(
    map,
    /if \(source === 'expanded' && session !== expandedSession\.current\) return/,
  );
  assert.match(map, /key=\{currentExpandedSession\}/);
  assert.match(
    map,
    /expandedStartState\.current = parseMapState\(detail\.slice\(cardSeparator \+ 1\)\)/,
  );
});

test("Voltar fecha o mapa em tela cheia mesmo se a ponte do mapa não responder", () => {
  const map = fs.readFileSync(path.join(mobile, "components/Map.js"), "utf8");
  assert.match(
    map,
    /collapseFallback\.current = setTimeout\(\(\) => \{[\s\S]*setExpanded\(false\);[\s\S]*\}, 1000\)/,
  );
  assert.match(
    map,
    /if \(action === 'collapse' && source === 'expanded' && expanded\) \{\s*clearTimeout\(collapseFallback\.current\)/,
  );
  assert.match(
    map,
    /clearTimeout\(collapseFallback\.current\);[\s\S]*restore\.current\.dispose\(\)/,
  );
});

test("o botão Android voltar e os botões visíveis usam a mesma ação", () => {
  const app = fs.readFileSync(path.join(mobile, "App.js"), "utf8");
  const map = fs.readFileSync(path.join(mobile, "components/Map.js"), "utf8");
  assert.match(
    app,
    /BackHandler\.addEventListener\('hardwareBackPress',[\s\S]*?goBack\(\);[\s\S]*?return true/,
  );
  assert.match(
    app,
    /onPress=\{goBack\}><Text style=\{styles\.headerLink\}>Voltar/,
  );
  assert.match(app, /<Registration goHome=\{goBack\}/);
  assert.match(app, /<About onBack=\{goBack\}/);
  assert.match(app, /onRequestClose=\{goBack\}/);
  assert.match(map, /onRequestClose=\{closeExpandedMap\}/);
  assert.match(
    map,
    /onPress=\{closeExpandedMap\} style=\{styles\.mapModalClose\}/,
  );
});

test("voltar do cartão aberto pelo balão retorna ao mapa com o balão aberto", () => {
  const app = fs.readFileSync(path.join(mobile, "App.js"), "utf8");
  const home = fs.readFileSync(path.join(mobile, "screens/Home.js"), "utf8");
  const map = fs.readFileSync(path.join(mobile, "components/Map.js"), "utf8");
  assert.match(
    app,
    /screen === 'home' && balloonCard != null[\s\S]*setReturnToMap\(\(value\) => value \+ 1\)/,
  );
  assert.match(
    app,
    /screen === 'home' && !settingsOpen && balloonCard == null\) return false/,
  );
  assert.match(
    home,
    /onBalloonCard\(jumpToCard \? \{ id, expanded \} : null\)/,
  );
  assert.match(
    home,
    /const y = returningFromCard \? mapY\.current - 12 : scrollY\.current/,
  );
  assert.match(home, /reopenBalloon=\{returnToMap\}/);
  assert.match(
    map,
    /if \(reopenBalloon > 0 && selectedId\)[\s\S]*window\.selectPoint/,
  );
  assert.match(
    map,
    /if \(reopenExpanded\) \{\s*expandedSession\.current\+\+;\s*setExpanded\(true\)/,
  );
  assert.match(
    map,
    /onSelect\(Number\(pointId\), action === 'card', expanded\)/,
  );
});

test("voltar preserva busca, filtros e rolagem da tela anterior", () => {
  const app = fs.readFileSync(path.join(mobile, "App.js"), "utf8");
  const home = fs.readFileSync(path.join(mobile, "screens/Home.js"), "utf8");
  const map = fs.readFileSync(path.join(mobile, "components/Map.js"), "utf8");
  assert.match(
    app,
    /<View style=\{\{ flex: 1, display: screen === 'home' \? 'flex' : 'none' \}\}>\s*<Home/,
  );
  assert.match(home, /const scrollY = useRef\(0\)/);
  assert.match(
    home,
    /if \(active\) scrollY\.current = event\.nativeEvent\.contentOffset\.y/,
  );
  assert.match(
    home,
    /const y = returningFromCard \? mapY\.current - 12 : scrollY\.current/,
  );
  assert.match(map, /onLayout=\{refreshEmbeddedMap\}/);
  assert.match(
    map,
    /requestAnimationFrame\(\(\) => mapa\.invalidateSize\(\)\)/,
  );
  assert.match(
    home,
    /if \(markedId != null && !visibleIds\.includes\(markedId\)\) onBalloonCard\(null\)/,
  );
});

test("o balão mostra distância, horário e categorias remuneradas", () => {
  const map = fs.readFileSync(path.join(mobile, "components/Map.js"), "utf8");
  assert.match(map, /icon: point\.icone/);
  assert.match(map, /hours: point\.horario/);
  assert.match(map, /distanceText\.textContent = distance\(point\)/);
  assert.match(
    map,
    /popup-category\.paid \{ background: #fff1d8; color: #986713; \}/,
  );
  assert.match(map, /gem\.className = 'bi bi-gem popup-gem'/);
  assert.match(
    map,
    /if \(point\.age\) line\(point\.age, 'popup-line', 'bi-calendar-check'\)/,
  );
  assert.match(map, /line\(point\.address, 'popup-line', 'bi-geo-alt'\)/);
  assert.match(
    map,
    /if \(point\.hours\) line\(point\.hours, 'popup-line', 'bi-clock'\)/,
  );
  assert.match(map, /icon\.setAttribute\('aria-hidden', 'true'\)/);
  assert.match(map, /value\.textContent = text/);
});

test("qualquer toque no conteúdo do balão abre o cartão correspondente", () => {
  const map = fs.readFileSync(path.join(mobile, "components/Map.js"), "utf8");
  assert.match(map, /box\.addEventListener\('click', openCard\)/);
  assert.match(map, /window\.sendMapState\('card:' \+ point\.id\)/);
  assert.doesNotMatch(map, /button\.onclick/);
});

test("toque no marcador selecionado não reabre o balão fechado", () => {
  const map = fs.readFileSync(path.join(mobile, "components/Map.js"), "utf8");
  const binding = map.indexOf("marker.bindPopup(popup(point))");
  const handler = map.indexOf("marker.on('click', () => {");
  const guard = map.indexOf("if (selectedId === point.id) return;", handler);
  assert.ok(binding >= 0 && binding < handler && handler < guard);
});

test("o cartão premium usa um ícone de diamante", () => {
  const card = fs.readFileSync(
    path.join(mobile, "components/PointCard.js"),
    "utf8",
  );
  assert.match(card, /name="diamond-stone"/);
  assert.doesNotMatch(card, /<Text style=\{styles\.diamond\}>♦<\/Text>/);
  assert.match(card, /point\.negocio_verificado && !point\.premium &&/);
});

test("as categorias remuneradas recebem o destaque visual do cartão", () => {
  const card = fs.readFileSync(
    path.join(mobile, "components/PointCard.js"),
    "utf8",
  );
  const styles = fs.readFileSync(path.join(mobile, "styles/index.js"), "utf8");
  assert.match(card, /category\.remunerado && styles\.categoryPaid/);
  assert.match(
    styles,
    /categoryPaid: \{ color: '#986713', backgroundColor: '#fff1d8'/,
  );
});

test("os dados do cartão têm ícones de contato e tempo de atuação", () => {
  const card = fs.readFileSync(
    path.join(mobile, "components/PointCard.js"),
    "utf8",
  );
  for (const icon of [
    "calendar-check",
    "map-marker-outline",
    "clock-outline",
    "phone-outline",
    "email-outline",
    "web",
  ]) {
    assert.match(card, new RegExp(`icon="${icon}"`));
  }
  assert.match(card, /\{age && <InfoRow/);
});

test("o consentimento do cadastro muda com o perfil escolhido", () => {
  const registration = fs.readFileSync(
    path.join(mobile, "screens/Registration.js"),
    "utf8",
  );
  assert.match(
    registration,
    /role === 'owner' \? "Confirmo que sou representante legal, e permito/,
  );
  assert.match(registration, /setRole\('owner'\); setConfirmed\(false\)/);
  assert.match(registration, /setRole\('visitor'\); setConfirmed\(false\)/);
});

test("a busca mostra a contagem enquanto o texto muda", () => {
  const home = fs.readFileSync(path.join(mobile, "screens/Home.js"), "utf8");
  assert.match(home, /const searchFeedback = query\.trim\(\)/);
  assert.match(
    home,
    /matches\.length === 0[\s\S]*'Nenhum EcoPonto encontrado'/,
  );
  assert.match(
    home,
    /matches\.length === 1 \? 'EcoPonto encontrado' : 'EcoPontos encontrados'/,
  );
  assert.match(home, /accessibilityLiveRegion="polite">\{searchFeedback\}/);
  assert.doesNotMatch(home, /setSearched/);
});
