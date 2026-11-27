document.addEventListener('DOMContentLoaded', () => {
    // 1. Cadastro de Restaurante
    const formRestaurante = document.getElementById('form-restaurante');
    if (formRestaurante) {
        formRestaurante.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const novoRestaurante = {
                nome: document.getElementById('rest-nome').value,
                categoria: document.getElementById('rest-categoria').value,
                preco: document.getElementById('rest-preco').value,
                endereco: document.getElementById('rest-endereco').value,
                descricao: document.getElementById('rest-descricao').value,
                imagem: document.getElementById('rest-imagem').value,
                tags: [document.getElementById('rest-categoria').value, "Destaque"]
            };

            try {
                const response = await fetch('http://localhost:3000/restaurantes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(novoRestaurante)
                });

                if (response.ok) {
                    alert('Restaurante cadastrado com sucesso!');
                    window.location.href = 'index.html';
                } else {
                    alert('Erro ao salvar o restaurante no servidor.');
                }
            } catch (error) {
                console.error('Erro:', error);
                alert('Não foi possível conectar ao JSON Server.');
            }
        });
    }

    // 2. Cadastro de Receita
    const formReceita = document.getElementById('form-receita');
    if (formReceita) {
        formReceita.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const novaReceita = {
                titulo: document.getElementById('rec-titulo').value,
                categoria: document.getElementById('rec-categoria').value,
                tempo: document.getElementById('rec-tempo').value,
                descricao: document.getElementById('rec-descricao').value,
                imagem: document.getElementById('rec-imagem').value,
                tags: [document.getElementById('rec-categoria').value, "Caseira"]
            };

            try {
                const response = await fetch('http://localhost:3000/receitas', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(novaReceita)
                });

                if (response.ok) {
                    alert('Receita cadastrada com sucesso!');
                    window.location.href = 'index.html';
                } else {
                    alert('Erro ao salvar a receita no servidor.');
                }
            } catch (error) {
                console.error('Erro:', error);
                alert('Não foi possível conectar ao JSON Server.');
            }
        });
    }
});