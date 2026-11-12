// --- Configuração da Igreja e Eventos ---
const CONFIG = {
  nome: "Ministério Gerar",
  endereco: "Av. Vitória Régia, nº 936",
  whatsapp: "5527999781529", // Apenas números, com código do país (55) + DDD
  pix: "27999781529",
  planilhaUrl: "", // Endereço do Google Apps Script (deixe vazio se quiser enviar direto para o WhatsApp)
  entradaPercentual: 30, // Porcentagem (%) do valor necessária para garantir a vaga
  regraEntrada: "", // O que acontece com a entrada se a pessoa desistir (preencha conforme a decisão da liderança)
  eventos: [
    {
      dia: "05",
      mes: "dez",
      titulo: "Retiro de fim de ano",
      hora: "Sábado, 8h",
      desc: "Vagas limitadas.",
      insc: true,
      valor: 350,
      prazo: "05/12"
    }
  ]
};