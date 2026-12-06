const centroDiadema = [-23.69, -46.622];
const rotulosCategorias = {
  pilhas: "Pilhas e baterias",
  lampadas: "Lâmpadas",
  eletronicos: "Eletrônicos",
  eletrodomesticos: "Eletrodomésticos",
};

const lista = document.getElementById("pontos-lista");
const detalhes = document.getElementById("detalhes-ponto");
const avisoMapa = document.getElementById("mapa-indisponivel");
const pontos = Array.isArray(window.ecomapaPontosDemo)
  ? window.ecomapaPontosDemo
  : [];
const marcadores = new Map();

function nomesCategorias(ponto) {
  return Array.isArray(ponto.categorias)
    ? ponto.categorias
        .map((slug) =>
          Object.hasOwn(rotulosCategorias, slug)
            ? rotulosCategorias[slug]
            : null,
        )
        .filter(Boolean)
    : [];
}

function adicionarCampo(destino, rotulo, valor) {
  if (valor === null || valor === undefined || valor === "") return;
  const linha = document.createElement("p");
  linha.className = "mb-1";
  const titulo = document.createElement("strong");
  titulo.textContent = `${rotulo}: `;
  linha.append(titulo, document.createTextNode(String(valor)));
  destino.append(linha);
}

function criarAvaliacao(ponto) {
  const resumo = window.EcoMapaModelo.resumoDaAvaliacao(ponto);
  if (!resumo) return null;

  const linha = document.createElement("p");
  linha.className = "avaliacao mb-2";
  if (resumo.media === null) {
    linha.textContent = "Ainda sem avaliações";
    return linha;
  }

  const media = Math.round(resumo.media * 10) / 10;
  const estrelas = document.createElement("span");
  estrelas.className = "avaliacao-estrelas";
  estrelas.textContent = "★★★★★";
  estrelas.style.setProperty("--preenchimento", `${media * 20}%`);
  estrelas.setAttribute("aria-hidden", "true");
  const descricao = document.createElement("span");
  const numero = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(media);
  descricao.textContent = ` ${numero} de 5 estrelas (${resumo.total} ${resumo.total === 1 ? "avaliação" : "avaliações"})`;
  linha.append(estrelas, descricao);
  return linha;
}

function criarDetalhes(ponto) {
  const conteudo = document.createElement("div");
  conteudo.className = "detalhes-conteudo";
  const nome = document.createElement("h3");
  nome.className = "h5 mb-2";
  nome.textContent = ponto.nome;
  conteudo.append(nome);

  const avaliacao = criarAvaliacao(ponto);
  if (avaliacao) conteudo.append(avaliacao);
  adicionarCampo(conteudo, "Endereço", ponto.endereco);
  const categorias = nomesCategorias(ponto);
  if (categorias.length)
    adicionarCampo(conteudo, "Recebe", categorias.join(", "));
  adicionarCampo(conteudo, "Horário", ponto.horario);
  adicionarCampo(conteudo, "Telefone", ponto.telefone);
  if (typeof ponto.remunerado === "boolean") {
    adicionarCampo(
      conteudo,
      "Pagamento pelo resíduo",
      ponto.remunerado ? "Sim" : "Não",
    );
  }
  adicionarCampo(conteudo, "Detalhes", ponto.detalhes_residuos);

  if (typeof ponto.site === "string") {
    try {
      const endereco = new URL(ponto.site);
      if (
        endereco.protocol === "https:" &&
        endereco.hostname &&
        !endereco.username &&
        !endereco.password
      ) {
        const linha = document.createElement("p");
        linha.className = "mb-1";
        const link = document.createElement("a");
        link.href = endereco.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Visitar site do ponto (abre em nova aba)";
        linha.append(link);
        conteudo.append(linha);
      }
    } catch {
      // Um site inválido não impede a exibição dos demais detalhes.
    }
  }
  return conteudo;
}

function mostrarDetalhes(ponto) {
  detalhes.replaceChildren(criarDetalhes(ponto));
  detalhes.hidden = false;
}

function selecionarPonto(ponto, focarDetalhes) {
  mostrarDetalhes(ponto);
  const marcador = marcadores.get(ponto.id);
  if (marcador) marcador.openPopup();
  else if (mapa) mapa.closePopup();
  if (focarDetalhes) detalhes.focus();
}

function criarCartao(ponto) {
  const coluna = document.createElement("div");
  coluna.className = "col";
  const cartao = document.createElement("article");
  cartao.className = "card h-100";
  const corpo = document.createElement("div");
  corpo.className = "card-body";
  const nome = document.createElement("h3");
  nome.className = "h5 card-title";
  nome.textContent = ponto.nome;
  const endereco = document.createElement("p");
  endereco.className = "card-text";
  endereco.textContent = ponto.endereco;
  const avaliacao = criarAvaliacao(ponto);
  const categorias = document.createElement("p");
  categorias.className = "card-text text-secondary";
  categorias.textContent = nomesCategorias(ponto).join(", ");
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "btn btn-link link-success px-0";
  botao.textContent = "Ver detalhes";
  botao.setAttribute("aria-label", `Ver detalhes de ${ponto.nome}`);
  botao.addEventListener("click", () => selecionarPonto(ponto, true));
  corpo.append(nome, endereco);
  if (avaliacao) corpo.append(avaliacao);
  corpo.append(categorias);
  if (!window.EcoMapaModelo.coordenadasDoPonto(ponto)) {
    const aviso = document.createElement("p");
    aviso.className = "small text-secondary";
    aviso.textContent = "Sem localização no mapa";
    corpo.append(aviso);
  }
  corpo.append(botao);
  cartao.append(corpo);
  coluna.append(cartao);
  return coluna;
}

const mapa =
  typeof L === "undefined"
    ? null
    : L.map("mapa-diadema", {
        dragging: false,
        scrollWheelZoom: false,
      }).setView(centroDiadema, 15);

if (mapa) {
  mapa.on("popupopen", () => mapa.getContainer().classList.add("popup-aberto"));
  mapa.on("popupclose", () =>
    mapa.getContainer().classList.remove("popup-aberto"),
  );
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(mapa);
} else {
  document.querySelector(".mapa-frame").hidden = true;
  avisoMapa.hidden = false;
}

const limites = [];
for (const ponto of pontos) {
  lista.append(criarCartao(ponto));
  const coordenadas = window.EcoMapaModelo.coordenadasDoPonto(ponto);
  if (!mapa || !coordenadas) continue;
  const marcador = L.marker(coordenadas, {
    title: ponto.nome,
    alt: `Ponto de coleta fictício: ${ponto.nome}`,
    keyboard: true,
  }).addTo(mapa);
  marcador.bindPopup(() => criarDetalhes(ponto), { maxWidth: 340 });
  marcador.on("popupopen", () => mostrarDetalhes(ponto));
  marcadores.set(ponto.id, marcador);
  limites.push(coordenadas);
}

document.getElementById("pontos-vazios").hidden = pontos.length > 0;
if (mapa && limites.length > 1) {
  mapa.fitBounds(limites, { padding: [24, 24], maxZoom: 15 });
}
