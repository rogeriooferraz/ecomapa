(function (root) {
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

  const modelo = { coordenadasDoPonto, resumoDaAvaliacao };
  if (typeof module !== "undefined" && module.exports) module.exports = modelo;
  else root.EcoMapaModelo = modelo;
})(typeof window !== "undefined" ? window : globalThis);
