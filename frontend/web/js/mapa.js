const centroDiadema = [-23.69, -46.622];
const mapa = L.map("mapa-diadema", { dragging: false, scrollWheelZoom: false }).setView(centroDiadema, 15);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(mapa);
