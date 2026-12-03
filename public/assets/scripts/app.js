
async function fetchItems(colecao) {
    try {
        const response = await fetch(`http://localhost:3000/${colecao}`); // ou fetch se preferir
        if (!response.ok) throw new Error(`Erro ao buscar ${colecao}`);
        return await response.json();
    } catch (error) {
        console.error("Erro na requisição:", error);
        return [];
    }
}

function createCard(item, colecao) {
    const col = document.createElement('div');
    col.className = 'col';

    const tipoItem = colecao === 'restaurantes' ? 'restaurante' : 'receita';
    const favorito = isFavorito(tipoItem, item.id);

    col.innerHTML = `
        <div class="card h-100 shadow-sm">
            <div class="position-relative">
                <button type="button"
                        class="btn btn-light btn-sm rounded-circle position-absolute top-0 end-0 m-2 btn-favorito ${favorito ? 'text-danger' : ''}"
                        data-id="${item.id}" data-tipo="${tipoItem}"
                        aria-label="Favoritar" aria-pressed="${favorito}">
                    ${favorito ? '♥' : '♡'}
                </button>
                <img src="${item.imagem || item.imagemPrincipal}" class="card-img-top" alt="${item.titulo || item.nome}" style="height: 200px; object-fit: cover;">
            </div>
            <div class="card-body d-flex flex-column">
                <span class="badge bg-secondary mb-2 align-self-start">${item.categoria || item.tipo}</span>
                <h5 class="card-title">${item.titulo || item.nome}</h5>
                <p class="card-text text-muted">${item.descricaoCurta || item.descricao}</p>
                <p class="card-text fw-bold text-success mt-auto">${item.preco || 'Preço sob consulta'}</p>
                <a href="detalhes.html?id=${item.id}&tipo=${tipoItem}" class="btn btn-primary mt-2">Ver detalhes</a>
            </div>
        </div>
    `;
    return col;
}

// 3. Limpa a lista e adiciona os cards na tela
function renderCards(items, containerId, colecao) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';

    if (items.length === 0) {
        container.innerHTML = `<p class="text-muted">Nenhum item encontrado.</p>`;
        return;
    }

    items.forEach(item => {
        const cardElement = createCard(item, colecao);
        container.appendChild(cardElement);
    });
}

// 4. Inicializa o carregamento da Home
async function initHome() {
    const containerRestaurantes = document.getElementById('lista-restaurantes');
    const containerReceitas = document.getElementById('lista-receitas');

    if (containerRestaurantes) {
        const restaurantes = await fetchItems('restaurantes');
        renderCards(restaurantes, 'lista-restaurantes', 'restaurantes');
    }

    if (containerReceitas) {
        const receitas = await fetchItems('receitas');
        renderCards(receitas, 'lista-receitas', 'receitas');
    }
}

async function carregarCarrosselDestaques() {
    const containerInner = document.getElementById('carousel-inner');
    const containerIndicators = document.getElementById('carousel-indicators');
    
    if (!containerInner || !containerIndicators) return;

    const receitas = await fetchItems('receitas');
    const restaurantes = await fetchItems('restaurantes');

    const receitasDestaque = receitas.filter(item => item.destaque);
    const restaurantesDestaque = restaurantes.filter(item => item.destaque);
    
    const listaDestaques = [...receitasDestaque, ...restaurantesDestaque];

    if (listaDestaques.length === 0) return;

    let htmlInner = '';
    let htmlIndicators = '';

    listaDestaques.forEach((item, index) => {
        const isActive = index === 0 ? 'active' : '';
        const tipoItem = item.endereco ? 'restaurante' : 'receita';
        
        const nomeItem = item.titulo || item.nome;
        const descItem = item.descricaoCurta || item.descricao;
        const imgItem = item.imagem || item.imagemPrincipal;

        htmlIndicators += `
            <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="${index}" class="${isActive}" aria-current="${index === 0 ? 'true' : 'false'}" aria-label="Slide ${index + 1}"></button>
        `;

        htmlInner += `
            <div class="carousel-item ${isActive}">
                <a href="detalhes.html?id=${item.id}&tipo=${tipoItem}">
                    <img src="${imgItem}" class="d-block w-100" alt="${nomeItem}" style="height: 350px; object-fit: cover;">
                    <div class="carousel-caption d-none d-md-block bg-dark bg-opacity-50 rounded p-2">
                        <h5>${nomeItem}</h5>
                        <p>${descItem}</p>
                    </div>
                </a>
            </div>
        `;
    });

    containerInner.innerHTML = htmlInner;
    containerIndicators.innerHTML = htmlIndicators;

    const myCarousel = document.getElementById('carouselExampleIndicators');
    if (myCarousel) {
        new bootstrap.Carousel(myCarousel, {
            interval: 5000,
            ride: 'carousel'
        });
    }
}

function chaveFavoritos() {
    try {
        const u = JSON.parse(sessionStorage.getItem('usuarioCorrente'));
        return `favoritos_${u && u.id ? u.id : 'anonimo'}`;
    } catch (_) {
        return 'favoritos_anonimo';
    }
}

function getFavoritos() {
    try {
        return JSON.parse(localStorage.getItem(chaveFavoritos())) || [];
    } catch {
        return [];
    }
}

function isFavorito(tipo, id) {
    return getFavoritos().some(f => f.tipo === tipo && String(f.id) === String(id));
}

// Retorna true se virou favorito, false se foi removido
function toggleFavorito(tipo, id) {
    let favoritos = getFavoritos();

    if (isFavorito(tipo, id)) {
        favoritos = favoritos.filter(f => !(f.tipo === tipo && String(f.id) === String(id)));
        localStorage.setItem(chaveFavoritos(), JSON.stringify(favoritos));
        return false;
    }

    favoritos.push({ tipo, id: String(id) });
    localStorage.setItem(chaveFavoritos(), JSON.stringify(favoritos));
    return true;
}

document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-favorito');
    if (!btn) return;

    if (!isLogado()) {
    window.location.href = 'login.html';
    return;
}

    const ativo = toggleFavorito(btn.dataset.tipo, btn.dataset.id);

    btn.textContent = ativo ? '♥' : '♡';
    btn.classList.toggle('text-danger', ativo);
    btn.setAttribute('aria-pressed', ativo);

    if (!ativo && document.getElementById('lista-favoritos')) {
        btn.closest('.col').remove();

        const container = document.getElementById('lista-favoritos');
        if (container.children.length === 0) {
            container.innerHTML = `<p class="text-muted">Você ainda não favoritou nada.</p>`;
        }
    }
})

async function initFavoritos() {
    const container = document.getElementById('lista-favoritos');
    if (!container) return;

    const [restaurantes, receitas] = await Promise.all([
        fetchItems('restaurantes'),
        fetchItems('receitas')
    ]);

    container.innerHTML = '';

    const itens = [
        ...restaurantes
            .filter(r => isFavorito('restaurante', r.id))
            .map(r => ({ item: r, colecao: 'restaurantes' })),
        ...receitas
            .filter(r => isFavorito('receita', r.id))
            .map(r => ({ item: r, colecao: 'receitas' }))
    ];

    if (itens.length === 0) {
        container.innerHTML = `<p class="text-muted">Você ainda não favoritou nada.</p>`;
        return;
    }

    itens.forEach(({ item, colecao }) => container.appendChild(createCard(item, colecao)));
}

async function initPaginaReceitas() {
    const container = document.getElementById('pagina-receitas');
    if (!container) return;

    const receitas = await fetchItems('receitas');
    renderCards(receitas, 'pagina-receitas', 'receitas');
}

async function initPaginaRestaurantes() {
    const container = document.getElementById('pagina-restaurantes');
    if (!container) return;

    const restaurantes = await fetchItems('restaurantes');
    renderCards(restaurantes, 'pagina-restaurantes', 'restaurantes');
}

function normalizar(texto) {
    return String(texto || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

// Todas as palavras digitadas precisam aparecer em algum campo do item
function itemCombina(item, palavras) {
    const texto = normalizar([
        item.titulo, item.nome, item.categoria, item.tipo,
        item.descricaoCurta, item.descricao, item.descricaoCompleta,
        item.endereco, ...(item.tags || [])
    ].join(' '));

    return palavras.every(p => texto.includes(p));
}

async function initBusca() {
    const container = document.getElementById('resultado-busca');
    if (!container) return;

    const q = (new URLSearchParams(window.location.search).get('q') || '').trim();
    const titulo = document.getElementById('titulo-busca');

    // Mantém o termo digitado no campo do header
    const campo = document.querySelector('input[name="q"]');
    if (campo) campo.value = q;

    if (!q) {
        container.innerHTML = `<p class="text-white">Digite algo para buscar.</p>`;
        return;
    }

    const palavras = normalizar(q).split(/\s+/).filter(Boolean);

    const [receitas, restaurantes] = await Promise.all([
        fetchItems('receitas'),
        fetchItems('restaurantes')
    ]);

    const resultados = [
        ...receitas.filter(r => itemCombina(r, palavras)).map(item => ({ item, colecao: 'receitas' })),
        ...restaurantes.filter(r => itemCombina(r, palavras)).map(item => ({ item, colecao: 'restaurantes' }))
    ];

    titulo.textContent = `Resultados para "${q}" (${resultados.length})`;
    container.innerHTML = '';

    if (resultados.length === 0) {
        container.innerHTML = `<p class="text-white">Nenhum item encontrado.</p>`;
        return;
    }

    resultados.forEach(({ item, colecao }) => container.appendChild(createCard(item, colecao)));
}

document.addEventListener('DOMContentLoaded', () => {
    initHome();
    carregarCarrosselDestaques();
    initFavoritos();
    initPaginaReceitas();
    initPaginaRestaurantes();
    initBusca();
});