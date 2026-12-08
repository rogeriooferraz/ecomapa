const contaDialog = document.getElementById("conta-dialog");
const configuracoesDialog = document.getElementById("configuracoes-dialog");
let ultimoGatilho = null;

function mostrarModoConta(modo) {
  const titulos = {
    login: "conta-titulo-entrar",
    create: "conta-titulo-criar",
    reset: "conta-titulo-redefinir",
  };
  if (!Object.hasOwn(titulos, modo)) return;
  for (const painel of contaDialog.querySelectorAll("[data-account-panel]")) {
    painel.hidden = painel.dataset.accountPanel !== modo;
  }
  contaDialog.setAttribute("aria-labelledby", titulos[modo]);
  if (!contaDialog.open) contaDialog.showModal();
  contaDialog.querySelector(".dialog-close").focus();
}

document.addEventListener("click", (evento) => {
  const modo = evento.target.closest("[data-account-mode]");
  if (modo) {
    ultimoGatilho = contaDialog.open ? ultimoGatilho : modo;
    mostrarModoConta(modo.dataset.accountMode);
    return;
  }
  const configuracoes = evento.target.closest("[data-settings-open]");
  if (configuracoes) {
    ultimoGatilho = configuracoes;
    configuracoesDialog.showModal();
    configuracoesDialog.querySelector(".dialog-close").focus();
    return;
  }
  const fechar = evento.target.closest("[data-dialog-close]");
  if (fechar) fechar.closest("dialog").close();
});

for (const dialogo of [contaDialog, configuracoesDialog]) {
  dialogo.addEventListener("close", () => ultimoGatilho?.focus());
  dialogo.addEventListener("click", (evento) => {
    if (evento.target === dialogo) dialogo.close();
  });
}
