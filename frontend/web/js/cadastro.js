// Comportamentos visuais do formulário de demonstração; envio indisponível.
const dataAbertura = document.getElementById("data_abertura");
const ownerFields = document.getElementById("owner-fields");
const visitanteHint = document.getElementById("visitante-hint");
const responsavelHint = document.getElementById("responsavel-hint");
const visitanteConfirmacao = document.getElementById("visitante-confirmacao");
const responsavelConfirmacao = document.getElementById(
  "responsavel-confirmacao",
);
function updateProfile() {
  const proprietario =
    document.querySelector('input[name="perfil_cadastrante"]:checked')
      ?.value === "proprietario";
  ownerFields.hidden = !proprietario;
  visitanteHint.hidden = proprietario;
  responsavelHint.hidden = !proprietario;
  visitanteConfirmacao.hidden = proprietario;
  responsavelConfirmacao.hidden = !proprietario;
  dataAbertura.required = proprietario;
  for (const campo of ownerFields.querySelectorAll("input")) {
    campo.required = proprietario;
    campo.disabled = !proprietario;
  }
}
for (const perfil of document.querySelectorAll(
  'input[name="perfil_cadastrante"]',
)) {
  perfil.addEventListener("change", () => {
    document.querySelector('input[name="confirmacao_publicacao"]').checked =
      false;
    updateProfile();
  });
}
updateProfile();
const hoje = new Date();
dataAbertura.max = [
  hoje.getFullYear(),
  String(hoje.getMonth() + 1).padStart(2, "0"),
  String(hoje.getDate()).padStart(2, "0"),
].join("-");
const cnpj = document.getElementById("cnpj");
const cnpjHint = document.getElementById("cnpj-hint");
const cnpjHintOriginal = cnpjHint.textContent;
function validarCnpjCampo() {
  const preenchido = cnpj.value.trim() !== "";
  const valido = preenchido && window.EcoMapaCnpj.cnpjValido(cnpj.value);
  cnpj.setCustomValidity(
    preenchido && !valido
      ? "CNPJ inválido. Confira os caracteres e dígitos verificadores."
      : "",
  );
  if (cnpj.dataset.touched === "true") {
    cnpjHint.textContent = preenchido
      ? valido
        ? "Dígitos verificadores conferidos."
        : "CNPJ inválido. Confira os caracteres e dígitos verificadores."
      : cnpjHintOriginal;
    cnpjHint.classList.toggle("text-danger", preenchido && !valido);
  }
}
cnpj.addEventListener("input", validarCnpjCampo);
cnpj.addEventListener("blur", () => {
  cnpj.dataset.touched = "true";
  validarCnpjCampo();
});
const detalhes = document.getElementById("detalhes");
const contador = document.getElementById("detalhes-contador");
detalhes.addEventListener("input", () => {
  contador.textContent = detalhes.value.length + "/300";
});
const categorias = [...document.querySelectorAll('input[name="categoria"]')];
function validarCategorias() {
  categorias[0].setCustomValidity(
    categorias.some((item) => item.checked)
      ? ""
      : "Selecione pelo menos uma categoria",
  );
}
for (const categoria of categorias) {
  const compra = document.querySelector(
    'input[name="compra_' + categoria.value + '"]',
  );
  categoria.addEventListener("change", () => {
    compra.disabled = !categoria.checked;
    if (!categoria.checked) compra.checked = false;
    validarCategorias();
    validarServicos();
  });
  compra.addEventListener("change", validarServicos);
}
validarCategorias();

const servicos = [...document.querySelectorAll('input[name="servicos"]')];
const pagamento = servicos.find(
  (servico) => servico.value === "pagamento_residuo",
);
function validarServicos() {
  const algumServico = servicos.some((servico) => servico.checked);
  const algumaCompra = [
    ...document.querySelectorAll('input[name^="compra_"]'),
  ].some((compra) => compra.checked);
  servicos[0].setCustomValidity(
    algumServico ? "" : "Selecione pelo menos um serviço",
  );
  pagamento.setCustomValidity(
    pagamento.checked === algumaCompra
      ? ""
      : "Oferece pagamento deve corresponder às categorias remuneradas",
  );
}
for (const servico of servicos)
  servico.addEventListener("change", validarServicos);
validarServicos();

const comprovanteCnpj = document.getElementById("comprovante_cnpj");
const comprovanteCnpjEstado = document.getElementById(
  "comprovante-cnpj-estado",
);
const formatosDocumentos = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);
const tamanhoMaximoDocumento = 1_000_000;
comprovanteCnpj.addEventListener("change", () => {
  const arquivo = comprovanteCnpj.files && comprovanteCnpj.files[0];
  comprovanteCnpjEstado.classList.remove("text-danger");
  if (!arquivo) {
    comprovanteCnpjEstado.textContent = "Nenhum comprovante selecionado";
    return;
  }
  if (
    !formatosDocumentos.has(arquivo.type) ||
    arquivo.size > tamanhoMaximoDocumento
  ) {
    comprovanteCnpj.value = "";
    comprovanteCnpjEstado.classList.add("text-danger");
    comprovanteCnpjEstado.textContent =
      "Escolha um PDF, JPG ou PNG com até 1 MB";
    return;
  }
  comprovanteCnpjEstado.textContent = "Selecionado: " + arquivo.name;
});

const identidade = document.getElementById("identidade_responsavel");
const identidadeEstado = document.getElementById("identidade-estado");
identidade.addEventListener("change", () => {
  const arquivo = identidade.files && identidade.files[0];
  identidadeEstado.classList.remove("text-danger");
  if (!arquivo) {
    identidadeEstado.textContent = "Nenhuma identidade selecionada";
    return;
  }
  if (
    arquivo.type !== "application/pdf" ||
    arquivo.size > tamanhoMaximoDocumento
  ) {
    identidade.value = "";
    identidadeEstado.classList.add("text-danger");
    identidadeEstado.textContent = "Escolha um PDF com até 1 MB";
    return;
  }
  identidadeEstado.textContent = "Selecionado: " + arquivo.name;
});

const foto = document.getElementById("foto");
const imagemUrl = document.getElementById("imagem_url");
const fotoModoUrl = document.getElementById("foto-modo-url");
const fotoModoArquivo = document.getElementById("foto-modo-arquivo");
const fotoUrlPanel = document.getElementById("foto-url-panel");
const fotoArquivoPanel = document.getElementById("foto-arquivo-panel");
const fotoEstado = document.getElementById("foto-estado");
const fotoRemover = document.getElementById("foto-remover");
const fotoPrevia = document.getElementById("foto-previa");
const formatosFoto = new Set(["image/jpeg", "image/png", "image/webp"]);
const tamanhoMaximoFoto = 1_000_000;
let urlFoto = null;
let versaoFoto = 0;
function limparArquivoFoto() {
  foto.value = "";
  fotoEstado.textContent = "Nenhuma foto selecionada";
  fotoEstado.classList.remove("text-danger");
  fotoRemover.hidden = true;
  fotoPrevia.hidden = true;
  fotoPrevia.removeAttribute("src");
  if (urlFoto) URL.revokeObjectURL(urlFoto);
  urlFoto = null;
  versaoFoto++;
}
function atualizarOrigemFoto() {
  const usarArquivo = fotoModoArquivo.checked;
  fotoUrlPanel.hidden = usarArquivo;
  fotoArquivoPanel.hidden = !usarArquivo;
  imagemUrl.disabled = usarArquivo;
  foto.disabled = !usarArquivo;
  if (usarArquivo) imagemUrl.value = "";
  else limparArquivoFoto();
}
fotoModoUrl.addEventListener("change", atualizarOrigemFoto);
fotoModoArquivo.addEventListener("change", atualizarOrigemFoto);
atualizarOrigemFoto();
fotoRemover.addEventListener("click", limparArquivoFoto);

foto.addEventListener("change", () => {
  const versao = ++versaoFoto;
  if (urlFoto) URL.revokeObjectURL(urlFoto);
  urlFoto = null;
  fotoPrevia.hidden = true;
  fotoPrevia.removeAttribute("src");
  fotoRemover.hidden = true;
  const arquivo = foto.files && foto.files[0];
  fotoEstado.classList.remove("text-danger");
  if (!arquivo) {
    fotoEstado.textContent = "Nenhuma foto selecionada";
    return;
  }
  if (!formatosFoto.has(arquivo.type) || arquivo.size > tamanhoMaximoFoto) {
    fotoEstado.textContent = "Escolha JPG, PNG ou WebP com até 1 MB";
    fotoEstado.classList.add("text-danger");
    foto.value = "";
    return;
  }
  const url = URL.createObjectURL(arquivo);
  const imagem = new Image();
  imagem.onload = () => {
    if (versao !== versaoFoto) {
      URL.revokeObjectURL(url);
      return;
    }
    if (imagem.width < 1200 || imagem.height < 675) {
      URL.revokeObjectURL(url);
      foto.value = "";
      fotoEstado.textContent = "A foto precisa ter pelo menos 1200 × 675 px";
      fotoEstado.classList.add("text-danger");
      return;
    }
    urlFoto = url;
    fotoPrevia.src = url;
    fotoPrevia.hidden = false;
    fotoRemover.hidden = false;
    fotoEstado.textContent =
      "Selecionado: " +
      arquivo.name +
      " · " +
      imagem.width +
      " × " +
      imagem.height +
      " px. A imagem será revisada antes da publicação.";
  };
  imagem.onerror = () => {
    if (versao !== versaoFoto) {
      URL.revokeObjectURL(url);
      return;
    }
    URL.revokeObjectURL(url);
    foto.value = "";
    fotoEstado.textContent =
      "Não foi possível abrir esta imagem. Escolha outra foto.";
    fotoEstado.classList.add("text-danger");
  };
  imagem.src = url;
});
