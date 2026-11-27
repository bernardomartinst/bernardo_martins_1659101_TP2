document.addEventListener('DOMContentLoaded', async () => {
    try {
        // 1. Busca receitas e restaurantes do JSON Server em paralelo
        const [resReceitas, resRestaurantes] = await Promise.all([
            fetch('http://localhost:3000/receitas'),
            fetch('http://localhost:3000/restaurantes')
        ]);

        const receitas = await resReceitas.json();
        const restaurantes = await resRestaurantes.json();

        createPieChart(receitas);
        createBarChart(restaurantes);

    } catch (error) {
        console.error("Erro ao carregar os dados para os gráficos:", error);
    }
});

function createPieChart(data) {
    // Extrai as categorias de forma única
    const categorias = Array.from(new Set(data.map(item => item.categoria || 'Outros')));

    // Conta a quantidade de receitas por categoria
    const valoresPorCategoria = categorias.map(categoria => {
        const total = data.filter(item => (item.categoria || 'Outros') === categoria).length;
        return total;
    });

    const ctx = document.getElementById('divPieChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categorias,
            datasets: [{
                data: valoresPorCategoria,
                backgroundColor: [
                    'rgba(255, 99, 132, 0.7)',
                    'rgba(54, 162, 235, 0.7)',
                    'rgba(255, 206, 86, 0.7)',
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(153, 102, 255, 0.7)',
                    'rgba(255, 159, 64, 0.7)'
                ],
                borderColor: ['rgba(255, 255, 255, 1)'],
                borderWidth: 3
            }]
        },
        options: {
            responsive: false,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });            
}

function createBarChart(data) {
    const precos = Array.from(new Set(data.map(item => item.preco || 'Não informado')));
    const valores = precos.map(preco => data.filter(item => (item.preco || 'Não informado') === preco).length);

    const ctx = document.getElementById('divBarChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: precos,
            datasets: [{
                label: 'Qtd de Restaurantes',
                data: valores,
                backgroundColor: 'rgba(54, 162, 235, 0.7)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: false,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 } }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}