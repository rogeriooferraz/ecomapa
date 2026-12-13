// CNPJ numérico ou alfanumérico: os dois últimos caracteres são dígitos verificadores.
// Regra oficial: https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/cnpj/manual-dv-cnpj.pdf
function normalizarCnpj(entrada) {
  if (typeof entrada !== "string") return null;
  const texto = entrada.trim().toUpperCase();
  if (!/^[A-Z0-9./-]+$/.test(texto)) return null;
  const cnpj = texto.replace(/[./-]/g, "");
  return /^[A-Z0-9]{12}[0-9]{2}$/.test(cnpj) ? cnpj : null;
}

function digitoVerificador(caracteres) {
  let soma = 0;
  for (let i = caracteres.length - 1; i >= 0; i--) {
    const peso = 2 + ((caracteres.length - 1 - i) % 8);
    soma += (caracteres.charCodeAt(i) - 48) * peso;
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

function cnpjValido(entrada) {
  const cnpj = normalizarCnpj(entrada);
  if (!cnpj || /^(\d)\1{13}$/.test(cnpj)) return false;
  return (
    Number(cnpj[12]) === digitoVerificador(cnpj.slice(0, 12)) &&
    Number(cnpj[13]) === digitoVerificador(cnpj.slice(0, 13))
  );
}

const cnpjUtils = { normalizarCnpj, cnpjValido };
if (typeof window !== "undefined") window.EcoMapaCnpj = cnpjUtils;
if (typeof module !== "undefined") module.exports = cnpjUtils;
