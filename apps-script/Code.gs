// Cole este código em Extensões > Apps Script, dentro da sua planilha do Google.
function limpar(v) {
  v = String(v || "").slice(0, 500);
  return /^[=+\-@]/.test(v) ? "'" + v : v; // evita que um texto vire fórmula
}

function doPost(e) {
  var p = e.parameter;
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (aba.getLastRow() === 0) {
    aba.appendRow(["Data", "Nome", "Telefone", "Evento", "Observações"]);
  }
  aba.appendRow([new Date(), limpar(p.nome), limpar(p.telefone), limpar(p.evento), limpar(p.obs)]);
  return ContentService.createTextOutput("ok");
}
