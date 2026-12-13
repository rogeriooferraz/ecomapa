const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  coordenadasDoPonto,
  resumoDaAvaliacao,
  filtrarPontos,
  ordenarPontos,
  simboloMoeda,
  mesesDeMercado,
  tempoDeAtuacao,
  urlComoChegar,
} = require("../js/modelo-pontos.js");

test("link do Google Maps abre rotas só com destino válido", () => {
  const saved = "https://www.google.com/maps/search/?api=1&query=EcoPonto+Centro%2C+Diadema";
  const route = new URL(urlComoChegar(saved));
  assert.equal(route.pathname, "/maps/dir/");
  assert.equal(route.searchParams.get("api"), "1");
  assert.equal(route.searchParams.get("destination"), "EcoPonto Centro, Diadema");
  assert.equal(new URL(urlComoChegar("https://www.google.com/maps/place/EcoPonto+Centro/data=!3d-23.69!4d-46.62")).searchParams.get("destination"), "-23.69,-46.62");
  assert.equal(new URL(urlComoChegar("https://www.google.com/maps/place/EcoPonto+Centro/", [-23.68, -46.61])).searchParams.get("destination"), "-23.68,-46.61");
  assert.equal(urlComoChegar("https://www.google.com/maps/place/EcoPonto+Centro/"), null);
  assert.equal(new URL(urlComoChegar("https://maps.google.com/?q=EcoPonto+Centro")).searchParams.get("destination"), "EcoPonto Centro");
  for (const value of [null, "", "https://evil.example/maps/search/?query=EcoPonto", "http://www.google.com/maps/search/?query=EcoPonto", "https://www.google.com.evil.example/maps/search/?query=EcoPonto", "https://www.google.com/maps/search/?api=1", "https://www.google.com/maps/@-23,-46,15z", "javascript:alert(1)"])
    assert.equal(urlComoChegar(value), null);
});

test("página Sobre apresenta o produto e mantém o rodapé simples", () => {
  const home = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  const about = fs.readFileSync(path.join(__dirname, "../sobre.html"), "utf8");
  assert.match(home, /class="header-about" href="sobre\.html">Sobre<\/a>/);
  const footer = home.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
  assert.ok(footer);
  assert.doesNotMatch(footer, /<a\b/);
  assert.match(about, /<h1>Sobre o EcoMapa<\/h1>/);
  assert.doesNotMatch(about, /<h2\b|<ul\b/);
});

test("base offline preserva IDs únicos dos EcoPontos", () => {
  const file = path.join(__dirname, "../../../ecopoints.json");
  const page = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.equal(page.total, page.itens.length);
  assert.ok(page.itens.length >= 34);
  assert.equal(new Set(page.itens.map((point) => point.id)).size, page.total);
  assert.equal(page.incluir_pontos_demo, true);
  assert.ok(page.itens.every((point) => point.origem === "admin"));
  assert.ok(page.itens.every((point) => !Object.hasOwn(point, "email") || typeof point.email === "string"));
  assert.ok(page.itens.every((point) => point.google_maps_url?.startsWith("https://")));
  assert.ok(page.itens.every((point) => urlComoChegar(point.google_maps_url)));
  assert.ok(page.itens.every((point) => !Object.hasOwn(point, "funcionario_conta_id")));
  require("../js/import-data.js");
  const published = fs.readFileSync(path.join(__dirname, "../data/ecopoints.json"), "utf8");
  assert.equal(published, fs.readFileSync(file, "utf8"));
  const demo = JSON.parse(fs.readFileSync(path.join(__dirname, "../data/pontos-demo.json"), "utf8"));
  assert.ok(demo.itens.every((point) => point.nome.endsWith(" (demo)")));
  const logo = fs.readFileSync(path.join(__dirname, "../assets/brand/logo.svg"), "utf8");
  const mark = fs.readFileSync(path.join(__dirname, "../assets/brand/mark.svg"), "utf8");
  assert.match(logo, /<text\b/);
  assert.doesNotMatch(mark, /<text\b/);
  for (const page of ["index.html", "cadastro.html", "sobre.html"]) {
    const html = fs.readFileSync(path.join(__dirname, "..", page), "utf8");
    assert.match(html, /src="assets\/brand\/logo\.svg"/);
  }
});

test("coordenadas válidas geram marcador e pares incompletos ficam na lista", () => {
  assert.deepEqual(
    coordenadasDoPonto({ latitude: -23.686, longitude: -46.623 }),
    [-23.686, -46.623],
  );
  for (const ponto of [
    { latitude: null, longitude: null },
    { latitude: -23.686, longitude: null },
    { latitude: "-23.686", longitude: -46.623 },
    { latitude: 91, longitude: -46.623 },
    { latitude: -23.686, longitude: Infinity },
  ]) {
    assert.equal(coordenadasDoPonto(ponto), null);
  }
});

test("avaliação diferencia nota, ausência de votos e indisponibilidade", () => {
  assert.deepEqual(
    resumoDaAvaliacao({ avaliacao: { media: 4.5, total: 12 } }),
    { media: 4.5, total: 12 },
  );
  assert.deepEqual(
    resumoDaAvaliacao({ avaliacao: { media: null, total: 0 } }),
    { media: null, total: 0 },
  );
  assert.equal(resumoDaAvaliacao({}), null);
  assert.equal(
    resumoDaAvaliacao({ avaliacao: { media: 4.5, total: 0 } }),
    null,
  );
  assert.equal(
    resumoDaAvaliacao({ avaliacao: { media: null, total: 1 } }),
    null,
  );
});

test("filtros de tipo e serviços combinam com a categoria", () => {
  const pontos = [
    {
      nome: "A",
      tipo: "privado",
      servicos: ["pagamento_residuo", "coleta_agendada"],
      endereco: "Rua A",
      categorias: [
        { id: "pilhas", remunerado: false },
        { id: "eletronicos", remunerado: true },
      ],
    },
    {
      nome: "B",
      tipo: "publico",
      servicos: ["descarte_gratuito"],
      endereco: "Rua B",
      categorias: [{ id: "pilhas", remunerado: false }],
    },
  ];
  assert.deepEqual(
    filtrarPontos(pontos, "", "pilhas", ["publico"]).map((ponto) => ponto.nome),
    ["B"],
  );
  assert.deepEqual(
    filtrarPontos(pontos, "", "eletronicos", [], ["pagamento_residuo"]).map(
      (ponto) => ponto.nome,
    ),
    ["A"],
  );
  assert.deepEqual(
    filtrarPontos(pontos, "", "pilhas", [], ["pagamento_residuo"]).map(
      (ponto) => ponto.nome,
    ),
    [],
  );
  assert.deepEqual(
    filtrarPontos(pontos, "celular", "").map((ponto) => ponto.nome),
    ["A"],
  );
  assert.deepEqual(
    filtrarPontos(pontos, "pilhas", "").map((ponto) => ponto.nome),
    ["A", "B"],
  );
  assert.deepEqual(
    filtrarPontos(
      pontos,
      "",
      "",
      [],
      ["coleta_agendada", "descarte_gratuito"],
    ).map((ponto) => ponto.nome),
    ["A", "B"],
  );
  assert.deepEqual(
    filtrarPontos(
      pontos,
      "",
      ["pilhas", "eletronicos"],
      [],
      ["pagamento_residuo"],
    ).map((ponto) => ponto.nome),
    ["A"],
  );
  assert.deepEqual(
    filtrarPontos(pontos, "", ["pilhas", "eletronicos"]).map(
      (ponto) => ponto.nome,
    ),
    ["A", "B"],
  );
  assert.equal(simboloMoeda("pt-BR", "BRL"), "R$");
});

test("melhores parceiros e parceiros verificados são filtros independentes", () => {
  const pontos = [
    {
      nome: "Parceiro",
      premium: true,
      negocio_verificado: true,
      categorias: [{ id: "pilhas", remunerado: false }],
    },
    {
      nome: "Verificado",
      premium: false,
      negocio_verificado: true,
      categorias: [{ id: "pilhas", remunerado: false }],
    },
    {
      nome: "Pendente",
      premium: false,
      negocio_verificado: false,
      categorias: [{ id: "pilhas", remunerado: false }],
    },
  ];
  assert.deepEqual(
    filtrarPontos(pontos, "", [], [], [], true, false).map(
      (ponto) => ponto.nome,
    ),
    ["Parceiro"],
  );
  assert.deepEqual(
    filtrarPontos(pontos, "", [], [], [], false, true).map(
      (ponto) => ponto.nome,
    ),
    ["Parceiro", "Verificado"],
  );
});

test("lista usa distância como padrão e mantém ponto sem coordenadas por último", () => {
  const pontos = [
    { nome: "Sem mapa", latitude: null, longitude: null },
    { nome: "Longe", latitude: -23.7, longitude: -46.622 },
    { nome: "Perto", latitude: -23.691, longitude: -46.622 },
  ];
  const avaliacao = () => ({ media: null, total: 0 });
  assert.deepEqual(
    ordenarPontos(pontos, "distance", [-23.69, -46.622], avaliacao).map(
      (ponto) => ponto.nome,
    ),
    ["Perto", "Longe", "Sem mapa"],
  );
  assert.deepEqual(
    ordenarPontos(pontos, "name", [-23.69, -46.622], avaliacao).map(
      (ponto) => ponto.nome,
    ),
    ["Longe", "Perto", "Sem mapa"],
  );
});

test("tempo de atuação usa meses completos e ordena empresas mais antigas primeiro", () => {
  const hoje = new Date(2026, 11, 7);
  assert.equal(mesesDeMercado("2024-12-08", hoje), 23);
  assert.equal(
    tempoDeAtuacao("2024-12-08", hoje),
    "1 ano e 11 meses de mercado",
  );
  assert.equal(tempoDeAtuacao("2024-12-07", hoje), "2 anos de mercado");
  assert.equal(tempoDeAtuacao("2026-04-03", hoje), "8 meses de mercado");
  assert.equal(tempoDeAtuacao("2026-12-07", hoje), "Menos de 1 mês de mercado");
  assert.equal(tempoDeAtuacao("2026-12-08", hoje), null);
  assert.equal(tempoDeAtuacao("2026-02-30", hoje), null);
  const pontos = [
    { nome: "Jovem", data_abertura: "2025-06-15" },
    { nome: "Antigo", data_abertura: "2019-03-12" },
    { nome: "Sem data", data_abertura: null },
  ];
  const avaliacao = () => ({ media: null, total: 0 });
  assert.deepEqual(
    ordenarPontos(pontos, "business_age", null, avaliacao).map(
      (ponto) => ponto.nome,
    ),
    ["Antigo", "Jovem", "Sem data"],
  );
});
