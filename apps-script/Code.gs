// Cole este código em Extensões > Apps Script, dentro da sua planilha do Google.
// Depois de mudar o código, faça uma NOVA implantação (Implantar > Gerenciar implantações > Editar > Nova versão).
// Colunas: A Nome | B Telefone | C E-mail | D Valor pago inicial | E Valor total | F Valor faltante
//          G Evento | H Data da inscrição | I Observações | J Aceitou as regras
var LIMITE_POR_10_MIN = 30; // máximo de inscrições aceitas a cada 10 minutos

function limpar(v, max) {
  v = String(v || "").trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v; // evita que um texto vire fórmula
}

function resposta(texto) {
  return ContentService.createTextOutput(texto);
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.site) return resposta("ok"); // campo escondido preenchido: é robô

  var nome = limpar(p.nome, 100);
  var telefone = limpar(p.telefone, 30);
  var email = limpar(p.email, 120);
  var evento = limpar(p.evento, 100);
  var obs = limpar(p.obs, 500);
  var digitos = telefone.replace(/\D/g, "");
  var valor = p.valor ? Number(String(p.valor).replace(",", ".")) : "";
  if (valor !== "" && (!isFinite(valor) || valor < 0 || valor > 100000)) valor = "";
  if (nome.length < 2 || digitos.length < 8 || email.indexOf("@") < 3 || p.aceite !== "sim") {
    return resposta("dados invalidos");
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cache = CacheService.getScriptCache();
    var chave = "dup_" + digitos + "_" + evento.slice(0, 50);
    if (cache.get(chave)) return resposta("ok"); // mesma inscrição repetida

    var total = Number(cache.get("total") || 0);
    if (total >= LIMITE_POR_10_MIN) return resposta("limite");
    cache.put("total", String(total + 1), 600);
    cache.put(chave, "1", 21600); // 6 horas

    var aba = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (aba.getLastRow() === 0) {
      aba.appendRow(["Nome", "Telefone", "E-mail", "Valor pago inicial", "Valor total", "Valor faltante",
                     "Evento", "Data da inscrição", "Observações", "Aceitou as regras"]);
    }
    // O "Valor pago inicial" você preenche depois de conferir o comprovante.
    aba.appendRow([nome, telefone, email, "", valor, "", evento, new Date(), obs, "Sim"]);
    var linha = aba.getLastRow();
    aba.getRange(linha, 6).setFormula('=IF(E' + linha + '="","",E' + linha + '-D' + linha + ')');
  } finally {
    lock.releaseLock();
  }
  return resposta("ok");
}
