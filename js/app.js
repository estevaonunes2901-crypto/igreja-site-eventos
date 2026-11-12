// --- Utilitários e Auxiliares ---
const $ = (id) => document.getElementById(id);
const linkWhatsApp = "https://wa.me/" + CONFIG.whatsapp;
const tempoInicio = Date.now();
const percentualEntrada = CONFIG.entradaPercentual || 30;
const formatarMoeda = (valor) => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function formatarInfoValor(evento) {
  if (!evento.valor) return "";
  return "Valor: " + formatarMoeda(evento.valor) + ". Entrada de " + percentualEntrada + "%: " + formatarMoeda(evento.valor * percentualEntrada / 100) + (evento.prazo ? ". Restante até " + evento.prazo + "." : ".");
}

function buscarEventoPorTitulo(titulo) {
  const eventosComInscricao = CONFIG.eventos.filter(evento => evento.insc);
  return eventosComInscricao.find(evento => evento.titulo === titulo);
}

// --- Configuração Inicial e Renderização na Tela ---
function carregarDadosDaIgreja() {
  document.title = CONFIG.nome;
  document.querySelectorAll("[data-church]").forEach(elemento => {
    elemento.textContent = CONFIG.nome;
  });
  $("end").textContent = CONFIG.endereco;
  $("end2").textContent = CONFIG.endereco;
  $("mapa").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.endereco);
  $("pixkey").textContent = CONFIG.pix;
  $("comprovante").href = linkWhatsApp + "?text=" + encodeURIComponent("Olá! Segue o comprovante da minha inscrição.");
}

function exibirListaDeEventos() {
  if (CONFIG.eventos.length) {
    $("eventos").innerHTML = CONFIG.eventos.map(evento => `
      <li>
        <div class="date"><b>${evento.dia}</b><span>${evento.mes}</span></div>
        <div>
          <h3>${evento.titulo}</h3>
          <p class="meta">${evento.hora}</p>
          <p>${evento.desc}</p>
          ${evento.valor ? `<p class="meta">${formatarInfoValor(evento)}</p>` : ''}
          ${evento.insc ? '<a class="btn btn-line" href="#inscricoes">Inscrever-se</a>' : ''}
        </div>
      </li>
    `).join("");
  } else {
    $("vazio").hidden = false;
  }
}

function configurarSeletorDeEventos() {
  const eventosComInscricao = CONFIG.eventos.filter(evento => evento.insc);
  const seletor = $("evsel");
  
  eventosComInscricao.concat([{ titulo: "Cadastro geral" }]).forEach(evento => {
    const opcao = document.createElement("option");
    opcao.textContent = evento.titulo;
    seletor.appendChild(opcao);
  });

  function atualizarResumoDoValor() {
    const eventoSelecionado = buscarEventoPorTitulo(seletor.value);
    $("resumo").textContent = eventoSelecionado ? formatarInfoValor(eventoSelecionado) : "";
  }

  seletor.addEventListener("change", atualizarResumoDoValor);
  atualizarResumoDoValor();
}

function exibirRegrasDePagamento() {
  const regras = [
    `Para garantir a vaga, é preciso pagar a entrada de ${percentualEntrada}% do valor do evento pelo PIX e enviar o comprovante.`,
    "A inscrição só é confirmada depois que a igreja conferir o comprovante.",
    "O restante deve ser pago até a data limite do evento. Não cobramos multa: passado o prazo, a vaga é liberada para quem está na lista de espera."
  ];
  if (CONFIG.regraEntrada) regras.push(CONFIG.regraEntrada);
  
  $("regras").innerHTML = "<h3>Regras de pagamento</h3><ul>" + regras.map(regra => `<li>${regra}</li>`).join("") + "</ul>";
}

// --- Ações e Envios de Formulário ---
function configurarBotaoCopiarPix() {
  $("copiar").addEventListener("click", async function() {
    try {
      await navigator.clipboard.writeText(CONFIG.pix);
      $("pixmsg").textContent = "Chave PIX copiada.";
    } catch (erro) {
      $("pixmsg").textContent = "Copie a chave manualmente.";
    }
  });
}

function enviarFormularioDeInscricao(eventoSubmit) {
  eventoSubmit.preventDefault();
  const formulario = eventoSubmit.target;
  const botaoEnviar = formulario.querySelector("button");
  const mensagemStatus = $("inscmsg");
  const eventoSelecionado = buscarEventoPorTitulo(formulario.evento.value);
  
  const dadosInscricao = {
    nome: formulario.nome.value.trim(),
    telefone: formulario.telefone.value.trim(),
    email: formulario.email.value.trim(),
    evento: formulario.evento.value,
    valor: (eventoSelecionado && eventoSelecionado.valor) ? String(eventoSelecionado.valor) : "",
    obs: formulario.obs.value.trim(),
    aceite: formulario.aceite.checked ? "sim" : "",
    site: formulario.site.value
  };

  // Proteção contra robôs (campo oculto preenchido)
  if (dadosInscricao.site) {
    mensagemStatus.textContent = "Inscrição enviada.";
    return;
  }

  // Proteção contra envio rápido demais (anti-spam)
  if (Date.now() - tempoInicio < 3000) {
    mensagemStatus.textContent = "Aguarde alguns segundos e envie de novo.";
    return;
  }

  const textoEntrada = (eventoSelecionado && eventoSelecionado.valor) ? " de " + formatarMoeda(eventoSelecionado.valor * percentualEntrada / 100) : "";

  // Caso não exista planilha configurada, redireciona para o WhatsApp
  if (!CONFIG.planilhaUrl) {
    window.open(linkWhatsApp + "?text=" + encodeURIComponent("Inscrição de " + dadosInscricao.nome + "\nTelefone: " + dadosInscricao.telefone + "\nE-mail: " + dadosInscricao.email + "\nEvento: " + dadosInscricao.evento + "\n" + dadosInscricao.obs), "_blank", "noopener");
    mensagemStatus.textContent = "Abrimos o WhatsApp para você concluir o envio.";
    return;
  }

  botaoEnviar.disabled = true;
  mensagemStatus.textContent = "Enviando...";

  fetch(CONFIG.planilhaUrl, {
    method: "POST",
    mode: "no-cors",
    body: new URLSearchParams(dadosInscricao)
  })
  .then(() => {
    formulario.reset();
    const seletor = $("evsel");
    const eventoAtual = buscarEventoPorTitulo(seletor.value);
    $("resumo").textContent = eventoAtual ? formatarInfoValor(eventoAtual) : "";
    mensagemStatus.textContent = "Inscrição enviada. Para confirmar a vaga, pague a entrada" + textoEntrada + " pelo PIX e envie o comprovante.";
  })
  .catch(() => {
    mensagemStatus.textContent = "Não foi possível enviar. Tente de novo ou fale conosco pelo WhatsApp.";
  })
  .finally(() => {
    botaoEnviar.disabled = false;
  });
}

function enviarFormularioDeContato(eventoSubmit) {
  eventoSubmit.preventDefault();
  const formulario = eventoSubmit.target;
  window.open(linkWhatsApp + "?text=" + encodeURIComponent(formulario.tipo.value + " de " + formulario.nome.value + ":\n" + formulario.msg.value), "_blank", "noopener");
}

// --- Inicializador Principal ---
function iniciarSistema() {
  carregarDadosDaIgreja();
  exibirListaDeEventos();
  configurarSeletorDeEventos();
  exibirRegrasDePagamento();
  configurarBotaoCopiarPix();
  
  $("insc").addEventListener("submit", enviarFormularioDeInscricao);
  $("form").addEventListener("submit", enviarFormularioDeContato);
}

// Inicia toda a aplicação
iniciarSistema();