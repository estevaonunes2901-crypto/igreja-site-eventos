// Edite aqui os dados da igreja.
const CONFIG = {
  nome: "Ministério Gerar",
  endereco: "Av. Vitória Régia, nº 936",
  whatsapp: "5527999781529",   // só números, com 55 + DDD
  pix: "27999781529",
  planilhaUrl: "https://script.google.com/macros/s/AKfycbwtMnFTApKZQJ1gOm1BT0O757xhqUD6khoNLPeyVR4nsrKytxrlcxvNIgq4LAB77Pv0/exec",
  parcelas: 5,                 // em quantas vezes o valor pode ser pago pelo PIX (cada evento pode ter o seu: parcelas:3)
  regraDesistencia: "",        // o que acontece com o valor pago se a pessoa desistir (preencher quando a liderança decidir)
  eventos: [
    {dia:"30", mes:"maio", titulo:"Retiro de familia", hora:"Sexta, 19h", desc:"Vagas limitadas.", insc:true, valor:200, prazo:"29/05/2027", parcelas:5}, 
    {dia:"19", mes:"dezembro", titulo:"Culto dos jovens", hora:"Sábado, 18h", desc: "Encontro especial para jovens."},
    {dia:"31", mes: "dezembro", titulo: "Culto de Ano Novo", hora: "Quinta, 20h", desc: "Celebração de Ano Novo com louvor e oração."}
  ] 

};