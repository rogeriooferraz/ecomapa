(function (root) {
  function urlComoChegar(valor, coordenadas = null) {
    if (typeof valor !== "string" || valor.length > 2048) return null;
    try {
      const origem = new URL(valor);
      if (
        origem.protocol !== "https:" ||
        !["www.google.com", "maps.google.com", "google.com"].includes(origem.hostname) ||
        origem.username || origem.password || origem.port
      ) return null;
      let destino = null;
      if (origem.pathname === "/maps/search/" || origem.pathname === "/maps/search")
        destino = origem.searchParams.get("query");
      else if (origem.pathname === "/maps/dir/" || origem.pathname === "/maps/dir")
        destino = origem.searchParams.get("destination");
      else if (origem.pathname.startsWith("/maps/place/")) {
        const local = origem.pathname.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
        const par = local ? [Number(local[1]), Number(local[2])] : coordenadas;
        if (Array.isArray(par) && Number.isFinite(par[0]) && Number.isFinite(par[1]) &&
            Math.abs(par[0]) <= 90 && Math.abs(par[1]) <= 180)
          destino = `${par[0]},${par[1]}`;
      }
      else if (["/", "/maps", "/maps/"].includes(origem.pathname))
        destino = origem.searchParams.get("q");
      if (!destino?.trim()) return null;
      const url = new URL("https://www.google.com/maps/dir/");
      url.searchParams.set("api", "1");
      url.searchParams.set("destination", destino.trim());
      return url.href.length <= 2048 ? url.href : null;
    } catch {
      return null;
    }
  }

  function coordenadasDoPonto(ponto) {
    if (!ponto) return null;
    const { latitude, longitude } = ponto;
    if (
      typeof latitude !== "number" ||
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90
    ) {
      return null;
    }
    if (
      typeof longitude !== "number" ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      return null;
    }
    return [latitude, longitude];
  }

  function resumoDaAvaliacao(ponto) {
    const resumo = ponto && ponto.avaliacao;
    if (!resumo || !Number.isSafeInteger(resumo.total) || resumo.total < 0)
      return null;
    if (resumo.total === 0) return resumo.media === null ? resumo : null;
    if (typeof resumo.media !== "number" || !Number.isFinite(resumo.media))
      return null;
    return resumo.media >= 1 && resumo.media <= 5 ? resumo : null;
  }

  function distanciaKm(ponto, origem) {
    const destino = coordenadasDoPonto(ponto);
    if (
      !destino ||
      !Array.isArray(origem) ||
      origem.length !== 2 ||
      !origem.every(Number.isFinite)
    )
      return null;
    const rad = Math.PI / 180;
    const dLat = (destino[0] - origem[0]) * rad;
    const dLon = (destino[1] - origem[1]) * rad;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(origem[0] * rad) *
        Math.cos(destino[0] * rad) *
        Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function categoriasDoPonto(ponto) {
    return Array.isArray(ponto && ponto.categorias)
      ? ponto.categorias.filter(
          (item) =>
            item &&
            typeof item.id === "string" &&
            typeof item.remunerado === "boolean",
        )
      : [];
  }

  function pontoRemunerado(ponto) {
    return categoriasDoPonto(ponto).some((item) => item.remunerado);
  }

  function simboloMoeda(idioma, moeda) {
    return new Intl.NumberFormat(idioma, { style: "currency", currency: moeda })
      .formatToParts(0)
      .find((parte) => parte.type === "currency").value;
  }

  function dataAberturaValida(valor, hoje = new Date()) {
    if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor))
      return null;
    const [ano, mes, dia] = valor.split("-").map(Number);
    const data = new Date(Date.UTC(ano, mes - 1, dia));
    if (
      data.getUTCFullYear() !== ano ||
      data.getUTCMonth() !== mes - 1 ||
      data.getUTCDate() !== dia
    )
      return null;
    const limite = [hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate()];
    if (
      ano > limite[0] ||
      (ano === limite[0] &&
        (mes > limite[1] || (mes === limite[1] && dia > limite[2])))
    )
      return null;
    return data;
  }

  function mesesDeMercado(valor, hoje = new Date()) {
    const abertura = dataAberturaValida(valor, hoje);
    if (!abertura) return null;
    let meses =
      (hoje.getFullYear() - abertura.getUTCFullYear()) * 12 +
      hoje.getMonth() -
      abertura.getUTCMonth();
    if (hoje.getDate() < abertura.getUTCDate()) meses--;
    return Math.max(0, meses);
  }

  function tempoDeAtuacao(valor, hoje = new Date()) {
    const meses = mesesDeMercado(valor, hoje);
    if (meses === null) return null;
    const anos = Math.floor(meses / 12);
    const mesesRestantes = meses % 12;
    if (anos >= 2) return `${anos} anos de mercado`;
    if (anos === 0 && meses === 0) return "Menos de 1 mês de mercado";
    if (anos === 0)
      return `${meses} ${meses === 1 ? "mês" : "meses"} de mercado`;
    if (mesesRestantes === 0) return "1 ano de mercado";
    return `1 ano e ${mesesRestantes} ${mesesRestantes === 1 ? "mês" : "meses"} de mercado`;
  }

  function filtrarPontos(
    pontos,
    termo,
    categoria,
    tipos = [],
    servicos = [],
    melhoresParceiros = false,
    negociosVerificados = false,
  ) {
    const busca = String(termo || "")
      .trim()
      .toLocaleLowerCase("pt-BR");
    const categoriasSelecionadas = Array.isArray(categoria)
      ? categoria
      : categoria
        ? [categoria]
        : [];
    return pontos.filter((ponto) => {
      if (melhoresParceiros && ponto.premium !== true) return false;
      if (negociosVerificados && ponto.negocio_verificado !== true)
        return false;
      const tiposSelecionados = Array.isArray(tipos)
        ? tipos
        : tipos
          ? [tipos]
          : [];
      if (tiposSelecionados.length && !tiposSelecionados.includes(ponto.tipo))
        return false;
      const categorias = categoriasDoPonto(ponto);
      if (
        servicos.length &&
        !servicos.some(
          (servico) =>
            ponto.servicos?.includes(servico) &&
            (servico !== "pagamento_residuo" ||
              !categoriasSelecionadas.length ||
              categorias.some(
                (item) =>
                  categoriasSelecionadas.includes(item.id) && item.remunerado,
              )),
        )
      )
        return false;
      const materiais = {
        pilhas: "pilhas baterias",
        lampadas: "lampadas lâmpadas",
        eletronicos: "eletronicos eletrônicos celular celulares",
        eletrodomesticos:
          "eletrodomesticos eletrodomésticos geladeira geladeiras",
      };
      const campos = (
        String(ponto.nome || "") +
        " " +
        String(ponto.endereco || "") +
        " " +
        categorias.map((item) => materiais[item.id] || item.id).join(" ")
      ).toLocaleLowerCase("pt-BR");
      if (!campos.includes(busca)) return false;
      return (
        !categoriasSelecionadas.length ||
        categorias.some((item) => categoriasSelecionadas.includes(item.id))
      );
    });
  }

  function ordenarPontos(pontos, criterio, origem, obterAvaliacao) {
    return [...pontos].sort((a, b) => {
      const avA = obterAvaliacao(a);
      const avB = obterAvaliacao(b);
      let diferenca = 0;
      if (criterio === "name") return a.nome.localeCompare(b.nome, "pt-BR");
      if (criterio === "rating")
        diferenca = (avB.media || 0) - (avA.media || 0);
      else if (criterio === "reviews") diferenca = avB.total - avA.total;
      else if (criterio === "business_age") {
        const aberturaA = dataAberturaValida(a.data_abertura);
        const aberturaB = dataAberturaValida(b.data_abertura);
        diferenca =
          (aberturaA?.getTime() ?? Infinity) -
          (aberturaB?.getTime() ?? Infinity);
      } else
        diferenca =
          (distanciaKm(a, origem) ?? Infinity) -
          (distanciaKm(b, origem) ?? Infinity);
      return diferenca || a.nome.localeCompare(b.nome, "pt-BR");
    });
  }

  const modelo = {
    urlComoChegar,
    coordenadasDoPonto,
    resumoDaAvaliacao,
    distanciaKm,
    categoriasDoPonto,
    pontoRemunerado,
    simboloMoeda,
    mesesDeMercado,
    tempoDeAtuacao,
    filtrarPontos,
    ordenarPontos,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = modelo;
  else root.EcoMapaModelo = modelo;
})(typeof window !== "undefined" ? window : globalThis);
