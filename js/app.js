var $ = function(id){ return document.getElementById(id); };
var wa = "https://wa.me/" + CONFIG.whatsapp;
document.title = CONFIG.nome;
document.querySelectorAll("[data-church]").forEach(function(e){ e.textContent = CONFIG.nome; });
$("end").textContent = CONFIG.endereco; $("end2").textContent = CONFIG.endereco;
$("mapa").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.endereco);
$("pixkey").textContent = CONFIG.pix;
$("comprovante").href = wa + "?text=" + encodeURIComponent("Olá! Segue o comprovante da minha inscrição.");
if (CONFIG.eventos.length) {
  $("eventos").innerHTML = CONFIG.eventos.map(function(e){
    return '<li><div class="date"><b>' + e.dia + '</b><span>' + e.mes + '</span></div><div><h3>' + e.titulo + '</h3><p class="meta">' + e.hora + '</p><p>' + e.desc + '</p>' + (e.insc ? '<a class="btn btn-line" href="#inscricoes">Inscrever-se</a>' : '') + '</div></li>';
  }).join("");
} else { $("vazio").hidden = false; }
$("evsel").innerHTML = CONFIG.eventos.filter(function(e){ return e.insc; }).map(function(e){ return "<option>" + e.titulo + "</option>"; }).join("") + "<option>Cadastro geral</option>";

$("copiar").addEventListener("click", async function(){
  try { await navigator.clipboard.writeText(CONFIG.pix); $("pixmsg").textContent = "Chave PIX copiada."; }
  catch (err) { $("pixmsg").textContent = "Copie a chave manualmente."; }
});

$("insc").addEventListener("submit", async function(ev){
  ev.preventDefault();
  var f = ev.target, btn = f.querySelector("button"), msg = $("inscmsg");
  var dados = {nome:f.nome.value.trim(), telefone:f.telefone.value.trim(), evento:f.evento.value, obs:f.obs.value.trim()};
  if (!CONFIG.planilhaUrl) {
    window.open(wa + "?text=" + encodeURIComponent("Inscrição de " + dados.nome + "\nTelefone: " + dados.telefone + "\nEvento: " + dados.evento + "\n" + dados.obs), "_blank", "noopener");
    msg.textContent = "Abrimos o WhatsApp para você concluir o envio."; return;
  }
  btn.disabled = true; msg.textContent = "Enviando...";
  try {
    await fetch(CONFIG.planilhaUrl, {method:"POST", mode:"no-cors", body:new URLSearchParams(dados)});
    f.reset(); msg.textContent = "Inscrição enviada. Agora pague pelo PIX e envie o comprovante.";
  } catch (err) { msg.textContent = "Não foi possível enviar. Tente de novo ou fale conosco pelo WhatsApp."; }
  btn.disabled = false;
});

$("form").addEventListener("submit", function(ev){
  ev.preventDefault();
  var f = ev.target;
  window.open(wa + "?text=" + encodeURIComponent(f.tipo.value + " de " + f.nome.value + ":\n" + f.msg.value), "_blank", "noopener");
});
