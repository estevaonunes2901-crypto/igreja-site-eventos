# Site da igreja

Site estático (HTML, CSS e JavaScript puros) com horários de culto, agenda de eventos, inscrição com cadastro em planilha do Google, pagamento por PIX e formulário de contato e pedido de oração pelo WhatsApp.

## Estrutura

```
index.html            página principal
css/style.css         visual (preto com detalhes verdes)
js/config.js          DADOS DA IGREJA: é o arquivo que você mais vai editar
js/app.js             comportamento (eventos, PIX, formulários)
assets/arvore.png     logo da igreja (árvore verde, fundo transparente)
assets/arvore-original.png   imagem original enviada
apps-script/Code.gs   código que grava as inscrições na planilha
```

## Rodar no VS Code

1. Abra a pasta no VS Code.
2. Instale a extensão **Live Server**.
3. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

## O que editar em `js/config.js`

- `nome`: nome da igreja
- `endereco`: endereço (inclua bairro, cidade e estado para o mapa abrir o lugar certo)
- `whatsapp`: só números, com 55 + DDD
- `pix`: chave PIX
- `planilhaUrl`: endereço do Apps Script (veja abaixo)
- `entradaPercentual`: % do valor que precisa ser pago para garantir a vaga (30)
- `regraEntrada`: texto sobre o que acontece com a entrada em caso de desistência (aparece nas regras do site quando preenchido)
- `eventos`: um item por evento, por exemplo:

```js
{dia:"05", mes:"dez", titulo:"Retiro de fim de ano", hora:"Sábado, 8h", desc:"Vagas limitadas.", insc:true, valor:350, prazo:"05/12"},
```

`insc:true` mostra o botão "Inscrever-se" e põe o evento na lista do formulário.

Os horários dos cultos ficam em `index.html`, na seção `#cultos`.

## Ligar a planilha

1. Crie uma planilha no Google Sheets.
2. Em **Extensões > Apps Script**, cole o conteúdo de `apps-script/Code.gs`.
3. Clique em **Implantar > Nova implantação > App da Web**, com "Executar como: eu" e "Acesso: qualquer pessoa".
4. Copie o endereço gerado e cole em `planilhaUrl` no `js/config.js`.

Se mudar o código do Apps Script depois, faça uma nova implantação (ou "Gerenciar implantações > Editar > Nova versão"). Sem `planilhaUrl`, o formulário de inscrição abre o WhatsApp.

## Publicar (GitHub Pages)

```bash
git remote add origin https://github.com/SEU-USUARIO/igreja-site.git
git push -u origin main
```

No GitHub, vá em **Settings > Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`. O site fica em `https://SEU-USUARIO.github.io/igreja-site/`.

## Testar antes de divulgar

- Fazer uma inscrição de teste e conferir a linha na planilha.
- Copiar a chave PIX e abrir o botão de comprovante.
- Enviar um pedido de oração e conferir se chega no WhatsApp.

## Proteções contra spam e dados

- O formulário tem um campo escondido anti-robô e exige alguns segundos antes de enviar.
- O Apps Script ignora robôs, valida nome e telefone, limita o tamanho dos textos, ignora inscrição repetida (mesmo telefone e evento em 6 horas) e aceita no máximo 30 inscrições a cada 10 minutos.
- Depois de mudar o `Code.gs`, faça uma nova implantação no Apps Script.
- Mantenha a planilha privada: compartilhe só com quem organiza.
- Não coloque dados pessoais no código. Prefira uma chave PIX aleatória ou a da igreja (CNPJ), porque o histórico do git guarda tudo.

## Colunas da planilha

| Coluna | Conteúdo | Quem preenche |
|---|---|---|
| A | Nome | site |
| B | Telefone | site |
| C | E-mail | site |
| D | Valor pago inicial | você, depois de conferir o comprovante |
| E | Valor total | site (vem do `valor` do evento; confira) |
| F | Valor faltante | fórmula automática (E menos D) |
| G | Evento | site |
| H | Data da inscrição | site |
| I | Observações | site |
| J | Aceitou as regras | site ("Sim") |

Crie os títulos das colunas A a J na linha 1, nessa ordem, e não mude a ordem depois (um RPA de validação vai depender dela). A entrada está paga quando D for pelo menos 30% de E.
