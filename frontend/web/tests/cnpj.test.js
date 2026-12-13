const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizarCnpj, cnpjValido } = require("../js/cnpj");

test("CNPJ aceita pontuação opcional e confere dígitos verificadores", () => {
  assert.equal(normalizarCnpj("11.222.333/0001-81"), "11222333000181");
  assert.equal(cnpjValido("11.222.333/0001-81"), true);
  assert.equal(cnpjValido("11222333000181"), true);
  assert.equal(cnpjValido("11.222.333/0001-82"), false);
  assert.equal(cnpjValido("11 222 333 0001 81"), false);
  assert.equal(cnpjValido("00.000.000/0000-00"), false);
});

test("CNPJ alfanumérico usa a mesma verificação", () => {
  // Exemplo do manual de cálculo da Receita Federal/SERPRO.
  assert.equal(normalizarCnpj("12.abc.345/01de-35"), "12ABC34501DE35");
  assert.equal(cnpjValido("12.abc.345/01de-35"), true);
  assert.equal(cnpjValido("12ABC34501DE35"), true);
  assert.equal(cnpjValido("12ABC34501DE36"), false);
});
