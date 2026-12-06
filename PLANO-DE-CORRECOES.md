# PLANO DE CORREÇÕES — Droga G

Última atualização: 2026-12-06.
Fonte: `AUDITORIA-COMPLETA.md` (84 achados: 7 críticos, 25 altos, 40 médios, 12 baixos).
Status: nenhum item desta lista foi corrigido ainda. Site segue em construção (não liberar).

## Como usar

- Ordem obrigatória: Fase 0 → Fase 1 → Fase 2 → Fase 3.
- Antes de editar: `git pull` na pasta `C:\Users\Alan Costa\Desktop\farmacia-droga-g`.
- Um commit por achado ou grupo coeso; mensagem começando pelo ID (ex.: `C1: busca e filtro sobre os 105 produtos`).
- Ao mudar HTML/CSS/JS: subir o `?v=` nos links e a `VERSAO` do `sw.js`.
- Marcar `[x]` só depois de testar; anotar o commit ao lado do item.
- Dúvida de regra de negócio: parar e perguntar (Fase 0), nunca inventar.

---

## Fase 0 — Decisões do Alan/RT (bloqueiam os itens indicados)

- [ ] **D1. Pagamento**: maquininha (regra atual) ou Pix/link? Bloqueia C3.
- [ ] **D2. Ressaca**: entrega ou não? Bloqueia A10.
- [ ] **D3. Farmácia Popular**: a Droga G é credenciada? Bloqueia C5/A12.
- [ ] **D4. Parcelamento em até 3x sem juros**: existe? Bloqueia M9.
- [ ] **D5. Serviços**: há estacionamento? Aplicação endovenosa e curativos complexos são oferecidos? Bloqueia M3.
- [ ] **D6. Feriados e "desde 2009"**: abre em feriados? A data procede? Bloqueia B5/B7.
- [ ] **D7. Tarja vermelha**: os 11 produtos suspeitos (Paracetamol, AAS, Dipirona, Ibuprofeno, Loratadina etc.) são venda livre? Só o RT resolve. Bloqueia A19/A25.
- [ ] **D8. Páginas internas**: `como-funciona.html` sai do site público? Definir destino de `relatorio`, `guia-dmaster`, `checklist-7-dias`, `conferir-tarja`. Bloqueia A15/A24.
- [ ] **D9. Preço**: vale o catálogo (`produtos-data.js`) ou o `estoque-data.js`? Quais dos 27 preços estão certos? Bloqueia C2/A3.
- [ ] **D10. Tela de construção**: manter 480px/36px/22px ou voltar aos 560px/48px/28px? Bloqueia a correção ao histórico.

---

## Fase 1 — Críticos

### C2. Higienizar ou remover `estoque-data.js` do repo público (PRIMEIRO)

- [ ] Remover do arquivo: `preco_custo` (30 itens) e os 3 tarja preta (BROMAZEPAM 6MG, LORAZEPAM 2MG, TRAMADOL 50MG).
- [ ] Manter só `sku`, `nome` e disponibilidade (`estoque` numérico ou booleano) — sem custo, sem preço divergente.
- [ ] Alternativa: apagar o arquivo do repo (o histórico do git continua público — avaliar).
- [ ] Corrigir `CONTINUAR.md` passo 1: não mandar ligar o arquivo como está.
- [ ] Corrigir a nota falsa de "margem ~60%" e a citação errada da Lei 11.343/2006.
- [ ] Depois de D9: unificar a fonte de preço (catálogo x estoque, hoje 27/27 divergentes).
- Critério de pronto: `git grep -i "preco_custo"` vazio e nenhum tarja preta no arquivo público.

### C1. Busca e filtro sobre os 105 produtos (não só os 24 do DOM)

- [ ] `script.js`: `renderCatalogoDinamico()` / `filtrarCardsCombinado()` devem filtrar sobre `DROGAG_PRODUTOS` e renderizar o resultado, não percorrer só os cards já no DOM (hoje `slice(0, 24)` + `CATALOGO_PAGINA = 24`).
- [ ] Contador "Mostrando X de Y" deve refletir o filtro (hoje mostra 24 de 105 com filtro zerado).
- [ ] Controlados: garantir que os 4 aparecem (falta a Sertralina, índice 47).
- [ ] `?busca=` e `?categoria=` devem funcionar para o catálogo inteiro.
- [ ] Testar: `omeprazol`, `glifage`, `sertralina`, `amoxicilina`, `vitamina d3`, categoria Vitaminas (20), Controlados (4), Dermocosméticos (24).
- Critério de pronto: todos os testes acima retornam os produtos certos sem "Nenhum produto encontrado" falso.

### C4. Não apagar o carrinho antes do pedido existir

- [ ] Remover `saveCart([])` do clique que abre o WhatsApp.
- [ ] Limpar a lista somente após confirmação explícita ("Já enviei o pedido") ou enquanto a mensagem não existir, manter salva.
- [ ] Trocar o toast "Pedido enviado!" por texto honesto ("Pedido aberto no WhatsApp — confirme o envio").
- Critério de pronto: fechar a aba sem enviar não apaga a lista; o toast não afirma envio.

### C3. Tirar Pix/link de pagamento do site (até D1)

- [ ] `carrinho.html:261`: remover "Pix ou o link de pagamento".
- [ ] `script.js` (`msgPedido` e toast "pague pelo WhatsApp"): mesma correção.
- [ ] JSON-LD `paymentAccepted` nas 6 páginas: remover "Pix" e "Link de pagamento" (deixar só cartão/dinheiro/maquininha).
- Critério de pronto (se D1 = maquininha): `git grep -i "pix\|link de pagamento"` só encontra menções históricas em docs, não no site.

### C6. Geo do JSON-LD para o nº 610 (6 páginas)

- [ ] `lojas.html:61-64` e blocos idênticos em `contato`, `perguntas`, `servicos`, `sobre`, `privacidade`: lat `-19.86977`, lon `-44.00644`.
- Critério de pronto: as 6 páginas com o geo novo e nenhuma com `-19.8707202`/`-44.0083552`.

### C7. "Tarja preta" → "tarja vermelha C1" onde for o caso

- [ ] `perguntas.html:221`: trocar o texto.
- [ ] `como-funciona.html:112`: trocar o texto.
- [ ] `REGRAS-E-SCRIPTS.md §2`: corrigir (revisão completa de tarja/lei com o RT — ver A18).
- Critério de pronto: "tarja preta" só aparece onde realmente significa tarja preta (hoje o catálogo tem 0).

### C5. Atualizar o Farmácia Popular para a lista oficial (41 itens)

- [ ] Adicionar insulina NPH.
- [ ] Incluir o bloco Rinite completo (3 itens) e mover budesonida para ele.
- [ ] Adicionar beclometasona 50mcg, salbutamol 5mg, valerato+enantato e levodopa+benserazida.
- [ ] Corrigir o bloco da dapagliflozina.
- [ ] Dizer na página que é **só retirada presencial** e ajustar o CTA "Envie Sua Receita" (não sugerir resolução online).
- [ ] Confirmar credenciamento (D3) antes de publicar.
- Critério de pronto: 41 itens conforme Portarias 6.613/2025 e 12.091/2026 + aviso de retirada presencial.

---

## Fase 2 — Altos

### Versões e cache

- [ ] **A13**: unificar `?v=` em todas as páginas (hoje: index em `v20261206l`; favoritos/bairros/farmacia-popular/produto em `v20261023c`; perguntas sem versão; utilitárias em `v20261023c`; `construcao.js` sem versão em 4 páginas). Subir `sw.js` (hoje `drogag-v15`).
- [ ] **A22**: atualizar números nos docs e páginas: 42 placeholders (não 64), 63 com foto de banco (não 41), 21 páginas `.html` (não 14), versões atuais, e tirar "Não falta mais nada no site" do `relatorio.html`.
- [ ] **A37/M23/M37**: `sitemap.xml` — incluir `produto.html`, remover `fotos.html`, atualizar `lastmod`.

### Layout e navegação

- [ ] **A14**: `lojas.html:179` e `contato.html:290` — grids inline `1fr 1fr` viram 1 coluna no mobile (360px); `contato.html` `.contact-form` padding 40px → menor no mobile.
- [ ] **A4**: estender a unificação do PC às demais páginas (top-bar entrega/telefone + "Enviar receita" no menu).
- [ ] **A5**: unificar rodapés; WhatsApp da home clicável (`index.html:519`); número e link no rodapé de produtos/produto.
- [ ] **A17**: "Ver no mapa" de `perguntas.html:198` → `lojas.html`.
- [ ] **A6**: exibir horário da loja no site (confirmar antes — D6).
- [ ] **A7**: atalhos de categoria na home (`.section-categories`/`.category-chip`).

### Conteúdo e privacidade

- [ ] **A16**: reescrever `privacidade.html` §2/§4/§5: formulário de contato, newsletter, terceiros (Google Fonts, Font Awesome, Maps, WhatsApp/Meta), remover contradições, nomear Encarregado/DPO e e-mail LGPD, atualizar data.
- [ ] **A15/A24**: remover/privar as páginas internas do site público (D8) e tirar o código `drogag` de `PLANO-DE-LANCAMENTO.md` e dos docs; conferir `noindex` forte nas 4.
- [ ] **A18**: corrigir `REGRAS-E-SCRIPTS.md §2` (antibióticos com retenção, C1 ≠ tarja preta, RDC 44/2009 + Portaria 344/98, texto do aviso atual).
- [ ] **A19**: resolver com o RT os 11 tarja vermelha suspeitos (`conferir-tarja.html`); corrigir typos DIPIONA, crases literais, navegação/impressão e `meta description`.
- [ ] **A21**: corrigir `PLANO-DE-LANCAMENTO.md §7` e `PRECAISAO-DO-SITE.md §10` para a lista de 15 bairros (sem "raio de 4 km", sem Ressaca enquanto D2 não decidir).
- [ ] **A23**: `guia-dmaster.html` — tirar preços inventados (dipirona R$ 4,99 / 3 por R$ 12), SKU inexistente, "Receita Federal" → ANVISA (RDC 96/2008), typos, contradição do export de clientes com o checklist.
- [ ] **A25**: corrigir o FAQ "tarja vermelha: venda livre, mas precisa de receita" após D7.

### Fotos e produto

- [ ] **A20**: rodar o regenerador de `fotos.html` após as 22 fotos novas; remover os 88 itens fora do catálogo; corrigir alts truncados/duplicados; decidir se a página continua pública.
- [ ] **A3/M20**: decidir exibição de preço (D9); hoje `applyProductDataToCards` apaga o rótulo e esconde em todos os ramos — código morto. Conferir Paracetamol 750mg R$ 3,50 vs 500mg R$ 5,50 no Dmaster.
- [ ] **A1**: conteúdo mínimo sem JS em `produtos.html` e `produto.html` (noscript/meta/canonical estáticos); remover 12 botões `href="#"` falsos da home.
- [ ] **A2**: botões +/− de "Você também pode gostar" não devem navegar; adicionar favoritar e `data-category` nos relacionados.

### Checkout

- [ ] **A8**: "Limpar lista" com confirmação e re-sincronizar o modo de entrega (destravar rádio após remover controlado).
- [ ] **A9**: calcular total e exigir mínimo de R$ 10 para entrega grátis; não prometer grátis abaixo disso.
- [ ] **A10/A11**: decidir Ressaca (D2); normalizar acentos em `bairroEntregue()` e validar por igualdade, não substring ("a" passa hoje).
- [ ] **A12**: Farmácia Popular só retirada presencial (ver C5).
- [ ] **M21**: validar horário de entrega no checkout (seg–sáb 9h–12:30 e 17h–20h) em vez de aceitar 24/7 prometendo 30 min.

---

## Fase 3 — Médios e baixos

### Formulários e checkout

- [ ] **M5**: consentimento LGPD + link da política no formulário de contato; validação de telefone.
- [ ] **M10/M12/M13**: validar nome/telefone; `required` real nos campos com "*"; impedir "dinheiro na retirada" com Entrega.
- [ ] **M14**: protocolo com ano e segundos (`DG-AAAAMMDD-HHMMSS`) para não colidir.
- [ ] **M15**: `form.reset()` deve respeitar `droga_g_receber`.
- [ ] **M11**: esconder formulário de checkout com carrinho vazio.
- [ ] **M19**: atualizar frase do Bolsa Família; informar validade da receita (180/365 dias).

### Textos e links

- [ ] **M1**: telefones/WhatsApp do corpo viram `tel:`/`wa.me` (lojas, contato, perguntas).
- [ ] **M2**: "Agende seu horário" com meio real de agendamento.
- [ ] **M3**: confirmar serviços (D5) antes de anunciar.
- [ ] **M4**: remover `priceRange: "$$"` inventado do JSON-LD.
- [ ] **M6**: "cosmetic" → "cosméticos", "a condições" → "as condições", resposta sobre taxa de entrega.
- [ ] **M7**: "Central de Ajuda" e "Fale Conosco" duplicados; menu sem "Onde entregamos" em lojas.
- [ ] **M8**: sobre.html — "Lojas" no singular, sem prometer promoções inexistentes, RT/CRF.
- [ ] **M9**: confirmar parcelamento 3x (D4) ou remover de contato.html.
- [ ] **M16**: botão "Adicionar à lista" em favoritos; remover contador morto.
- [ ] **M17/M18**: JS não deve trocar `<ul>` por `<span>`; texto "lista pode não estar completa" x checkout.
- [ ] **M24**: atualizar `checklist-7-dias.html` (42 placeholders; sem link de pagamento; incluir estoque higienizado, "preço sob consulta", teste com controlado, privar internas).
- [ ] **M25**: `offline.html` — não prometer WhatsApp sem internet; citar os dois telefones; sem "mostrar os preços"; `meta description`.
- [ ] **M26/M27/M28/M29**: título do catálogo com filtro ativo; busca por categoria/marca/princípio ativo; não apagar `?categoria=` ao limpar busca; sincronizar badge do carrinho.
- [ ] **M30/M31/M32/M33/M34**: lastro em "Destaques/Mais Procurados"; página do produto mais completa; prazo por distância no modal; pista de rolagem no mobile; reduzir repetição de entrega/retirada na home.
- [ ] **M35**: tirar o código `drogag` do texto claro (ver A24).
- [ ] **M36/M38/M39**: limpar CSS duplicado/morto, JS morto, imagens órfãs (12 na raiz de `img/`, 4 byte-idênticas ao placeholder).
- [ ] **M40**: manifest (atalho WhatsApp → wa.me), fallback de imagem do SW, intervalo do analytics em `construcao-inject.js`.

### Acessibilidade e SEO

- [ ] **B1**: textos < 12px restantes (`.beneficio-item span`, tab bar, `.tab-badge`, `.produto-categoria`, `.icon-badge`).
- [ ] **B2**: alvos de toque < 44px (setas, bolinhas, +/−, filtros).
- [ ] **B3**: `aria-label` nos favoritos, `aria-expanded` do menu, "Voltar ao topo" acessível por teclado.
- [ ] **B4**: `rel="noopener"` nos links externos (Instagram, "Envie sua receita").
- [ ] **B5**: confirmar "domingo sob consulta" e "desde 2009" (D6).
- [ ] **B6**: remover handlers mortos (`.category-chip`, `.header-cep`, `.newsletter-form`, `.categoria-round`).
- [ ] **B7**: divergências menores de rodapé/lojas/perguntas/contato/feriados.
- [ ] **B8**: alts truncados/duplicados em fotos.html (junto com A20).
- [ ] **B9/B12**: `noindex` forte + `meta description` em 404, offline e conferir-tarja.
- [ ] **B10**: erros nos docs (CRF/ANVISA, Telegram, "raio de 4 km", "link de pagamento").
- [ ] **B11**: JSON-LD específico por página (ex.: FAQPage em perguntas) em vez do mesmo bloco em 6 páginas.

---

## Processo de trabalho

1. `git pull` antes de cada sessão.
2. Corrigir em lotes pequenos por ID; commit citando o ID; push após teste.
3. A cada lote de HTML/CSS/JS: subir `?v=` (ex.: `v20261206m`) e `VERSAO` do `sw.js`.
4. Testar no navegador: busca/filtro (C1), checkout com controlado (retirada forçada), bairro fora da lista, carrinho vazio, envio de pedido.
5. Ao terminar cada fase: atualizar `CONTINUAR.md`, `relatorio.html` e este arquivo (marcar `[x]` + commit).

## Definition of done (antes de liberar o site)

- [ ] Os 7 críticos fechados.
- [ ] `git grep -i "preco_custo"` vazio; `estoque-data.js` higienizado.
- [ ] Busca encontra qualquer um dos 105 produtos; contadores corretos.
- [ ] Nenhuma menção a Pix/link de pagamento no site e no JSON-LD (se D1 = maquininha).
- [ ] Geo do JSON-LD = 610 em todas as páginas.
- [ ] "Tarja preta" só onde for verdade; RT validou a classificação.
- [ ] Farmácia Popular com 41 itens e aviso de retirada presencial.
- [ ] Versões `?v=` iguais e `sw.js` atualizado em todas as páginas.
- [ ] Páginas internas fora do público (ou decisão registrada).
- [ ] Privacidade reflete os dados realmente coletados e tem DPO.
- [ ] Documentos (PLANO, PRECAISAO, REGRAS, CONTINUAR) consistentes com o código.
