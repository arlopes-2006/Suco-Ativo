// Catalogo, loja, financeiro, pedidos e carrinho persistidos em localStorage.
// Para producao, esses dados precisam morar em um backend real.

function svgCopo(corBase, corClara){
  return `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M28 30 L72 30 L64 88 Q50 94 36 88 Z" fill="${corBase}"/>
    <path d="M31 40 L69 40 L67 50 L33 50 Z" fill="${corClara}" opacity=".55"/>
    <ellipse cx="50" cy="30" rx="22" ry="6" fill="${corClara}"/>
    <path d="M50 8 C46 16 46 20 50 26 C54 20 54 16 50 8Z" fill="#6ea83f"/>
    <rect x="47" y="4" width="3" height="8" rx="1.5" fill="#4a7a2a"/>
  </svg>`;
}

const CATEGORIAS_PADRAO = [
  { id:'citricos', nome:'Citricos' },
  { id:'vermelhos', nome:'Frutas Vermelhas' },
  { id:'tropicais', nome:'Tropicais' },
  { id:'detox', nome:'Detox' }
];

const PRODUTOS_PADRAO = [
  { id:1, nome:'Suco de Laranja', desc:'Laranja pera, 300ml. Citrico, doce e refrescante.', preco:9.9, categoria:'citricos', cores:['#f5a623','#ffd27a'], foto:'' },
  { id:2, nome:'Suco de Morango', desc:'Morango in natura, 300ml. Leve, frutado e aromatico.', preco:11.9, categoria:'vermelhos', cores:['#e0455f','#ff9aad'], foto:'' },
  { id:3, nome:'Suco de Uva', desc:'Uva integral, 300ml. Encorpado e naturalmente doce.', preco:10.9, categoria:'vermelhos', cores:['#6a3e9e','#b083d9'], foto:'' },
  { id:4, nome:'Suco de Abacaxi c/ Hortela', desc:'Abacaxi com hortela, 300ml. Tropical e muito fresco.', preco:10.4, categoria:'tropicais', cores:['#e8c93c','#f7e79b'], foto:'' },
  { id:5, nome:'Suco Verde Detox', desc:'Couve, limao e gengibre, 300ml. Verde, intenso e revigorante.', preco:12.9, categoria:'detox', cores:['#4f9d3d','#a3d97a'], foto:'' },
  { id:6, nome:'Suco de Melancia', desc:'Melancia gelada, 300ml. Suave, leve e hidratante.', preco:9.4, categoria:'tropicais', cores:['#e2596f','#f5a3b0'], foto:'' },
  { id:7, nome:'Suco de Limao c/ Gengibre', desc:'Limao com gengibre, 300ml. Citrico, picante e refrescante.', preco:8.9, categoria:'citricos', cores:['#a9c93c','#dcefa0'], foto:'' },
  { id:8, nome:'Suco de Maracuja', desc:'Maracuja natural, 300ml. Doce, cremoso e levemente acido.', preco:10.9, categoria:'tropicais', cores:['#f0b429','#ffe08a'], foto:'' },
];

const LOJA_PADRAO = {
  nome: 'Suco Ativo',
  telefone: '',
  endereco: 'Av. Brasil, 1234 - Centro',
  descricao: 'Sucos naturais preparados fresquinhos todos os dias.',
  horario: 'Segunda a sabado, 8h as 18h'
};

const PLANOS_PADRAO = [
  {
    id: 'semanal-criancas',
    nome: 'Plano Semanal Infantil',
    publico: 'Criancas',
    valor: 23.99,
    quantidade: 5,
    periodo: 'semanal',
    dias: 5,
    destaque: true,
    descricao: '5 sucos para 5 dias de escolinha. Sabor que eles amam, nutricao que as maes confiam.'
  },
  {
    id: 'semanal',
    nome: 'Plano Semanal',
    publico: 'Adultos e familias',
    valor: 23.99,
    quantidade: 5,
    periodo: 'semanal',
    dias: 5,
    destaque: false,
    descricao: '5 sucos equivalentes a 5 dias uteis. Saude, praticidade e sabor para a sua semana.'
  },
  {
    id: 'mensal',
    nome: 'Plano Mensal',
    publico: 'Rotina mensal',
    valor: 95,
    quantidade: 22,
    periodo: 'mensal',
    dias: 22,
    destaque: false,
    descricao: '22 sucos equivalentes a 22 dias. Mais saude, praticidade e economia todo dia.'
  }
];

function obterCategorias(){
  const salvas = JSON.parse(localStorage.getItem('sa_categorias') || 'null');
  return Array.isArray(salvas) && salvas.length ? salvas : CATEGORIAS_PADRAO;
}

function salvarCategorias(categorias){
  localStorage.setItem('sa_categorias', JSON.stringify(categorias));
}

function obterProdutos(){
  const salvos = JSON.parse(localStorage.getItem('sa_produtos') || 'null');
  return Array.isArray(salvos) && salvos.length ? salvos : PRODUTOS_PADRAO;
}

function salvarProdutos(produtos){
  localStorage.setItem('sa_produtos', JSON.stringify(produtos));
  PRODUTOS = produtos;
}

function obterLoja(){
  return { ...LOJA_PADRAO, ...JSON.parse(localStorage.getItem('sa_loja') || '{}') };
}

function salvarLoja(loja){
  localStorage.setItem('sa_loja', JSON.stringify(loja));
}

function obterPlanos(){
  return PLANOS_PADRAO;
}

function obterGastos(){
  return JSON.parse(localStorage.getItem('sa_gastos') || '[]');
}

function salvarGastos(gastos){
  localStorage.setItem('sa_gastos', JSON.stringify(gastos));
}

let PRODUTOS = obterProdutos();

function imagemProduto(produto){
  if(produto.foto){
    return `<img src="${produto.foto}" alt="${produto.nome}">`;
  }
  return svgCopo(produto.cores[0], produto.cores[1]);
}

function obterCarrinho(){
  return JSON.parse(localStorage.getItem('sa_carrinho') || '[]');
}

function salvarCarrinho(carrinho){
  localStorage.setItem('sa_carrinho', JSON.stringify(carrinho));
  atualizarBolhaCarrinho();
}

function chaveItemCarrinho(idProduto, acucar){
  return `${idProduto}-${(acucar || 'Sem acucar').replace(/\s+/g, '-').toLowerCase()}`;
}

function adicionarAoCarrinho(idProduto, acucar = 'Sem acucar'){
  const carrinho = obterCarrinho();
  const chave = chaveItemCarrinho(idProduto, acucar);
  const item = carrinho.find(i => (i.chave || chaveItemCarrinho(i.id, i.acucar)) === chave);
  if(item){ item.qtd += 1; }
  else{ carrinho.push({ chave, id:idProduto, qtd:1, acucar }); }
  salvarCarrinho(carrinho);
}

function alterarQtd(chaveOuId, delta){
  let carrinho = obterCarrinho();
  const item = carrinho.find(i => (i.chave || i.id) == chaveOuId);
  if(!item) return;
  item.qtd += delta;
  if(item.qtd <= 0){ carrinho = carrinho.filter(i => (i.chave || i.id) != chaveOuId); }
  salvarCarrinho(carrinho);
}

function removerDoCarrinho(chaveOuId){
  const carrinho = obterCarrinho().filter(i => (i.chave || i.id) != chaveOuId);
  salvarCarrinho(carrinho);
}

function totalItensCarrinho(){
  return obterCarrinho().reduce((soma, i) => soma + i.qtd, 0);
}

function subtotalCarrinho(){
  PRODUTOS = obterProdutos();
  return obterCarrinho().reduce((soma, item) => {
    const produto = PRODUTOS.find(p => p.id === item.id);
    return soma + (produto ? produto.preco * item.qtd : 0);
  }, 0);
}

function obterPedidos(){
  return JSON.parse(localStorage.getItem('sa_pedidos') || '[]');
}

function salvarPedidos(pedidos){
  localStorage.setItem('sa_pedidos', JSON.stringify(pedidos));
}

function registrarPedido(pedido){
  const pedidos = obterPedidos();
  pedidos.push({
    id: Date.now(),
    data: new Date().toISOString(),
    tipo: pedido.tipo || 'avulso',
    ...pedido
  });
  salvarPedidos(pedidos);
}

function formatarPreco(valor){
  return 'R$ ' + Number(valor || 0).toFixed(2).replace('.', ',');
}

function atualizarBolhaCarrinho(){
  document.querySelectorAll('[data-bolha-carrinho]').forEach(el => {
    const qtd = totalItensCarrinho();
    el.textContent = qtd;
    el.style.display = qtd > 0 ? 'flex' : 'none';
  });
}

document.addEventListener('DOMContentLoaded', atualizarBolhaCarrinho);
