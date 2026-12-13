const centroDiadema = [-23.69, -46.622];
const IDIOMA = "pt-BR";
const MOEDA = "BRL";
const modelo = window.EcoMapaModelo;
const SIMBOLO_MOEDA = modelo.simboloMoeda(IDIOMA, MOEDA);
const LIMITE_DETALHES = 300;
const LIMITE_COMENTARIO = 1000;
const rotulosCategorias = Object.freeze({
  pilhas: "Pilhas e baterias",
  lampadas: "Lâmpadas",
  eletronicos: "Eletrônicos",
  eletrodomesticos: "Eletrodomésticos",
});
let pontos = [];
let porId = new Map();
let avaliacoesDemo = new Map();
let origemUsuario = null;
const marcadores = new Map();
const $ = (id) => document.getElementById(id);
const formatoNota = new Intl.NumberFormat(IDIOMA, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const formatoDistancia = new Intl.NumberFormat(IDIOMA, {
  maximumFractionDigits: 1,
});
const iconesPontos = Object.freeze({
  reciclagem: "bi-recycle",
  pilhas: "bi-battery-charging",
  eletronicos: "bi-cpu",
  eletrodomesticos: "bi-plug",
});
let mapa = null;
let usuarioDemo = false;
let notaEscolhida = 0;
let restaurandoPopup = false;
let filtroNotaAvaliacoes = 0;
let filtroPontoAvaliacoes = null;
const minhasAvaliacoes = {};

function elemento(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined && texto !== null) no.textContent = String(texto);
  return no;
}

function botao(texto, classe, acao) {
  const no = elemento("button", classe, texto);
  no.type = "button";
  no.addEventListener("click", acao);
  return no;
}

function icone(classe) {
  const no = elemento("i", "bi " + classe);
  no.setAttribute("aria-hidden", "true");
  return no;
}

function linkSeguro(valor, texto) {
  if (typeof valor !== "string") return null;
  try {
    const url = new URL(valor);
    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      url.username ||
      url.password ||
      url.hostname.endsWith(".invalid")
    )
      return null;
    const link = elemento("a", "", texto || url.hostname);
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute(
      "aria-label",
      (texto || url.hostname) + " (abre em nova aba)",
    );
    return link;
  } catch {
    return null;
  }
}

function linkTelefone(valor) {
  if (typeof valor !== "string") return null;
  const digitos = valor.replace(/\D/g, "");
  if (digitos.length < 8 || digitos.length > 15) return null;
  if (digitos.slice(2, 6) === "0000") return null;
  const link = elemento("a", "", valor);
  link.href = "tel:" + digitos;
  return link;
}

function fonteImagem(ponto) {
  if (typeof ponto.imagem !== "string") return null;
  try {
    const url = new URL(ponto.imagem);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (url.origin === "https://example.invalid") {
      return /^\/assets\/points\/[a-z0-9-]+\.svg$/.test(url.pathname)
        ? url.pathname.slice(1)
        : null;
    }
    return url.href;
  } catch {
    return null;
  }
}

function notaDoPonto(ponto) {
  return (
    modelo.resumoDaAvaliacao(ponto) || {
      media: null,
      total: 0,
      indisponivel: true,
    }
  );
}

function distancia(ponto) {
  if (!modelo.coordenadasDoPonto(ponto)) return "Sem localização no mapa";
  const km = modelo.distanciaKm(ponto, origemUsuario);
  return km === null
    ? "Distância indisponível"
    : formatoDistancia.format(km) + " km";
}

function atualizarDistanciasVisiveis() {
  if (estado?.view === "review") {
    const ponto = porId.get(estado.id);
    const subtitulo = $("avaliacoes-conteudo").querySelector(".inner-hero p");
    if (ponto && subtitulo) subtitulo.textContent = distancia(ponto);
    return;
  }
  renderizar(false);
}

async function inferirLocalizacaoIp() {
  const controle = $("usar-localizacao");
  controle.disabled = true;
  $("localizacao-estado").textContent = "Estimando sua localização…";
  const cancelamento = new AbortController();
  const limite = setTimeout(() => cancelamento.abort(), 7000);
  try {
    const resposta = await fetch("https://ipwho.is/", {
      signal: cancelamento.signal,
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });
    if (!resposta.ok) throw new Error("Consulta de localização indisponível");
    const dados = await resposta.json();
    if (dados.success !== true || !modelo.coordenadasDoPonto(dados))
      throw new Error("Localização inválida");
    const { latitude, longitude } = dados;
    origemUsuario = [latitude, longitude];
    $("localizacao-estado").textContent =
      "Sua localização é aproximada. As distâncias podem variar.";
    if (mapa && estado.popupOpen && marcadores.has(estado.id)) {
      const marcador = marcadores.get(estado.id);
      marcador.closePopup();
      marcador.openPopup();
    }
    atualizarDistanciasVisiveis();
  } catch {
    origemUsuario = null;
    $("localizacao-estado").textContent =
      "Não foi possível estimar sua localização. Distâncias indisponíveis.";
    atualizarDistanciasVisiveis();
  } finally {
    clearTimeout(limite);
    controle.disabled = false;
  }
}

function categorias(ponto) {
  const linha = elemento("div", "chips");
  for (const item of modelo.categoriasDoPonto(ponto)) {
    if (!Object.hasOwn(rotulosCategorias, item.id)) continue;
    linha.append(
      elemento(
        "span",
        "chip" + (item.remunerado ? " paid" : ""),
        rotulosCategorias[item.id] +
          (item.remunerado ? " (" + SIMBOLO_MOEDA + ")" : ""),
      ),
    );
  }
  return linha;
}

function categoriasPopup(ponto) {
  const lista = categorias(ponto);
  lista.classList.add("popup-categories");
  lista.setAttribute("aria-label", "Categorias de resíduos recebidos");
  return lista;
}

function estrelas(ponto) {
  const resumo = notaDoPonto(ponto);
  const linha = elemento("span", "rating-line");
  if (resumo.indisponivel) {
    linha.textContent = "Avaliações indisponíveis";
    return linha;
  }
  if (resumo.total === 0 && resumo.media === null) {
    const estrela = elemento("span", "stars", "☆☆☆☆☆");
    estrela.setAttribute("aria-hidden", "true");
    linha.append(estrela, elemento("span", "", "(0 avaliações)"));
    linha.setAttribute("aria-label", "Sem avaliações, 0 estrelas preenchidas");
    return linha;
  }
  const estrela = elemento("span", "stars", "★★★★★");
  estrela.setAttribute("aria-hidden", "true");
  estrela.style.background =
    "linear-gradient(90deg,#bd851f " +
    resumo.media * 20 +
    "%,#cbd2cb " +
    resumo.media * 20 +
    "%)";
  estrela.style.webkitBackgroundClip = "text";
  estrela.style.backgroundClip = "text";
  estrela.style.color = "transparent";
  linha.append(
    estrela,
    elemento("strong", "", formatoNota.format(resumo.media)),
    elemento(
      "span",
      "",
      "(" +
        resumo.total +
        " " +
        (resumo.total === 1 ? "avaliação" : "avaliações") +
        ")",
    ),
  );
  linha.setAttribute(
    "aria-label",
    formatoNota.format(resumo.media) +
      " de 5 estrelas, " +
      resumo.total +
      " avaliações",
  );
  return linha;
}

function linhaInfo(simbolo, conteudo) {
  const linha = elemento("div");
  linha.append(icone(simbolo));
  const valor = elemento("span");
  if (conteudo instanceof Node) valor.append(conteudo);
  else valor.textContent = String(conteudo);
  linha.append(valor);
  return linha;
}

function informacoes(ponto, comLinks) {
  const linhas = elemento("div", comLinks ? "card-info" : "popup-info");
  linhas.append(linhaInfo("bi-geo-alt", ponto.endereco));
  if (ponto.horario) linhas.append(linhaInfo("bi-clock", ponto.horario));
  if (comLinks && ponto.telefone)
    linhas.append(
      linhaInfo(
        "bi-telephone",
        comLinks
          ? linkTelefone(ponto.telefone) || ponto.telefone
          : ponto.telefone,
      ),
    );
  if (comLinks && ponto.email) {
    const email = linkEmail(ponto.email);
    linhas.append(linhaInfo("bi-envelope", email || ponto.email));
  }
  if (comLinks && ponto.site) {
    const site = linkSeguro(ponto.site);
    linhas.append(
      linhaInfo(
        "bi-globe",
        comLinks
          ? site || ponto.site
          : site
            ? new URL(site.href).hostname
            : ponto.site,
      ),
    );
  }
  return linhas;
}

function linkEmail(valor) {
  if (typeof valor !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ||
      valor.toLowerCase().endsWith(".invalid"))
    return null;
  const link = elemento("a", "", valor);
  link.href = "mailto:" + encodeURIComponent(valor).replace("%40", "@");
  return link;
}

function cabecalhoPonto(ponto, compacto) {
  const linha = elemento("div", compacto ? "popup-head" : "card-head");
  const marca = elemento("span", "point-icon");
  marca.append(icone(iconesPontos[ponto.icone] || "bi-recycle"));
  const titulo = elemento("div", compacto ? "" : "card-title-wrap");
  titulo.append(
    elemento(
      compacto ? "strong" : "h3",
      compacto ? "popup-name" : "",
      ponto.nome,
    ),
  );
  if (ponto.premium) {
    const diamante = elemento("span", "title-diamond");
    diamante.setAttribute("aria-label", "Melhor parceiro");
    diamante.title = "Melhor parceiro";
    diamante.append(icone("bi-gem"));
    titulo.firstElementChild.append(" ", diamante);
  }
  titulo.append(elemento("div", "point-subtitle", distancia(ponto)));
  linha.append(marca, titulo);
  return linha;
}

function criarPopup(ponto) {
  const conteudo = elemento("div");
  const abrir = elemento("a", "popup-hit");
  abrir.href = "#list/" + ponto.id;
  abrir.addEventListener("click", (evento) => {
    evento.preventDefault();
    navegar("list", ponto.id);
  });
  abrir.setAttribute(
    "aria-label",
    "Mais informações sobre " + ponto.nome + " na lista",
  );
  abrir.append(cabecalhoPonto(ponto, true), estrelas(ponto));
  const tempoAtuacao = modelo.tempoDeAtuacao(ponto.data_abertura);
  if (tempoAtuacao) {
    const linhaTempo = linhaInfo("bi-calendar-check", tempoAtuacao);
    linhaTempo.classList.add("business-age");
    abrir.append(linhaTempo);
  }
  abrir.append(informacoes(ponto, false), categoriasPopup(ponto));
  const chamada = elemento("span", "popup-cta", "Mais informações");
  chamada.append(elemento("span", "", "→"));
  abrir.append(chamada);
  conteudo.append(abrir);
  return conteudo;
}

function criarCartao(ponto) {
  const cartao = elemento(
    "article",
    "point-card" +
      (ponto.premium ? " premium" : "") +
      (estado.id === ponto.id ? " selected" : ""),
  );
  cartao.id = "card-" + ponto.id;
  cartao.append(cabecalhoPonto(ponto, false));
  const corpo = elemento("div", "card-body");
  const avaliacao = botao("", "card-rating", () => navegar("review", ponto.id));
  avaliacao.setAttribute("aria-label", "Ver avaliações de " + ponto.nome);
  avaliacao.append(estrelas(ponto));
  corpo.append(avaliacao);
  const tempoAtuacao = modelo.tempoDeAtuacao(ponto.data_abertura);
  if (tempoAtuacao) {
    const linhaTempo = linhaInfo("bi-calendar-check", tempoAtuacao);
    linhaTempo.classList.add("business-age");
    corpo.append(linhaTempo);
  }
  const imagemDemo = fonteImagem(ponto);
  if (imagemDemo) {
    const imagem = elemento("img", "point-photo");
    imagem.src = imagemDemo;
    imagem.alt = "Imagem do EcoPonto " + ponto.nome;
    imagem.loading = "lazy";
    corpo.append(imagem);
  } else
    corpo.append(
      elemento("div", "point-photo photo-placeholder", "Sem imagem disponível"),
    );
  corpo.append(informacoes(ponto, true), categorias(ponto));
  if (ponto.detalhes_residuos) {
    const adicionais = elemento("details", "card-additional");
    adicionais.append(
      elemento("summary", "", "Informações adicionais"),
      elemento("p", "", ponto.detalhes_residuos),
    );
    corpo.append(adicionais);
  }
  const acoes = elemento("div", "card-actions");
  if (modelo.coordenadasDoPonto(ponto)) {
    const mapaBotao = botao(" Mapa", "action-button primary", () =>
      navegar("map", ponto.id),
    );
    mapaBotao.prepend(icone("bi-map"));
    acoes.append(mapaBotao);
  }
  const avaliarBotao = botao(" Avaliar", "action-button", () =>
    navegar("review", ponto.id),
  );
  avaliarBotao.prepend(icone("bi-star"));
  const detalhesBotao = botao(" Detalhes", "action-button", () =>
    navegar("detail", ponto.id),
  );
  detalhesBotao.prepend(icone("bi-info-circle"));
  acoes.append(avaliarBotao, detalhesBotao);
  corpo.append(acoes);
  cartao.append(corpo);
  return cartao;
}

function pontosFiltrados() {
  return modelo.filtrarPontos(
    pontos,
    $("busca").value,
    selecionados("categoria-filtro"),
    selecionados("tipo-filtro"),
    selecionados("servico-filtro"),
    $("filtro-melhores-parceiros").checked,
    $("filtro-negocios-verificados").checked,
  );
}

function selecionados(nome) {
  return [...document.querySelectorAll(`input[name="${nome}"]:checked`)].map(
    (input) => input.value,
  );
}

function renderizarLista() {
  const filtrados = modelo.ordenarPontos(
    pontosFiltrados(),
    $("ordenacao").value,
    origemUsuario,
    notaDoPonto,
  );
  const lista = $("pontos-lista");
  lista.replaceChildren(...filtrados.map(criarCartao));
  $("pontos-vazios").hidden = filtrados.length > 0;
  $("lista-contexto").textContent =
    $("ordenacao").value === "distance"
      ? origemUsuario
        ? "Distâncias aproximadas"
        : "Sem distância disponível, os EcoPontos aparecem por nome. Tente atualizar sua localização aproximada."
      : "Ordenação aplicada aos EcoPontos exibidos";
}

function iconeMarcador(ponto) {
  const selecionado = ponto.id === estado.id;
  const classe =
    "map-pin" +
    (ponto.premium ? " premium" : "") +
    (modelo.pontoRemunerado(ponto)
      ? " paid"
      : ponto.tipo === "publico"
        ? " public"
        : "") +
    (selecionado ? " selected" : "");
  const formato = ponto.premium
    ? "M30 5 L57 19 L57 42 L30 65 L3 42 L3 19 Z"
    : "M30 5 C5 5 2 32 13 45 L30 65 L47 45 C58 32 55 5 30 5 Z";
  const simbolo = modelo.pontoRemunerado(ponto)
    ? SIMBOLO_MOEDA.replace(
        /[&<>"']/g,
        (caractere) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[caractere],
      )
    : '<i class="bi bi-recycle" aria-hidden="true"></i>';
  const html =
    '<div class="' +
    classe +
    '"><svg viewBox="0 0 60 68" aria-hidden="true"><path d="' +
    formato +
    '"/></svg><span class="pin-symbol">' +
    simbolo +
    "</span>" +
    (ponto.negocio_verificado
      ? '<small class="verified-check" aria-hidden="true">✓</small>'
      : "") +
    "</div>";
  return L.divIcon({
    className: "marker-icon",
    html,
    iconSize: [60, 68],
    iconAnchor: [30, 65],
    popupAnchor: [0, -62],
  });
}

function atualizarMarcadores() {
  if (!mapa) return;
  const visiveis = new Set(pontosFiltrados().map((ponto) => ponto.id));
  for (const ponto of pontos) {
    const marcador = marcadores.get(ponto.id);
    if (!marcador) continue;
    if (visiveis.has(ponto.id)) {
      if (!mapa.hasLayer(marcador)) marcador.addTo(mapa);
    } else if (mapa.hasLayer(marcador)) mapa.removeLayer(marcador);
    marcador.setIcon(iconeMarcador(ponto));
    marcador.setZIndexOffset(ponto.id === estado.id ? 1000 : 0);
  }
}

function ajustarMapaAosFiltros() {
  const filtrosAtivos =
    estado.busca.trim() ||
    estado.categorias.length ||
    estado.tipos.length ||
    estado.servicos.length ||
    estado.melhoresParceiros ||
    estado.negociosVerificados;
  if (!mapa || !filtrosAtivos) return;
  const coordenadas = pontosFiltrados()
    .map((ponto) => modelo.coordenadasDoPonto(ponto))
    .filter(Boolean);
  if (!coordenadas.length) return;
  const margem = Math.min(90, Math.max(80, Math.round(mapa.getSize().x * 0.22)));
  mapa.fitBounds(L.latLngBounds(coordenadas), {
    padding: [margem, margem],
    maxZoom: 16,
    animate: false,
  });
  const centro = mapa.getCenter();
  estado.mapCenter = [centro.lat, centro.lng];
  estado.mapZoom = mapa.getZoom();
  guardarEstado();
}

function estadoDaUrl() {
  const partes = location.hash.replace(/^#/, "").split("/");
  let vista = ["map", "list", "detail", "review"].includes(partes[0])
    ? partes[0]
    : "map";
  const id = Number(partes[1]);
  if ((vista === "detail" || vista === "review") && !porId.has(id))
    vista = "list";
  return {
    view: vista,
    id: porId.has(id) ? id : null,
    popupOpen: vista === "map" && porId.has(id),
    mapCenter: centroDiadema,
    mapZoom: 14,
    scrollY: 0,
    busca: "",
    categorias: [],
    tipos: [],
    servicos: [],
    melhoresParceiros: false,
    negociosVerificados: false,
    ordenacao: "distance",
    canGoBack: false,
  };
}

history.scrollRestoration = "manual";
let estado = null;

function guardarEstado() {
  estado.busca = $("busca").value;
  estado.categorias = selecionados("categoria-filtro");
  estado.tipos = selecionados("tipo-filtro");
  estado.servicos = selecionados("servico-filtro");
  estado.melhoresParceiros = $("filtro-melhores-parceiros").checked;
  estado.negociosVerificados = $("filtro-negocios-verificados").checked;
  estado.ordenacao = $("ordenacao").value;
  estado.scrollY = window.scrollY;
  if (mapa && estado.view === "map") {
    const centro = mapa.getCenter();
    estado.mapCenter = [centro.lat, centro.lng];
    estado.mapZoom = mapa.getZoom();
  }
  history.replaceState(
    estado,
    "",
    "#" + estado.view + (estado.id ? "/" + estado.id : ""),
  );
}

function navegar(view, id) {
  guardarEstado();
  estado = {
    ...estado,
    view,
    id: id ?? null,
    popupOpen: view === "map" && id != null,
    scrollY: 0,
    canGoBack: true,
  };
  history.pushState(estado, "", "#" + view + (id ? "/" + id : ""));
  renderizar(true);
}

function voltar() {
  if (estado.canGoBack) history.back();
  else navegar("list", estado.id);
}

function botaoVoltar() {
  return botao("← Voltar", "back-button", voltar);
}

function cabecalhoInterno(ponto, idTitulo, rotulo) {
  const hero = elemento("div", "inner-hero");
  hero.append(elemento("span", "eyebrow", rotulo));
  const titulo = elemento("h2", "", ponto.nome);
  titulo.id = idTitulo;
  titulo.tabIndex = -1;
  hero.append(titulo, elemento("p", "", distancia(ponto)));
  return hero;
}

function renderizarDetalhes(ponto) {
  const destino = $("detalhe-conteudo");
  const cartao = elemento("div", "inner-card");
  cartao.append(cabecalhoInterno(ponto, "detalhe-titulo", "SOBRE O ECOPONTO"));
  const corpo = elemento("div", "inner-content");
  corpo.append(
    elemento("h3", "", "Materiais aceitos"),
    categorias(ponto),
    elemento("h3", "", "Informações adicionais"),
  );
  corpo.append(
    elemento(
      "p",
      "detail-copy",
      String(
        ponto.detalhes_residuos || "Informações ainda não disponíveis",
      ).slice(0, LIMITE_DETALHES),
    ),
  );
  corpo.append(
    elemento("h3", "", "Planeje sua visita"),
    informacoes(ponto, true),
  );
  const acoes = elemento("div", "inner-actions");
  const urlDirecoes = modelo.urlComoChegar(ponto.google_maps_url, modelo.coordenadasDoPonto(ponto));
  if (urlDirecoes) {
    const chegar = elemento("a", "action-button primary", "Como chegar");
    chegar.href = urlDirecoes;
    chegar.target = "_blank";
    chegar.rel = "noopener noreferrer";
    chegar.setAttribute("aria-label", "Como chegar (abre o Google Maps em nova aba)");
    acoes.append(chegar);
  } else {
    const chegar = botao("Como chegar", "action-button primary", () => {});
    chegar.disabled = true;
    acoes.append(chegar);
  }
  const avaliar = botao(" Avaliar este EcoPonto", "action-button", () =>
    navegar("review", ponto.id),
  );
  avaliar.prepend(icone("bi-star"));
  acoes.append(avaliar);
  corpo.append(acoes);
  cartao.append(corpo);
  destino.replaceChildren(botaoVoltar(), cartao);
}

function criarEstrelasFormulario(destino) {
  destino.replaceChildren();
  for (let i = 1; i <= 5; i++) {
    const estrela = botao(i <= notaEscolhida ? "★" : "☆", "", () => {
      notaEscolhida = i;
      criarEstrelasFormulario(destino);
      destino.children[i - 1].focus();
    });
    estrela.setAttribute(
      "aria-label",
      i + (i === 1 ? " estrela" : " estrelas"),
    );
    estrela.setAttribute("aria-pressed", String(notaEscolhida === i));
    destino.append(estrela);
  }
}

function renderizarAvaliacoes(ponto) {
  if (filtroPontoAvaliacoes !== ponto.id) {
    filtroPontoAvaliacoes = ponto.id;
    filtroNotaAvaliacoes = 0;
  }
  const destino = $("avaliacoes-conteudo");
  const cartao = elemento("div", "inner-card");
  cartao.append(
    cabecalhoInterno(ponto, "avaliacoes-titulo", "AVALIAÇÕES DA COMUNIDADE"),
  );
  const corpo = elemento("div", "inner-content");
  const resumo = elemento("div", "review-summary");
  const media = notaDoPonto(ponto);
  resumo.append(
    elemento(
      "span",
      "big-score",
      media.media === null ? "—" : formatoNota.format(media.media),
    ),
  );
  const resumoTexto = elemento("div");
  resumoTexto.append(estrelas(ponto));
  resumo.append(resumoTexto);
  corpo.append(resumo);
  if (!usuarioDemo) {
    const aviso = elemento("div", "demo-auth");
    aviso.append(
      elemento(
        "p",
        "",
        "Para testar uma avaliação, entre no modo de demonstração. Sua avaliação fica apenas nesta sessão.",
      ),
    );
    aviso.append(
      botao("Entrar no modo de demonstração", "action-button primary", () => {
        usuarioDemo = true;
        renderizarAvaliacoes(ponto);
      }),
    );
    const acesso = elemento("button", "account-link", "Entrar ou criar conta");
    acesso.type = "button";
    acesso.dataset.accountMode = "login";
    aviso.append(acesso);
    corpo.append(aviso);
  } else {
    const minha = minhasAvaliacoes[ponto.id];
    notaEscolhida = minha && Number.isInteger(minha.nota) ? minha.nota : 0;
    const caixa = elemento("form", "review-box");
    caixa.append(
      elemento(
        "h3",
        "",
        minha ? "Editar minha avaliação" : "Avalie sua experiência",
      ),
      elemento(
        "p",
        "",
        "Sua avaliação fica apenas nesta sessão e não altera a média pública.",
      ),
    );
    const grupo = elemento("div", "star-input");
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", "Nota de 1 a 5 estrelas");
    criarEstrelasFormulario(grupo);
    caixa.append(grupo);
    const rotulo = elemento("label", "", "Comentário (opcional)");
    rotulo.htmlFor = "comentario";
    const comentario = elemento("textarea");
    comentario.id = "comentario";
    comentario.maxLength = LIMITE_COMENTARIO;
    comentario.value =
      minha && typeof minha.comentario === "string" ? minha.comentario : "";
    const contador = elemento(
      "div",
      "review-counter",
      comentario.value.length + "/" + LIMITE_COMENTARIO,
    );
    comentario.addEventListener("input", () => {
      contador.textContent = comentario.value.length + "/" + LIMITE_COMENTARIO;
    });
    const erro = elemento("p", "form-error");
    erro.setAttribute("role", "alert");
    const salvar = elemento(
      "button",
      "action-button primary",
      minha ? "Salvar edição" : "Salvar avaliação",
    );
    salvar.type = "submit";
    caixa.append(rotulo, comentario, contador, erro, salvar);
    caixa.addEventListener("submit", (evento) => {
      evento.preventDefault();
      if (!notaEscolhida) {
        erro.textContent = "Escolha uma nota de 1 a 5 estrelas.";
        return;
      }
      minhasAvaliacoes[ponto.id] = {
        nota: notaEscolhida,
        comentario: comentario.value.trim().slice(0, LIMITE_COMENTARIO),
      };
      renderizarAvaliacoes(ponto);
    });
    corpo.append(caixa);
  }
  const exemplos = elemento("div", "review-example");
  exemplos.append(elemento("h3", "", "Comentários da comunidade"));
  const minha = minhasAvaliacoes[ponto.id];
  if (usuarioDemo && minha)
    exemplos.append(
      elemento(
        "p",
        "review-own",
        "Minha prévia nesta aba · " +
          minha.nota +
          "/5" +
          (minha.comentario ? " — " + minha.comentario : ""),
      ),
    );
  const controles = elemento("div", "review-filter");
  const rotuloFiltro = elemento("label", "", "Filtrar comentários por nota");
  rotuloFiltro.htmlFor = "filtro-nota-avaliacoes";
  const seletor = elemento("select");
  seletor.id = "filtro-nota-avaliacoes";
  for (const nota of [0, 5, 4, 3, 2, 1]) {
    const opcao = elemento(
      "option",
      "",
      nota ? nota + (nota === 1 ? " estrela" : " estrelas") : "Todas as notas",
    );
    opcao.value = String(nota);
    seletor.append(opcao);
  }
  seletor.value = String(filtroNotaAvaliacoes);
  controles.append(rotuloFiltro, seletor);
  const lista = elemento("div", "review-list");
  function mostrarComentarios() {
    const todos = avaliacoesDemo.get(ponto.id)?.itens || [];
    const visiveis = todos.filter(
      (review) =>
        filtroNotaAvaliacoes === 0 || review.nota === filtroNotaAvaliacoes,
    );
    lista.replaceChildren();
    if (!visiveis.length) {
      lista.append(
        elemento(
          "p",
          "review-empty",
          filtroNotaAvaliacoes
            ? "Nenhum comentário de " +
                filtroNotaAvaliacoes +
                (filtroNotaAvaliacoes === 1 ? " estrela" : " estrelas") +
                "."
            : "Este EcoPonto ainda não tem comentários",
        ),
      );
      return;
    }
    for (const review of visiveis) {
      const item = elemento("article", "review-item");
      item.append(
        elemento("strong", "", "★ " + review.nota + "/5"),
        elemento("p", "", review.comentario),
      );
      lista.append(item);
    }
  }
  seletor.addEventListener("change", () => {
    filtroNotaAvaliacoes = Number(seletor.value);
    mostrarComentarios();
  });
  mostrarComentarios();
  exemplos.append(controles, lista);
  corpo.append(exemplos);
  cartao.append(corpo);
  destino.replaceChildren(botaoVoltar(), cartao);
}

function renderizar(gerenciarFoco, restaurarScroll = false, ajustarFiltros = false) {
  const vista = ["map", "list", "detail", "review"].includes(estado.view)
    ? estado.view
    : "map";
  const explorando = vista === "map" || vista === "list";
  for (const nome of ["map", "list", "detail", "review"])
    $(nome + "view").hidden = explorando
      ? nome !== "map" && nome !== "list"
      : nome !== vista;
  $("filtros").hidden = !explorando;
  $("busca").value = estado.busca || "";
  for (const input of document.querySelectorAll(
    'input[name="categoria-filtro"]',
  ))
    input.checked =
      Array.isArray(estado.categorias) &&
      estado.categorias.includes(input.value);
  for (const input of document.querySelectorAll('input[name="tipo-filtro"]'))
    input.checked =
      Array.isArray(estado.tipos) && estado.tipos.includes(input.value);
  for (const input of document.querySelectorAll('input[name="servico-filtro"]'))
    input.checked =
      Array.isArray(estado.servicos) && estado.servicos.includes(input.value);
  $("filtro-melhores-parceiros").checked = Boolean(estado.melhoresParceiros);
  $("filtro-negocios-verificados").checked = Boolean(
    estado.negociosVerificados,
  );
  $("ordenacao").value = estado.ordenacao || "distance";
  const quantidade = pontosFiltrados().length;
  $("pontos-contador").textContent = $("busca").value.trim()
    ? quantidade === 0
      ? "Nenhum EcoPonto encontrado"
      : quantidade +
        " " +
        (quantidade === 1 ? "EcoPonto encontrado" : "EcoPontos encontrados")
    : "Busque EcoPontos e refine com os filtros";
  if (explorando && mapa)
    requestAnimationFrame(() => {
      if (!ajustarFiltros) mapa.invalidateSize();
      if (!ajustarFiltros && Array.isArray(estado.mapCenter))
        mapa.setView(estado.mapCenter, estado.mapZoom || 14, {
          animate: false,
        });
      atualizarMarcadores();
      if (ajustarFiltros) ajustarMapaAosFiltros();
      if (
        estado.popupOpen &&
        marcadores.has(estado.id) &&
        mapa.hasLayer(marcadores.get(estado.id))
      ) {
        restaurandoPopup = restaurarScroll;
        try {
          marcadores.get(estado.id).openPopup();
        } finally {
          restaurandoPopup = false;
        }
      }
    });
  if (explorando) renderizarLista();
  const ponto = porId.get(estado.id);
  if (vista === "detail" && ponto) renderizarDetalhes(ponto);
  if (vista === "review" && ponto) renderizarAvaliacoes(ponto);
  if (gerenciarFoco) {
    requestAnimationFrame(() => {
      if (restaurarScroll)
        window.scrollTo({ top: estado.scrollY || 0, behavior: "instant" });
      else {
        const secao =
          vista === "list" && estado.id && $("card-" + estado.id)
            ? $("card-" + estado.id)
            : $(vista + "view");
        secao?.scrollIntoView({ block: "start", behavior: "instant" });
      }
      const alvo =
        vista === "list"
          ? $("lista-titulo")
          : vista === "detail"
            ? $("detalhe-titulo")
            : vista === "review"
              ? $("avaliacoes-titulo")
              : null;
      alvo?.focus({ preventScroll: true });
    });
  }
}

function iniciarMapa() {
  if (typeof L === "undefined") {
    $("mapa-diadema").hidden = true;
    $("mapa-indisponivel").hidden = false;
    return;
  }
  mapa = L.map("mapa-diadema", {
    dragging: false,
    scrollWheelZoom: false,
  }).setView(centroDiadema, 14);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(mapa);
  for (const ponto of pontos) {
    const coordenadas = modelo.coordenadasDoPonto(ponto);
    if (!coordenadas) continue;
    const marcador = L.marker(coordenadas, {
      icon: iconeMarcador(ponto),
      title: ponto.nome,
      alt: "EcoPonto fictício: " + ponto.nome,
      keyboard: true,
    }).addTo(mapa);
    marcador.bindPopup(() => criarPopup(ponto), {
      maxWidth: 300,
      autoPanPadding: [15, 15],
    });
    marcador.on("popupopen", () => {
      mapa.getContainer().classList.add("popup-aberto");
      estado.id = ponto.id;
      estado.popupOpen = true;
      atualizarMarcadores();
      if (estado.view === "map" && !restaurandoPopup) guardarEstado();
    });
    marcador.on("popupclose", () => {
      mapa.getContainer().classList.remove("popup-aberto");
      if (estado.view === "map" && estado.id === ponto.id) {
        estado.popupOpen = false;
        if (!restaurandoPopup) guardarEstado();
      }
    });
    marcadores.set(ponto.id, marcador);
  }
  atualizarMarcadores();
}

$("simbolo-moeda").textContent = "(" + SIMBOLO_MOEDA + ")";
$("usar-localizacao").addEventListener("click", inferirLocalizacaoIp);
for (const id of ["busca"]) {
  $(id).addEventListener("input", () => {
    if (mapa && estado.popupOpen) mapa.closePopup();
    estado.id = null;
    estado.popupOpen = false;
    guardarEstado();
    renderizar(false, false, true);
  });
}
for (const input of document.querySelectorAll(
  'input[name="tipo-filtro"], input[name="servico-filtro"], input[name="categoria-filtro"], #filtro-melhores-parceiros, #filtro-negocios-verificados',
)) {
  input.addEventListener("change", () => {
    if (mapa && estado.popupOpen) mapa.closePopup();
    estado.id = null;
    estado.popupOpen = false;
    guardarEstado();
    renderizar(false, false, true);
  });
}
$("alternar-filtros").addEventListener("click", () => {
  const aberto = $("alternar-filtros").getAttribute("aria-expanded") === "true";
  $("alternar-filtros").setAttribute("aria-expanded", String(!aberto));
});
$("ordenacao").addEventListener("change", () => {
  guardarEstado();
  renderizarLista();
});
window.addEventListener("popstate", (evento) => {
  estado = evento.state && evento.state.view ? evento.state : estadoDaUrl();
  renderizar(true, true);
});
async function carregarDadosDemo() {
  let dadosCarregados = false;
  try {
    const respostaAdmin = await fetch("data/ecopoints.json");
    if (!respostaAdmin.ok) throw new Error("EcoPontos indisponíveis");
    const paginaAdmin = await respostaAdmin.json();
    if (!Array.isArray(paginaAdmin.itens) ||
        typeof paginaAdmin.incluir_pontos_demo !== "boolean")
      throw new Error("Página de pontos inválida");
    let pagina = { itens: [] };
    if (paginaAdmin.incluir_pontos_demo) {
      const resposta = await fetch("data/pontos-demo.json");
      if (!resposta.ok) throw new Error("Pontos fictícios indisponíveis");
      pagina = await resposta.json();
      if (!Array.isArray(pagina.itens)) throw new Error("Página de pontos inválida");
    }
    // O ID do arquivo identifica o EcoPonto; a origem não aparece no cartão.
    if (paginaAdmin.itens.some((ponto) =>
      !Number.isSafeInteger(ponto.id) || ponto.id < 1 || ponto.origem !== "admin"))
      throw new Error("EcoPonto offline sem ID válido");
    const pontosAdmin = paginaAdmin.itens.map(({ origem, ...ponto }) => ponto);
    const itens = [...pagina.itens, ...pontosAdmin];
    if (new Set(itens.map((ponto) => ponto.id)).size !== itens.length)
      throw new Error("IDs fictícios duplicados");
    const paginas = await Promise.all(
      pagina.itens.map(async (ponto) => {
        const respostaAvaliacoes = await fetch(
          "data/avaliacoes/" + ponto.id + ".json",
        );
        if (!respostaAvaliacoes.ok)
          throw new Error("Comentários fictícios indisponíveis");
        return [ponto.id, await respostaAvaliacoes.json()];
      }),
    );
    pontos = itens;
    porId = new Map(pontos.map((ponto) => [ponto.id, ponto]));
    avaliacoesDemo = new Map([
      ...paginas,
      ...pontosAdmin.map((ponto) => [ponto.id, { itens: [], total: 0 }]),
    ]);
    dadosCarregados = true;
    $("dados-estado").textContent = "";
  } catch {
    $("dados-estado").textContent =
      "Não foi possível carregar os EcoPontos de demonstração";
  }
  $("filtros").inert = !dadosCarregados;
  $("usar-localizacao").disabled = false;
  estado = history.state && history.state.view ? history.state : estadoDaUrl();
  history.replaceState(
    estado,
    "",
    "#" + estado.view + (estado.id ? "/" + estado.id : ""),
  );
  iniciarMapa();
  renderizar(Boolean(estado.id));
  inferirLocalizacaoIp();
}

carregarDadosDemo();
