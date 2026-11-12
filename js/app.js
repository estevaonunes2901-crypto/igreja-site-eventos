var $ = function(id){ return document.getElementById(id); };
var wa = "https://wa.me/" + CONFIG.whatsapp;
var inicio = Date.now();
var pct = CONFIG.entradaPercentual || 30;
var brl = function(n){ return n.toLocaleString("pt-BR", {style:"currency", currency:"BRL"}); };

document.title = CONFIG.nome;
document.querySelectorAll("[data-church]").forEach(function(e){ e.textContent = CONFIG.nome; });
$("end").textContent = CONFIG.endereco; $("end2").textContent = CONFIG.endereco;
$("mapa").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.endereco);
$("pixkey").textContent = CONFIG.pix;
$("comprovante").href = wa + "?text=" + encodeURIComponent("Olá! Segue o comprovante da minha inscrição.");

function infoValor(e){
  if (!e.valor) return "";
  return "Valor: " + brl(e.valor) + ". Entrada de " + pct + "%: " + brl(e.valor * pct / 100) + (e.prazo ? ". Restante até " + e.prazo + "." : ".");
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
  "Para garantir a vaga, é preciso pagar a entrada de " + pct + "% do valor do evento pelo PIX e enviar o comprovante.",
  "A inscrição só é confirmada depois que a igreja conferir o comprovante.",
  "O restante deve ser pago até a data limite do evento. Não cobramos multa: passado o prazo, a vaga é liberada para quem está na lista de espera."
];
if (CONFIG.regraEntrada) regras.push(CONFIG.regraEntrada);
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
  if (dados.site) { msg.textContent = "Inscrição enviada."; return; }
  if (Date.now() - inicio < 3000) { msg.textContent = "Aguarde alguns segundos e envie de novo."; return; }
  var entrada = (e && e.valor) ? " de " + brl(e.valor * pct / 100) : "";
  if (!CONFIG.planilhaUrl) {
    window.open(wa + "?text=" + encodeURIComponent("Inscrição de " + dados.nome + "\nTelefone: " + dados.telefone + "\nE-mail: " + dados.email + "\nEvento: " + dados.evento + "\n" + dados.obs), "_blank", "noopener");
    msg.textContent = "Abrimos o WhatsApp para você concluir o envio."; return;
  }
  btn.disabled = true; msg.textContent = "Enviando...";
  try {
    await fetch(CONFIG.planilhaUrl, {method:"POST", mode:"no-cors", body:new URLSearchParams(dados)});
    f.reset(); resumo();
    msg.textContent = "Inscrição enviada. Para confirmar a vaga, pague a entrada" + entrada + " pelo PIX e envie o comprovante.";
  } catch (err) { msg.textContent = "Não foi possível enviar. Tente de novo ou fale conosco pelo WhatsApp."; }
  btn.disabled = false;
});

$("form").addEventListener("submit", function(ev){
  ev.preventDefault();
  var f = ev.target;
  window.open(wa + "?text=" + encodeURIComponent(f.tipo.value + " de " + f.nome.value + ":\n" + f.msg.value), "_blank", "noopener");
});
