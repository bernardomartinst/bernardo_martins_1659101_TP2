# Meu Caderno - Sabores Pessoais

## Informações Gerais
Nome: Bernardo Martins Takahashi Arruda
Matricula: 1659101
Proposta de projeto escolhida: Um site para registrar opções gastronômicas.
Breve descrição sobre seu projeto: Catálogo gastronômico para guardar as receitas que você quer fazer e os restaurantes que quer conhecer, com destaques, favoritos, busca e gráficos para acompanhar.

Tecnologias
HTML, CSS e JavaScript
Bootstrap 5 (layout, carrossel, cards e modal)
Chart.js (gráficos)
Font Awesome (ícones)
JSON Server 0.17.4 (API REST a partir do arquivo db/db.json)

## Tecnologias
 
- HTML, CSS e JavaScript (sem frameworks)
- [Bootstrap 5](https://getbootstrap.com/) (layout, carrossel, cards e modal)
- [Chart.js](https://www.chartjs.org/) (gráficos)
- [Font Awesome](https://fontawesome.com/) (ícones)
- [JSON Server 0.17.4](https://github.com/typicode/json-server) (API REST a partir do arquivo `db/db.json`)
 
---
 
## Como executar
 
**Pré-requisito:** [Node.js](https://nodejs.org/) instalado.
 
1. Instale as dependências, na pasta raiz do projeto:
 
```bash
npm install
```
 
2. Inicie o JSON Server (a API fica em `http://localhost:3000`):
 
```bash
npm start
```
 
3. Abra o front-end a partir da **raiz do projeto**, por exemplo com a extensão *Live Server* do VS Code, abrindo o arquivo `public/index.html`.
 
> Os arquivos HTML referenciam CSS e scripts com caminhos como `/public/assets/...`, por isso o site deve ser servido a partir da raiz do projeto.
>
> O terminal do JSON Server precisa continuar aberto. Sem ele, os itens não carregam e o login não funciona.
 
---
 
## Usuários de teste
 
| Login | Senha | Perfil |
|-------|-------|--------|
| `admin` | `123` | Administrador (pode cadastrar, editar e excluir itens) |
| `user` | `123` | Usuário comum |
 
Novos usuários podem ser criados na tela de login, em **Novo usuário**. Eles são criados como usuários comuns (`admin: false`). Para tornar alguém administrador, edite o campo `admin` em `db/db.json`.
 
---
 
## Funcionalidades
 
### Para todos os visitantes
- **Home:** carrossel de itens em destaque, cards de receitas e restaurantes, gráficos e informações do autor.
- **Detalhes:** página completa de cada item, com pratos do restaurante ou passo a passo da receita.
- **Receitas e Restaurantes:** páginas que listam só um tipo de item.
- **Busca:** pesquisa por título, categoria, descrição, endereço e tags (ignora acentos e maiúsculas).
- **Status (dashboard):** gráfico de pizza de receitas por categoria e gráfico de barras de restaurantes por faixa de preço.
- **Responsivo:** menu lateral vira menu hambúrguer em telas pequenas.
 
### Para usuários logados
- **Login e logout:** a sessão fica no `sessionStorage` e o menu se adapta (aparece *Favoritos* e o *Login* vira *Logout*).
- **Favoritos:** coração vazado/preenchido nos cards e na página de detalhes, e uma página que lista só os itens favoritados.
 
### Para administradores
- **Cadastro de itens (CRUD):** a tela *Adicionar+* permite criar, visualizar, editar e excluir restaurantes e receitas. O menu e a página só são acessíveis para quem tem `admin: true`.
 
---
 
## API (JSON Server)
 
Base: `http://localhost:3000`
 
| Rota | Conteúdo |
|------|----------|
| `/usuarios` | Usuários (login, senha, nome, e-mail, `admin`) |
| `/receitas` | Receitas |
| `/restaurantes` | Restaurantes |
| `/pratosRestaurantes` | Pratos vinculados a cada restaurante (`restauranteId`) |
| `/detalhesReceitas` | Passo a passo vinculado a cada receita (`receitaId`) |
| `/categorias` | Categorias |

 
---