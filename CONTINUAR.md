# CONTINUAR — Droga G (para o próximo agente / para o Alan)

Última atualização: 2026-12-06. Site ainda **em construção — NÃO liberar** até os itens
vermelhos abaixo estarem resolvidos. Leia este arquivo antes de mexer em qualquer coisa.
Fonte de verdade dos problemas: `AUDITORIA-COMPLETA.md` (84 achados) e
`PLANO-DE-CORRECOES.md` (fases 0 a 3, com critério de pronto por item) — ambos na
raiz do repo. Este arquivo é o resumo executivo; o plano de correções é o detalhe.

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
- Vendas: ~R$ 50.000/mês, ~R$ 10.000/mês de entrega. A farmácia não vai bem.
- **A farmácia é da família: pertence ao marido da cunhada do Alan, que é amigo
  dele. O Alan é programador e está fazendo o site para ajudar — não é o dono.**
  Por isso tudo tem que ser grátis e simples, e o bot/grupo do Telegram têm que
  ficar na conta da farmácia, não na pessoal do Alan.
- Alan usa opencode no PC; cópia local em `C:\Users\Alan Costa\Desktop\farmacia-droga-g`
  — **rodar `git pull` antes de editar** (a cópia local vive atrás dos commits).

## Regras que NÃO podem quebrar

1. **Nunca inventar preço.** Preço só vem do export do Dmaster.
2. **O site NUNCA mostra preço de custo — só preço de venda.** O arquivo
   `estoque-data.js` tem `preco_custo` de 30 itens e 3 remédios tarja preta
   (BROMAZEPAM, LORAZEPAM, TRAMADOL) que nem estão no catálogo. Ele é público
   no repo e hoje nenhuma página o carrega. **Nunca ligar esse arquivo no site
   como está** — primeiro higienizar (tirar `preco_custo` e os 3 tarja preta).
   Apagar o arquivo não apaga o histórico do git.
3. Controlados: **nunca entrega** — só retirada na loja com receita
   (o `script.js` já força retirada quando há controlado no carrinho, RDC 44/2009).
   **Não existe nenhum tarja preta no catálogo**: os 4 controlados são tarja
   vermelha C1 (Trazodona, 2x Fluoxetina, Sertralina Zoloft). Nunca escrever
   "tarja preta" para eles.
4. Entrega só nos bairros da lista do site (15 bairros — não é raio em km).
   Ressaca NÃO está na lista (decisão pendente, ver D2).
5. O bot / site **não** indica remédio ou dose, não muda receita, não confirma
   pagamento. Nesses casos, passa para o atendente no Telegram.
6. Pagamento fica na maquininha, na entrega ou na retirada. **Nada de Pix nem
   link de pagamento prometido no site** — o site hoje promete Pix/link em 4
   lugares e isso está errado (achado C3). Se o cliente quiser pagar de casa,
   o atendente manda o link da maquininha ou o código Pix no WhatsApp depois
   de confirmar o pedido — nada automático no site.
7. Zero custo: só ferramentas grátis, sem WhatsApp API (risco de banimento do número).

## O que foi feito em 2026-12-06 (já no ar, na branch main)

- Texto pequeno no celular: piso de 12px rótulos / 14px texto / 16px campos
  (`styles.css`, `construcao-inject.js`). A tela "em construção" cobre a loja.
  Tamanho real da tela de construção: card 480px, DROGA G 36px, título 22px.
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
- Filtro por tipo: contagem de produtos em cada botão (Todos 105, Medicamentos 41,
  Controlados 4, Dermocosméticos 16, Vitaminas 20, Higiene 24), aviso de
  controlados só quando o filtro está ativo, sem subtítulo repetido.
- 22 fotos reais de produtos aplicadas (commit 876a551 do Alan) — hoje 63/105 têm
  foto real e 42 ainda usam a caixa genérica.
- **Auditoria completa do site** (21 páginas, todos os links/botões/formulários,
  celular + PC): 84 achados — 7 críticos, 25 altos, 40 médios, 12 baixos.
  Relatório em `AUDITORIA-COMPLETA.md` e plano de correção priorizado em
  `PLANO-DE-CORRECOES.md` (commit 5e32934 do Alan). **Nenhum achado foi
  corrigido ainda — o Alan disse "espera" quando as correções iam começar.
  Não corrigir nada sem o aval dele.**
- Versões atuais: `index.html` v20261206l, `sw.js` drogag-v15.
  **Sempre que mudar `index.html`, `styles.css` ou `script.js`, subir a versão
  `?v=` no link do arquivo e a `VERSAO` do `sw.js`, senão o PWA serve o cache
  velho. GitHub Pages demora alguns minutos para publicar cada push — aba
  anônima mostrando a versão velha é atraso de publicação, não erro.**

## Os 7 críticos (o que falta para o site ficar sem erros graves)

Detalhe e critério de pronto em `PLANO-DE-CORRECOES.md`, Fase 1. Resumo:

1. **C2 — Higienizar `estoque-data.js` (PRIMEIRO).** Tirar `preco_custo` e os
   3 tarja preta; corrigir a nota falsa de "margem ~60%" e a citação errada da
   Lei 11.343/2006; resolver qual preço vale (catálogo x estoque divergem em
   27/27). Só depois pensar em ligar o arquivo no site.
2. **C1 — Busca e filtro só enxergam os 24 primeiros produtos.** Buscar
   omeprazol, sertralina ou amoxicilina dá falso "não encontrado"; Vitaminas e
   Dermocosméticos aparecem zerados. Filtrar/buscar tem que ser sobre os dados
   (`DROGAG_PRODUTOS`), não só sobre os cards do DOM.
3. **C4 — Carrinho apagado antes do pedido existir.** `saveCart([])` roda ao
   abrir o WhatsApp e o toast "Pedido enviado!" é falso — o pedido só existe
   quando a mensagem é enviada.
4. **C3 — Tirar Pix/link de pagamento do site** (checkout, mensagem do pedido,
   toast e JSON-LD `paymentAccepted`). Só maquininha.
5. **C6 — Geo do JSON-LD aponta para o nº 464**, não o 610 (6 páginas).
   Correto: lat -19.86977, lon -44.00644.
6. **C7 — "Tarja preta" citada em perguntas.html e como-funciona.html** (e em
   `REGRAS-E-SCRIPTS.md` §2) — trocar por "tarja vermelha C1".
7. **C5 — Elenco do Farmácia Popular errado contra a lista oficial** (35 itens
   na página, 41 oficiais: faltam insulina NPH e o bloco Rinite, entre outros)
   e a página nunca diz que é só retirada presencial.

Depois dos críticos: 25 altos, 40 médios e 12 baixos em `AUDITORIA-COMPLETA.md`
e `PLANO-DE-CORRECOES.md` (Fases 2 e 3) — versões `?v=` divergentes, grids que
quebram no celular, privacidade desatualizada, páginas internas públicas,
documentos contraditórios, checkout sem validação de mínimo/horário, e o resto.

## O que FALTA — só o Alan / o dono / o RT conseguem (decisões, Fase 0)

- [ ] **D1. Pagamento**: decidido — maquininha (ver regra 6). Falta a marca da
      maquininha e saber se o link dela é grátis.
- [ ] **D2. Ressaca**: entrega ou não?
- [ ] **D3. Farmácia Popular**: a Droga G é credenciada?
- [ ] **D4. Parcelamento em até 3x sem juros**: existe? (Só aparece em contato.html.)
- [ ] **D5. Serviços**: há estacionamento? Aplicação endovenosa e curativos
      complexos são oferecidos?
- [ ] **D6. Feriados e "desde 2009"**: abre em feriados? A data procede?
- [ ] **D7. Tarja vermelha**: os 11 produtos suspeitos (Paracetamol, AAS,
      Dipirona, Ibuprofeno, Loratadina etc.) são venda livre? Só o RT resolve.
- [ ] **D8. Páginas internas**: `como-funciona.html` sai do site público?
      Definir destino de `relatorio`, `guia-dmaster`, `checklist-7-dias`,
      `conferir-tarja` — e tirar o código `drogag` dos documentos.
- [ ] **D9. Preço**: vale o catálogo (`produtos-data.js`) ou o `estoque-data.js`?
- [ ] **D10. Tela de construção**: manter 480px/36px/22px ou voltar aos 560px/48px/28px?
- [ ] Export do Dmaster com preço e estoque de todos os 105 produtos.
      Hoje só 27/105 têm preço e nenhum mostra estoque.
- [ ] Perfil da farmácia no Google Business (não existe).
- [ ] Responsável técnico + CRF e registro da ANVISA para colocar no site.
- [ ] Fotos reais dos 42 produtos que ainda usam a caixa genérica.

## O que FALTA — o agente consegue fazer sozinho (nesta ordem)

1. [ ] Críticos C2 → C1 → C4 → C3 → C6 → C7 → C5 (ver Fase 1 do plano).
2. [ ] Altos e médios das Fases 2 e 3 do plano (versões, grids, privacidade,
      páginas internas, unificação do PC, validação do checkout, textos).
3. [ ] Bot do site + Telegram (ver seção abaixo).
4. [ ] Teste de pedido de ponta a ponta no celular (S10 Plus, 360px, retrato):
      buscar produto, adicionar à lista, checkout com entrega e com retirada,
      controlado forçando retirada, pedido chegando no WhatsApp com protocolo.
5. [ ] Depois de lançar: Google Analytics, etiquetas/respostas rápidas no
      WhatsApp Business, catálogo no WhatsApp. Baixa prioridade: fidelidade,
      cupons, avaliações, recompra em 1 toque.

## Bot / chat do site (plano em `~/workspace/farmacia-bot/PLANO.md`)

- Bot por regras, **não precisa de treino**: responde só pela lista de preço e
  estoque, nunca inventa; chama o atendente quando o cliente pede indicação de
  remédio/dose, é controlado, é pagamento, o produto não está na lista, o
  cliente pede humano ou ele não entende.
- Arquitetura: chat no site (HTML/JS puro) → ponte **Cloudflare Worker
  (plano free)** → bot do Telegram → grupo privado de atendimento. A ponte
  guarda o token, que nunca fica no site público. **Não usar Supabase: o plano
  grátis pausa o projeto após 7 dias sem uso. O Worker do Cloudflare não pausa.**
- O grupo de atendimento é um grupo **privado** no Telegram, só com quem atende
  na farmácia — não é canal, nenhum cliente entra nele. Bot e grupo são criados
  **na conta da farmácia** (do dono), não na do Alan.
- Falta: corrigir a ficha (`dados-da-farmacia-preenchida.md` no workspace — já
  preenchida com nome, endereço, horários, telefones e entrega; só falta a
  tabela dos 10 mais vendidos com preço e estoque reais), criar o bot no
  @BotFather (token via fluxo seguro, nunca em chat), criar o grupo, subir a
  ponte no Cloudflare e copiar `site-bot/` para o repo.

## Definition of done (antes de liberar o site)

- [ ] Os 7 críticos fechados.
- [ ] `git grep -i "preco_custo"` vazio; `estoque-data.js` higienizado.
- [ ] Busca encontra qualquer um dos 105 produtos; contadores corretos.
- [ ] Nenhuma menção a Pix/link de pagamento no site e no JSON-LD.
- [ ] Geo do JSON-LD = 610 em todas as páginas.
- [ ] "Tarja preta" só onde for verdade; RT validou a classificação.
- [ ] Farmácia Popular com 41 itens e aviso de retirada presencial.
- [ ] Versões `?v=` iguais e `sw.js` atualizado em todas as páginas.
- [ ] Páginas internas fora do público (ou decisão registrada).
- [ ] Privacidade reflete os dados realmente coletados e tem DPO.
- [ ] Documentos (PLANO, PRECAISAO, REGRAS, CONTINUAR) consistentes com o código.
- [ ] Bot do site no ar com dados reais e grupo de atendimento funcionando.

## Documentos do repo que já dizem o que falta

`AUDITORIA-COMPLETA.md`, `PLANO-DE-CORRECOES.md`, `PLANO-DE-LANCAMENTO.md`,
`PRECAISAO-DO-SITE.md`, `PAGAMENTO.md`, `CONFERIR-TARJA.md`,
`REGRAS-E-SCRIPTS.md`, `guia-dmaster.html`, `checklist-7-dias.html`.
Antes de lançar, seguir o checklist de publicação do `PLANO-DE-LANCAMENTO.md`
(preços preenchidos, teste de controlado bloqueando entrega, teste de
bairros, perfil no Google, `construcao.js` em `false`, remover `noindex`,
avisar no Instagram/WhatsApp).
