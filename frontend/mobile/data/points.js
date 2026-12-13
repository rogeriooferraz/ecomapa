import reviews201 from "./avaliacoes/201.json";
import reviews202 from "./avaliacoes/202.json";
import reviews203 from "./avaliacoes/203.json";
import reviews204 from "./avaliacoes/204.json";
import reviews205 from "./avaliacoes/205.json";
import reviews206 from "./avaliacoes/206.json";
import sample from "./pontos-demo.json";
import adminSample from "../../../ecopoints.json";

// Os IDs do arquivo offline identificam os EcoPontos, inclusive no futuro banco.
if (typeof adminSample.incluir_pontos_demo !== "boolean" ||
    adminSample.itens.some((point) => !Number.isSafeInteger(point.id) || point.id < 1 || point.origem !== "admin"))
  throw new Error("EcoPonto offline sem ID válido");
const adminPoints = adminSample.itens.map(({ origem, ...point }) => point);
export const points = [
  ...(adminSample.incluir_pontos_demo ? sample.itens : []),
  ...adminPoints,
];
if (new Set(points.map((point) => point.id)).size !== points.length)
  throw new Error("IDs de EcoPontos duplicados");
export const reviews = {
  201: reviews201.itens,
  202: reviews202.itens,
  203: reviews203.itens,
  204: reviews204.itens,
  205: reviews205.itens,
  206: reviews206.itens,
  ...Object.fromEntries(adminPoints.map((point) => [point.id, []])),
};

export const currencySymbol = "R$";

export function directionsUrl(value, point = null) {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const source = new URL(value);
    if (source.protocol !== "https:" ||
        !["www.google.com", "maps.google.com", "google.com"].includes(source.hostname) ||
        source.username || source.password || source.port) return null;
    let destination = null;
    if (source.pathname === "/maps/search/" || source.pathname === "/maps/search")
      destination = source.searchParams.get("query");
    else if (source.pathname === "/maps/dir/" || source.pathname === "/maps/dir")
      destination = source.searchParams.get("destination");
    else if (source.pathname.startsWith("/maps/place/")) {
      const location = source.pathname.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
      const latitude = location ? Number(location[1]) : point?.latitude;
      const longitude = location ? Number(location[2]) : point?.longitude;
      if (Number.isFinite(latitude) && Number.isFinite(longitude) &&
          Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180)
        destination = `${latitude},${longitude}`;
    }
    else if (["/", "/maps", "/maps/"].includes(source.pathname))
      destination = source.searchParams.get("q");
    if (!destination?.trim()) return null;
    const url = new URL("https://www.google.com/maps/dir/");
    url.searchParams.set("api", "1");
    url.searchParams.set("destination", destination.trim());
    return url.href.length <= 2048 ? url.href : null;
  } catch {
    return null;
  }
}

export const categories = [
  { id: "pilhas", name: "Pilhas e baterias", icon: "battery" },
  { id: "lampadas", name: "Lâmpadas", icon: "lightbulb-outline" },
  { id: "eletronicos", name: "Eletrônicos", icon: "cellphone" },
  { id: "eletrodomesticos", name: "Eletrodomésticos", icon: "fridge-outline" },
];

export const services = [
  { id: "descarte_gratuito", name: "Descarte gratuito" },
  {
    id: "pagamento_residuo",
    name: "Oferece pagamento (consulte elegibilidade)",
  },
  { id: "coleta_agendada", name: "Coleta agendada" },
];

const pictures = {
  201: require("../assets/points/circular.png"),
  202: require("../assets/points/horizonte.png"),
  203: require("../assets/points/renova.png"),
  204: require("../assets/points/semente.png"),
};

export function pictureFor(point) {
  if (typeof point.imagem === "string") {
    try {
      const url = new URL(point.imagem);
      if (url.protocol === "https:" && !url.username && !url.password &&
          !url.hostname.endsWith(".invalid")) {
        return { uri: url.href };
      }
    } catch {
      // Foto indisponível: o cartão continua sem imagem.
    }
  }
  return pictures[point.id] || null;
}

export function categoryName(id) {
  return categories.find((category) => category.id === id)?.name || id;
}

export function businessAge(openingDate, today = new Date()) {
  if (!openingDate) return null;
  const [year, month, day] = openingDate.split("-").map(Number);
  let months = (today.getFullYear() - year) * 12 + today.getMonth() + 1 - month;
  if (today.getDate() < day) months -= 1;
  if (months < 0) return null;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years >= 2) return `${years} anos de mercado`;
  if (years === 1)
    return rest
      ? `1 ano e ${rest} ${rest === 1 ? "mês" : "meses"} de mercado`
      : "1 ano de mercado";
  return months
    ? `${months} ${months === 1 ? "mês" : "meses"} de mercado`
    : "Menos de 1 mês de mercado";
}

export function distanceKm(point, origin) {
  if (!origin || point.latitude == null || point.longitude == null) return null;
  const rad = Math.PI / 180;
  const lat = (point.latitude - origin.latitude) * rad;
  const lon = (point.longitude - origin.longitude) * rad;
  const a =
    Math.sin(lat / 2) ** 2 +
    Math.cos(origin.latitude * rad) *
      Math.cos(point.latitude * rad) *
      Math.sin(lon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function distanceLabel(point, origin) {
  const value = distanceKm(point, origin);
  return value == null ? null : `${value.toFixed(1).replace(".", ",")} km`;
}

function normalized(text) {
  return String(text)
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function findPoints(
  query,
  selectedCategories,
  selectedTypes,
  selectedServices,
  bestOnly,
  verifiedOnly,
) {
  const text = normalized(query.trim());
  return points.filter((point) => {
    if (bestOnly && !point.premium) return false;
    if (verifiedOnly && !point.negocio_verificado) return false;
    if (selectedTypes.length && !selectedTypes.includes(point.tipo))
      return false;
    if (
      selectedCategories.length &&
      !point.categorias.some((category) =>
        selectedCategories.includes(category.id),
      )
    )
      return false;
    if (
      selectedServices.length &&
      !selectedServices.some(
        (service) =>
          point.servicos.includes(service) &&
          (service !== "pagamento_residuo" ||
            !selectedCategories.length ||
            point.categorias.some(
              (category) =>
                selectedCategories.includes(category.id) && category.remunerado,
            )),
      )
    )
      return false;
    if (!text) return true;
    const materialWords = {
      pilhas: "pilha bateria",
      lampadas: "lampada",
      eletronicos: "celular telefone computador notebook televisao",
      eletrodomesticos: "geladeira fogao maquina de lavar",
    };
    const searchable = normalized(
      [
        point.nome,
        point.endereco,
        ...point.categorias.map(
          (category) =>
            `${categoryName(category.id)} ${materialWords[category.id] || ""}`,
        ),
      ].join(" "),
    );
    return searchable.includes(text);
  });
}

export function sortPoints(list, order, origin) {
  return [...list].sort((a, b) => {
    if (order === "nome") return a.nome.localeCompare(b.nome, "pt-BR");
    if (order === "avaliacao")
      return (b.avaliacao?.media ?? -1) - (a.avaliacao?.media ?? -1);
    if (order === "avaliacoes")
      return (b.avaliacao?.total ?? -1) - (a.avaliacao?.total ?? -1);
    if (order === "tempo")
      return (a.data_abertura || "9999").localeCompare(
        b.data_abertura || "9999",
      );
    const first = distanceKm(a, origin);
    const second = distanceKm(b, origin);
    return (
      (first ?? Infinity) - (second ?? Infinity) ||
      a.nome.localeCompare(b.nome, "pt-BR")
    );
  });
}
