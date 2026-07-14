const adminAtual = usuarioLogado();
if(!adminAtual || adminAtual.tipo !== 'admin'){
  window.location.href = 'index.html';
}

let produtosAdmin = obterProdutos();
let categoriasAdmin = obterCategorias();
let fotoTemporaria = '';

function alternarMenuAdmin(){
  document.getElementById('menuAdmin').classList.toggle('aberto');
  document.getElementById('overlayAdmin').classList.toggle('ativo');
}

function trocarAbaAdmin(aba){
  document.querySelectorAll('.aba-admin').forEach(el => el.classList.remove('ativa'));
  document.querySelectorAll('[data-admin-aba]').forEach(el => el.classList.remove('ativo'));
  document.getElementById(`aba-${aba}`).classList.add('ativa');
  document.querySelector(`[data-admin-aba="${aba}"]`).classList.add('ativo');
  document.getElementById('tituloAdmin').textContent = {
    painel: 'Painel administrativo',
    loja: 'Informacoes da loja',
    catalogo: 'Produtos',
    categorias: 'Categorias',
    financeiro: 'Financeiro',
    usuarios: 'Usuarios'
  }[aba];
  document.getElementById('menuAdmin').classList.remove('aberto');
  document.getElementById('overlayAdmin').classList.remove('ativo');
}

document.querySelectorAll('[data-admin-aba]').forEach(botao => {
  botao.addEventListener('click', () => trocarAbaAdmin(botao.dataset.adminAba));
});

function sairAdmin(){
  localStorage.removeItem('sa_usuario_logado');
  window.location.href = 'index.html';
}

function usuariosClientes(){
  return lerUsuarios().filter(u => u.tipo !== 'admin');
}

function planosPagos(){
  return usuariosClientes().filter(u => u.plano && u.plano.statusPagamento === 'pago');
}

function totaisFinanceiros(){
  const pedidos = obterPedidos();
  const gastos = obterGastos();
  const receitaAvulso = pedidos.filter(p => (p.tipo || 'avulso') === 'avulso').reduce((soma, p) => soma + Number(p.total || 0), 0);
  const receitaPlanos = planosPagos().reduce((soma, usuario) => soma + Number(usuario.plano.valor || 0), 0);
  const totalGastos = gastos.reduce((soma, gasto) => soma + Number(gasto.valor || 0), 0);
  const receitaTotal = receitaAvulso + receitaPlanos;
  const lucro = receitaTotal - totalGastos;
  const margem = receitaTotal > 0 ? (lucro / receitaTotal) * 100 : 0;
  return { receitaAvulso, receitaPlanos, totalGastos, receitaTotal, lucro, margem };
}

function renderizarMetricas(){
  const pedidos = obterPedidos();
  const sucosVendidos = pedidos.reduce((total, pedido) => {
    return total + (pedido.itens || []).reduce((soma, item) => soma + item.qtd, 0);
  }, 0);
  const fin = totaisFinanceiros();

  document.getElementById('totalUsuarios').textContent = usuariosClientes().length;
  document.getElementById('totalPlanos').textContent = planosPagos().length;
  document.getElementById('totalSucos').textContent = sucosVendidos;
  document.getElementById('totalLucro').textContent = formatarPreco(fin.lucro);

  document.getElementById('receitaAvulso').textContent = formatarPreco(fin.receitaAvulso);
  document.getElementById('receitaPlanos').textContent = formatarPreco(fin.receitaPlanos);
  document.getElementById('totalGastos').textContent = formatarPreco(fin.totalGastos);
  document.getElementById('margemLucro').textContent = `${fin.margem.toFixed(1).replace('.', ',')}%`;

  document.getElementById('resumoVendas').innerHTML = `
    <div class="linha-admin"><div><strong>Venda avulsa</strong><span>Pedidos finalizados pelo carrinho</span></div><b>${formatarPreco(fin.receitaAvulso)}</b></div>
    <div class="linha-admin"><div><strong>Planos pagos</strong><span>Assinaturas confirmadas</span></div><b>${formatarPreco(fin.receitaPlanos)}</b></div>
    <div class="linha-admin"><div><strong>Margem atual</strong><span>Lucro dividido pelo faturamento</span></div><b>${fin.margem.toFixed(1).replace('.', ',')}%</b></div>
  `;
}

function renderizarUsuarios(){
  const lista = document.getElementById('listaUsuarios');
  const usuarios = usuariosClientes();
  if(!usuarios.length){
    lista.innerHTML = '<p class="vazio-admin">Nenhum usuario cadastrado ainda.</p>';
    return;
  }
  lista.innerHTML = usuarios.map(u => {
    const plano = u.plano ? `${u.plano.nome} - ${u.plano.statusPagamento || 'pendente'}` : 'Sem plano';
    const podeEntregar = u.plano && u.plano.statusPagamento === 'pago' && (u.plano.recebidos || 0) < u.plano.quantidade;
    return `
      <div class="linha-admin">
        <div>
          <strong>${u.nome}</strong>
          <span>${u.telefone || 'Sem telefone'} - ${u.endereco || 'Sem endereco'}</span>
          <span>${u.idade ? `${u.idade} anos` : 'Idade nao informada'} - ${u.sexo || 'Sexo nao informado'}</span>
        </div>
        <div class="acoes-linha">
          <b>${plano}</b>
          ${podeEntregar ? `<button onclick="registrarEntregaPlano('${encodeURIComponent(u.nome)}')">Entregar 5</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function registrarEntregaPlano(nomeCodificado){
  const nome = decodeURIComponent(nomeCodificado);
  const usuarios = lerUsuarios().map(usuario => {
    if(usuario.nome !== nome || !usuario.plano) return usuario;
    const recebidos = Math.min(usuario.plano.quantidade, (usuario.plano.recebidos || 0) + 5);
    return { ...usuario, plano: { ...usuario.plano, recebidos, ultimaEntrega: new Date().toISOString() } };
  });
  salvarUsuarios(usuarios);
  renderizarUsuarios();
  renderizarMetricas();
}

function renderizarPedidos(){
  const lista = document.getElementById('listaPedidos');
  const pedidos = obterPedidos().slice().reverse().slice(0, 8);
  if(!pedidos.length){
    lista.innerHTML = '<p class="vazio-admin">Nenhum pedido confirmado ainda.</p>';
    return;
  }
  lista.innerHTML = pedidos.map(pedido => {
    const quantidade = (pedido.itens || []).reduce((soma, item) => soma + item.qtd, 0);
    const data = new Date(pedido.data).toLocaleDateString('pt-BR');
    return `
      <div class="linha-admin">
        <div>
          <strong>${pedido.usuario}</strong>
          <span>${quantidade} sucos - ${pedido.pagamento} - ${data}</span>
        </div>
        <b>${formatarPreco(pedido.total)}</b>
      </div>
    `;
  }).join('');
}

function carregarLoja(){
  const loja = obterLoja();
  document.getElementById('lojaNome').value = loja.nome;
  document.getElementById('lojaTelefone').value = loja.telefone;
  document.getElementById('lojaEndereco').value = loja.endereco;
  document.getElementById('lojaHorario').value = loja.horario;
  document.getElementById('lojaDescricao').value = loja.descricao;
}

document.getElementById('formLoja').addEventListener('submit', event => {
  event.preventDefault();
  salvarLoja({
    nome: document.getElementById('lojaNome').value.trim(),
    telefone: document.getElementById('lojaTelefone').value.trim(),
    endereco: document.getElementById('lojaEndereco').value.trim(),
    horario: document.getElementById('lojaHorario').value.trim(),
    descricao: document.getElementById('lojaDescricao').value.trim()
  });
  document.getElementById('msgLoja').textContent = 'Informacoes da loja salvas.';
});

function preencherCategoriasProduto(){
  const select = document.getElementById('produtoCategoria');
  select.innerHTML = categoriasAdmin.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');
}

function novaCorProduto(){
  const cores = [
    ['#f5a623','#ffd27a'],
    ['#e0455f','#ff9aad'],
    ['#6a3e9e','#b083d9'],
    ['#4f9d3d','#a3d97a'],
    ['#e2596f','#f5a3b0']
  ];
  return cores[Math.floor(Math.random() * cores.length)];
}

function novoProduto(){
  fotoTemporaria = '';
  document.getElementById('tituloFormProduto').textContent = 'Novo produto';
  document.getElementById('produtoId').value = '';
  document.getElementById('produtoNome').value = '';
  document.getElementById('produtoPreco').value = '';
  document.getElementById('produtoDesc').value = '';
  document.getElementById('produtoFoto').value = '';
  document.getElementById('produtoArquivo').value = '';
  preencherCategoriasProduto();
  document.getElementById('previewProduto').innerHTML = '';
}

function editarProduto(id){
  const produto = produtosAdmin.find(p => p.id === id);
  if(!produto) return;
  fotoTemporaria = '';
  document.getElementById('tituloFormProduto').textContent = 'Editar produto';
  document.getElementById('produtoId').value = produto.id;
  document.getElementById('produtoNome').value = produto.nome;
  document.getElementById('produtoPreco').value = produto.preco;
  document.getElementById('produtoCategoria').value = produto.categoria;
  document.getElementById('produtoDesc').value = produto.desc;
  document.getElementById('produtoFoto').value = produto.foto && !produto.foto.startsWith('data:') ? produto.foto : '';
  document.getElementById('produtoArquivo').value = '';
  renderizarPreview(produto);
}

function excluirProduto(id){
  if(!confirm('Excluir este produto?')) return;
  produtosAdmin = produtosAdmin.filter(p => p.id !== id);
  salvarProdutos(produtosAdmin);
  renderizarProdutosAdmin();
  novoProduto();
}

function renderizarProdutosAdmin(){
  const lista = document.getElementById('listaProdutosAdmin');
  if(!produtosAdmin.length){
    lista.innerHTML = '<p class="vazio-admin">Nenhum produto cadastrado.</p>';
    return;
  }
  lista.innerHTML = produtosAdmin.map(p => `
    <div class="linha-admin">
      <div>
        <strong>${p.nome}</strong>
        <span>${formatarPreco(p.preco)} - ${categoriasAdmin.find(c => c.id === p.categoria)?.nome || p.categoria}</span>
      </div>
      <div class="acoes-linha">
        <button onclick="editarProduto(${p.id})">Editar</button>
        <button class="perigo" onclick="excluirProduto(${p.id})">Excluir</button>
      </div>
    </div>
  `).join('');
}

function renderizarPreview(produto){
  document.getElementById('previewProduto').innerHTML = `
    <div class="cartao-produto">
      <div class="imagem-produto" style="background:linear-gradient(180deg, ${produto.cores[1]}33, ${produto.cores[1]}11)">
        ${imagemProduto({ ...produto, foto: fotoTemporaria || produto.foto })}
      </div>
      <div class="nome-produto">${produto.nome}</div>
      <div class="desc-produto">${produto.desc}</div>
      <div class="preco">${formatarPreco(produto.preco)}</div>
    </div>
  `;
}

document.getElementById('produtoArquivo').addEventListener('change', event => {
  const arquivo = event.target.files[0];
  if(!arquivo) return;
  const leitor = new FileReader();
  leitor.onload = () => {
    fotoTemporaria = leitor.result;
    const produto = produtoFormAtual();
    renderizarPreview(produto);
  };
  leitor.readAsDataURL(arquivo);
});

document.getElementById('produtoFoto').addEventListener('input', () => {
  if(fotoTemporaria) return;
  renderizarPreview(produtoFormAtual());
});

function produtoFormAtual(){
  return {
    id: Number(document.getElementById('produtoId').value) || Date.now(),
    nome: document.getElementById('produtoNome').value.trim() || 'Novo suco',
    preco: Number(document.getElementById('produtoPreco').value || 0),
    categoria: document.getElementById('produtoCategoria').value || categoriasAdmin[0]?.id || 'geral',
    desc: document.getElementById('produtoDesc').value.trim() || 'Descricao do sabor.',
    foto: fotoTemporaria || document.getElementById('produtoFoto').value.trim(),
    cores: novaCorProduto()
  };
}

document.getElementById('formProduto').addEventListener('submit', event => {
  event.preventDefault();
  const id = Number(document.getElementById('produtoId').value) || Date.now();
  const existente = produtosAdmin.find(p => p.id === id);
  const produto = {
    ...(existente || { id, cores: novaCorProduto() }),
    nome: document.getElementById('produtoNome').value.trim(),
    preco: Number(document.getElementById('produtoPreco').value),
    categoria: document.getElementById('produtoCategoria').value,
    desc: document.getElementById('produtoDesc').value.trim(),
    foto: fotoTemporaria || document.getElementById('produtoFoto').value.trim() || existente?.foto || ''
  };

  produtosAdmin = existente ? produtosAdmin.map(p => p.id === id ? produto : p) : [...produtosAdmin, produto];
  salvarProdutos(produtosAdmin);
  renderizarProdutosAdmin();
  editarProduto(id);
  document.getElementById('msgProduto').textContent = 'Produto salvo com sucesso.';
});

function slugCategoria(nome){
  return nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function renderizarCategoriasAdmin(){
  const lista = document.getElementById('listaCategoriasAdmin');
  lista.innerHTML = categoriasAdmin.map(c => `
    <div class="linha-admin">
      <div><strong>${c.nome}</strong><span>${c.id}</span></div>
      <button class="btn-mini perigo" onclick="excluirCategoria('${c.id}')">Excluir</button>
    </div>
  `).join('');
  preencherCategoriasProduto();
}

document.getElementById('formCategoria').addEventListener('submit', event => {
  event.preventDefault();
  const nome = document.getElementById('categoriaNome').value.trim();
  const id = slugCategoria(nome);
  if(!id || categoriasAdmin.some(c => c.id === id)){
    document.getElementById('msgCategoria').textContent = 'Categoria invalida ou ja existente.';
    return;
  }
  categoriasAdmin.push({ id, nome });
  salvarCategorias(categoriasAdmin);
  renderizarCategoriasAdmin();
  renderizarProdutosAdmin();
  document.getElementById('categoriaNome').value = '';
  document.getElementById('msgCategoria').textContent = 'Categoria criada.';
});

function excluirCategoria(id){
  if(produtosAdmin.some(p => p.categoria === id)){
    alert('Existe produto usando essa categoria. Altere o produto antes de excluir.');
    return;
  }
  categoriasAdmin = categoriasAdmin.filter(c => c.id !== id);
  salvarCategorias(categoriasAdmin);
  renderizarCategoriasAdmin();
}

document.getElementById('formGasto').addEventListener('submit', event => {
  event.preventDefault();
  const gastos = obterGastos();
  gastos.push({
    id: Date.now(),
    descricao: document.getElementById('gastoDescricao').value.trim(),
    valor: Number(document.getElementById('gastoValor').value),
    data: new Date().toISOString()
  });
  salvarGastos(gastos);
  document.getElementById('formGasto').reset();
  renderizarGastos();
  renderizarMetricas();
});

function excluirGasto(id){
  salvarGastos(obterGastos().filter(g => g.id !== id));
  renderizarGastos();
  renderizarMetricas();
}

function renderizarGastos(){
  const lista = document.getElementById('listaGastos');
  const gastos = obterGastos().slice().reverse();
  if(!gastos.length){
    lista.innerHTML = '<p class="vazio-admin">Nenhum gasto lancado.</p>';
    return;
  }
  lista.innerHTML = gastos.map(g => `
    <div class="linha-admin">
      <div><strong>${g.descricao}</strong><span>${new Date(g.data).toLocaleDateString('pt-BR')}</span></div>
      <div class="acoes-linha"><b>${formatarPreco(g.valor)}</b><button class="perigo" onclick="excluirGasto(${g.id})">Excluir</button></div>
    </div>
  `).join('');
}

carregarLoja();
renderizarMetricas();
renderizarUsuarios();
renderizarPedidos();
renderizarCategoriasAdmin();
renderizarProdutosAdmin();
renderizarGastos();
novoProduto();
