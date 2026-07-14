// Autenticacao simulada no navegador (localStorage).
// Login inicial do administrador: usuario "admin" e senha "admin123".

const ADMIN_PADRAO = {
  nome: 'admin',
  telefone: '',
  senha: 'admin123',
  endereco: 'Painel Administrativo',
  tipo: 'admin',
  plano: null
};

function lerUsuarios(){
  const usuarios = JSON.parse(localStorage.getItem('sa_usuarios') || '[]');
  if(!usuarios.some(u => u.tipo === 'admin')){
    usuarios.unshift(ADMIN_PADRAO);
    salvarUsuarios(usuarios);
  }
  return usuarios;
}

function salvarUsuarios(lista){
  localStorage.setItem('sa_usuarios', JSON.stringify(lista));
}

function definirUsuarioLogado(usuario){
  localStorage.setItem('sa_usuario_logado', JSON.stringify(usuario));
}

function usuarioLogado(){
  return JSON.parse(localStorage.getItem('sa_usuario_logado') || 'null');
}

function atualizarUsuarioLogado(dados){
  const atual = usuarioLogado();
  if(!atual) return null;
  const atualizado = { ...atual, ...dados };
  definirUsuarioLogado(atualizado);

  const usuarios = lerUsuarios().map(u => {
    if(u.nome.toLowerCase() === atual.nome.toLowerCase()) return atualizado;
    return u;
  });
  salvarUsuarios(usuarios);
  return atualizado;
}

// ---------- Login ----------
const formLogin = document.getElementById('formLogin');
if(formLogin){
  formLogin.addEventListener('submit', function(e){
    e.preventDefault();
    const nome = document.getElementById('usuario').value.trim();
    const senha = document.getElementById('senha').value;
    const msg = document.getElementById('msgErro');

    const usuarios = lerUsuarios();
    const encontrado = usuarios.find(u => u.nome.toLowerCase() === nome.toLowerCase() && u.senha === senha);

    if(!encontrado){
      msg.textContent = 'Usuario ou senha invalidos.';
      return;
    }

    msg.textContent = '';
    definirUsuarioLogado(encontrado);
    window.location.href = encontrado.tipo === 'admin' ? 'admin.html' : 'loja.html';
  });
}

// ---------- Cadastro ----------
const formCadastro = document.getElementById('formCadastro');
if(formCadastro){
  formCadastro.addEventListener('submit', function(e){
    e.preventDefault();
    const nome = document.getElementById('nome').value.trim();
    const telefone = document.getElementById('telefone').value.trim();
    const senha = document.getElementById('senha').value;
    const msg = document.getElementById('msgErro');

    const usuarios = lerUsuarios();
    if(usuarios.some(u => u.nome.toLowerCase() === nome.toLowerCase())){
      msg.textContent = 'Esse nome de usuario ja existe.';
      return;
    }

    const novoUsuario = {
      nome,
      telefone,
      senha,
      endereco: 'Av. Brasil, 1234 - Centro',
      tipo: 'assinante',
      plano: null
    };
    usuarios.push(novoUsuario);
    salvarUsuarios(usuarios);
    definirUsuarioLogado(novoUsuario);
    window.location.href = 'loja.html';
  });
}

// ---------- Redefinir senha ----------
const formRedefinir = document.getElementById('formRedefinir');
if(formRedefinir){
  formRedefinir.addEventListener('submit', function(e){
    e.preventDefault();
    const nova = document.getElementById('novaSenha').value;
    const confirma = document.getElementById('confirmaSenha').value;
    const msgErro = document.getElementById('msgErro');
    const msgSucesso = document.getElementById('msgSucesso');

    if(nova !== confirma){
      msgErro.textContent = 'As senhas nao coincidem.';
      msgSucesso.textContent = '';
      return;
    }
    msgErro.textContent = '';
    msgSucesso.textContent = 'Senha alterada com sucesso! Redirecionando...';
    setTimeout(() => window.location.href = 'index.html', 1500);
  });
}
