const API = 'http://localhost:3000';
const $ = (id) => document.getElementById(id);

// Mapa: campo do JSON -> id do input no formulário
const CRUD = {
    restaurantes: {
        tipo: 'restaurante',
        rotulo: 'Restaurante',
        form: 'form-restaurante',
        lista: 'admin-lista-restaurantes',
        id: 'rest-id',
        botao: 'rest-btn-salvar',
        tags: 'rest-tags',
        destaque: 'rest-destaque',
        dependentes: 'pratosRestaurantes',
        campos: {
            titulo: 'rest-nome',
            categoria: 'rest-categoria',
            preco: 'rest-preco',
            endereco: 'rest-endereco',
            descricaoCurta: 'rest-descricao-curta',
            descricaoCompleta: 'rest-descricao',
            imagem: 'rest-imagem'
        }
    },
    receitas: {
        tipo: 'receita',
        rotulo: 'Receita',
        form: 'form-receita',
        lista: 'admin-lista-receitas',
        id: 'rec-id',
        botao: 'rec-btn-salvar',
        tags: 'rec-tags',
        destaque: 'rec-destaque',
        dependentes: 'detalhesReceitas',
        campos: {
            titulo: 'rec-titulo',
            categoria: 'rec-categoria',
            preco: 'rec-preco',
            tempoPreparo: 'rec-tempo',
            descricaoCurta: 'rec-descricao-curta',
            descricaoCompleta: 'rec-descricao',
            imagem: 'rec-imagem'
        }
    }
};

function lerFormulario(cfg) {
    const dados = {};
    for (const [campo, idInput] of Object.entries(cfg.campos)) {
        dados[campo] = $(idInput).value.trim();
    }
    dados.tags = $(cfg.tags).value.split(',').map(t => t.trim()).filter(Boolean);
    dados.destaque = $(cfg.destaque).checked;
    return dados;
}

function preencherFormulario(cfg, item) {
    $(cfg.id).value = item.id;
    for (const [campo, idInput] of Object.entries(cfg.campos)) {
        $(idInput).value = item[campo] ?? '';
    }
    $(cfg.tags).value = (item.tags || []).join(', ');
    $(cfg.destaque).checked = !!item.destaque;
}

function limparFormulario(colecao) {
    const cfg = CRUD[colecao];
    $(cfg.form).reset();
    $(cfg.id).value = '';   // reset() não limpa o campo hidden
    $(cfg.botao).textContent = `Salvar ${cfg.rotulo}`;
}

// READ: lista os itens na tabela
async function listar(colecao) {
    const cfg = CRUD[colecao];
    const tbody = $(cfg.lista);
    if (!tbody) return;

    try {
        const resp = await fetch(`${API}/${colecao}`);
        if (!resp.ok) throw new Error(resp.status);
        const itens = await resp.json();

        if (itens.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="text-muted">Nenhum item cadastrado.</td></tr>`;
            return;
        }

        tbody.innerHTML = itens.map(item => `
            <tr>
                <td>${item.titulo || item.nome}</td>
                <td>${item.categoria || ''}</td>
                <td>${item.destaque ? 'Sim' : 'Não'}</td>
                <td class="text-end text-nowrap">
                    <a class="btn btn-sm btn-outline-secondary" href="detalhes.html?id=${item.id}&tipo=${cfg.tipo}">Ver</a>
                    <button type="button" class="btn btn-sm btn-outline-primary" data-acao="editar" data-colecao="${colecao}" data-id="${item.id}">Editar</button>
                    <button type="button" class="btn btn-sm btn-outline-danger" data-acao="excluir" data-colecao="${colecao}" data-id="${item.id}">Excluir</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Erro ao listar:', error);
        tbody.innerHTML = `<tr><td colspan="4" class="text-danger">Erro ao carregar os itens.</td></tr>`;
    }
}

// CREATE (POST) ou UPDATE (PATCH), conforme o campo hidden
async function salvar(e, colecao) {
    e.preventDefault();
    const cfg = CRUD[colecao];
    const id = $(cfg.id).value;
    const dados = lerFormulario(cfg);

    try {
        const resp = await fetch(id ? `${API}/${colecao}/${id}` : `${API}/${colecao}`, {
            method: id ? 'PATCH' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });
        if (!resp.ok) throw new Error(resp.status);

        alert(id ? `${cfg.rotulo} atualizado com sucesso!` : `${cfg.rotulo} cadastrado com sucesso!`);
        limparFormulario(colecao);
        listar(colecao);
    } catch (error) {
        console.error('Erro:', error);
        alert('Não foi possível salvar. O JSON Server está rodando?');
    }
}

// Carrega o item no formulário para edição
async function editar(colecao, id) {
    const cfg = CRUD[colecao];
    try {
        const resp = await fetch(`${API}/${colecao}/${id}`);
        if (!resp.ok) throw new Error(resp.status);
        const item = await resp.json();

        preencherFormulario(cfg, item);
        $(cfg.botao).textContent = 'Salvar alterações';
        $(cfg.form).scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Erro:', error);
        alert('Não foi possível carregar o item.');
    }
}

// DELETE (apaga também os registros vinculados: pratos ou passos)
async function excluir(colecao, id) {
    const cfg = CRUD[colecao];
    if (!confirm('Tem certeza que deseja excluir este item?')) return;

    try {
        const resp = await fetch(`${API}/${colecao}/${id}?_dependent=${cfg.dependentes}`, { method: 'DELETE' });
        if (!resp.ok) throw new Error(resp.status);

        if ($(cfg.id).value === String(id)) limparFormulario(colecao);
        listar(colecao);
    } catch (error) {
        console.error('Erro:', error);
        alert('Não foi possível excluir o item.');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    Object.keys(CRUD).forEach(colecao => {
        const form = $(CRUD[colecao].form);
        if (form) form.addEventListener('submit', (e) => salvar(e, colecao));
        listar(colecao);
    });
});

document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-acao]');
    if (!btn) return;

    const { acao, colecao, id } = btn.dataset;
    if (acao === 'editar') editar(colecao, id);
    if (acao === 'excluir') excluir(colecao, id);
    if (acao === 'cancelar') limparFormulario(colecao);
});