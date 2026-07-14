# Suco Ativo - Loja Online

Prototipo funcional da loja de sucos naturais com dois lados: administrador e assinante/usuario.

## Como abrir

1. Abra a pasta `suco-ativo` no VS Code.
2. Use a extensao Live Server ou abra `index.html` diretamente no navegador.
3. Os dados ficam salvos no navegador via `localStorage`.

## Acessos

- Admin: usuario `admin`, senha `admin123`
- Usuario: crie uma conta em `cadastro.html`

## Fluxo do app

- `index.html` - login de admin ou usuario
- `cadastro.html` - criar conta de usuario
- `loja.html` - lado do assinante, com planos e compra avulsa
- `carrinho.html` - carrinho de compras avulsas
- `finalizar-pedido.html` - endereco, pagamento e confirmacao
- `admin.html` - painel administrativo

## O que funciona

- Separacao de login entre administrador e usuario.
- Menu lateral funcional no admin e no cliente.
- Informacoes da loja editaveis no painel admin.
- Planos de assinatura no lado do assinante, com pagamento pendente/pago e controle de uso.
- Perfil do cliente com nome, idade, altura, sexo, foto e endereco principal.
- Compra avulsa com escolha de acucar antes de adicionar ao carrinho.
- Painel admin com total de usuarios, planos pagos, sucos vendidos, lucro e margem.
- Financeiro com receita de avulso, receita de planos, gastos, lucro e margem.
- Lista de usuarios, ultimos pedidos e registro de entrega de 5 sucos do plano.
- Inclusao, edicao e exclusao de produtos.
- Criacao e exclusao de categorias.

## Observacao importante

Este projeto ainda e um prototipo front-end. Para producao, o ideal e conectar a um backend com banco de dados real e gateway de pagamento, como Mercado Pago, Pagar.me ou Stripe.
