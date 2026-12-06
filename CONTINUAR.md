# CONTINUAR — Droga G (para o próximo agente / para o Alan)

Última atualização: 2026-12-06. Site ainda **em construção — NÃO liberar** até os itens
vermelhos abaixo estarem resolvidos. Leia este arquivo antes de mexer em qualquer coisa.

## A farmácia (dados confirmados)

- Droga G, Santa Terezinha, Belo Horizonte — **Rua Julita Nogueira Soares, 610**,
  CEP 31360-040, CNPJ 10.352.394/0001-09, desde 2009.
- Telefones: WhatsApp **(31) 97171-6274** (wa.me/5531971716274) e fixo **(31) 3476-2473**.
  Instagram @drogag_santaterezinha.
- Entrega grátis em Santa Terezinha a partir de R$ 10, em até 30 min.
  Horário de entrega: seg a sáb, 9h–12:30 e 17h–20h (domingo sob consulta no WhatsApp).
  Loja: seg a sáb 08:00–20:00, dom 09:00–13:00.
- Site: https://alansrcosta2.github.io/farmacia-droga-g/ (GitHub Pages, repo
  `Alansrcosta2/farmacia-droga-g`, branch `main`). É um PWA (`manifest.json`, `sw.js`).
- Vendas: ~R$ 50.000/mês, ~R$ 10.000/mês de entrega. Pagamento na maquininha
  (ainda sem link de pagamento no site). Alan é programador, usa opencode no PC;
  cópia local em `C:\Users\Alan Costa\Desktop\farmacia-droga-g` — **rodar `git pull`
  antes de editar, ela estava atrás de todos os commits de 2026-12-06**.

## Regras que NÃO podem quebrar

1. **Nunca inventar preço.** Preço só vem do export do Dmaster.
2. Tarja preta / controlados: **nunca entrega** — só retirada na loja com receita
   (o `script.js` já força retirada quando há controlado no carrinho, RDC 44/2009).
3. Entrega só nos bairros da lista do site (não é raio em km).
4. O bot / site **não** indica remédio ou dose, não muda receita, não confirma
   pagamento. Nesses casos, passa para o atendente no WhatsApp/Telegram.
5. Pagamento fica na maquininha. Nada de integração de pagamento online na v1.
6. Zero custo: só ferramentas grátis, sem WhatsApp API (risco de banimento do número).

## O que foi feito em 2026-12-06 (já no ar, na branch main)

- Texto pequeno no celular: piso de 12px rótulos / 14px texto / 16px campos
  (`styles.css`, `construcao-inject.js`). A tela "em construção" cobre a loja.
- Grade de produtos no celular virou 2 colunas; hero compactado.
- Foto da receita: botão "Enviar foto da receita" no hero + cartão na home,
  ambos abrem o WhatsApp com texto pronto.
- "Retire no balcão — grátis" em destaque na home + linha no banner de entrega.
- Faixa de benefícios: "Retire em Nossa Loja" saiu (duplicava o cartão) e entrou
  "Foto da Receita — Envie no WhatsApp".
- No PC a faixa de benefícios some (≥769px) porque repetia o menu: a informação
  única dela foi para a barra superior (entrega grátis + horários) e "Enviar
  receita" entrou no menu. No celular a faixa continua como carrossel (22s),
  porque lá o menu fica no hamburger. O botão da receita não estica mais no PC.
- Checkout: padrão passou a ser **Entrega** (antes era Retirada, sem lógica, já que
  o site vende entrega em 30 min). O cartão de retirada e o banner de entrega
  passam `?receber=retirada` / `?receber=entrega`, salvo em
  `localStorage droga_g_receber` e aplicado no checkout.
- "Rastrear" só mostrava "Rastreamento em breve" — agora abre o WhatsApp
  perguntando o status do pedido.
- Versões atuais: `index.html` v20261206j, `sw.js` drogag-v13.
  **Sempre que mudar `index.html`, `styles.css` ou `script.js`, subir a versão
  `?v=` no link do arquivo e a `VERSAO` do `sw.js`, senão o PWA serve o cache
  velho. GitHub Pages demora alguns minutos para publicar cada push — aba
  anônima mostrando a versão velha é atraso de publicação, não erro.**

## O que FALTA — só o Alan consegue (bloqueia o lançamento)

- [ ] Export do Dmaster com preço e estoque de todos os 105 produtos.
      Hoje só 27/105 têm preço e nenhum mostra estoque.
- [ ] Marca da maquininha + link de pagamento dela.
- [ ] Perfil da farmácia no Google Business (não existe).
- [ ] Responsável técnico + CRF e registro da ANVISA para colocar no site.
- [ ] Fotos reais dos produtos que ainda não têm (41/105 têm foto real).

## O que FALTA — o agente consegue fazer sozinho (próximos passos, nesta ordem)

1. [ ] Ligar `estoque-data.js` no site: carregar em `index.html` e usar
      `DROGAG_ESTOQUE` no `script.js` para mostrar "em estoque / esgotado"
      (o arquivo existe no repo, com 30 itens reais de um CSV de 10/10/2026,
      mas hoje nada o carrega).
2. [ ] Colocar "preço sob consulta no WhatsApp" nos 78 produtos sem preço
      em `produtos-data.js`.
3. [ ] Copiar o bot do site para o repositório e ligar o chat: os arquivos
      prontos estão em `~/workspace/farmacia-bot/` (plano em `PLANO.md`,
      `site-bot/`, `telegram-bot/`, ficha em `dados-da-farmacia.md`).
      Falta: preencher a ficha com os dados reais, criar o bot no @BotFather
      (token via fluxo seguro, nunca em chat), criar o grupo de atendimento
      no Telegram, subir a ponte gratuita (Supabase Edge Function ou
      Cloudflare Worker) e copiar os arquivos do `site-bot` para o repo.
4. [ ] Teste de pedido de ponta a ponta no celular (S10 Plus, 360px, retrato):
      buscar produto, adicionar à lista, checkout com entrega e com retirada,
      controlado forçando retirada, pedido chegando no WhatsApp com protocolo.
5. [ ] Depois de lançar: Google Analytics, etiquetas/respostas rápidas no
      WhatsApp Business, catálogo no WhatsApp. Baixa prioridade: fidelidade,
      cupons, avaliações, recompra em 1 toque.

## Documentos do repo que já dizem o que falta

`PLANO-DE-LANCAMENTO.md`, `PRECAISAO-DO-SITE.md`, `PAGAMENTO.md`,
`CONFERIR-TARJA.md`, `REGRAS-E-SCRIPTS.md`, `guia-dmaster.html`,
`checklist-7-dias.html`. Antes de lançar, seguir o checklist de publicação
do `PLANO-DE-LANCAMENTO.md` (preços preenchidos, link de pagamento testado,
teste de controlado bloqueando entrega, teste de raio/bairros, perfil no
Google, `construcao.js` em `false`, remover `noindex`, avisar no
Instagram/WhatsApp).
