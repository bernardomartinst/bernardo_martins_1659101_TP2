const LOGIN_URL = "login.html";
// Coloque a URL completa do seu JSON Server (ex.: "http://localhost:3000/usuarios" ou a URL do seu servidor)
const apiUrl = "http://localhost:3000/usuarios";

let db_usuarios = [];
let usuarioCorrente = {};

function generateUUID() {
  var d = new Date().getTime();
  var d2 = (performance && performance.now && (performance.now() * 1000)) || 0;
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16;
    if (d > 0) {
      r = (d + r) % 16 | 0;
      d = Math.floor(d / 16);
    } else {
      r = (d2 + r) % 16 | 0;
      d2 = Math.floor(d2 / 16);
    }
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

function displayMessage(msg) {
  alert(msg);
}

async function initLoginApp() {
  const usuarioCorrenteJSON = sessionStorage.getItem('usuarioCorrente');
  if (usuarioCorrenteJSON) {
    try {
      usuarioCorrente = JSON.parse(usuarioCorrenteJSON);
    } catch (_) {
      usuarioCorrente = {};
    }
  }

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    db_usuarios = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Erro ao ler usuários via API JSONServer:', error);
    displayMessage("Erro ao ler usuários do servidor.");
  }
}

function loginUser(login, senha) {
  if (!Array.isArray(db_usuarios)) return false;

  const usuario = db_usuarios.find(
    (u) => u.login === login && u.senha === senha
  );

  if (usuario) {
    usuarioCorrente = {
      id: usuario.id,
      login: usuario.login,
      email: usuario.email,
      nome: usuario.nome,
      admin: usuario.admin === true
    };
    sessionStorage.setItem('usuarioCorrente', JSON.stringify(usuarioCorrente));
    return true;
  }

  return false;
}

function logoutUser() {
  usuarioCorrente = {};
  sessionStorage.removeItem('usuarioCorrente');
  window.location.href = 'index.html';  
}

async function addUser(nome, login, senha, email) {
  const usuario = {
    id: generateUUID(),
    login,
    senha,
    nome,
    email,
    admin: false
  };

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(usuario)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const criado = await response.json();
    db_usuarios.push(criado || usuario);
    return true;
  } catch (error) {
    console.error('Erro ao inserir usuário via API JSONServer:', error);
    displayMessage("Erro ao inserir usuário.");
    return false;
  }
}
function isLogado() {
  try {
    const u = JSON.parse(sessionStorage.getItem('usuarioCorrente'));
    return !!(u && u.id);
  } catch (_) {
    return false;
  }
}

function atualizarMenu() {
  const logado = isLogado();
  const itemAuth = document.getElementById('item-auth');
  const itemFav = document.getElementById('menu-favoritos');
  const itemAdd = document.getElementById('menu-adicionar');

  // Favoritos só aparece para usuário logado
  if (itemFav) itemFav.classList.toggle('d-none', !logado);
  if (itemAdd) itemAdd.classList.toggle('d-none', !isAdmin());

  // Login <-> Logout
  if (itemAuth) {
    itemAuth.innerHTML = logado
      ? '<a href="#" id="btn-logout">Logout</a>'
      : '<a href="login.html">Login</a>';

    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
      btnLogout.addEventListener('click', (e) => {
        e.preventDefault();
        logoutUser();
      });
    }
  }
}

function isAdmin() {
  try {
    const u = JSON.parse(sessionStorage.getItem('usuarioCorrente'));
    return !!(u && u.admin === true);
  } catch (_) {
    return false;
  }
}

document.addEventListener('DOMContentLoaded', atualizarMenu);

initLoginApp();