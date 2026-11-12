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
- `eventos`: um item por evento, por exemplo:

```js
{dia:"05", mes:"dez", titulo:"Retiro de fim de ano", hora:"Sábado, 8h", desc:"Vagas limitadas.", insc:true},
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
