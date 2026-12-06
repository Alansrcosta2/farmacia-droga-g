const createToastContainer = () => {
  if (!document.querySelector('.toast-container')) {
    const container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  return document.querySelector('.toast-container');
};

const showToast = (message, type = 'success', action = null) => {
  const container = createToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? 'check-circle' : 'info-circle';
  // 'action' = { texto, href }: cria um botao dentro do aviso.
  // Sem isso, o cliente adicionava o produto e ficava sem caminho para o carrinho.
  toast.innerHTML = `<i class="fas fa-${icon}"></i><span>${message}</span>` +
    (action ? `<a class="toast-acao" href="${action.href}">${action.texto}</a>` : '');
  container.appendChild(toast);

  // Limite de 3 ao mesmo tempo: se o cliente ficar tocando em botoes,
  // os avisos antigos somem em vez de empilhar e cobrir a tela.
  while (container.children.length > 3) container.firstChild.remove();

  const fechar = () => {
    if (!toast.isConnected) return;
    toast.classList.add('saindo');
    setTimeout(() => toast.remove(), 280);
  };
  toast.__fechar = fechar;
  setTimeout(fechar, action ? 6500 : 3400);
};


/* Como o cliente quer receber (entrega ou retirada): vem do link
   ?receber=entrega / ?receber=retirada e fica salvo para o checkout. */
try {
  const modoReceber = new URLSearchParams(window.location.search).get('receber');
  if (modoReceber === 'retirada' || modoReceber === 'entrega') localStorage.setItem('droga_g_receber', modoReceber);
} catch (e) {}

const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navBar = document.querySelector('.nav-bar');
const menuOverlay = document.querySelector('.menu-overlay');
const navBarClose = document.querySelector('.nav-bar-close');
const body = document.body;

if (mobileMenuBtn && navBar && menuOverlay) {
  const toggleMenu = () => {
    navBar.classList.toggle('active');
    menuOverlay.classList.toggle('active');
    if (navBar.classList.contains('active')) {
      mobileMenuBtn.style.visibility = 'hidden';
      body.style.overflow = 'hidden';
    } else {
      mobileMenuBtn.style.visibility = '';
      body.style.overflow = '';
    }
  };
  mobileMenuBtn.addEventListener('click', toggleMenu);
  menuOverlay.addEventListener('click', toggleMenu);
  if (navBarClose) navBarClose.addEventListener('click', toggleMenu);
  navBar.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (navBar.classList.contains('active')) toggleMenu();
    });
  });
}

const searchInput = document.querySelector('.search-input');
const searchBtn = document.querySelector('.search-btn');

let buscaInicial = '';

const normalizarTexto = (s) => (s == null ? '' : String(s))
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '');

const categoriaAtiva = () => {
  const btn = document.querySelector('.products-filter-btn.active');
  return btn ? (btn.getAttribute('data-filter-category') || 'all') : 'all';
};

const filtrarCardsCombinado = () => {
  const termo = normalizarTexto((searchInput && searchInput.value || '').trim().replaceAll('_', ' '));
  const categoria = categoriaAtiva();
  let foundCount = 0;
  document.querySelectorAll('.product-card').forEach(card => {
    const nameEl = card.querySelector('.product-name');
    const productName = normalizarTexto(nameEl ? nameEl.textContent : '');
    const nomeSku = normalizarTexto((card.getAttribute('data-sku') || '').replaceAll('_', ' '));
    const correspondeBusca = !termo || productName.includes(termo) || nomeSku.includes(termo);
    const cardCategories = (card.getAttribute('data-category') || '').toLowerCase();
    const correspondeCategoria = categoria === 'all' || cardCategories.includes(categoria);
    if (correspondeBusca && correspondeCategoria) {
      card.style.display = '';
      card.classList.add('animate-on-scroll');
      foundCount++;
    } else {
      card.style.display = 'none';
    }
  });
  return foundCount;
};

const performSearch = () => {
  if (!searchInput) return;
  const searchTerm = searchInput.value.trim();
  const naPaginaProdutos = /produtos\.html$/.test(location.pathname);
  const temGrid = document.querySelector('.product-grid');
  if (!naPaginaProdutos || !temGrid) {
    window.location.href = 'produtos.html?busca=' + encodeURIComponent(searchTerm);
    return;
  }
  if (!searchTerm) {
    filtrarCardsCombinado();
    if (/produtos\.html$/.test(location.pathname)) history.replaceState({}, '', 'produtos.html');
    return;
  }
  const foundCount = filtrarCardsCombinado();
  if (foundCount > 0) showToast(`${foundCount} produto(s) encontrado(s)!`, 'success');
  else showToast('Nenhum produto encontrado. Fale no WhatsApp que buscamos pra você!', 'info');
};

if (searchBtn && searchInput) {
  searchBtn.addEventListener('click', performSearch);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); performSearch(); }
  });
}

const filterButtons = document.querySelectorAll('.products-filter-btn');

const applyCategoryFilter = () => {
  filtrarCardsCombinado();
  /* Aviso dos controlados + quantidade em cada botao do filtro.
     A contagem vem dos dados (DROGAG_PRODUTOS), nao dos cards da
     pagina, porque o catalogo carrega em paginas de 24. */
  const avisoControlados = document.querySelector('[data-aviso-controlados]');
  if (avisoControlados) avisoControlados.hidden = categoriaAtiva() !== 'controlados';
  try {
    const dados = window.DROGAG_PRODUTOS || [];
    filterButtons.forEach(b => {
      const cat = b.getAttribute('data-filter-category');
      const n = cat === 'all' ? dados.length : dados.filter(p => p.categoria === cat).length;
      if (n > 0 && !b.textContent.includes('(')) b.textContent = b.textContent.trim() + ' (' + n + ')';
    });
  } catch (e) {}
  const grid = document.querySelector('.products-main .product-grid') || document.querySelector('.product-grid');
  if (grid) {
    const topo = grid.getBoundingClientRect().top + window.pageYOffset - 110;
    if (window.pageYOffset > topo) window.scrollTo({ top: Math.max(topo, 0), behavior: 'smooth' });
  }
};

if (filterButtons.length) {
  filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const category = btn.getAttribute('data-filter-category');
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyCategoryFilter();
    });
  });
  const params = new URLSearchParams(window.location.search);
  buscaInicial = (params.get('busca') || '').trim();
  const initialCategory = params.get('categoria');
  if (initialCategory) {
    const targetBtn = Array.from(filterButtons).find(b => b.getAttribute('data-filter-category') === initialCategory);
    if (targetBtn) {
      filterButtons.forEach(b => b.classList.remove('active'));
      targetBtn.classList.add('active');
      applyCategoryFilter();
    }
  }
  /* Mostra as quantidades nos botoes do filtro ja no carregamento,
     mesmo sem ninguem clicar (applyCategoryFilter so roda no clique
     ou com ?categoria= na URL). */
  applyCategoryFilter();
}

const homeCategoryChips = document.querySelectorAll('.section-categories .category-chip[data-target-category]');
if (homeCategoryChips.length) {
  homeCategoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const target = chip.getAttribute('data-target-category');
      window.location.href = target ? `produtos.html?categoria=${encodeURIComponent(target)}` : 'produtos.html';
    });
  });
}

const CART_STORAGE_KEY = 'droga_g_cart';
const FAVORITES_STORAGE_KEY = 'droga_g_favorites';

const loadCart = () => { try { return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || []; } catch { return []; } };
const saveCart = (cart) => { try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)); } catch {} };
const loadFavorites = () => { try { return JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY)) || []; } catch { return []; } };
const saveFavorites = (f) => { try { localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(f)); } catch {} };

/* --- CARRINHO / LISTA DE PEDIDO ---
   O site nao mostra preco, entao o carrinho e uma lista do que a pessoa
   quer. O pedido so vira compra depois que a loja confirma valor,
   estoque e prazo no WhatsApp. */
const CONTROLADOS_REQUEREM_LOJA = (p) => !!(p && p.tarja === 'tarja_vermelha_c1');

/* Foto do produto a partir do SKU, usando o catalogo. O item do carrinho
   guarda a imagem, mas os carrinhos salvos antes dessa mudanca nao tem
   foto nenhuma — por isso se busca no catalogo tambem. Sem isso o cliente
   veria a linha sem imagem ate mexer no item. */
const CATALOGO_POR_SKU = (() => {
  const mapa = {};
  (typeof window !== 'undefined' && Array.isArray(window.DROGAG_PRODUTOS) ? window.DROGAG_PRODUTOS : [])
    .forEach(p => { if (p && p.sku) mapa[p.sku] = p; });
  return mapa;
})();
const imagemDoSku = (sku) => (CATALOGO_POR_SKU[sku] && CATALOGO_POR_SKU[sku].imagem) || '';

const addToCart = (produto, quantidade) => {
  if (!produto || !produto.sku) return;
  const qtd = Math.max(1, Math.min(99, parseInt(quantidade, 10) || 1));
  const cart = loadCart();
  const mesmo = cart.find(i => i.sku === produto.sku);
  if (mesmo) mesmo.quantidade = (mesmo.quantidade || 1) + qtd;
  else cart.push({
    sku: produto.sku,
    nome: produto.nome,
    imagem: produto.imagem || imagemDoSku(produto.sku),
    quantidade: qtd,
    controlado: CONTROLADOS_REQUEREM_LOJA(produto)
  });
  saveCart(cart);
  updateCartBadge();
  showToast(produto.nome + ' adicionado à lista.', 'success',
            { texto: 'Ver carrinho', href: 'carrinho.html' });
};

const cartTemControlado = () => loadCart().some(i => i.controlado);

const updateCartBadge = () => {
  const badges = document.querySelectorAll('[data-cart-count]');
  if (!badges.length) return;
  const n = loadCart().reduce((soma, item) => soma + (parseInt(item.quantidade, 10) || 1), 0);
  badges.forEach(b => {
    b.textContent = n;
    b.style.display = n ? '' : 'none';
  });
};
const updateFavoritesBadge = () => {
  const badges = document.querySelectorAll('[data-favorites-count]');
  if (!badges.length) return;
  badges.forEach(b => b.textContent = loadFavorites().length);
};

updateCartBadge();
updateFavoritesBadge();

const toggleFavoriteForProduct = (product) => {
  const favorites = loadFavorites();
  // compara por SKU (unico e estavel). So usa o nome como reserva quando nao ha SKU.
  const index = product.sku
    ? favorites.findIndex(f => f.sku === product.sku)
    : favorites.findIndex(f => !f.sku && f.name === product.name);
  if (index >= 0) { favorites.splice(index, 1); showToast('Removido dos favoritos.', 'info'); }
  else { favorites.push(product); showToast('Adicionado aos favoritos!', 'success'); }
  saveFavorites(favorites);
  updateFavoritesBadge();
};

document.querySelectorAll('.product-card').forEach(card => {
  const favoriteBtn = card.querySelector('.favorite-btn');
  if (!favoriteBtn) return;
  const skuCard = (card.getAttribute('data-sku') || '').trim();
  const nomeSalvo = () => {
    const nameEl = card.querySelector('.product-name');
    return nameEl ? nameEl.textContent.trim() : 'Produto';
  };
  if (skuCard && loadFavorites().some(f => f.sku === skuCard)) favoriteBtn.classList.add('favorited');
  favoriteBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavoriteForProduct({ sku: skuCard, name: nomeSalvo() });
    favoriteBtn.classList.toggle('favorited');
  });
});

document.querySelectorAll('[data-favorites-button]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = 'favoritos.html';
  });
});

const produtosData = Array.isArray(window.DROGAG_PRODUTOS) ? window.DROGAG_PRODUTOS : [];
const produtosPorSku = {};
produtosData.forEach((p) => { if (p && p.sku) produtosPorSku[p.sku.trim()] = p; });

const applyProductDataToCards = () => {
  document.querySelectorAll('.product-card[data-sku]').forEach((card) => {
    const sku = (card.getAttribute('data-sku') || '').trim();
    const data = produtosPorSku[sku];
    if (!data) return;
    const nameEl = card.querySelector('.product-name');
    const priceEl = card.querySelector('.product-price');
    const oldPriceEl = card.querySelector('.product-price-old');
    const installmentEl = card.querySelector('.product-installment');
    const imgPlaceholder = card.querySelector('.product-image-placeholder');
    if (nameEl && data.nome) nameEl.textContent = data.nome.trim();
    if (priceEl) priceEl.textContent = '';
    if (oldPriceEl) oldPriceEl.textContent = '';
    if (installmentEl) installmentEl.textContent = '';
    if (imgPlaceholder && data.imagem) {
      const probe = new Image();
      probe.onload = () => {
        imgPlaceholder.innerHTML = `<img src="${data.imagem}" alt="${(data.nome || '').trim()}" loading="lazy">`;
};


      probe.src = data.imagem;
    }
    if (data.categoria && !card.getAttribute('data-category')) {
      card.setAttribute('data-category', data.categoria);
    }
    // badge de tarja (oculto ate o dono revisar com a farmacia)
  });

  document.querySelectorAll('.product-card').forEach((card) => {
    const sku = (card.getAttribute('data-sku') || '').trim();
    const data = produtosPorSku[sku];
    const priceWrap = card.querySelector('.product-price-wrapper');
    const btn = card.querySelector('.btn');
    // usa o nome do DADOS, nao o texto do card (que comeca como "Carregando...")
    const nome = (data && data.nome ? data.nome : (card.querySelector('.product-name') || {}).textContent || 'produto').trim();

    if (data && typeof data.preco === 'number') {
      if (priceWrap) priceWrap.style.display = 'none';
    } else {
      if (priceWrap) priceWrap.style.display = 'none';
    }
    if (btn) {
      /* Card do catalogo ja nasce com [data-add-carrinho] e ja tem
         handler em ligarCardsCatalogo. Se esta funcao registrasse
         outro clique aqui, o botao teria DOIS acoes: uma clicada
         somaria a quantidade escolhida + 1. Por isso, card dinamico
         e pulado e treated so aqui mesmo quando vem do HTML fixo
         (cards da home), que ainda usa o botao antigo do WhatsApp. */
      /* Guarda contra clique duplo. Vale para os cards do catalogo
         (data-add-carrinho) E para os de "voce tambem pode gostar"
         (data-add-rel): antes so o primeiro era coberto, o segundo
         recebia um listener a mais e o cliente ganhava sempre 1
         unidade a mais do que tinha escolhido. */
      const jaTemHandler = btn.hasAttribute('data-add-carrinho') ||
        btn.hasAttribute('data-add-rel');
      if (jaTemHandler) return;

      // card fixo (home): ganha o - N + antes do botao
      if (!card.querySelector('.qtd-seletor-card')) {
        const seletor = document.createElement('div');
        seletor.className = 'qtd-seletor qtd-seletor-card';
        seletor.innerHTML =
          '<button type="button" class="qtd-btn" data-qtd="-1" aria-label="Diminuir quantidade">&minus;</button>' +
          '<input type="number" class="qtd-input" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantidade">' +
          '<button type="button" class="qtd-btn" data-qtd="1" aria-label="Aumentar quantidade">+</button>';
        btn.parentNode.insertBefore(seletor, btn);
      }
      // botao vira "adicionar a lista". O pedido so fecha pelo WhatsApp,
      // na pagina do carrinho, onde o cliente preenche os dados.
      btn.setAttribute('data-add-lista', '1');
      btn.textContent = 'Adicionar à lista';
      btn.href = 'carrinho.html';
      btn.removeAttribute('target');
      btn.removeAttribute('rel');
      btn.classList.remove('btn-whatsapp');
      if (data) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          addToCart({ sku: sku, nome: nome, tarja: data.tarja }, lerQtdDoCard(card));
          const caixa = card.querySelector('.qtd-input');
          if (caixa) caixa.value = '1';
        });
      }
    }
  });
};

/* --- SELETOR DE QUANTIDADE (UM SO LUGAR) ---
   Antes cada botao "+"/"-" era ligado separadamente em cada card.
   Isso quebrava: os cards novos do "carregar mais" e do "voce tambem
   pode gostar" naso tinham botao funcionando. Com um unico listener
   delegado, qualquer seletor novo passa a funcionar sozinho. */
const ligarQtdGeral = () => {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qtd]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const caixa = btn.parentElement && btn.parentElement.querySelector('.qtd-input');
    if (!caixa) return;
    const passo = Number(btn.getAttribute('data-qtd')) || 0;
    const atual = Math.max(1, Math.min(99, parseInt(caixa.value, 10) || 1));
    caixa.value = String(Math.max(1, Math.min(99, atual + passo)));
  });
};
ligarQtdGeral();

const lerQtdDoCard = (card) => {
  const caixa = card && card.querySelector('.qtd-input');
  return Math.max(1, Math.min(99, parseInt(caixa && caixa.value, 10) || 1));
};

/* --- GERA CARDS DINAMICOS DO ESTOQUE --- */
/* Catalogo em paginas de 24. Antes eram 105 cards de uma vez, o que
   deixava a pagina imensa e lenta no 4G do celular. */
const CATALOGO_PAGINA = 24;
let catalogoMostrados = CATALOGO_PAGINA;

const montarCardProduto = (p) => {
  const badgeHtml = '';
  return [
      '<div class="product-card" data-sku="' + p.sku + '" data-category="' + (p.categoria || '') + '">',
      '  <div class="product-image-placeholder"><img src="' + p.imagem + '" alt="' + p.nome + '" loading="lazy"></div>',
      '  ' + badgeHtml,
      '  <button class="favorite-btn" type="button" title="Favoritar"><i class="far fa-heart"></i></button>',
      '  <h3 class="product-name">' + p.nome + '</h3>',
      '  <span class="product-price" style="font-size:0.8rem;color:#666">Valor confirmado pela loja</span>',
      '  <div class="qtd-seletor qtd-seletor-card">',
      '    <button type="button" class="qtd-btn" data-qtd="-1" aria-label="Diminuir quantidade">&minus;</button>',
      '    <input type="number" class="qtd-input" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantidade">',
      '    <button type="button" class="qtd-btn" data-qtd="1" aria-label="Aumentar quantidade">+</button>',
      '  </div>',
      '  <button type="button" class="btn" data-add-carrinho="' + p.sku + '"><i class="fas fa-cart-plus"></i> Adicionar à lista</button>',
      '</div>'
  ].join('\n');
};

const ligarCardsCatalogo = (grid) => {
  const favSkus = loadFavorites().map(f => f.sku);
  grid.querySelectorAll('.product-card').forEach(card => {
    const sku = (card.getAttribute('data-sku') || '').trim();
    const btn = card.querySelector('.favorite-btn');
    if (!btn || btn._favInit) return;
    btn._favInit = true;
    if (sku && favSkus.includes(sku)) btn.classList.add('favorited');
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const nameEl = card.querySelector('.product-name');
      toggleFavoriteForProduct({ sku, name: nameEl ? nameEl.textContent.trim() : 'Produto' });
      btn.classList.toggle('favorited', loadFavorites().some(f => f.sku === sku));
    });
    // botao "adicionar a lista" dos cards do catalogo dinamico
    const addBtn = card.querySelector('[data-add-carrinho]');
    if (addBtn && !addBtn._addInit) {
      addBtn._addInit = true;
      addBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const p = produtosPorSku[sku];
        if (!p) { showToast('Produto não encontrado.', 'info'); return; }
        addToCart({ sku: p.sku, nome: p.nome, tarja: p.tarja }, lerQtdDoCard(card));
        const caixa = card.querySelector('.qtd-input');
        if (caixa) caixa.value = '1';
      });
    }
  });
};

const renderCatalogoDinamico = () => {
  const grid = document.querySelector('[data-catalogo-grid]');
  if (!grid || !produtosData.length) return;
  const mostrar = produtosData.slice(0, catalogoMostrados);
  grid.innerHTML = mostrar.map(montarCardProduto).join('');
  ligarCardsCatalogo(grid);

  const btnMais = document.querySelector('[data-carregar-mais]');
  const info = document.querySelector('[data-catalogo-total]');
  const restantes = produtosData.length - catalogoMostrados;
  if (btnMais) btnMais.hidden = restantes <= 0;
  if (info) {
    info.textContent = restantes > 0
      ? 'Mostrando ' + mostrar.length + ' de ' + produtosData.length + ' produtos'
      : 'Todos os ' + produtosData.length + ' produtos carregados';
  }
};

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-carregar-mais]');
  if (!btn) return;
  catalogoMostrados += CATALOGO_PAGINA;
  const y = window.scrollY;
  renderCatalogoDinamico();
  filtrarCardsCombinado();
  /* renderCatalogoDinamico() troca todo o HTML do grid, entao os cards
     novos — e os antigos — perdem o clique que leva para a pagina do
     produto. Sem esta linha, depois do primeiro "carregar mais" nenhum
     card do catalogo abria mais. */
  initCardClick();
  window.scrollTo({ top: y, behavior: 'smooth' });
});


const iniciarBuscaInicial = () => {
  if (!buscaInicial) return;
  if (searchInput) searchInput.value = buscaInicial;
  const achados = filtrarCardsCombinado();
  if (achados > 0) showToast(`${achados} resultado(s) para "${buscaInicial}".`, 'success');
  else showToast('Nenhum produto encontrado. Fale no WhatsApp que buscamos pra você!', 'info');
};

function reapplyCategoryFilter() {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('categoria');
  if (cat) {
    const btn = Array.from(document.querySelectorAll('.products-filter-btn')).find(b => b.getAttribute('data-filter-category') === cat);
    if (btn) {
      document.querySelectorAll('.products-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyCategoryFilter();
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { renderCatalogoDinamico(); applyProductDataToCards(); initCardClick(); iniciarBuscaInicial(); reapplyCategoryFilter(); });
} else {
  renderCatalogoDinamico();
  applyProductDataToCards();
  initCardClick();
  iniciarBuscaInicial();
  reapplyCategoryFilter();
}

const cartPageContainer = document.querySelector('.cart-page');
if (cartPageContainer) {
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const cartEmptyMessage = document.getElementById('cartEmptyMessage');
  const cartSummary = document.getElementById('cartSummary');
  const clearCartButton = document.getElementById('clearCartButton');
  const checkoutForm = document.getElementById('cartCheckoutForm');

  const renderCart = () => {
    const cart = loadCart();
    if (!cartItemsContainer) return;
    cartItemsContainer.innerHTML = '';
    if (!cart.length) {
      if (cartEmptyMessage) cartEmptyMessage.style.display = 'block';
      if (cartSummary) cartSummary.style.display = 'none';
      return;
    }
    if (cartEmptyMessage) cartEmptyMessage.style.display = 'none';
    const grouped = {};
    cart.forEach(item => {
      const chave = item.sku || item.nome;
      if (!grouped[chave]) grouped[chave] = { sku: item.sku, nome: item.nome || item.name, quantidade: 0, controlado: !!item.controlado };
      grouped[chave].quantidade += (item.quantidade || 1);
    });
    Object.values(grouped).forEach(item => {
      const row = document.createElement('div');
      const aviso = item.controlado
        ? '<br><span style="font-size:0.8rem;color:#9a3412"><i class="fas fa-prescription"></i> Controlado: retirada na loja com receita</span>'
        : '';
      /* Antes o botao "-" so aparecia com 2 ou mais. Com 1 unidade o
         cliente nao tinha como tirar aquele item: so existia "limpar
         a lista inteira". Agora a lixeira esta sempre visivel e a
         quantidade pode ser digitada direto. */
      const idItem = item.sku || item.nome;
      row.className = 'cart-row';
      const foto = item.imagem || imagemDoSku(item.sku);
      row.innerHTML =
        (foto ? '<div class="cart-row-foto"><img src="' + foto + '" alt="' + (item.nome || 'produto') + '" loading="lazy"></div>' : '') +
        '<div class="cart-row-conteudo">' +
        '<div class="cart-row-top">' +
          '<strong>' + (item.nome || '(produto)') + '</strong>' +
          '<button type="button" class="cart-remove" data-cart-remove="' + idItem + '" aria-label="Remover ' + (item.nome || 'item') + '" title="Remover">' +
            '<i class="fas fa-trash-alt"></i></button>' +
        '</div>' +
        '<div class="cart-qtd">' +
          '<button type="button" class="cart-qtd-btn" data-cart-less="' + idItem + '" aria-label="Diminuir">&minus;</button>' +
          '<input type="number" class="cart-qtd-input" data-cart-qtd="' + idItem + '" value="' + item.quantidade + '" min="1" max="99" inputmode="numeric" aria-label="Quantidade">' +
          '<button type="button" class="cart-qtd-btn" data-cart-more="' + idItem + '" aria-label="Aumentar">+</button>' +
        '</div>' +
        aviso +
        '</div>';
      cartItemsContainer.appendChild(row);
    });
    /* --- EDITAR O CARRINHO ---
       Um unico lugar trata os tres jeitos de editar (somar, diminuir
       e digitar), e a lixeira tira so o item escolhido. Antes cada
       botao tinha seu propio bloco repetido. */
    const ajustar = (chave, novaQtd) => {
      const c = loadCart();
      const alvo = c.find(i => (i.sku || i.nome) === chave);
      if (!alvo) return;
      const qtd = Math.max(1, Math.min(99, parseInt(novaQtd, 10) || 1));
      alvo.quantidade = qtd;
      saveCart(c);
      updateCartBadge();
      renderCart();
    };

    cartItemsContainer.querySelectorAll('[data-cart-more]').forEach(b => {
      b.addEventListener('click', () => {
        const chave = b.getAttribute('data-cart-more');
        const c = loadCart();
        const alvo = c.find(i => (i.sku || i.nome) === chave);
        ajustar(chave, (alvo && alvo.quantidade || 1) + 1);
      });
    });

    cartItemsContainer.querySelectorAll('[data-cart-less]').forEach(b => {
      b.addEventListener('click', () => {
        const chave = b.getAttribute('data-cart-less');
        const c = loadCart();
        const alvo = c.find(i => (i.sku || i.nome) === chave);
        if (!alvo) return;
        if ((alvo.quantidade || 1) <= 1) {
          const nome = alvo.nome || 'item';
          c.splice(c.indexOf(alvo), 1);
          saveCart(c);
          updateCartBadge();
          renderCart();
          showToast(nome + ' removido da lista.', 'info');
          return;
        }
        ajustar(chave, (alvo.quantidade || 1) - 1);
      });
    });

    // digitar a quantidade direto (celular abre o teclado numerico)
    cartItemsContainer.querySelectorAll('[data-cart-qtd]').forEach(inp => {
      inp.addEventListener('change', () => {
        const chave = inp.getAttribute('data-cart-qtd');
        const bruta = inp.value.trim();
        if (bruta === '') { renderCart(); return; }
        const c = loadCart();
        const alvo = c.find(i => (i.sku || i.nome) === chave);
        if (!alvo) return;
        const n = Math.max(1, Math.min(99, parseInt(bruta, 10) || 1));
        if (n === (alvo.quantidade || 1)) { renderCart(); return; }
        ajustar(chave, n);
      });
    });

    // lixeira: tira so aquele item
    cartItemsContainer.querySelectorAll('[data-cart-remove]').forEach(b => {
      b.addEventListener('click', () => {
        const chave = b.getAttribute('data-cart-remove');
        const c = loadCart();
        const alvo = c.find(i => (i.sku || i.nome) === chave);
        if (!alvo) return;
        const nome = alvo.nome || 'item';
        c.splice(c.indexOf(alvo), 1);
        saveCart(c);
        updateCartBadge();
        renderCart();
        /* Tirou um controlado? A entrega ficava bloqueada e so voltava
           recarregando a pagina. Aqui destrava na hora. */
        sincronizarModoEntrega();
        showToast(nome + ' removido da lista.', 'info');
      });
    });
    if (cartSummary) cartSummary.style.display = 'block';

  };

  renderCart();

  /* Modo salvo (?receber=): se o cliente veio pelo cartao de retirada
     ou pelo banner de entrega, o checkout ja abre nesse modo. O
     controlado continua forcando retirada, em sincronizarModoEntrega. */
  try {
    const modoSalvo = localStorage.getItem('droga_g_receber');
    if (modoSalvo === 'retirada' || modoSalvo === 'entrega') {
      const alvo = document.querySelector('input[name="entrega"][value="' + (modoSalvo === 'retirada' ? 'Retirada na loja' : 'Entrega') + '"]');
      if (alvo) alvo.checked = true;
    }
  } catch (e) {}

  // retirada x entrega: esconde os campos de endereco quando for retirada
  const sincronizarModoEntrega = () => {
    const sel = document.querySelector('input[name="entrega"]:checked');
    const entrega = sel ? sel.value : 'Retirada na loja';
    const temControlado = cartTemControlado();
    const aviso = document.getElementById('avisoControlado');
    const campos = document.getElementById('camposEntrega');
    if (aviso) aviso.style.display = temControlado ? 'block' : 'none';
    if (temControlado) {
      // bloqueia entrega quando tem controlado
      document.querySelectorAll('input[name="entrega"]').forEach(r => {
        if (r.value === 'Entrega') { r.checked = false; r.disabled = true; }
      });
      const ret = document.querySelector('input[name="entrega"][value^="Retirada"]');
      if (ret) ret.checked = true;
      if (campos) campos.style.display = 'none';
    } else {
      document.querySelectorAll('input[name="entrega"]').forEach(r => { r.disabled = false; });
      if (campos) campos.style.display = (entrega === 'Entrega') ? '' : 'none';
    }
  };
  document.querySelectorAll('input[name="entrega"]').forEach(r => r.addEventListener('change', sincronizarModoEntrega));
  sincronizarModoEntrega();

  if (clearCartButton) {
    clearCartButton.addEventListener('click', () => { saveCart([]); updateCartBadge(); renderCart(); showToast('Carrinho limpo.', 'info'); });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const cart = loadCart();
      if (!cart.length) { showToast('Seu carrinho está vazio.', 'info'); return; }
      const nome = document.getElementById('checkoutNome').value.trim();
      const telefone = document.getElementById('checkoutTelefone').value.trim();
      const endereco = document.getElementById('checkoutEndereco').value.trim();
      const bairro = document.getElementById('checkoutBairro').value.trim();
      /* Antes era um <select> obrigatorio com "Pix / Cartao de credito /
         Cartao de debito / Dinheiro". O cliente nao escolhe a maquina da
         farmacia — e a farmacia que manda o link. A unica escolha real
         dele e se paga em dinheiro na retirada. */
      const dinheiro = document.getElementById('checkoutDinheiro');
      const pagamento = dinheiro && dinheiro.checked ? 'Dinheiro na retirada' : 'Pix ou link de cartão (enviado pelo WhatsApp)';
      const referencia = document.getElementById('checkoutReferencia').value.trim();
      const observacoes = document.getElementById('checkoutObservacoes').value.trim();
      const entregaEl = document.querySelector('input[name="entrega"]:checked');
      let entrega = entregaEl ? entregaEl.value : 'Retirada na loja';
      // controlado obriga retirada na loja
      if (cartTemControlado() && entrega === 'Entrega') {
        entrega = 'Retirada na loja (item controlado)';
      }
      if (!nome || !telefone) { showToast('Preencha os campos obrigatórios.', 'info'); return; }
      if (entrega === 'Entrega') {
        if (!bairro) { showToast('Informe o bairro para delivery.', 'info'); return; }
        if (!bairroEntregue(bairro)) {
          const seg = window.confirm('"' + bairro + '" não está na lista dos ' + BAIRROS_ENTREGA.length + ' bairros que entregamos.\n\nMas a lista pode não estar completa — pode ser que a gente entregue aí sim.\n\nQuer enviar o pedido assim mesmo? A loja confirma pelo WhatsApp (31) 97171-6274 antes de qualquer pagamento.');
          if (!seg) return;
        }
        if (!endereco) { showToast('Informe o endereço para entrega.', 'info'); return; }
      }
      const grouped = {};
      cart.forEach(item => {
        const chave = item.sku || item.nome;
        if (!grouped[chave]) grouped[chave] = { sku: item.sku, nome: item.nome || item.name, quantidade: 0, controlado: !!item.controlado };
        grouped[chave].quantidade += (item.quantidade || 1);
      });
      /* O balcao trabalha com o nome que ve na embalagem. O codigo
         interno do site (sku) e codigo do NOSSO cadastro, nao do
         Dmaster — ele nao acha nada por ele. E o "[ ]" foi para:
         nao existe cupom de separacao para o atendente ir marcando. */
      const linhas = Object.values(grouped).map(item => {
        /* So numero, nome e quantidade. A marca "CONTROLADO" foi
           retirada: o proprio checkout ja troca a modalidade para
           "Retirada na loja (item controlado)", entao quem le ja
           ve que e retirada. Repetir na linha so polui a lista. */
        return (item.nome || '(produto)') + ' | Qtd: ' + item.quantidade;
      });
      const msg = msgPedido({
        itens: linhas.map((l, k) => `${k + 1}. ${l}`).join('\n'),
        nome, telefone, endereco, bairro, referencia, pagamento, observacoes, entrega
      });
      enviarWhatsApp(msg);
      showToast('Pedido enviado! Confirme e pague pelo WhatsApp — o site não cobra.', 'success');
      saveCart([]); updateCartBadge(); renderCart(); checkoutForm.reset(); sincronizarModoEntrega();
    });
  }
}

const newsletterForm = document.querySelector('.newsletter-form');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector('.newsletter-input').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('E-mail inválido.', 'info'); return; }
    enviarWhatsApp(msgOferta(email));
    showToast('Confirme o cadastro no WhatsApp que abriu!', 'success');
    newsletterForm.reset();
  });
}

const contactForm = document.querySelector('.contact-form form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    const nome = val('nome'), email = val('email'), telefone = val('telefone'), assunto = val('assunto'), mensagem = val('mensagem');
    if (!nome || !email || !telefone || !assunto || !mensagem) { showToast('Preencha todos os campos.', 'info'); return; }
    enviarWhatsApp(msgContato({ assunto, nome, email, telefone, mensagem }));
    showToast('Abrindo o WhatsApp com sua mensagem...', 'success');
    contactForm.reset();
  });
}

const scrollToTopBtn = document.getElementById('scrollToTop');
if (scrollToTopBtn) {
  window.addEventListener('scroll', () => scrollToTopBtn.classList.toggle('visible', window.pageYOffset > 300));
  scrollToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href !== '#' && href.length > 1) { e.preventDefault(); const t = document.querySelector(href); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('animate-on-scroll'); observer.unobserve(entry.target); }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
document.querySelectorAll('.product-card, .feature-card, .content-card, .category-card').forEach(el => observer.observe(el));

document.querySelectorAll('a[href="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    /* A guarda precisa ficar AQUI dentro, e nao antes do
       addEventListener: o atributo data-add-lista so e gravado depois,
       no DOMContentLoaded. Checando na hora de ligar, a guarda nunca
       pegava e cada "Adicionar a lista" da home mostrava dois avisos,
       com "Conteudo em atualizacao" por cima do correto. */
    if (link.hasAttribute('data-add-lista')) return;
    const t = link.textContent.trim();
    if (t.includes('Rastrear')) { window.open('https://wa.me/5531971716274?text=' + encodeURIComponent('Olá! Quero acompanhar meu pedido feito pelo site. Qual o status dele?'), '_blank'); }
    else if (t.includes('Tele Entrega')) showToast('Entrega grátis em Santa Terezinha para pedidos a partir de R$ 10. Demais bairros: consulte no WhatsApp.', 'info');
    else if (t.includes('Blog')) showToast('Blog em construção.', 'info');
    else if (t.includes('Trabalhe')) showToast('Envie currículo pelo formulário de contato.', 'info');
    else showToast('Conteúdo em atualização.', 'info');
  });
});

/* --- ÁREA DE ENTREGA ---
   Farmácia de bairro não entrega em todo lugar. A cobertura é uma LISTA DE
   BAIRROS escolhida pelo dono (Rua Julita Nogueira Soares, 610 - Santa
   Terezinha), não mais um raio em km.

   A lista nasceu de medir a distância de cada bairro até a loja, mas o que
   vale hoje é o bairro estar na lista — o cliente pode estar a 1 km e mesmo
   assim não receber, se o bairro não estiver aqui.

   Antes o site aceitava qualquer CEP começando com 30 ou 31, ou seja, quase
   todo o estado de Minas Gerais — e prometia entrega onde não tem entrega.
   Isso gerava pedido que a farmácia não conseguia cumprir.

   Para incluir um bairro novo, acrescente o nome aqui. A lista aparece
   na tela para o cliente (home, FAQ e pedido), entao mexer aqui
   atualiza tudo de uma vez.

   Os 8 primeiros sao os bairros "de nome" que as pessoas mais usam:
     Santa Terezinha 0,45 · Ressaca 0,93 · Serrano 1,17 · Urca 2,51
     Castelo 1,32 · Bandeirantes 2,53 · Ouro Preto 2,66 · Pampulha 3,58  */
const BAIRROS_ENTREGA = [
  'Santa Terezinha',
  'Serrano',
  'Urca',
  'Castelo',
  'Ouro Preto',
  'Bandeirantes',
  'Pampulha',
  'Confisco',
  'Itatiaia',
  'Paquetá',
  'Alípio de Melo',
  'Manacás',
  'Jardim São José',
  'Jardim Alvorada',
  'Residencial Sarandi'
];

const bairroEntregue = (nome) => {
  const alvo = String(nome || '').trim().toLowerCase();
  if (!alvo) return false;
  return BAIRROS_ENTREGA.some(b => {
    const b2 = String(b).toLowerCase();
    return alvo === b2 || alvo.includes(b2) || b2.includes(alvo);
  });
};

/* --- ENVIO / CEP NO TOPO --- */
const cepBtn = document.querySelector('[data-cep]');
if (cepBtn) {
  const cepTexto = cepBtn.querySelector('[data-cep-text]');
  const formatar = (v) => v.slice(0, 5) + '-' + v.slice(5);
  // So o CEP e salvo para preenchimento. A cobertura NAO e decidida pelo CEP:
  // depende do bairro, porque a farmacia entrega so em bairro perto.
  const mostrar = (v) => { cepTexto.textContent = 'CEP ' + v; };
  const salvo = localStorage.getItem('droga_g_cep');
  if (salvo) mostrar(salvo);
  cepBtn.addEventListener('click', () => {
    const entrada = prompt('Informe seu CEP (8 números):', (salvo || '').replace('-', ''));
    if (entrada === null) return;
    const nums = entrada.replace(/\D/g, '');
    if (nums.length !== 8) { showToast('CEP inválido — digite 8 números.', 'info'); return; }
    localStorage.setItem('droga_g_cep', formatar(nums));
    mostrar(formatar(nums));
    showToast('CEP salvo. Na hora do pedido a loja confirma se entrega na sua região.', 'info');
  });
}


/* --- VOLTAR AO TOPO AO ABRIR A PAGINA ---
   O navegador guarda a posicao da rolagem quando voce atualiza (F5).
   Num site de loja isso desorienta: a pessoa recarrega e continua
   no meio da lista, sem saber que recarregou. Aqui a pagina sempre
   abre no topo.

   Isso NAO afeta o botao "carregar mais": ele nao recarrega a pagina,
   entao a rolagem dele e mantida de proposito. */
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.addEventListener('load', () => { window.scrollTo(0, 0); });
if (document.readyState === 'complete') { window.scrollTo(0, 0); }

/* --- SETAS DAS PRATELEIRAS --- */
document.querySelectorAll('.prateleira-seta').forEach((btn) => {
  btn.addEventListener('click', () => {
    const trilho = document.querySelector('.prateleira-trilho[data-trilho="' + btn.dataset.prateleira + '"]');
    if (trilho) trilho.scrollBy({ left: Number(btn.dataset.dir) * (trilho.clientWidth * 0.8), behavior: 'smooth' });
  });
});

/* --- CARROSSEL DE BANNERS --- */
const carrossel = document.querySelector('[data-carrossel]');
if (carrossel) {
  const trilho = carrossel.querySelector('.banner-trilho');
  const slides = carrossel.querySelectorAll('.banner-slide');
  const bolinhas = carrossel.querySelectorAll('.banner-bolinha');
  let atual = 0;
  let timer;
  const ir = (i) => {
    atual = (i + slides.length) % slides.length;
    trilho.style.transform = 'translateX(-' + atual * 100 + '%)';
    bolinhas.forEach((b, k) => b.classList.toggle('ativo', k === atual));
  };
  const reiniciar = () => { clearInterval(timer); timer = setInterval(() => ir(atual + 1), 6000); };
  carrossel.querySelectorAll('[data-banner-dir]').forEach((b) => {
    b.addEventListener('click', () => { ir(atual + Number(b.dataset.bannerDir)); reiniciar(); });
  });
  bolinhas.forEach((b, k) => {
    b.addEventListener('click', () => { ir(k); reiniciar(); });
  });
  reiniciar();
}

/* --- MENSAGENS DE WHATSAPP ORGANIZADAS PARA O BALCÃO (Dmaster) --- */
/* Antes: DG-1610-155955. O dia (16) e o mes (10) ficavam grudados,
   e ao telefone o balcao lia "mil seiscentos e dez" sem saber que
   era data. Agora cada par vai separado, e da para ler em voz alta:
   "DG dezesseis, dez, quinze, cinquenta e cinco". */
function montarProtocolo() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  /* Protocolo curto e so com numeros. Letra no meio (D/H) atrapalhava
     quem lia em voz alta. Os segundos foram embora: so separavam dois
     pedidos no mesmo minuto, e o nome do cliente ja separa. */
  return 'DG-' + p(d.getDate()) + p(d.getMonth() + 1) +
    '-' + p(d.getHours()) + p(d.getMinutes());
}
function enviarWhatsApp(texto) {
  window.open('https://wa.me/5531971716274?text=' + encodeURIComponent(texto), '_blank');
}
function cepSalvo() { return localStorage.getItem('droga_g_cep') || 'não informado'; }
function msgConsultaProduto(nome, sku, qtd) {
  return [
    'CONSULTA DE PRODUTO - Site Droga G',
    'Protocolo: ' + montarProtocolo(),
    '',
    'Produto: ' + nome,
    'Quantidade: ' + (qtd || 1),
    'CEP do cliente: ' + cepSalvo(),
    '',
    'Ação balcão: conferir preço e estoque no Dmaster e responder ao cliente.'
  ].join('\n');
}
function msgPedido(d) {
  const retirada = String(d.entrega || 'Retirada na loja').startsWith('Retirada');
  const barra = '━━━━━━━━━━━━━━━━━━━━';
  const L = [];

  L.push('*NOVO PEDIDO — SITE DROGA G*');
  L.push(barra);
  L.push('*Protocolo:* ' + montarProtocolo());
  /* Data e hora em linhas separadas. Juntas numa frase so, o balcao
     tinha que ler a data inteira para achar a hora. */
  const agora = new Date();
  const dd = String(agora.getDate()).padStart(2, '0');
  const mm = String(agora.getMonth() + 1).padStart(2, '0');
  const hh = String(agora.getHours()).padStart(2, '0');
  const mi = String(agora.getMinutes()).padStart(2, '0');
  L.push('*Data:* ' + dd + '/' + mm + '/' + agora.getFullYear());
  L.push('*Hora do pedido:* ' + hh + ':' + mi);
  L.push('');
  L.push('*1. PRODUTOS*');
  L.push(d.itens);
  L.push('');
  L.push('*2. CLIENTE*');
  L.push('*Nome:* ' + d.nome);
  L.push('*WhatsApp:* ' + d.telefone);
  if (!retirada) {
    /* O CEP saiu daqui: o formulario nunca pediu, entao aparecia
       "nao informado" em todo pedido do WhatsApp. Bairro + endereco
       + referencia ja bastam para a entrega, que usa a lista de
       bairros e nao um raio em quilometros. */
    L.push('*Endereço:* ' + d.endereco);
    L.push('*Bairro:* ' + d.bairro);
  }
  L.push('');
  L.push('*3. RECEBIMENTO*');
  if (retirada) {
    L.push('*Modalidade:* ' + (d.entrega || 'Retirada na loja'));
    L.push('*Local:* Rua Julita Nogueira Soares, 610');
    L.push('*Bairro:* Santa Terezinha - BH');
    L.push('*Cliente vem buscar* — avisar quando estiver pronto.');
  } else {
    L.push('*Modalidade:* ' + (d.entrega || 'Entrega'));
    L.push('*Prazo:* confirmar antes de despachar');
    L.push('*Verificar se a moto está na rota* no horário do pedido.');
  }
  L.push('*Pagamento:* ' + d.pagamento);
  if (!/dinheiro/i.test(d.pagamento)) {
    L.push('_Se for link: o cliente espera receber o Pix ou o link após a confirmação._');
  }
  if (d.referencia) L.push('*Referência:* ' + d.referencia);
  L.push('');
  if (d.observacoes) {
    L.push('*4. OBSERVAÇÕES DO CLIENTE*');
    L.push(d.observacoes);
    L.push('');
  }
  L.push(barra);

  /* O pagamento decide o que o balcao faz. Antes o texto mandava
     "enviar o link de pagamento" para TODO pedido, inclusive para
     quem marcou dinheiro na retirada — aí o balcão lia "manda link"
     num pedido que não tem link nenhum. */
  const dinheiroNaLoja = /dinheiro/i.test(d.pagamento || '');
  if (dinheiroNaLoja) {
    L.push('*NÃO ENVIAR LINK DE PAGAMENTO*');
    L.push('O cliente paga em dinheiro no balcão.');
    L.push('');
  }

  L.push('*O QUE O BALCÃO FAZ:*');
  let passo = 1;
  L.push(passo++ + '. Conferir preço e estoque no Dmaster');
  L.push(passo++ + '. Confirmar disponibilidade e prazo');
  L.push(dinheiroNaLoja
    ? passo++ + '. Falar com o cliente e confirmar a reserva'
    : passo++ + '. Responder o cliente e enviar o Pix ou o link de pagamento');
  L.push('');
  L.push('_O cliente ainda não pagou nada. Pedido sujeito a disponibilidade._');
  return L.join('\n');
}

function msgContato(d) {
  return [
    'MENSAGEM PELO SITE - Droga G',
    'Protocolo: ' + montarProtocolo(),
    '',
    'Assunto: ' + d.assunto,
    'Nome: ' + d.nome,
    'E-mail: ' + d.email,
    'Telefone: ' + d.telefone,
    '',
    'Mensagem:',
    d.mensagem
  ].join('\n');
}
function msgOferta(email) {
  return [
    'CADASTRO NA LISTA DE OFERTAS - Site Droga G',
    'Protocolo: ' + montarProtocolo(),
    'E-mail: ' + email
  ].join('\n');
}

/* --- CARD CLICAVEL -> PRODUTO --- */
function initCardClick() {
  document.querySelectorAll('.product-card[data-sku]').forEach((card) => {
    if (card._clickInit) return;
    card._clickInit = true;
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      /* .qtd-btn e .qtd-input entram na lista porque o seletor de
         quantidade NAO tem a classe .btn. Sem esta linha, clicar no
         "+" do card era lido como "clique no card" e abria a pagina
         do produto em vez de aumentar a quantidade. */
      if (e.target.closest('.favorite-btn, .btn, .qtd-seletor, .qtd-btn, .qtd-input')) return;
      window.location.href = 'produto.html?sku=' + encodeURIComponent(card.getAttribute('data-sku'));
    });
    const btnZap = card.querySelector('.btn');
    if (btnZap) {
      btnZap.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    }
  });
}
initCardClick();

/* --- PAGINA DO PRODUTO --- */
const produtoDetalhe = document.querySelector('[data-produto-detalhe]');
if (produtoDetalhe) {
  const params = new URLSearchParams(window.location.search);
  const sku = (params.get('sku') || '').trim();
  const data = produtosPorSku[sku];
  const breadcrumb = document.querySelector('[data-produto-breadcrumb]');
  if (!data) {
    produtoDetalhe.innerHTML = '<div class="produto-vazio"><i class="fas fa-exclamation-circle"></i><p>Produto não encontrado.</p><a href="produtos.html" class="btn">Ver todos os produtos</a></div>';
    if (breadcrumb) breadcrumb.innerHTML = '<a href="index.html">Início</a> / <a href="produtos.html">Produtos</a> / Produto';
    document.title = 'Produto não encontrado - Farmácia Droga G';
  } else {
    const catLabels = { medicamentos: 'Medicamentos', dermocosmeticos: 'Dermocosméticos', vitaminas: 'Vitaminas e Suplementos', higiene: 'Higiene e Cuidados', infantil: 'Infantil', controlados: 'Controlados' };
    const cat = catLabels[data.categoria] || 'Produtos';
    const zaps = 'https://wa.me/5531971716274?text=' + encodeURIComponent(msgConsultaProduto(data.nome, data.sku, 1));
    document.title = data.nome + ' - Farmácia Droga G';
    /* O produto.html e um molde. Isto melhora o titulo e o SEO da
       pagina depois que o JS roda. A previa de link no WhatsApp NAO
       e afetada: o WhatsApp le o HTML sem executar JS, entao para
       isso seria preciso gerar uma pagina estatica por produto. */
    const paginaUrl = window.location.origin + window.location.pathname + '?sku=' + encodeURIComponent(data.sku);
    const descricaoProduto = data.nome + ' na Farmácia Droga G, Santa Terezinha (BH). Consulte disponibilidade e condição pelo WhatsApp.';
    const setMeta = (seletor, valor) => {
      const el = document.querySelector(seletor);
      if (el) el.setAttribute('content', valor);
    };
    setMeta('meta[name="description"]', descricaoProduto);
    setMeta('meta[property="og:title"]', data.nome + ' | Farmácia Droga G');
    setMeta('meta[property="og:description"]', descricaoProduto);
    setMeta('meta[property="og:image"]', new URL(data.imagem, window.location.href).href);
    setMeta('meta[property="og:url"]', paginaUrl);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', paginaUrl);
    if (breadcrumb) breadcrumb.innerHTML = '<a href="index.html">Início</a> / <a href="produtos.html">Produtos</a> / <a href="produtos.html?categoria=' + data.categoria + '">' + cat + '</a> / ' + data.nome;
    // Avisos de tarja. Toggle unico: o dono liga/desliga aqui depois de
    // revisar com a farmacia. Os cartoes continuam limpos de proposito;
    // o aviso aparece na hora da compra, na pagina do produto.
    let tarjaAviso = '';
    if (data.tarja === 'tarja_vermelha_c1') {
      tarjaAviso = '<div class="produto-nota" style="background:#e6f0ff;border-color:#99bbff;color:#004080;"><i class="fas fa-prescription"></i> <strong>MEDICAMENTO CONTROLADO</strong> — Venda exclusiva na loja Droga G Santa Terezinha, mediante apresentação de receita médica. Não realizamos venda deste medicamento pela internet.</div>';
    } else if (data.tarja === 'tarja_vermelha') {
      /* Frase curta e verdadeira, no padrao das redes. A antiga dizia
         "retire na loja apresentando a receita" para 41 produtos, mas
         tarja vermelha simples PODE ser vendida pela internet — e a
         RDC 44/2009 proibe so o controle especial e a tarja preta.
         Alem disso o texto antigo repetia o WhatsApp, que ja tem um
         botao logo abaixo. */
      tarjaAviso = '<div class="produto-nota" style="background:#fff7ed;border-color:#fed7aa;color:#9a3412;"><i class="fas fa-prescription"></i> <strong>Venda sob prescrição médica.</strong> A receita pode ser pedida na farmácia.</div>';
    }
    produtoDetalhe.innerHTML = [
      '<div class="produto-foto">',
      '  <img src="' + data.imagem + '" alt="' + data.nome + '" onerror="this.style.display=\'none\'">',
      '</div>',
      '<div class="produto-info">',
      '  <span class="produto-categoria"><i class="fas fa-tag"></i> ' + cat + '</span>',
      '  <h1>' + data.nome + '</h1>',
      (typeof data.estoque === 'number' && data.estoque > 0
        ? '<div style="font-size:0.85rem;color:#16a34a;margin-bottom:14px;"><i class="fas fa-check-circle"></i> ' + data.estoque + ' unidade(s) em estoque</div>'
        : ''),
      '  <ul class="produto-beneficios">',
      data.tarja === 'tarja_vermelha_c1'
        ? '    <li><i class="fas fa-store"></i> Retirada na loja, com receita</li>'
        : '    <li><i class="fas fa-truck-fast"></i> Entrega em até 30 minutos</li>',
      '    <li><i class="fas fa-shield-alt"></i> Produto original, com nota fiscal</li>',
      '    <li><i class="fas fa-store"></i> Retire em nossa loja</li>',
      '  </ul>',
      (tarjaAviso || '  <div class="produto-nota"><i class="fas fa-circle-info"></i> Consulte disponibilidade e condição especial pelo WhatsApp.</div>'),
      '  <div class="produto-acoes">',
      '    <div class="qtd-seletor">',
      '      <button type="button" class="qtd-btn" data-qtd="-1" aria-label="Diminuir quantidade">&minus;</button>',
      '      <input type="number" class="qtd-input" id="qtdProduto" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantidade">',
      '      <button type="button" class="qtd-btn" data-qtd="1" aria-label="Aumentar quantidade">+</button>',
      '    </div>',
      '    <button type="button" class="btn" data-add-carrinho="' + data.sku + '"><i class="fas fa-cart-plus"></i> Adicionar à lista</button>',
      '    <a href="' + zaps + '" target="_blank" rel="noopener" class="btn btn-outline"><i class="fab fa-whatsapp"></i> ' + (data.tarja === 'tarja_vermelha_c1' ? 'Consultar disponibilidade' : 'Tirar dúvida') + '</a>',
      '    <button class="btn btn-outline" data-fav-produto="' + data.sku + '"><i class="far fa-heart"></i> Favoritar</button>',
      '  </div>',
      '</div>'
    ].join('\n');
    const addBtn = produtoDetalhe.querySelector('[data-add-carrinho]');
    const campoQtd = produtoDetalhe.querySelector('.qtd-input');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const qtd = Math.max(1, Math.min(99, parseInt(campoQtd && campoQtd.value, 10) || 1));
        addToCart({ sku: data.sku, nome: data.nome, tarja: data.tarja }, qtd);
        if (campoQtd) campoQtd.value = '1';
      });
    }
    if (campoQtd) {
      campoQtd.addEventListener('change', () => {
        campoQtd.value = String(Math.max(1, Math.min(99, parseInt(campoQtd.value, 10) || 1)));
      });
    }
    const favBtn = produtoDetalhe.querySelector('[data-fav-produto]');
    if (favBtn) {
      const jaFav = loadFavorites().some(f => f.sku === data.sku);
      if (jaFav) favBtn.innerHTML = '<i class="fas fa-heart"></i> Nos favoritos';
      favBtn.addEventListener('click', () => {
        toggleFavoriteForProduct({ sku: data.sku, name: data.nome });
        const agora = loadFavorites().some(f => f.sku === data.sku);
        favBtn.innerHTML = agora ? '<i class="fas fa-heart"></i> Nos favoritos' : '<i class="far fa-heart"></i> Favoritar';
      });
    }
    const relacionados = produtosData.filter(p => p.categoria === data.categoria && p.sku !== data.sku).slice(0, 4);
    if (relacionados.length) {
      const grid = document.createElement('div');
      grid.className = 'relacionados';
      grid.innerHTML = '<h2 class="section-title">Você também pode gostar</h2><div class="product-grid">' +
        relacionados.map(p => [
          '<div class="product-card" data-sku="' + p.sku + '">',
          '  <div class="product-image-placeholder"><img src="' + p.imagem + '" alt="' + p.nome + '" loading="lazy"></div>',
          '  <h3 class="product-name">' + p.nome + '</h3>',
          '  <div class="qtd-seletor qtd-seletor-card">',
          '    <button type="button" class="qtd-btn" data-qtd="-1" aria-label="Diminuir quantidade">&minus;</button>',
          '    <input type="number" class="qtd-input" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantidade">',
          '    <button type="button" class="qtd-btn" data-qtd="1" aria-label="Aumentar quantidade">+</button>',
          '  </div>',
          '  <button type="button" class="btn" data-add-rel="' + p.sku + '"><i class="fas fa-cart-plus"></i> Adicionar à lista</button>',
          '</div>'
        ].join('\n')).join('') + '</div>';
      produtoDetalhe.parentNode.appendChild(grid);
      grid.querySelectorAll('.product-card').forEach(c => {
        c.style.cursor = 'pointer';
        c.addEventListener('click', (e) => {
          if (e.target.closest('.btn')) return;
          window.location.href = 'produto.html?sku=' + encodeURIComponent(c.getAttribute('data-sku'));
        });
        const relBtn = c.querySelector('[data-add-rel]');
        if (relBtn) {
          relBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const p = produtosPorSku[relBtn.getAttribute('data-add-rel')];
            if (!p) { showToast('Produto não encontrado.', 'info'); return; }
            addToCart({ sku: p.sku, nome: p.nome, tarja: p.tarja }, lerQtdDoCard(c));
      const caixaRel = c.querySelector('.qtd-input');
      if (caixaRel) caixaRel.value = '1';
          });
        }
      });
    }
  }
}

/* --- PAGINA DE FAVORITOS --- */
const favoritosGrid = document.querySelector('[data-favoritos-grid]');
if (favoritosGrid) {
  const vazio = document.querySelector('[data-favoritos-vazio]');
  const renderFavoritos = () => {
    const favs = loadFavorites();
    favoritosGrid.innerHTML = '';
    if (!favs.length) {
      favoritosGrid.style.display = 'none';
      if (vazio) vazio.hidden = false;
      return;
    }
    favoritosGrid.style.display = '';
    if (vazio) vazio.hidden = true;
    favs.forEach((f) => {
      const prod = f.sku ? produtosPorSku[f.sku] : null;
      const nome = prod ? prod.nome : (f.name || 'Produto');
      const imagem = prod ? prod.imagem : '';
      const zaps = 'https://wa.me/5531971716274?text=' + encodeURIComponent(msgConsultaProduto(nome, f.sku || '', 1));
      const card = document.createElement('div');
      card.className = 'product-card';
      if (f.sku) card.setAttribute('data-sku', f.sku);
      card.innerHTML = [
        '<button class="favorite-btn favorited" title="Remover dos favoritos"><i class="fas fa-heart"></i></button>',
        '<div class="product-image-placeholder">' + (imagem ? '<img src="' + imagem + '" alt="' + nome + '" loading="lazy">' : '') + '</div>',
        '<h3 class="product-name">' + nome + '</h3>',
        '<a href="' + zaps + '" target="_blank" rel="noopener" class="btn">Consulte pelo WhatsApp</a>'
      ].join('');
      card.querySelector('.favorite-btn').addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavoriteForProduct({ sku: f.sku || '', name: f.name || '' });
        renderFavoritos();
      });
      card.addEventListener('click', (e) => {
        if (e.target.closest('.favorite-btn') || e.target.closest('.btn')) return;
        if (f.sku) window.location.href = 'produto.html?sku=' + encodeURIComponent(f.sku);
      });
      favoritosGrid.appendChild(card);
    });
  };
  renderFavoritos();
}

/* --- BARRA INFERIOR (tab bar mobile) --- */
(function initTabBar() {
  if (document.querySelector('.tab-bar')) return;
  const path = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const is = (p) => path === p ? ' active' : '';
  const el = document.createElement('nav');
  el.className = 'tab-bar';
  el.setAttribute('aria-label', 'Navegação principal');
  el.innerHTML = [
    '<a href="index.html" class="tab-item' + is('index.html') + '"><i class="fas fa-home"></i><span>Início</span></a>',
    '<a href="produtos.html" class="tab-item' + is('produtos.html') + '"><i class="fas fa-pills"></i><span>Produtos</span></a>',
    '<a href="carrinho.html" class="tab-item' + is('carrinho.html') + '"><i class="fas fa-shopping-cart"></i><span class="tab-badge" data-cart-count>0</span><span>Carrinho</span></a>',
    '<button type="button" class="tab-item" data-tab-instalar><i class="fas fa-download"></i><span>Instalar</span></button>'
  ].join('');
  document.body.appendChild(el);
  // badge do carrinho
  try {
    const cart = JSON.parse(localStorage.getItem('droga_g_cart') || '[]');
    const badge = el.querySelector('[data-cart-count]');
    if (badge) {
      badge.textContent = String(cart.length || 0);
      badge.style.display = cart.length ? '' : 'none';
    }
  } catch (e) {}
  /* O 4o icone era "Conta", que so mostrava "em breve" e nao levava
     a lugar nenhum. Icone que nao faz nada faz o cliente desconfiar.
     No lugar dele entra o botao de instalar o app, que entrega algo
     de verdade. */
  el.querySelectorAll('[data-tab-instalar]').forEach(b => {
    b.addEventListener('click', () => {
      const jaInstalado = localStorage.getItem('droga_g_app_instalado') === '1' ||
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
      if (jaInstalado) {
        showToast('O app da Droga G ja esta instalado neste celular.', 'info');
        return;
      }
      /* Android: abre a janela de instalacao do proprio navegador */
      if (promptInstalar) {
        const p = promptInstalar;
        promptInstalar = null;
        instalarConfirmado = false;
        p.prompt();
        /* Nao se marca nada aqui: a confirmacao vem no appinstalled.
           Se o app nao instalar em 6s, avisamos que nao deu certo em
           vez de dizer que instalou. */
        setTimeout(instalarNaoConcluiu, 6000);
        return;
      }
      /* iPhone (ou navegador sem suporte): mostra o passo a passo */
      instalarNoCelular(true);
    });
  });
})();

/* --- BENEFÍCIOS: MARQUEE (2 grupos iguais, cada um 100vw) --- */
(function initBeneficiosMarquee() {
  const tracks = document.getElementById('beneficiosTracks');
  if (!tracks || tracks.dataset.ready) return;
  const items = Array.from(tracks.querySelectorAll('.beneficio-item'));
  if (!items.length) return;
  tracks.innerHTML = '';
  const grupo = (aria) => {
    const g = document.createElement('div');
    g.className = 'beneficios-group';
    if (aria) g.setAttribute('aria-hidden', 'true');
    items.forEach(i => g.appendChild(i.cloneNode(true)));
    return g;
  };
  tracks.appendChild(grupo(false));
  tracks.appendChild(grupo(true));
  tracks.dataset.ready = '1';
})();

/* ===== KIT FINAL — JS ===== */
/* Some com badge zerado ("0") e mostra quando tiver itens */
document.querySelectorAll('.icon-badge, .tab-badge').forEach(function (b) {
  var sync = function () {
    b.style.display = b.textContent.trim() === '0' ? 'none' : '';
  };
  new MutationObserver(sync).observe(b, { childList: true, characterData: true, subtree: true });
  sync();
});
/* Placeholder curto no mobile (não corta mais) */
if (matchMedia('(max-width: 768px)').matches) {
  document.querySelectorAll('.search-input').forEach(function (i) {
    i.placeholder = 'Buscar medicamentos...';
  });
}

/* --- MODAL DE BAIRROS COM ENTREGA ---
   O cliente abre e ve a lista completa. Sem digitar bairro, sem CEP,
   sem depender de servico externo: o nome do bairro dele esta na lista. */

(function exibeListaBairros() {
  if (typeof BAIRROS_ENTREGA === 'undefined') return;
  const montar = () => BAIRROS_ENTREGA.map((b, k) =>
    '<span class="tag-bairro' + (k === 0 ? ' tag-bairro--principal' : '') + '">' + b + '</span>'
  ).join('');
  document.querySelectorAll('[data-lista-bairros]').forEach(el => { el.innerHTML = montar(); });
  document.querySelectorAll('[data-total-bairros]').forEach(el => { el.textContent = BAIRROS_ENTREGA.length; });
  document.querySelectorAll('[data-faq-bairros]').forEach(el => { el.innerHTML = montar(); });

  // Autocomplete do campo de bairro no carrinho. O input pede list="bairrosEntrega"
  // mas a <datalist> nao existia em lugar nenhum, entao o autocomplete nunca
  // aparecia e o campo aceitava qualquer texto. Criada aqui, da mesma lista.
  const inputBairro = document.getElementById('checkoutBairro');
  if (inputBairro) {
    let dl = document.getElementById('bairrosEntrega');
    if (!dl) {
      dl = document.createElement('datalist');
      dl.id = 'bairrosEntrega';
      dl.innerHTML = BAIRROS_ENTREGA
        .map(b => '<option value="' + String(b).replace(/"/g, '&quot;') + '"></option>')
        .join('');
      inputBairro.insertAdjacentElement('afterend', dl);
    }
  }
})();

(function modalBairros() {
  if (typeof BAIRROS_ENTREGA === 'undefined') return;
  const modal = document.getElementById('modalBairros');
  const abrir = document.getElementById('abrirEntrega');
  if (!modal || !abrir) return;

  let scrollAntes = 0;
  const show = () => {
    scrollAntes = window.scrollY;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const fechar = modal.querySelector('.modal-bairros-fechar');
    if (fechar) fechar.focus();
  };
  const hide = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    window.scrollTo(0, scrollAntes);
    abrir.focus();
  };

  abrir.addEventListener('click', show);
  modal.querySelectorAll('[data-fechar-modal]').forEach(el => el.addEventListener('click', hide));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) hide(); });
})();

/* --- APP (PWA) ---
   Permite instalar o site como se fosse aplicativo, sem loja e sem
   custo. O service worker guarda as FOTOS para o site abrir mesmo sem
   internet, mas nunca serve pagina velha: preco e telefone precisam
   estar sempre atualizados. */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      // site continua funcionando normalmente se nao der para instalar
    });
  });
}

/* --- INSTALAR NO CELULAR (PWA) ---
   No Android o navegador mostra o aviso sozinho, mas no iPhone NUNCA
   mostra: o cliente teria que adivinhar o caminho. Por isso o site
   explica o passo a passo e guarda a resposta para nao repetir.

   O aviso so aparece depois da 2a visita e some para sempre se a
   pessoa fechar. Quem nao quiser nao ve mais. */
const CHAVE_AVISO_APP = 'droga_g_aviso_app';
const visitas = () => {
  const n = (parseInt(localStorage.getItem('droga_g_visitas') || '0', 10) || 0) + 1;
  localStorage.setItem('droga_g_visitas', String(n));
  return n;
};

/* O Chrome do Android tem uma JANELA PROPRIA de instalacao que abre
   com um toque. O evento 'beforeinstallprompt' permite abrir essa
   janela pelo nosso botao, sem obrigar o cliente a fazer o caminho na
   mao. No iPhone esse evento nao existe: ai as instrucoes sao a
   unica forma, e continuam sendo mostradas. */
let promptInstalar = null;
let instalarConfirmado = false;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  promptInstalar = e;
  /* O navegador so dispara este evento quando o app NAO esta
     instalado. Se ele disparou, a marca que o site guardou antes
     estava errada, e vale mais o navegador do que a memoria.
     Esta linha conserta sozinha os celulares que ficaram presos
     com "instalado" sem terem o app. */
  localStorage.removeItem('droga_g_app_instalado');
});

/* Este e o sinal de verdade: so dispara quando a instalacao
   TERMINOU de verdade. */
window.addEventListener('appinstalled', () => {
  instalarConfirmado = true;
  marcarAppInstalado();
  const aberto = document.querySelector('.aviso-app');
  if (aberto) aberto.remove();
  showToast('App instalado. Agora e so tocar no icone.', 'success');
});

/* Se o usuario aceitou mas o appinstalled nao veio, a instalacao
   falhou. A tela dizia "instalado" e mentia, e a marca ficava
   gravada para sempre. */
const instalarNaoConcluiu = () => {
  if (instalarConfirmado) return;
  localStorage.removeItem('droga_g_app_instalado');
  showToast('Nao foi possivel instalar. Tente de novo em alguns instantes.', 'info');
};

/* O modo "standalone" so vale depois que o app e aberto pelo icone.
   No instante em que a pessoa aceita instalar, a pagina ainda parece
   um site normal, e o aviso voltava a aparecer na visita seguinte.
   Por isso marcamos na hora que ela aceitou. */
const CHAVE_INSTALADO = 'droga_g_app_instalado';

const marcarAppInstalado = () => {
  localStorage.setItem(CHAVE_INSTALADO, '1');
  // some com o aviso que estiver aberto, para nao ficar "instalado"
  // e "veja como instalar" na mesma tela
  const aberto = document.querySelector('.aviso-app');
  if (aberto) aberto.remove();
};

const mostrarAvisoApp = (forcar) => {
  /* 1) ja esta instalado como app? nao mostra nada */
  const instalado = localStorage.getItem(CHAVE_INSTALADO) === '1' ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  if (instalado) return;

  /* 2) ja fechou o aviso antes? nao insiste */
  if (!forcar && localStorage.getItem(CHAVE_AVISO_APP) === 'escondido') return;

  /* Ja apareceu e sumiu sozinho ha pouco? Espera 7 dias para nao
     encher o saco de quem so nao olhou. */
  const visto = parseInt(localStorage.getItem('droga_g_app_visto') || '0', 10) || 0;
  const RELER_EM = 7 * 24 * 60 * 60 * 1000;
  if (!forcar && visto && Date.now() - visto < RELER_EM) return;

  /* 3) so na segunda visita em diante. Na primeira, ninguem quer
    ver aviso antes de saber do que se trata. */
  if (!forcar && visitas() < 2) return;

  const ehIphone = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const ehSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);

  /* O texto precisa falar o caminho que REALMENTE funciona, com o nome
     exato do botao. O Chrome do Android so oferece a janela de
     instalacao para quem ja tem historico com o site, entao muita
     gente nunca recebe o evento e cai aqui. */
  const dica = ehIphone && ehSafari
    ? '<p class="instrucao"><strong>No iPhone:</strong> toque no botão de '
      + 'compartilhar <span class="simbolo">􀈂</span> e depois em '
      + '<strong>"Adicionar à Tela de Início"</strong>.</p>'
    : '<p class="instrucao"><strong>No Android:</strong> toque nos '
      + '<strong>3 pontinhos</strong> no canto do navegador e depois em '
      + '<strong>"Instalar aplicativo"</strong> (ou "Adicionar à tela '
      + 'inicial").</p>';

  const box = document.createElement('div');
  box.className = 'aviso-app';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Instalar o aplicativo da farmácia');
  box.innerHTML =
    '<img src="img/app-icon-192.png" alt="" width="48" height="48">' +
    '<div class="aviso-app-texto">' +
      '<strong>Instale a Droga G no seu celular</strong>' +
      '<p class="instrucao">Fica com ícone próprio, abre mais rápido e '
      + 'funciona mesmo sem internet.</p>' +
      dica +
    '</div>' +
    (promptInstalar ? '<button type="button" class="aviso-app-botao" data-instalar-agora>Instalar</button>' : '') +
    '<button type="button" class="aviso-app-fechar" aria-label="Fechar aviso">&times;</button>';
  document.body.appendChild(box);

  /* Fechar no X = nunca mais mostrar.
     Sumir sozinho = some por 7 dias e volta a aparecer depois, caso a
     pessoa nao tenha visto. */
  const fechar = () => {
    localStorage.setItem(CHAVE_AVISO_APP, 'escondido');
    box.remove();
  };
  box.querySelector('.aviso-app-fechar').addEventListener('click', fechar);

  const botaoInstalar = box.querySelector('[data-instalar-agora]');
  if (botaoInstalar) {
    botaoInstalar.addEventListener('click', () => {
      const p = promptInstalar;
      if (!p) return;
      promptInstalar = null;
      instalarConfirmado = false;
      p.prompt();
      setTimeout(instalarNaoConcluiu, 6000);
    });
  }

  setTimeout(() => {
    box.remove();
    const visto = parseInt(localStorage.getItem('droga_g_app_visto') || '0', 10) || 0;
    if (!visto || Date.now() - visto > RELER_EM) {
      localStorage.setItem('droga_g_app_visto', String(Date.now()));
    }
  }, 12 * 1000);
};

/* Sem argumento, respeita as regras (ja instalado, ja fechou, ainda
   na 2a visita). Com forcar=true ignora tudo: e o que o botao do
   rodape usa, porque ali a pessoa JA pediu para ver o aviso. */
const instalarNoCelular = (forcar) => {
  if (forcar) {
    const estavaEscondido = localStorage.getItem(CHAVE_AVISO_APP);
    localStorage.removeItem('droga_g_app_visto');
    mostrarAvisoApp(true);
    // se a pessoa tinha fechado antes, continua fechado depois de ver
    if (estavaEscondido !== 'escondido') localStorage.setItem(CHAVE_AVISO_APP, '');
    return;
  }
  mostrarAvisoApp();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => instalarNoCelular());
} else {
  instalarNoCelular();
}

/* --- BOTAO "ENVIAR NO WHATSAPP" DOS DOCUMENTOS ---
   O botao do relatorio e do guia ficava com href="#" e, sem nenhuma
   acao presa, o listener generico caia no "else" e mostrava
   "Conteudo em atualizacao" no lugar de abrir o WhatsApp. E esse e o
   botao que o dono usa para me mandar os dados do Dmaster. */
document.querySelectorAll('#btnCompartilhar, #btnEnviarDmaster').forEach(b => {
  b.setAttribute('href', 'https://wa.me/5531971716274?text=' +
    encodeURIComponent('Olá! Vim pelo site da Droga G. Preciso falar sobre o site.'));
  b.setAttribute('target', '_blank');
  b.setAttribute('rel', 'noopener');
});
