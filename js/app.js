var $ = function(id){ return document.getElementById(id); };
var wa = "https://wa.me/" + CONFIG.whatsapp;
var inicio = Date.now();
function nParcelas(e){ return Math.max(1, Math.floor(e.parcelas || CONFIG.parcelas || 1)); }
var brl = function(n){ return n.toLocaleString("pt-BR", {style:"currency", currency:"BRL"}); };

document.title = CONFIG.nome;
document.querySelectorAll("[data-church]").forEach(function(e){ e.textContent = CONFIG.nome; });
$("end").textContent = CONFIG.endereco; $("end2").textContent = CONFIG.endereco;
$("mapa").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.endereco);
$("pixkey").textContent = CONFIG.pix;
$("comprovante").href = wa + "?text=" + encodeURIComponent("Olá! Segue o comprovante de pagamento da minha inscrição.");

function infoValor(e){
  if (!e.valor) return "";
  var n = nParcelas(e);
  var txt = "Valor: " + brl(e.valor) + (n > 1 ? ", à vista ou em até " + n + "x de " + brl(e.valor / n) + " pelo PIX" : " pelo PIX");
  return txt + (e.prazo ? ". Quitar até " + e.prazo + "." : ".");
}

if (CONFIG.eventos.length) {
  $("eventos").innerHTML = CONFIG.eventos.map(function(e){
    return '<li><div class="date"><b>' + e.dia + '</b><span>' + e.mes + '</span></div><div><h3>' + e.titulo + '</h3><p class="meta">' + e.hora + '</p><p>' + e.desc + '</p>' + (e.valor ? '<p class="meta">' + infoValor(e) + '</p>' : '') + (e.insc ? '<a class="btn btn-line" href="#inscricoes">Inscrever-se</a>' : '') + '</div></li>';
  }).join("");
} else { $("vazio").hidden = false; }

var evs = CONFIG.eventos.filter(function(e){ return e.insc; });
evs.concat([{titulo:"Cadastro geral"}]).forEach(function(e){
  var o = document.createElement("option"); o.textContent = e.titulo; $("evsel").appendChild(o);
});
function achar(t){ return evs.find(function(e){ return e.titulo === t; }); }
function resumo(){ var e = achar($("evsel").value); $("resumo").textContent = e ? infoValor(e) : ""; }
$("evsel").addEventListener("change", resumo); resumo();

var regras = [
  "A inscrição não exige pagamento na hora: você se inscreve agora e paga depois.",
  "O valor pode ser pago pelo PIX de uma vez ou em até " + (CONFIG.parcelas || 1) + " parcelas, até a data indicada no evento.",
  "Envie o comprovante de cada pagamento pelo WhatsApp. A igreja confere e registra o valor pago."
];
if (CONFIG.regraDesistencia) regras.push(CONFIG.regraDesistencia);
$("regras").innerHTML = "<h3>Regras de pagamento</h3><ul>" + regras.map(function(r){ return "<li>" + r + "</li>"; }).join("") + "</ul>";

$("copiar").addEventListener("click", async function(){
  try { await navigator.clipboard.writeText(CONFIG.pix); $("pixmsg").textContent = "Chave PIX copiada."; }
  catch (err) { $("pixmsg").textContent = "Copie a chave manualmente."; }
});

$("insc").addEventListener("submit", async function(ev){
  ev.preventDefault();
  var f = ev.target, btn = f.querySelector("button"), msg = $("inscmsg");
  var e = achar(f.evento.value);
  var dados = {nome:f.nome.value.trim(), telefone:f.telefone.value.trim(), email:f.email.value.trim(), evento:f.evento.value, valor:(e && e.valor) ? String(e.valor) : "", obs:f.obs.value.trim(), aceite:f.aceite.checked ? "sim" : "", site:f.site.value};
    if (!f.aceite.checked) { msg.textContent = "Para enviar, marque a caixa \"Li e concordo com as regras de pagamento\"."; f.aceite.focus(); return; }
  if (Date.now() - inicio < 3000) { msg.textContent = "Aguarde alguns segundos e envie de novo."; return; }
  if (!CONFIG.planilhaUrl) {
    window.open(wa + "?text=" + encodeURIComponent("Inscrição de " + dados.nome + "\nTelefone: " + dados.telefone + "\nE-mail: " + dados.email + "\nEvento: " + dados.evento + "\n" + dados.obs), "_blank", "noopener");
    msg.textContent = "Abrimos o WhatsApp para você concluir o envio."; return;
  }
  btn.disabled = true; msg.textContent = "Enviando...";
  try {
    await fetch(CONFIG.planilhaUrl, {method:"POST", mode:"no-cors", body:new URLSearchParams(dados)});
    f.reset(); resumo();
    msg.textContent = "Inscrição enviada! " + ((e && e.valor) ? "Você pode pagar pelo PIX de uma vez ou em até " + nParcelas(e) + "x de " + brl(e.valor / nParcelas(e)) + ". " : "") + "Envie o comprovante de cada pagamento pelo WhatsApp.";
  } catch (err) { msg.textContent = "Não foi possível enviar. Tente de novo ou fale conosco pelo WhatsApp."; }
  btn.disabled = false;
});

$("form").addEventListener("submit", function(ev){
  ev.preventDefault();
  var f = ev.target;
  window.open(wa + "?text=" + encodeURIComponent(f.tipo.value + " de " + f.nome.value + ":\n" + f.msg.value), "_blank", "noopener");
});