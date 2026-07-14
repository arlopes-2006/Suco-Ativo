let categoriaAtiva = 'todos';
let termoBusca = '';
let produtoAcucarId = null;

function alternarMenuCliente(){
  document.getElementById('menuCliente').classList.toggle('aberto');
  document.getElementById('overlayCliente').classList.toggle('ativo');
}

function trocarAbaCliente(aba){
  document.querySelectorAll('.aba-cliente').forEach(el => el.classList.remove('ativa'));
  document.querySelectorAll('[data-cliente-aba]').forEach(el => el.classList.remove('ativo'));
  document.getElementById(`aba-cliente-${aba}`).classList.add('ativa');
  document.querySelector(`[data-cliente-aba="${aba}"]`).classList.add('ativo');
  document.getElementById('menuCliente').classList.remove('aberto');
  document.getElementById('overlayCliente').classList.remove('ativo');
  if(aba === 'perfil') carregarPerfil();
  if(aba === 'plano') renderizarMeuPlano();
}

document.querySelectorAll('[data-cliente-aba]').forEach(botao => {
  botao.addEventListener('click', () => trocarAbaCliente(botao.dataset.clienteAba));
});

function sair(){
  localStorage.removeItem('sa_usuario_logado');
  window.location.href = 'index.html';
}

function usuarioAtual(){
  return usuarioLogado();
}

function atualizarCabecalho(){
  const usuario = usuarioAtual();
  const loja = obterLoja();
  document.getElementById('descricaoLoja').textContent = loja.descricao;
  document.getElementById('infoLoja').innerHTML = `
    <strong>${loja.nome}</strong>
    <span>${loja.endereco}</span>
    <span>${loja.horario}</span>
    <span>${loja.telefone || 'Telefone nao informado'}</span>
  `;
  if(usuario){
    document.getElementById('nomeUsuario').textContent = usuario.nome;
    document.getElementById('enderecoUsuario').textContent = usuario.endereco || loja.endereco;
  }
}

function assinarPlano(nome, valor, quantidade){
  if(!usuarioAtual()){
    alert('Entre ou crie uma conta para assinar um plano.');
    window.location.href = 'index.html';
    return;
  }
  atualizarUsuarioLogado({
    plano: {
      nome,
      valor,
      quantidade,
      recebidos: 0,
      ativo: false,
      statusPagamento: 'pendente',
      sabores: [],
      desde: new Date().toISOString()
    }
  });
  alert(`Plano ${nome} criado. Ele fica ativo depois do pagamento.`);
  trocarAbaCliente('plano');
}

function pagarPlano(){
  const usuario = usuarioAtual();
  if(!usuario || !usuario.plano) return;
  atualizarUsuarioLogado({
    plano: { ...usuario.plano, ativo: true, statusPagamento: 'pago', pagoEm: new Date().toISOString() }
  });
  renderizarMeuPlano();
  atualizarCabecalho();
}

function renderizarCategorias(){
  const lista = document.getElementById('listaCategorias');
  const categorias = obterCategorias();
  lista.innerHTML = [
    '<div class="chip ativo" data-categoria="todos">Todos</div>',
    ...categorias.map(c => `<div class="chip" data-categoria="${c.id}">${c.nome}</div>`)
  ].join('');
}

function abrirModalAcucar(idProduto){
  produtoAcucarId = idProduto;
  const produto = obterProdutos().find(p => p.id === idProduto);
  document.getElementById('modalProdutoNome').textContent = produto ? produto.nome : '';
  document.getElementById('modalAcucar').classList.add('ativo');
}

function fecharModalAcucar(){
  produtoAcucarId = null;
  document.getElementById('modalAcucar').classList.remove('ativo');
}

function confirmarAcucar(acucar){
  if(produtoAcucarId){
    adicionarAoCarrinho(produtoAcucarId, acucar);
  }
  fecharModalAcucar();
}

function renderizarProdutos(){
  PRODUTOS = obterProdutos();
  const grade = document.getElementById('gradeProdutos');
  const filtrados = PRODUTOS.filter(p => {
    const bateCategoria = categoriaAtiva === 'todos' || p.categoria === categoriaAtiva;
    const texto = `${p.nome} ${p.desc}`.toLowerCase();
    const bateBusca = texto.includes(termoBusca.toLowerCase());
    return bateCategoria && bateBusca;
  });

  if(filtrados.length === 0){
    grade.innerHTML = '<p class="vazio">Nenhum suco encontrado por aqui.</p>';
    return;
  }

  grade.innerHTML = filtrados.map(p => `
    <div class="cartao-produto">
      <div class="imagem-produto" style="background:linear-gradient(180deg, ${p.cores[1]}33, ${p.cores[1]}11)">
        ${imagemProduto(p)}
      </div>
      <div class="nome-produto">${p.nome}</div>
      <div class="desc-produto">${p.desc}</div>
      <div class="linha-preco">
        <span class="preco">${formatarPreco(p.preco)}</span>
        <button class="btn-add" onclick="abrirModalAcucar(${p.id})">+</button>
      </div>
    </div>
  `).join('');
}

document.getElementById('listaCategorias').addEventListener('click', event => {
  const chip = event.target.closest('.chip');
  if(!chip) return;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('ativo'));
  chip.classList.add('ativo');
  categoriaAtiva = chip.dataset.categoria;
  renderizarProdutos();
});

document.getElementById('campoBusca').addEventListener('input', event => {
  termoBusca = event.target.value;
  renderizarProdutos();
});

function carregarPerfil(){
  const usuario = usuarioAtual();
  if(!usuario) return;
  document.getElementById('perfilNome').value = usuario.nome || '';
  document.getElementById('perfilIdade').value = usuario.idade || '';
  document.getElementById('perfilAltura').value = usuario.altura || '';
  document.getElementById('perfilSexo').value = usuario.sexo || '';
  document.getElementById('perfilEndereco').value = usuario.endereco || '';
  document.getElementById('perfilPreview').innerHTML = usuario.foto ? `<img src="${usuario.foto}" alt="${usuario.nome}">` : '<span>Sem foto</span>';
  document.getElementById('perfilPlanoAtual').textContent = usuario.plano ? `${usuario.plano.nome} - ${usuario.plano.statusPagamento || 'pendente'}` : 'Nenhum plano contratado.';
}

document.getElementById('perfilFoto').addEventListener('change', event => {
  const arquivo = event.target.files[0];
  if(!arquivo) return;
  const leitor = new FileReader();
  leitor.onload = () => {
    document.getElementById('perfilPreview').innerHTML = `<img src="${leitor.result}" alt="Foto do perfil">`;
    document.getElementById('perfilPreview').dataset.foto = leitor.result;
  };
  leitor.readAsDataURL(arquivo);
});

document.getElementById('formPerfil').addEventListener('submit', event => {
  event.preventDefault();
  const usuario = usuarioAtual();
  const foto = document.getElementById('perfilPreview').dataset.foto || usuario.foto || '';
  atualizarUsuarioLogado({
    nome: document.getElementById('perfilNome').value.trim(),
    idade: document.getElementById('perfilIdade').value,
    altura: document.getElementById('perfilAltura').value.trim(),
    sexo: document.getElementById('perfilSexo').value,
    endereco: document.getElementById('perfilEndereco').value.trim(),
    foto
  });
  document.getElementById('msgPerfil').textContent = 'Perfil salvo.';
  atualizarCabecalho();
  carregarPerfil();
});

function renderizarMeuPlano(){
  const usuario = usuarioAtual();
  const plano = usuario?.plano;
  const detalhe = document.getElementById('detalhePlano');
  const sabores = document.getElementById('saboresPlano');
  const btnPagar = document.getElementById('btnPagarPlano');
  const btnSalvar = document.getElementById('btnSalvarSabores');

  if(!plano){
    detalhe.innerHTML = '<p class="vazio-admin">Voce ainda nao contratou um plano.</p>';
    sabores.innerHTML = '';
    btnPagar.style.display = 'none';
    btnSalvar.style.display = 'none';
    return;
  }

  const percentual = Math.min(100, ((plano.recebidos || 0) / plano.quantidade) * 100);
  detalhe.innerHTML = `
    <div class="linha-admin"><div><strong>${plano.nome}</strong><span>${formatarPreco(plano.valor)} - ${plano.statusPagamento}</span></div><b>${plano.ativo ? 'Ativo' : 'Pendente'}</b></div>
    <div class="barra-progresso"><span style="width:${percentual}%"></span></div>
    <p class="texto-miudo">${plano.recebidos || 0} de ${plano.quantidade} sucos utilizados. Entrega: 5 sucos toda segunda.</p>
  `;

  const escolhidos = plano.sabores || [];
  sabores.innerHTML = obterProdutos().map(p => `
    <label class="opcao-sabor">
      <input type="checkbox" value="${p.id}" ${escolhidos.includes(p.id) ? 'checked' : ''}>
      <span>${p.nome}</span>
    </label>
  `).join('');

  btnPagar.style.display = plano.statusPagamento === 'pago' ? 'none' : 'block';
  btnSalvar.style.display = 'block';
}

function salvarSaboresPlano(){
  const usuario = usuarioAtual();
  if(!usuario || !usuario.plano) return;
  const sabores = Array.from(document.querySelectorAll('#saboresPlano input:checked')).map(input => Number(input.value));
  atualizarUsuarioLogado({ plano: { ...usuario.plano, sabores } });
  renderizarMeuPlano();
}

renderizarCategorias();
atualizarCabecalho();
renderizarProdutos();
carregarPerfil();
renderizarMeuPlano();
