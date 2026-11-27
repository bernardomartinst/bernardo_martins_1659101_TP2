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

    col.innerHTML = `
        <div class="card h-100 shadow-sm">
            <img src="${item.imagem || item.imagemPrincipal}" class="card-img-top" alt="${item.titulo || item.nome}" style="height: 200px; object-fit: cover;">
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


document.addEventListener('DOMContentLoaded', () => {
    initHome();
    carregarCarrosselDestaques();
});