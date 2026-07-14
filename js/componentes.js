// Elementos visuais reaproveitados em todas as páginas do Suco Ativo

const SVG_FOLHA = `
<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <g>
    <path d="M0 0 C40 5 70 25 75 65 C60 40 35 20 0 15 Z" fill="#3f8f3f"/>
    <path d="M0 0 C55 0 90 20 100 55 C75 35 40 15 0 30 Z" fill="#5aa85a"/>
    <path d="M0 0 C60 -3 100 10 118 40 C90 25 50 10 0 45 Z" fill="#79c179"/>
  </g>
</svg>`;

const SVG_LOGO = `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="48" fill="#fff"/>
  <path id="curvaSup" d="M 12 38 A 40 40 0 0 1 88 38" fill="none"/>
  <path id="curvaInf" d="M 14 66 A 38 38 0 0 0 86 66" fill="none"/>
  <text font-family="Quicksand, sans-serif" font-size="9" font-weight="700" fill="#2e7d32" letter-spacing="1">
    <textPath href="#curvaSup" startOffset="50%" text-anchor="middle">SUCO ATIVO</textPath>
  </text>
  <text font-family="Quicksand, sans-serif" font-size="7" font-weight="700" fill="#e8622c" letter-spacing="1">
    <textPath href="#curvaInf" startOffset="50%" text-anchor="middle">MAIS SAÚDE EM CADA GOLE</textPath>
  </text>
  <g transform="translate(28,32) scale(0.9)">
    <path d="M4 6 L40 6 L36 46 Q22 52 8 46 Z" fill="#f5a623" stroke="#e8622c" stroke-width="2"/>
    <path d="M6 14 L38 14" stroke="#fff8ec" stroke-width="2" opacity=".6"/>
    <circle cx="34" cy="2" r="7" fill="#8bc34a"/>
    <path d="M34 2 L34 -6" stroke="#5c8a2e" stroke-width="2"/>
  </g>
</svg>`;

const ICONES = {
  usuario: `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>`,
  cadeado: `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  telefone: `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`,
  sino: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`,
  carrinho: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>`,
  local: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  busca: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
  pix: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 12l8 10 8-10Z"/></svg>`,
  cartao: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>`,
  dinheiro: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`
};

function montarDecoracoes(){
  document.querySelectorAll('[data-folha]').forEach(el => el.innerHTML = SVG_FOLHA);
  document.querySelectorAll('[data-logo]').forEach(el => el.innerHTML = SVG_LOGO);
  document.querySelectorAll('[data-icone]').forEach(el => {
    const nome = el.getAttribute('data-icone');
    if(ICONES[nome]) el.innerHTML = ICONES[nome];
  });
}

document.addEventListener('DOMContentLoaded', montarDecoracoes);
