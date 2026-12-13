// Publica a base offline na raiz estática do site.
const fs = require("node:fs");
const path = require("node:path");

const web = path.resolve(__dirname, "..");
const source = path.resolve(web, "../../ecopoints.json");
const target = path.join(web, "data/ecopoints.json");
const data = JSON.parse(fs.readFileSync(source, "utf8"));
if (!Array.isArray(data.itens) || data.total !== data.itens.length ||
    typeof data.incluir_pontos_demo !== "boolean" ||
    data.itens.some((point) => !Number.isSafeInteger(point.id) || point.id < 1 || point.origem !== "admin") ||
    new Set(data.itens.map((point) => point.id)).size !== data.itens.length) {
  throw new Error("Base comum de EcoPontos inválida");
}
fs.copyFileSync(source, target);
