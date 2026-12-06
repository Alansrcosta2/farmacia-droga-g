# Auditoria COMPLETA do site Droga G

Data: 2026-12-06. Repo `Alansrcosta2/farmacia-droga-g`, branch `main`.
Método: leitura direta de todas as 21 páginas HTML, de script.js, styles.css,
produtos-data.js, estoque-data.js, construcao.js, construcao-inject.js,
manifest.json, sw.js, robots.txt, sitemap.xml e dos documentos do repo,
via `raw.githubusercontent.com` e GitHub CLI. Nada foi alterado no GitHub.
Relatórios por frente em `~/workspace/farmacia-bot/`: `auditoria-3-paginas.md`
(index/produtos/produto), `auditoria-4-paginas-2026-12-06.md`
(carrinho/favoritos/farmácia popular/bairros), `auditoria-paginas-conteudo.md`,
`auditoria-paginas-utilitarias.md`, `auditoria-codigo-apoio.md`.
Auditoria parcial anterior: `auditoria.md` (só home e fluxos principais).

## Resumo executivo

O site tem base boa — links internos todos funcionam, endereço/telefones/horários
de entrega consistentes, 15 bairros idênticos em 4 fontes, controlados com dupla
trava forçando retirada, nenhuma imagem quebrada, PWA e robots/noindex corretos
em construção — mas a auditoria anterior deixou passar problemas graves.
O mais sério: a busca e o filtro só enxergam os 24 primeiros produtos, então
vitaminas e dermocosméticos aparecem zerados e a busca dá falso "não encontrado".
O arquivo `estoque-data.js`, público no repo, expõe preço de custo e 3 remédios
tarja preta, com preços que divergem do catálogo em 27/27 itens.
O site promete Pix e link de pagamento que não existem, em 4 lugares diferentes,
contra a regra "só maquininha". O carrinho é apagado antes do pedido existir.
O elenco do Farmácia Popular está errado contra a lista oficial.
E o JSON-LD aponta o mapa para o nº 464, não o 610.
No total: **84 achados — 7 críticos, 25 altos, 40 médios, 12 baixos.**
Nada disso impede o lançamento sozinho, exceto os 7 críticos — e o item 2
(estoque) deve ser resolvido antes de qualquer outra coisa, porque é dado
sensível público.

## Correção ao histórico (não é achado, mas precisa constar)

A tela de construção grande (card 560px, "DROGA G" 48px, título 28px — commit
`628661a`) foi **revertida** pelo commit `57906f8` ("título 22px, texto 17px,
sem exagero"). Estado real em `main`: card 480px, DROGA G 36px, título 22px,
corpo 17px, telefone 22px, rodapé 15px. A lista de "já corrigido" entregue ao
Alan estava desatualizada nesse ponto — confirmar com ele qual tamanho prefere
antes de reaplicar os 48px.

## Achados CRÍTICOS

### C1. Busca e filtro só enxergam os 24 primeiros produtos — vitaminas e dermocosméticos aparecem zerados
`script.js`: `renderCatalogoDinamico()` faz `slice(0, 24)` (`CATALOGO_PAGINA = 24`)
e `filtrarCardsCombinado()` só percorre o que está no DOM. Os 24 primeiros são
10 medicamentos + 3 controlados + 11 higiene — **0 vitaminas, 0 dermocosméticos**
(1º dermocosmético no índice 26, 1ª vitamina no índice 59). Filtrar
"Vitaminas (20)" mostra zero cards até 2–3 cliques em "Carregar mais";
"Controlados (4)" mostra 3 (falta a Sertralina, nº 47). Buscar `omeprazol`
(índice 50), `glifage` (52), `sertralina`, `amoxicilina` ou `vitamina d3`
responde "Nenhum produto encontrado" mesmo existindo. Vale para `?busca=` e
`?categoria=` também. Agravante: o texto continua "Mostrando 24 de 105 produtos"
com o filtro mostrando 0. As contagens dos botões estão certas — a grade é que
não acompanha.

### C2. `estoque-data.js` público expõe preço de custo e 3 tarja preta — e o CONTINUAR.md manda ligá-lo como está
`estoque-data.js`, linha 2: "Campos do CSV original = PREÇO DE COMPRA (custo).
Margem ~60% aplicada para PREÇO DE VENDA." Linhas 10–40: 30 itens com
`preco_custo` (ex.: PARACETAMOL 500MG: `preco_custo: 4.47, preco: 4.83,
estoque: 12`). Linhas 25–27: BROMAZEPAM 6MG, LORAZEPAM 2MG, TRAMADOL 50MG —
tarja preta que **não estão no catálogo**, listados com custo, preço e estoque.
Agravantes: (a) `CONTINUAR.md`, passo 1, manda "Ligar `estoque-data.js` no
site: carregar em `index.html`" sem dizer para tirar o `preco_custo` — se ligado
como está, o custo vai para o navegador de todo visitante; (b) os 27 preços do
arquivo divergem dos 27 do catálogo em **27/27** comparações (ex.: PARACETAMOL
500MG R$ 5,50 no catálogo vs R$ 4,83 no estoque) — duas fontes de verdade
conflitantes; (c) "Margem ~60%" é falso pelos próprios números: 4,47 → 4,83 é
+8%; (d) cita "tarja_preta = NÃO pode vender online (Lei 11.343/2006)" — a Lei
11.343/2006 é a lei de drogas, não a norma de venda online. Ação: não ligar o
arquivo como está; gerar versão só com sku/nome/disponibilidade, sem
`preco_custo` e sem os 3 tarja preta; resolver qual preço vale. Apagar o
arquivo não apaga o histórico do git.

### C3. O site promete Pix e link de pagamento que não existem — contra a regra "só maquininha"
`carrinho.html:261`: "A gente confirma o valor e manda o **Pix ou o link de
pagamento** no WhatsApp." `script.js` (~l.717 e `msgPedido`), toast "pague pelo
WhatsApp", e o JSON-LD `paymentAccepted: "Pix, Link de pagamento, Cartão de
crédito, Cartão de débito, Dinheiro"` em index, carrinho, produto, fotos e
demais páginas com JSON-LD. O `PAGAMENTO.md` do repo diz que nada foi
implementado e a marca da maquininha segue pendente. Precisa de decisão do
Alan: ou a regra mudou, ou o site está errado em 4 lugares. Até lá, tirar
"Pix/link de pagamento" do checkout, da mensagem e do JSON-LD.

### C4. Carrinho apagado antes do pedido existir — toast "Pedido enviado!" é falso
`script.js`: `saveCart([])` roda logo após abrir o WhatsApp; se o cliente
fechar a aba sem enviar a mensagem, o pedido some sem rastro e o toast
"Pedido enviado!" já foi exibido. O pedido só existe de verdade quando a
mensagem é enviada — e o site não tem como saber se foi.

### C5. Elenco do Farmácia Popular errado contra a lista oficial (31/08/2026)
Conferido com a Portaria 6.613/2025 e 12.091/2026: falta insulina NPH; o bloco
**Rinite inteiro está ausente** (3 itens) apesar do chip "Rinite"; budesonida
colocada em Asma (é rinite); faltam beclometasona 50mcg, salbutamol 5mg,
valerato+enantato (anticoncepcional) e levodopa+benserazida (Parkinson);
dapagliflozina no bloco errado. A página tem 35 itens, a oficial tem 41.
A página também nunca diz que o Farmácia Popular é **só retirada presencial**,
e o CTA "Envie Sua Receita" pelo WhatsApp sugere resolução online.

### C6. JSON-LD aponta o mapa para o nº 464, não o 610 — em 6 páginas
`lojas.html:61-64` (bloco idêntico em contato, perguntas, servicos, sobre e
privacidade): `"geo": { "latitude": -19.8707202, "longitude": -44.0083552 }`.
A geocodificação reversa devolve **Rua Julita Nogueira Soares, 464, CEP
31365-250** — ~200 m do endereço correto (610, CEP 31360-040,
lat -19.86977 / lon -44.00644). O mapa visível em lojas.html usa o endereço em
texto (correto) — só o dado estruturado que o Google usa está errado.

### C7. "Tarja preta" citada em 2 páginas, mas não existe no catálogo
`perguntas.html:221`: *"Medicamento controlado (tarja preta) só é vendido
presencialmente na loja…"*; `como-funciona.html:112`: *"Com controlado (tarja
preta), a entrega trava e vira retirada"*. Em `produtos-data.js` os 4
controlados (Trazodona, 2× Fluoxetina, Sertralina) são `tarja_vermelha_c1` —
**não há nenhum produto tarja preta**. Quem usa Fluoxetina (C1) pode achar que
a regra não vale para ele. Correto: "controlado (tarja vermelha C1, com
retenção de receita)". O mesmo erro está em `REGRAS-E-SCRIPTS.md` §2 (ver A18).

## Achados ALTOS

### A1. Sem JavaScript as páginas ficam vazias ou falsas; produto.html não tem conteúdo indexável
`produtos.html:190-192` tem só um comentário na grade (zero produtos sem JS);
`produto.html:160-164` fica eternamente em "Carregando produto..." (h1, foto e
botões só existem após o JS, `script.js:1102-1244`); a home nasce com 12 cards
"Carregando..." e 12× `<a href="#" class="btn">Consulte pelo WhatsApp</a>`
(`index.html:357-492`) — botão morto com rótulo falso sem JS. Título, meta e
canonical de `produto.html` só são corrigidos via JS (`script.js:1120-1133`).

### A2. Botões +/− de "Você também pode gostar" navegam em vez de mudar a quantidade
`script.js:1222-1236` só exclui `.btn` do clique que navega; `+`/`−`/campo são
`.qtd-btn`/`.qtd-input`, então clicar neles abre a página do produto (o
`initCardClick` dos demais cards exclui corretamente, `script.js:1083-1090`).
Os relacionados também não têm favoritar nem `data-category`.

### A3. Preço existe em 27/105 produtos, mas NENHUM preço é exibido — e o código é morto
`script.js:336-341`: `if (preco é number) esconde; else esconde`. O catálogo
mostra "Valor confirmado pela loja", a home esconde tudo, `produto.html` não
tem preço. A conferir no Dmaster: Paracetamol 750 mg R$ 3,50 < 500 mg R$ 5,50
(preço menor para dose maior — suspeito). O rótulo "Valor confirmado pela loja"
criado em `montarCardProduto` é apagado pelo próprio `applyProductDataToCards`
(`priceEl.textContent=''`).

### A4. A "unificação do PC" só foi feita na index
Top-bar com entrega + telefone clicável só em `index.html:131-139`;
`produtos.html`/`produto.html` têm só "Santa Terezinha" + "Contato".
"Enviar receita" só no menu da index (`index.html:163`). As demais páginas
ainda mostram a faixa de benefícios e o menu sem o item de receita.

### A5. Rodapés divergentes — e o WhatsApp da home não é clicável
`index.html:519`: `(31) 97171-6274` como texto puro, sem link.
`produtos.html`/`produto.html` não trazem número nem link de WhatsApp no rodapé
(só o botão flutuante). Textos de coluna e copyright também diferem entre
páginas (com/sem "Todos os direitos reservados"; coluna Institucional com/sem
Serviços).

### A6. Horário da loja não aparece em lugar nenhum visível
Seg–sáb 08–20h, dom 09–13h só consta no JSON-LD. O cliente só vê horários de
entrega. Confirmar se o horário de loja está certo antes de exibir.

### A7. Home sem nenhum atalho de categoria
Não há `.section-categories`/`.category-chip` nem `?categoria=` na home; o
handler `script.js:184-193` é código morto.

### A8. "Limpar lista" sem confirmação e sem re-sincronizar o modo de entrega
Com controlado na lista, após limpar, o rádio Entrega fica desabilitado e o
aviso visível com o carrinho vazio (só recarregando destrava). Falta também
confirmação antes de apagar a lista inteira.

### A9. Mínimo de R$ 10 para entrega grátis nunca verificado
Não há total no carrinho nem checagem no submit. Cliente pode pedir entrega de
R$ 5 e o site promete grátis.

### A10. Ressaca fora da lista de entrega, embora seja o 2º bairro mais próximo
O comentário do próprio `script.js:850-857` cita Ressaca como 2º bairro mais
próximo (0,93 km) — mas não está na lista de 15. Pampulha (3,58 km) está na
lista. Confirmar com o Alan se Ressaca entrega ou não (os docs também divergem
sobre isso — ver A21).

### A11. `bairroEntregue()` frágil: rejeita sem acento e aceita qualquer substring
Rejeita "Manacas/Paqueta/Alipio" sem acento (digitação normal no celular) e
aceita qualquer substring ("Jardim", "Santa", "Serra", até "a" passam).

### A12. Farmácia Popular nunca diz que é só retirada presencial
Ver C5. O CTA "Envie Sua Receita" pelo WhatsApp sugere que resolve online.

### A13. Versões `?v=` de outubro em muitas páginas — correções de dezembro não chegam a quem já visitou
`favoritos.html`, `bairros.html`, `farmacia-popular.html` pinam
`script.js?v=20261023c`; favoritos pina `produtos-data.js?v=20261023c`;
`bairros.html` carrega `produtos-data.js` sem versão alguma; `produto.html`
com `styles.css`/`script.js?v=20261023c`; `perguntas.html` carrega
`produtos-data.js` e `script.js` **sem nenhuma versão** (linhas 334–335);
`404.html`, `fotos.html`, `relatorio.html`, `guia-dmaster.html` e
`checklist-7-dias.html` com `?v=20261023c`; `construcao.js` sem `?v=` em 4
páginas. A index já está em `v20261206l`. Mitigado pelo SW network-first, mas
viola a regra do `CONTINUAR.md` de subir o `?v=` a cada mudança.

### A14. Grids inline `1fr 1fr` quebram o mobile 360px
`lojas.html:179`: `grid-template-columns:1fr 1fr` (endereço + mapa) — em 360px
cada coluna fica com ~149px; o mapa vira uma faixa estreita e o endereço quebra
palavra por palavra. `contato.html:290`: `grid-template-columns: 1fr 1fr`
(formulário + cartões) com `.contact-form { padding: 40px }` (contato.html:25,
sem media query) — os campos ficam com ~69px de largura útil. Inline style não
é sobrescrito por nenhuma media query de styles.css.

### A15. `como-funciona.html` é um documento interno exposto publicamente, desatualizado e sensível
Linha 90: datado "Outubro 2026"; linhas 93–95: *"o site já funciona do passo 1
ao 9"* — falso com o overlay de construção cobrindo a loja (o próprio passo 3
está marcado "falta o Dmaster"). A tabela "O que falta" expõe pendências
operacionais: falta export do Dmaster, falta marca da maquininha e link de
pagamento, falta RT/CRF e registro ANVISA ("obrigação legal"). Não há link para
a página em lugar nenhum do site e ela tem `noindex`, mas é acessível por URL
direta no repo público. Recomendação: tirar do site público ou atualizar e
assumir o conteúdo. (Os 15 bairros do passo 5 conferem; o passo 6 repete o erro
da "tarja preta" do achado C7.)

### A16. Política de privacidade omite dados que o site realmente coleta — e se contradiz
`privacidade.html` §2 lista só dados do pedido. Não menciona: o formulário de
contato (nome, **e-mail**, telefone, assunto, mensagem — `script.js:780-790`);
o e-mail da newsletter (`script.js:770-778`); terceiros que recebem dados ao
carregar a página (Google Fonts, CDN Font Awesome, iframe do Google Maps em
lojas.html, WhatsApp/Meta) — contradizendo *"Não vendemos, alugamos nem
compartilhamos seus dados com terceiros"* (linha 202) e *"não guarda seus dados
em nenhum servidor"* (linha 205). §5 ("dados mantidos… nota fiscal, controle de
medicamento") contradiz §4 ("não existe banco de dados, cadastro nem
planilha"). Não há **Encarregado/DPO nomeado** nem e-mail para direitos LGPD.
"Última atualização: outubro de 2026" (linha 178) está desatualizada.

### A17. "Ver no mapa" leva para uma página sem mapa
`perguntas.html:198`: *"<a href="contato.html">Ver no mapa e horário de
funcionamento</a>"*, mas `contato.html` **não tem mapa nenhum** (nenhum iframe;
a única ocorrência de "maps" é o link do rodapé, linha 378) e o endereço nem
aparece no corpo da página — só no rodapé. O correto seria lojas.html ou
incluir o mapa em contato.html.

### A18. `REGRAS-E-SCRIPTS.md` §2 tem erros graves sobre tarja e lei
"Azitromicina, Amoxicilina, Ciprofloxacino, Metformina, Loratadina, Aciclovir —
que é venda livre em farmácia." Falso: Azitromicina e Amoxicilina são
antibióticos (receita com retenção); Metformina e Aciclovir exigem receita.
Tabela (linha 173): "`controlados` | tarja preta (C1) | 4" — confunde tarja
preta com C1. Os 4 são `tarja_vermelha_c1` no catálogo; não há nenhum tarja
preta no catálogo. "ANVISA / Lei 11.343/2006 e Lei 13.021/2014" como base da
regra de tarja preta — a norma aplicável é a RDC 44/2009 (e Portaria 344/98).
"Ex: alprazolam, clonazepam, alguns antidepressivos" como tarja preta —
Fluoxetina/Sertralina são C1, não tarja preta. O mesmo §2 ainda documenta como
texto atual o aviso antigo de tarja vermelha, mas o `script.js` atual (linhas
1141–1148) já mostra o texto encurtado — doc desatualizado vs código.

### A19. `conferir-tarja.html`: pendência aberta desde out/2026, nunca resolvida
A página diz que 11 produtos "são de venda livre" mas estão como tarja
vermelha. Verificado 1 a 1 no catálogo atual: os 11 seguem `tarja_vermelha`
(os 45 SKUs da página existem no catálogo). Nada foi corrigido nem confirmado
pelo RT desde outubro. A afirmação "RDC 44/2009 proíbe só o controle especial e
a tarja preta" é interpretação jurídica sem validação do RT. A página em si é
órfã (nenhuma página HTML ou .md linka para ela); sem navegação, sem "voltar",
sem imprimir; `robots` só `noindex` (mais fraco que as demais); SKUs com
crases literais visíveis (`<code>`PARACETAMOL_500MG_20`</code>`, linhas 31–41);
repete o erro "DORFLEX UNO DIPIONA" / "LISADOR DIP DIPIONA"
(`produtos-data.js` linhas 236–237, certo é DIPIRONA); sem `meta description`.
`CONFERIR-TARJA.md` tem os mesmos SKUs e typos ("saoiluidos", linha 14;
"tarjaspecial", linha 44).

### A20. `fotos.html`: galeria órfã, desatualizada, mostrando produtos fora do catálogo
Órfã: nenhum link em nenhuma página aponta para ela (só `REGRAS-E-SCRIPTS.md`
cita o `regenerar_fotos.py`). Desatualizada: as 22 fotos reais de 2026-12-06
(ex.: `img/banco/medicamentos/AAS_100MG_30.webp`) **não estão nela** — o
`regenerar_fotos.py` não foi rodado após o push. E **88 das 129 imagens não
correspondem a nenhum produto do catálogo** (só 41/129 são usadas pelo
catálogo): dezenas de variações de Sensodyne/Oral-B, protetores Dauf/Ever
Care/Suntech, soros de vitamina C, kits/combos (`kit-dorflex-max-...`,
`kit-sensodyne-...`, `kit-allegra-...`) que não existem como item do catálogo.
A página se apresenta como "Fotos dos Produtos" da loja, mas mostra produtos
que a loja pode nem vender. Sem utilidade para o cliente: `<figure>` só com
`<img>`, sem `<figcaption>`, sem nome visível, sem preço, sem link (o CSS
`.fotos-item figcaption` existe em `styles.css` linha 1153, mas nenhum
`figcaption` existe no HTML); sem busca/filtro. Nomes: 6+ `alt`s truncados
("Paracetamol 750mg Genérico Ems 20 c", "Escova ... 2 Unida", "Kit Sensodyne
... Escova de de"); "Hidratante Facial Dauf..." aparece 2 vezes (pastas
`vitaminas/` e `dermocosmeticos/`); arquivo `...-prati-dunaduzz.webp` com erro
de digitação. Amostra visual (5 de 129): nenhuma com marca de outra farmácia.
As outras 124 não foram conferidas visualmente — o banco veio de APIs de
outras farmácias (`REGRAS-E-SCRIPTS.md` §3–4), então o risco de mockup/marca
de terceiros segue aberto. SEO contraditório: `noindex` + `canonical` para a
própria URL + JSON-LD anunciando pagamento inexistente. Positivo: 0 imagens
quebradas (129/129 existem no repo), todas com `alt`.

### A21. Documentos se contradizem sobre a área de entrega — e um proíbe citar um bairro que está na lista oficial
`PLANO-DE-LANCAMENTO.md` §7 (linhas 268–270): "Entrega só num raio de 4 km...
Bairros: Santa Terezinha, Residencial Sarandi, Ressaca, Bandeirantes, Pampulha"
e "Não citar Jardim Alvorada nem São Geraldo". `REGRAS-E-SCRIPTS.md` §1:
cobertura é a lista de 15 bairros em `script.js`, "Não escreva mais 'raio de 4
km'"; Ressaca e bairros de Contagem foram "removidos de propósito"; a tabela
inclui Jardim Alvorada (3,63 km, linha 46). `PRECAISAO-DO-SITE.md` §10 (linha
167): repete só os 5 bairros com Ressaca e "raio de 4 km". `relatorio.html`
lista os 15 bairros — confere com `REGRAS-E-SCRIPTS.md` e com o `script.js`.
Ou seja: o relatório está certo; PLANO e PRECAISAO estão errados e se
contradizem entre si.

### A22. Números desatualizados nos documentos após as correções de 2026-12-06
"64 de 105 usam a caixa genérica" em `relatorio.html` linha 178,
`PRECAISAO-DO-SITE.md` linha 128 e `checklist-7-dias.html` dia 3. Hoje são
**42** (42 ocorrências de `caixa-drogag.webp`, 63 com `img/banco/`).
"41 de 105 com foto real" em `PLANO-DE-LANCAMENTO.md` linha 127 e
`CONTINUAR.md` — hoje 63 têm imagem de banco. "14 páginas" em
`relatorio.html`, `PLANO-DE-LANCAMENTO.md` linha 153 e `PRECAISAO-DO-SITE.md`
linha 193. O repo tem **21 arquivos `.html`** (15 de cliente + 404 + offline +
4 internas). `CONTINUAR.md`: "Versões atuais: index.html v20261206j, sw.js
drogag-v13" — o atual é `v20261206l` e `drogag-v15`. `relatorio.html`, "O que já
está pronto": "Não falta mais nada no site" — contradiz a própria tabela do
documento (7 itens travando a venda).

### A23. `guia-dmaster.html`: preços inventados, SKU inexistente, órgão errado, typos
Seção 3 (linhas 113–120): "Já existem ofertas no balcão — tipo **dipirona a
R$ 4,99** ou **3 por R$ 12**" e tabela "Preço normal 7,90 / promoção 4,99" —
valores apresentados como fato, sem fonte; violam "nunca inventar preço". O SKU
de exemplo `DIPIRONA_500MG_20` (linha 118) **não existe** no catálogo (0
ocorrências). Linha 135: "A Receita Federal proíbe desconto sobre controlado."
— órgão errado (restrição a desconto/propaganda de medicamento sob prescrição
é da ANVISA, RDC 96/2008). Confirmar com o RT. Typos: "WhatsApp de voltamares"
(linha 96), "a mensagem precisa sereducada" (linha 108). Contradição: o guia
§2 pede export de clientes com Nome, Telefone, **CPF**, Bairro e última compra;
o `checklist-7-dias.html` diz "Não precisa mandar: ... lista de clientes ou
qualquer dado de cliente". Correto no guia: o aviso contra colocar senha de API
no site público; e "Ligo a exibição de preço (hoje está escondida)" continua
verdadeiro (`script.js` linhas 336–340 escondem `.product-price-wrapper` nos
dois ramos).

### A24. Páginas internas são públicas — e a "proteção" depende de um código publicado no próprio repo
`relatorio.html`, `guia-dmaster.html`, `checklist-7-dias.html`,
`conferir-tarja.html` não estão no menu nem linkadas, mas são arquivos
públicos no repo/GitHub Pages. Têm `noindex` e são cobertas pelo overlay — mas
o código está publicado em `PLANO-DE-LANCAMENTO.md` linha 38 ("O código é
`drogag`") e em `construcao.js` linha 22. O próprio PLANO admite que não é
segurança real; o código não deveria constar de documento, e essas 4 páginas
deveriam sair do site público na publicação. As 4 não têm link de volta para o
site (só "voltar" do navegador); `conferir-tarja.html` não tem nem botão de
imprimir (as outras três têm).

### A25. "Tarja vermelha: venda livre, mas precisa de receita" — contradição interna
`perguntas.html:227`: *"<strong>Tarja vermelha:</strong> venda livre na
farmácia, mas você precisa apresentar a receita para retirar."* Agravante: o
próprio repo (`CONFERIR-TARJA.md`) registra que 11 produtos marcados como
tarja vermelha (Paracetamol, AAS, Dipirona, Ibuprofeno, Loratadina) são
provavelmente venda livre — a classificação que o FAQ explica está sob suspeita
no próprio repo. Só o RT pode resolver.

## Achados MÉDIOS

### M1. Telefones/WhatsApp no corpo das páginas não são clicáveis
`lojas.html:182-184`, cartões de `contato.html`, seção Horário de
`perguntas.html`: telefone e WhatsApp aparecem como texto puro, sem `tel:` nem
`wa.me`. No celular o cliente não consegue tocar para ligar/chamar — só o botão
flutuante e o `tel:` do rodapé funcionam.

### M2. "Agende seu horário" sem nenhum meio de agendar
`servicos.html:309`, Atenção Farmacêutica: *"<strong>Horário:</strong> Agende
seu horário"* — sem botão, link de WhatsApp, telefone ou formulário na página.
Também não há nenhum CTA na página além do botão flutuante.

### M3. Afirmações de serviços sem confirmação
`servicos.html:280`: aplicação de injetáveis *"(intramuscular, subcutâneo e
**endovenoso**)"* — IV em farmácia é restrita/vedada na prática; confirmar com
o farmacêutico responsável. "Curativos simples e **complexos**" também precisa
de confirmação. `lojas.html:185`: lista de serviços inclui **"✓
Estacionamento"** — única ocorrência em todo o repo; confirmar se existe.

### M4. JSON-LD anuncia `priceRange: "$$"` inventado
Em 5 páginas com JSON-LD. O site não publica preços — não há base para a faixa
de preço. (O `paymentAccepted` do mesmo bloco é o achado C3.)

### M5. Formulário de contato: sem consentimento LGPD e sem validação de telefone
O envio **funciona** (abre o WhatsApp com protocolo — não é formulário morto).
Mas não há checkbox de consentimento nem link para a política junto ao
formulário, embora o checkout exija aceite da política. Telefone aceita
qualquer texto (só `required` + `type="tel"`, sem máscara/padrão). Sem JS, o
form não tem `action` e recarregaria a página perdendo os dados. Nenhum
placeholder com dado falso (positivo).

### M6. Erros de texto em perguntas.html
Linha 282: *"E os produtos de higiene e **cosmetic**?"* — deveria ser
"cosméticos". Linha 280: *"não é possível garantir **a condições**"* — erro
gramatical ("as condições"). "Tem taxa de entrega?": *"A entrega é feita pela
equipe. A entrega é grátis em Santa Terezinha…"* — redundante e não responde se
há taxa nos outros bairros.

### M7. Links e navegação inconsistentes
`contato.html:388-389`: *"Central de Ajuda"* → contato.html e *"Fale Conosco"*
→ contato.html. Não existe página "Central de Ajuda" (não há ajuda.html no
repo). `lojas.html` é a única página cujo menu não tem "Onde entregamos"
(bairros.html só no rodapé, linha 238).

### M8. Textos genéricos/plural indevido em sobre.html
Linha 247: *"Lojas bem localizadas"* (plural — só existe uma loja). Linha 240:
*"Melhores ofertas e promoções exclusivas"* — não há ofertas, cupons ou
promoções no site. "Farmacêuticos Qualificados" sem nenhum nome ou CRF (RT/CRF
é pendência conhecida).

### M9. "Parcelamento em até 3x sem juros" só existe em contato.html
`contato.html:354`. Não aparece em perguntas.html (só Pix/cartão/dinheiro), nem
em PAGAMENTO.md, nem nos dados de referência. Se não for regra real da loja, é
promessa comercial falsa. Confirmar com o Alan.

### M10. Checkout sem validação de nome/telefone
Nome e telefone aceitam qualquer texto — "123" vira pedido. O formulário de
checkout fica visível com carrinho vazio (ver M11).

### M11. Formulário de checkout visível com carrinho vazio
O cliente vê o formulário inteiro sem itens na lista; o submit só trava depois
(`showToast('Seu carrinho está vazio.')`).

### M12. Endereço/bairro com "*" mas sem `required`
Os campos de entrega mostram asterisco de obrigatório mas não têm o atributo
`required` — a validação depende só do JS.

### M13. Checkbox "dinheiro na retirada" marcável com Entrega
O pedido de entrega pode chegar ao balcão com "paga em dinheiro no balcão" /
"NÃO ENVIAR LINK" — contradição no pedido.

### M14. Protocolo `DG-DDMM-HHMM` colide
Sem ano e sem segundos, dois pedidos no mesmo minuto têm o mesmo protocolo.

### M15. `form.reset()` pós-envio ignora `droga_g_receber`
Após enviar, o modo volta para Entrega mesmo que o cliente tenha vindo pelo
cartão de retirada.

### M16. Favoritos sem botão "Adicionar à lista"; contador morto
`favoritos.html`: o card só tem "Consulte pelo WhatsApp" — não dá para pôr o
favorito na lista de pedido. O contador `[data-favorites-count]` não existe em
nenhuma página (função morta em `script.js`).

### M17. JS substitui o `<ul>` de bairros por `<span>` dentro do `<ul>` (HTML inválido)
Contradiz o comentário que promete lista legível sem JS.

### M18. "Lista pode não estar completa" contradiz a lista do checkout
O texto de bairros.html diz que a lista pode estar incompleta, mas o checkout
usa exatamente essa lista para decidir se entrega.

### M19. Frase do Bolsa Família obsoleta; validade da receita não informada
A frase sobre gratuidade do Bolsa Família está obsoleta desde a gratuidade
total do Farmácia Popular. A validade da receita (180 dias / 365 dias para
anticoncepcional) não é informada em lugar nenhum.

### M20. Rótulo "Valor confirmado pela loja" apagado pelo próprio JS
Ver A3. Os cards não mostram nenhuma linha de preço, e os dois ramos do
`if (preco)` fazem a mesma coisa (código morto).

### M21. Sem validação de horário: o site aceita pedido 24/7 prometendo 30 min
Só mitigado pelo "Prazo: confirmar" na mensagem do pedido. Fora do horário de
entrega, o cliente pede esperando 30 min.

### M22. 404 coberto pelo overlay de construção; versões defasadas
`404.html` funciona ao vivo (HTTP 404 + título correto, 4 caminhos de volta +
WhatsApp/telefone), mas carrega `construcao.js` + `construcao-inject.js` — o
overlay cobre o 404 para quem não digitou o código. Um cliente que erra um link
vê a tela de construção, não o 404. Defasada: `styles.css`/`script.js`/
`produtos-data.js`/`manifest.json` com `?v=20261023c`; carrega
`produtos-data.js` + `script.js` sem necessidade; sem `meta description`.

### M23. robots.txt/sitemap.xml: proteção atual boa, com armadilhas para a publicação
`robots.txt`: `Disallow: /` para todos — correto em construção. Busca `site:`
não retornou nenhum resultado (nada indexado). `sitemap.xml`: inclui
`fotos.html` (página `noindex`) — sinal contraditório; `lastmod` 2026-10-15/16
(desatualizado); omite páginas reais de cliente (`produto.html`,
`como-funciona.html`) e, corretamente, omite as 4 internas, 404 e offline. A
linha `Sitemap:` está comentada no `robots.txt` — coerente hoje, mas se alguém
só trocar `Disallow` por `Allow` na publicação sem limpar sitemap e `noindex`,
o Google receberá sinais conflitantes. `conferir-tarja.html` e `offline.html`
têm só `noindex` (mais fraco que o `noindex, nofollow, noarchive, nosnippet`
das demais).

### M24. `checklist-7-dias.html` desatualizado e incompleto
Dia 3: "Os 64 que ainda usam a caixa genérica" — hoje são 42. Dia 6: "Criar o
link de pagamento..." — pressupõe a decisão de pagamento online que o
`CONTINUAR.md` veta na v1. Dia 2 (Google: endereço, telefone, horários)
confere. Dia 7 (desligar construção, remover `noindex`, liberar `robots.txt`)
correto. Falta: ligar o estoque (versão higienizada — ver C2), "preço sob
consulta" nos 78 sem preço, teste de pedido com controlado forçando retirada, e
remover/privar as páginas internas antes de publicar. O domínio sugerido
`drogag.com.br` não foi verificado quanto à disponibilidade.

### M25. `offline.html` promete o que não pode cumprir offline
Integração correta: `sw.js` pré-cacha `offline.html` no `install` e o usa como
fallback de navegação; a página **não** carrega os scripts de construção
(certo). Botão "Tentar carregar de novo" → `index.html` correto. Mas o texto
diz "Se for urgente, o WhatsApp funciona direto" — se o usuário está totalmente
sem internet, o WhatsApp também não funciona. O rodapé mostra só o fixo
(31) 3476-2473, sem o número do WhatsApp por extenso. Também diz "para mostrar
os preços" — o site não mostra preços. Só `noindex` (linha 7); sem `meta
description`.

### M26. "Catálogo completo" estático mesmo com filtro/busca ativos
`produtos.html:197`: o título não muda quando o filtro ou a busca estão ativos.

### M27. Busca só com Enter/botão e só casa nome+SKU
Buscar "vitamina" ou "dermocosmético" como categoria não retorna nada. Não há
busca por categoria, marca ou princípio ativo.

### M28. Limpar a busca apaga `?categoria=` da URL
`script.js:118-121`: ao limpar o campo de busca, o parâmetro de categoria some
junto.

### M29. Badge do carrinho diverge na carga inicial
Topo soma quantidades, tab-bar mostra nº de itens distintos
(`script.js:1310-1315` vs `242-250`). Depois da primeira interação, sincroniza.

### M30. "Destaques da Semana" / "Mais Procurados" sem lastro
Sem preço antigo/desconto, SKUs fixos, e 2 controlados em "Mais Procurados"
sem aviso no card.

### M31. Página do produto magra
Sem descrição, estoque ou preço (`produtos-data.js` tem 0 ocorrências desses
campos); benefícios do controlado duplicados ("Retirada na loja, com receita" +
"Retire em nossa loja"); frase "A receita pode ser pedida na farmácia" ambígua
(`script.js:1156-1159`).

### M32. Modal promete "até 30 min nos bairros da lista", incluindo bairros distantes
O modal de bairros promete o mesmo prazo para todos os 15 bairros, sem
distinguir distância.

### M33. Prateleiras sem pista visual de rolagem no celular
Setas somem no mobile (`styles.css:1516-1518`); nada indica que a prateleira
rola para o lado.

### M34. Entrega/retirada repetidas ~6× na home
Top-bar, benefícios, hero, banner 3, cartão de retirada, modal de bairros.
Depois da unificação do PC, a home ainda repete a mesma informação em 6
lugares.

### M35. Código de acesso `'drogag'` em texto claro
`construcao.js`: `DROGAG_CODIGO = 'drogag'`. O arquivo admite que não é
segurança real — e o código ainda está publicado em `PLANO-DE-LANCAMENTO.md`
linha 38 (ver A24).

### M36. `styles.css` cresceu por acréscimo: regras duplicadas e seletores mortos
`.whatsapp-float` em 5 lugares, `.icon-badge` em 3 etc. — o valor final depende
de ordem + `!important`. Há regras para classes inexistentes
(`.categoria-round-name`, `.header-cep`, `.menu-fixo-inferior`, `.prod-sku`…).

### M37. `sitemap.xml` com `lastmod` de out/2026, sem `produto.html`, com `fotos.html`
Ver M23. `lastmod` 2026-10-15/16 desatualizado; omite `produto.html` (página
real de cliente); inclui `fotos.html` (interna, `noindex`).

### M38. Código morto em `script.js`
Ramos `Rastrear`/`Tele Entrega`/`Blog`/`Trabalhe` sem nenhum link
correspondente em nenhuma das 15 páginas HTML; `reapplyCategoryFilter` duplica
o tratamento de `?categoria=`; `data.estoque` lido mas inexistente nos dados
(a linha de estoque nunca aparece).

### M39. `img/` raiz com 12 `.webp` órfãos, 4 deles byte-idênticos ao placeholder
`img/banco/` é superconjunto por desenho (42 arquivos de medicamentos no disco
vs 13 referenciados). Arquivos órfãos ocupam espaço e confundem a manutenção
das fotos.

### M40. Manifest e service worker: detalhes
Atalho do manifest "Falar no WhatsApp" aponta para `contato.html` (não para o
WhatsApp). Fallback de imagem quebrada no SW é o favicon. O analytics embutido
em `construcao-inject.js` cancela o próprio intervalo de 10 min no primeiro
disparo.

## Achados BAIXOS

### B1. Textos abaixo de 12px restantes no mobile
`.beneficio-item span` 11,7px, rótulos da tab bar 10,4px, `.tab-badge` 9,6px
(selo do carrinho na tab bar — a correção de dezembro só cobriu
`.icon-badge`), `.produto-categoria` 11,84px, `.icon-badge` 11,2px no desktop.
Todo o resto do piso (12/14/16px) foi verificado como correto.

### B2. Alvos de toque menores que 44px
Setas do banner 34px, setas de prateleira 38px, bolinhas do carrossel 9px,
botões de quantidade do carrinho 40px, botões de filtro 38–40px.

### B3. Acessibilidade
Favoritar da home sem `aria-label`/`title` (12×, `index.html:350`).
`aria-expanded` do menu nunca atualizado (`script.js:50-59`). "Voltar ao topo"
é `<div>` clicável, sem teclado.

### B4. Links externos sem `rel="noopener"`
Instagram do rodapé (3 páginas: index, produtos, produto); "Envie Sua Receita"
em farmacia-popular.html.

### B5. Afirmações sem confirmação nos dados de referência
"Domingo entrega sob consulta" (banner + modal) e "Desde 2009" não constam nos
dados de referência — confirmar com o Alan.

### B6. Handlers mortos
`.category-chip`, `.header-cep`, `.newsletter-form`, `.categoria-round` sem
elementos nestas páginas.

### B7. Divergências menores entre páginas
Rodapés divergem (copyright com/sem "Todos os direitos reservados"; coluna
Institucional com/sem Serviços). `lojas.html`: a mesma informação de entrega
aparece duas vezes no mesmo cartão (linha 207 e caixa de aviso, linha 211).
`perguntas.html`: diz que a lista de bairros *"está na página inicial"* e ao
mesmo tempo a renderiza na própria página. `lojas.html`: *"Domingo e feriados:
9h às 13h"* — "feriados" não consta nos dados de referência; confirmar.
`contato.html` duplica no cartão "Perguntas Frequentes" respostas de
perguntas.html — e já divergiu (parcelamento só existe aqui).

### B8. `fotos.html`: alts truncados e duplicatas
6+ `alt`s truncados ("Paracetamol 750mg Genérico Ems 20 c", "Escova ... 2
Unida", "Kit Sensodyne ... Escova de de"). "Hidratante Facial Dauf..." aparece
2 vezes (pastas `vitaminas/` e `dermocosmeticos/`). Arquivo
`...-prati-dunaduzz.webp` com erro de digitação.

### B9. `404.html`/`offline.html`/`conferir-tarja.html` com só `noindex`
Mais fraco que o `noindex, nofollow, noarchive, nosnippet` das demais páginas.
404 e offline sem `meta description`; conferir-tarja sem `meta description`.

### B10. Erros pequenos nos documentos
`PRECAISAO-DO-SITE.md` §4: "número do CRF + ANVISA dele (se tiver)" — RT não
tem "registro ANVISA"; o correto é CRF + certidão de responsabilidade técnica.
`REGRAS-E-SCRIPTS.md` §5 (backlog): "Pedido pelo Telegram em vez do WhatsApp
— o WhatsApp passou a cobrar por mensagem" — desatualizado frente ao
`CONTINUAR.md` (Telegram como handoff, WhatsApp mantido).
`PLANO-DE-LANCAMENTO.md` §5: "Testar bairro fora do raio de 4 km" — usa o
conceito de raio abolido pelo REGRAS §1. §1.2 passo 8: "Você confirma e manda o
link de pagamento" — link inexistente (ver C3).

### B11. JSON-LD idêntico nas 6 páginas
Mesmo objeto Pharmacy com o mesmo `@id` (`…/#loja`) repetido integralmente —
incluindo `areaServed` (15 bairros) e `hasOfferCatalog`. Ideal: JSON-LD
específico por página (ex.: FAQPage em perguntas.html) ou só na home/lojas.

### B12. Páginas utilitárias sem `meta description`
404, offline e conferir-tarja não têm `meta description`.

## Inconsistências entre páginas (tabela)

| Assunto | Versão A | Versão B | Onde |
|---|---|---|---|
| Endereço no mapa (JSON-LD) | Rua Julita Nogueira Soares, 464, CEP 31365-250 (geo -19.8707202, -44.0083552) | Rua Julita Nogueira Soares, 610, CEP 31360-040 | JSON-LD em 6 páginas vs texto do site e mapa visível |
| Tarja dos controlados | "Tarja preta" | `tarja_vermelha_c1` (C1), 0 tarja preta no catálogo | perguntas.html:221, como-funciona.html:112, REGRAS §2 vs produtos-data.js |
| Tarja vermelha | "Venda livre, mas precisa de receita" | 11 produtos tarja vermelha provavelmente venda livre (CONFERIR-TARJA.md) | perguntas.html:227 vs CONFERIR-TARJA.md |
| Pagamento | "Pix ou link de pagamento no WhatsApp" (checkout, msgPedido, JSON-LD) | "Só maquininha, nada online" (regra do projeto, PAGAMENTO.md) | carrinho.html:261, script.js, JSON-LD vs CONTINUAR.md regra 5 |
| Área de entrega | Raio de 4 km, 5 bairros, com Ressaca; "não citar Jardim Alvorada" | Lista de 15 bairros, sem Ressaca, com Jardim Alvorada | PLANO §7 e PRECAISAO §10 vs REGRAS §1, script.js, bairros.html, relatorio.html |
| Preço do Paracetamol 500mg | R$ 5,50 | R$ 4,83 | produtos-data.js vs estoque-data.js (27/27 divergem) |
| Margem do estoque | "~60%" | +8% pelos próprios números (4,47 → 4,83) | estoque-data.js linha 2 |
| Farmácia Popular | 35 itens na página (sem Rinite, sem insulina NPH) | 41 itens oficiais (Portarias 6.613/2025 e 12.091/2026) | farmacia-popular.html vs lista oficial |
| Fotos genéricas | "64 de 105 usam a caixa genérica" | 42 de 105 (após 22 fotos de 06/12) | relatorio.html:178, PRECAISAO:128, checklist dia 3 |
| Fotos reais | "41 de 105 com foto real" | 63 com imagem de banco | PLANO:127, CONTINUAR.md |
| Nº de páginas | "14 páginas" | 21 arquivos .html | relatorio.html, PLANO:153, PRECAISAO:193 |
| Versões atuais | "index v20261206j, sw drogag-v13" | index v20261206l, sw drogag-v15 | CONTINUAR.md |
| Versões `?v=` | index em v20261206l | demais páginas em v20261023c ou sem versão | index.html vs produtos/produto/favoritos/bairros/perguntas/404/utilitárias |
| Horário da loja | Só no JSON-LD (08–20h) | Não aparece em nenhuma página visível | JSON-LD vs páginas |
| Parcelamento | "Até 3x sem juros" | Só Pix/cartão/dinheiro (sem parcelamento) | contato.html:354 vs perguntas.html, PAGAMENTO.md |
| Estacionamento | "✓ Estacionamento" | Não mencionado em nenhum outro lugar | lojas.html:185 |
| Feriados | "Domingo e feriados: 9h às 13h" | Só domingo consta nos dados | lojas.html |
| Rodapé | Com/sem "Todos os direitos reservados"; colunas diferentes | — | rodapés das páginas |
| Desconto em controlado | "A Receita Federal proíbe" | Restrição é da ANVISA (RDC 96/2008) | guia-dmaster.html:135 |
| Export de clientes | Guia pede Nome/Telefone/CPF/Bairro/última compra | Checklist diz "não precisa mandar lista de clientes" | guia-dmaster.html §2 vs checklist-7-dias.html |
| Decisão de pagamento | "Caminho escolhido: link da maquininha" | "Aguardando o dono decidir" | PLANO §3 vs PAGAMENTO.md |

## Problemas que afetam o site inteiro

1. **Busca e filtro quebrados por paginação (C1)** — afetam produtos.html, produto.html, home e qualquer link `?busca=`/`?categoria=`.
2. **Versões `?v=` divergentes (A13)** — correções de dezembro não chegam a quem já visitou as páginas fora da index.
3. **JSON-LD copiado e colado (C3, C6, M4, B11)** — mesmo bloco Pharmacy em 6 páginas, com pagamento inexistente, geo errado e `priceRange` inventado.
4. **Rodapés, menus e top-bars divergentes (A4, A5, M7, B7)** — cada página tem uma variação; a unificação do PC só foi feita na index.
5. **Documentos do repo desatualizados e contraditórios (A18, A21, A22, A24, B10)** — PLANO, PRECAISAO, PAGAMENTO, REGRAS e CONTINUAR divergem entre si e do código atual.
6. **Páginas internas públicas (A15, A24)** — como-funciona, relatorio, guia-dmaster, checklist e conferir-tarja são acessíveis por URL direta, com o código de acesso publicado.
7. **Textos pequenos e alvos de toque abaixo do ideal (B1, B2)** — resíduos de CSS antigo fora do piso aplicado em dezembro.
8. **Nenhuma página mostra preço (A3)** — 27 produtos têm preço, mas o código esconde em todos os ramos; o catálogo depende 100% de "confirmar no WhatsApp".

## Verificado e correto (não mexer)

- **Links internos**: todos existem (HTTP 200); nenhum `href="#"` morto fora os 12 botões da home sem JS; wa.me, Instagram e "Ver no mapa" corretos.
- **Dados de contato**: endereço 610, telefones 6274 e 2473, CEP 31360-040, CNPJ, "desde 2009" consistentes; zero ocorrências de "810" ou "8274" nas páginas auditadas.
- **Entrega**: grátis em Santa Terezinha a partir de R$ 10, até 30 min, seg–sáb 9h–12:30 e 17h–20h, consistentes; **15 bairros idênticos** em bairros.html, `BAIRROS_ENTREGA`, modal da home e JSON-LD.
- **Filtro**: contagens conferidas (105/41/4/16/20/24); carrossel, marquee, modal, menu mobile, favoritar, quantidade e "carregar mais" funcionam.
- **Controlados**: dupla trava forçando retirada (UI + submit); checkout padrão Entrega + `?receber=` persistido; "Rastrear" abre WhatsApp; avisos de tarja em 3 lugares.
- **Dados**: 105 produtos (41/4/16/20/24), 78 sem preço, 42 com imagem genérica, 0 tarja preta, 0 SKU/nome duplicado, 0 preço absurdo, **0 de 64 imagens referenciadas quebradas** (HEAD 200 em todas); `estoque-data.js` confirmado sem uso (nenhuma página o carrega, `script.js` nunca usa `DROGAG_ESTOQUE`).
- **PWA/SEO em construção**: `robots.txt` `Disallow: /` + `noindex` corretos; busca `site:` sem resultados (nada indexado); `sw.js` v15 network-first com `offline.html` funcional; manifest válido, ícones existem; `404.html` servido ao vivo pelo GitHub Pages.
- **Formulários que funcionam**: contato envia de verdade via WhatsApp com protocolo; checkout monta o pedido com protocolo; botões de impressão funcionam.
- **Fotos**: 0 imagens quebradas em fotos.html (129/129 existem), todas com `alt`; amostra visual sem marca de outra farmácia.
- **Código**: zero `console.log` em `script.js`; guards contra listener duplicado funcionam; grade mobile 2 colunas, faixa de benefícios oculta no PC, hero compactado confirmados no código.
- **Já corrigido hoje e verificado**: foto da receita, "Retire no balcão" em destaque, faixa de benefícios unificada no PC, checkout com padrão Entrega e `?receber=`, "Rastrear" via WhatsApp, filtro com contagens e aviso de controlados, 22 fotos reais aplicadas, `CONTINUAR.md` existe na raiz.

## Lista priorizada — o que corrigir primeiro

1. **[CRÍTICO] Higienizar ou remover `estoque-data.js` do repo público** (C2) — tirar `preco_custo` e os 3 tarja preta antes de qualquer outra coisa; corrigir o passo 1 do `CONTINUAR.md` para não mandar ligar o arquivo como está; resolver qual preço vale (catálogo vs estoque, 27/27 divergentes).
2. **[CRÍTICO] Corrigir busca e filtro para enxergar os 105 produtos** (C1) — filtrar/buscar sobre os dados, não só sobre os 24 cards do DOM.
3. **[CRÍTICO] Decidir e registrar o pagamento** (C3) — tirar "Pix/link de pagamento" do checkout, da mensagem do pedido e do JSON-LD até o link existir de verdade.
4. **[CRÍTICO] Não apagar o carrinho antes da confirmação de envio** (C4) — só limpar depois que o cliente confirmar que enviou, ou manter a lista salva.
5. **[CRÍTICO] Corrigir o elenco do Farmácia Popular** (C5) — conferir com a lista oficial atual (41 itens) e dizer que é só retirada presencial.
6. **[CRÍTICO] Corrigir a geo do JSON-LD para o nº 610** (C6) — nas 6 páginas.
7. **[CRÍTICO] Trocar "tarja preta" por "tarja vermelha C1"** (C7) — em perguntas.html, como-funciona.html e REGRAS-E-SCRIPTS.md §2 (que precisa de revisão completa de tarja/lei com o RT).
8. **[ALTO] Unificar as versões `?v=` em todas as páginas** (A13) — levar styles/script/produtos-data para v20261206l em todas as páginas, e subir o sw.js.
9. **[ALTO] Corrigir os grids inline de lojas.html e contato.html no mobile** (A14) — 1 coluna em 360px.
10. **[ALTO] Revisar a política de privacidade** (A16) — listar os dados que o site coleta de fato, corrigir as contradições, nomear o Encarregado/DPO.
11. **[ALTO] Resolver a pendência do conferir-tarja com o RT** (A19) — os 11 produtos tarja vermelha suspeitos desde outubro — e corrigir o FAQ (A25).
12. **[ALTO] Decidir o destino das páginas internas** (A15, A24) — tirar como-funciona, relatorio, guia-dmaster, checklist e conferir-tarja do site público (ou assumir o conteúdo), e tirar o código `drogag` dos documentos.
13. **[ALTO] Regenerar fotos.html e atualizar os documentos** (A20, A22) — rodar o regenerador após as 22 fotos, remover os 88 itens fora do catálogo, e atualizar os números (42 placeholders, 63 fotos, 21 páginas, versões atuais).
14. **[ALTO] Estender a unificação do PC às demais páginas** (A4) — top-bar com entrega e "Enviar receita" no menu de produtos/produto/favoritos/etc., e unificar os rodapés (A5).
15. **[MÉDIO] Verificar o mínimo de R$ 10 e a validação de horário no checkout** (A9, M21) — não prometer entrega grátis abaixo do mínimo nem 30 min fora do horário.
16. **[MÉDIO] Confirmar com o Alan**: Ressaca entrega ou não (A10); parcelamento 3x (M9); estacionamento, endovenoso e curativos complexos (M3); funcionamento em feriados e "desde 2009" (B5, B7); se a Droga G é credenciada no Farmácia Popular (sem nº/selo na página); e qual tamanho ele quer para a tela de construção (ver correção ao histórico).
17. **[MÉDIO] Corrigir os erros de texto e links** (M6, A17, M7) — "cosmetic", "a condições", "Ver no mapa" → lojas.html, links duplicados.
18. **[BAIXO] Resíduos de CSS/acessibilidade** (B1, B2, B3) — textos abaixo de 12px restantes, alvos de toque <44px, aria-labels.

## Perguntas que só o Alan resolve

1. Pagamento é maquininha ou Pix/link? (C3)
2. Ressaca entrega ou não? (A10)
3. A Droga G é de fato credenciada no Farmácia Popular? Não há nº/selo na página. (C5)
4. Parcelamento em até 3x sem juros existe? (M9)
5. Há estacionamento? Aplicação endovenosa e curativos complexos são oferecidos? (M3)
6. A loja abre em feriados? (B7)
7. Os 11 produtos tarja vermelha suspeitos são venda livre? Só o RT resolve. (A19, A25)
8. `como-funciona.html` sai do site público? (A15)
9. Qual preço vale: catálogo ou estoque-data.js? (C2)
10. Qual tamanho ele quer para a tela de construção? (correção ao histórico)
