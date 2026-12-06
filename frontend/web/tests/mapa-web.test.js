const test = require("node:test");
const assert = require("node:assert/strict");
const { coordenadasDoPonto, resumoDaAvaliacao } = require("../js/modelo-pontos.js");

test("coordenadas válidas geram marcador e pares incompletos ficam na lista", () => {
  assert.deepEqual(coordenadasDoPonto({ latitude: -23.686, longitude: -46.623 }), [-23.686, -46.623]);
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
  assert.deepEqual(resumoDaAvaliacao({ avaliacao: { media: 4.5, total: 12 } }), { media: 4.5, total: 12 });
  assert.deepEqual(resumoDaAvaliacao({ avaliacao: { media: null, total: 0 } }), { media: null, total: 0 });
  assert.equal(resumoDaAvaliacao({}), null);
  assert.equal(resumoDaAvaliacao({ avaliacao: { media: 4.5, total: 0 } }), null);
  assert.equal(resumoDaAvaliacao({ avaliacao: { media: null, total: 1 } }), null);
});
