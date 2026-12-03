async function carregarDetalhesPagina() {
    const containerGerais = document.getElementById('detalhes-gerais');
    const containerVinculados = document.getElementById('lista-vinculados');

    if (!containerGerais) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    let tipo = params.get("tipo");

    if (!id) {
        containerGerais.innerHTML = `<div class="alert alert-danger">Erro: Nenhum ID foi fornecido na URL.</div>`;
        return;
    }

    try {
        let colecaoPrincipal = tipo === 'restaurante' ? 'restaurantes' : 'receitas';
        let response = await fetch(`http://localhost:3000/${colecaoPrincipal}/${id}`);

        if (!response.ok) {
            colecaoPrincipal = colecaoPrincipal === 'restaurantes' ? 'receitas' : 'restaurantes';
            tipo = colecaoPrincipal === 'restaurantes' ? 'receita' : 'restaurante';
            response = await fetch(`http://localhost:3000/${colecaoPrincipal}/${id}`);
        }

        if (!response.ok) {
            containerGerais.innerHTML = `<div class="alert alert-warning">Item não encontrado no sistema.</div>`;
            return;
        }

        const item = await response.json();
        const tipoItem = colecaoPrincipal === 'restaurantes' ? 'restaurante' : 'receita';
        const favorito = isFavorito(tipoItem, item.id);

        let tagsHtml = '';
        if (item.tags && Array.isArray(item.tags)) {
            tagsHtml = item.tags.map(tag => `<span class="badge bg-light text-dark border me-1">${tag}</span>`).join('');
        }

        const nomeItem = item.titulo || item.nome;
        const descCompleta = item.descricaoCompleta || item.conteudo || item.descricao;
        const imgItem = item.imagem || item.imagemPrincipal;
        const categoriaItem = item.categoria || item.tipo;

        containerGerais.innerHTML = `
            <div class="col-md-5">
                <img src="${imgItem}" class="img-fluid rounded shadow" alt="${nomeItem}" style="max-height: 350px; width: 100%; object-fit: cover;">
            </div>
            <div class="col-md-7">
                <span class="badge bg-primary mb-2">${categoriaItem}</span>

                <div class="d-flex align-items-center gap-3">
                    <h2 class="mb-0">${nomeItem}</h2>
                    <button type="button"
                            class="btn btn-light rounded-circle btn-favorito fs-4 ${favorito ? 'text-danger' : ''}"
                            data-id="${item.id}" data-tipo="${tipoItem}"
                            aria-label="Favoritar" aria-pressed="${favorito}">
                        ${favorito ? '♥' : '♡'}
                    </button>
                </div>
                <p class="text-success fs-5 fw-bold">${item.preco || ''}</p>
                ${item.endereco ? `<p class="text-muted"><strong>Endereço:</strong> ${item.endereco}</p>` : ''}
                
                <hr>
                
                <h5>Descrição Completa</h5>
                <p>${descCompleta}</p>
                
                <div class="mt-3">
                    <strong>Tags:</strong>
                    <div class="mt-1">${tagsHtml || '<span class="text-muted">Nenhuma tag informada</span>'}</div>
                </div>
            </div>
        `;


        if (containerVinculados) {
            if (colecaoPrincipal === 'restaurantes') {
                const resPratos = await fetch(`http://localhost:3000/pratosRestaurantes?restauranteId=${id}`);
                const pratos = await resPratos.json();

                if (pratos.length > 0) {
                    containerVinculados.innerHTML = `
                        <h3 class="mb-3 w-100 text-white">Pratos do Restaurante</h3>
                        ${pratos.map(p => `
                            <div class="col">
                                <div class="card h-100 shadow-sm" style="border: 4px solid lightblue; border-radius: 8px;"w>
                                    ${p.imagem ? `<img src="${p.imagem}" class="card-img-top" alt="${p.nome}" style="height: 160px; object-fit: cover;">` : ''}
                                    <div class="card-body">
                                        <h5 class="card-title">${p.nome}</h5>
                                        <p class="card-text text-muted">${p.descricao}</p>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    `;
                } else {
                    containerVinculados.innerHTML = `<p class="text-muted">Nenhum prato cadastrado para este restaurante.</p>`;
                }

            } else {
                const resPassos = await fetch(`http://localhost:3000/detalhesReceitas?receitaId=${id}`);
                const passos = await resPassos.json();

                if (passos.length > 0) {
                    containerVinculados.innerHTML = `
                        <h3 class="mb-3 w-100 text-white">Modo de Preparo (Passo a Passo)</h3>
                        <div class="row row-cols-1 g-3 w-100">
                            ${passos.map(p => `
                                <div class="col">
                                    <div class="card shadow-sm flex-md-row align-items-center p-3" style="border: 4px solid lightblue; border-radius: 8px;">
                                        ${p.imagem ? `<img src="${p.imagem}" class="rounded me-md-3 mb-3 mb-md-0" alt="${p.titulo}" style="width: 120px; height: 120px; object-fit: cover;">` : ''}
                                        <div>
                                            <h5 class="mb-1 text-primary">Passo ${p.passo}: ${p.titulo}</h5>
                                            <p class="mb-0 text-muted">${p.descricao}</p>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    `;
                } else {
                    containerVinculados.innerHTML = `<p class="text-muted">Nenhum detalhe de preparo cadastrado para esta receita.</p>`;
                }
            }
        }

    } catch (error) {
        console.error("Erro ao carregar detalhes:", error);
        containerGerais.innerHTML = `<div class="alert alert-danger">Erro ao carregar os dados do servidor.</div>`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarDetalhesPagina();
});