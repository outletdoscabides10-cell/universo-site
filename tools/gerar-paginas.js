/* ================================================================
   Gera as páginas estáticas de produto (p/<slug>.html) + sitemap.xml
   a partir do catálogo js/produtos.js — rodar depois de mudar o catálogo:
     node tools/gerar-paginas.js
   ================================================================ */
const fs = require('fs');
const path = require('path');

global.window = {};
require(path.join(__dirname, '..', 'js', 'produtos.js'));
require(path.join(__dirname, '..', 'js', 'produtos-araras.js'));
const PRODUTOS = window.PRODUTOS;

const SITE = 'https://universodoscabides.com.br';
// versão nas URLs das fotos: navegador nunca mais serve imagem velha do cache
const VFOTO = 'v' + new Date().toISOString().slice(0, 10).replace(/-/g, '');

/* Avaliações REAIS importadas do Mercado Livre (data/avaliacoes.json,
   gerado pela coleta via API — nota e texto de compradores de verdade). */
let AVAL = {};
try {
  AVAL = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'avaliacoes.json'), 'utf8'));
} catch (e) { /* sem arquivo = páginas saem sem avaliações */ }

const EQ_COR = { PC: ['PR'], BC: ['BR', 'BG', 'BP'], RC: ['RS'], CC: ['CZ'], PS: ['PT'], TF: ['TR'], PF: ['PR'] };
function avalDe(sku) {
  sku = (sku || '').toUpperCase();
  if (AVAL[sku]) return AVAL[sku];
  const pref = sku.slice(0, -2), cod = sku.slice(-2);
  for (const c of (EQ_COR[cod] || [])) if (AVAL[pref + c]) return AVAL[pref + c];
  return null;
}

function estrelas(nota) {
  const cheias = Math.round(nota);
  let s = '';
  for (let i = 1; i <= 5; i++) {
    s += `<svg viewBox="0 0 20 20" class="est${i <= cheias ? ' on' : ''}"><path d="M10 1.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"/></svg>`;
  }
  return s;
}

/* — mesmos agrupamentos do main.js (cor = variação do mesmo prefixo de SKU) — */
const GRUPOS = {};
PRODUTOS.forEach((p) => {
  const m = /^(\d+)/.exec(p.sku || '');
  p._base = m ? m[1] : (p.sku || p.slug);
  (GRUPOS[p._base] = GRUPOS[p._base] || []).push(p);
});
const grupoDe = (p) => GRUPOS[p._base] || [p];

function corLabel(p) {
  const grupo = grupoDe(p);
  if (grupo.length < 2) return '';
  const palavras = grupo.map((x) => (x.nome || '').split(' '));
  let i = 0;
  while (palavras[0][i] && palavras.every((w) => w[i] === palavras[0][i])) i++;
  const resto = (p.nome || '').split(' ').slice(i).join(' ').trim();
  return resto || (p.sku || '').replace(/^\d+/, '');
}

const CAT_LABEL = {
  cabides: 'Cabides', araras: 'Araras', bustos: 'Bustos', manequins: 'Manequins',
  madeira: 'Cabides de Madeira', acrilico: 'Cabides de Acrílico',
  plastico: 'Cabides de Plástico', veludo: 'Cabides de Veludo', silhuetas: 'Silhuetas',
};

/* ── Páginas de categoria (c/<cat>.html): texto + FAQ pro Google entender
      cada família como uma página própria, não só um filtro da home ── */
const CATEGORIAS = {
  cabides: {
    titulo: 'Cabides para Loja no Atacado',
    h1: 'Cabides para loja, direto de fábrica',
    intro: [
      'Cabide certo muda a cara da arara — e do provador. Aqui você encontra as famílias que vestem lojas de moda no Brasil inteiro: madeira pra peça pesada e vitrine nobre, veludo flocado que não deixa blusa escorregar, acrílico cristal pra moda praia e íntima, plástico preto e prata pro giro do dia a dia e as silhuetas que transformam o produto em expositor.',
      'Vendemos por unidade, sem pedido mínimo, com preço que melhora conforme a quantidade. Quem compra é lojista, mas não precisa de CNPJ: pediu, despachamos em até 24h úteis com nota fiscal.',
    ],
    faq: [
      ['Qual cabide é melhor para loja de roupa?', 'Depende da peça e da imagem da loja: madeira transmite valor e aguenta casacos; veludo segura alça fina e tecido escorregadio; acrílico deixa a cor da peça protagonista (padrão em moda praia e íntima); plástico preto ou prata é o melhor custo-benefício pra volume. Nas páginas de cada família explicamos o uso ideal.'],
      ['Vocês vendem por unidade ou só em kit?', 'Por unidade. O preço mostrado já é unitário, e levando mais a quantidade indicada em cada página o valor cai — os kits sugeridos aparecem na própria página do produto.'],
      ['Como funciona o frete?', 'Calculamos no carrinho pelo seu CEP, com as transportadoras do Melhor Envio (Loggi, Jadlog, J&T e outras). Pedido feito até 14h sai em até 1 dia útil.'],
      ['Emitem nota fiscal? Precisa de CNPJ?', 'Toda venda sai com nota fiscal. CNPJ não é obrigatório — atendemos lojista e também quem está montando o primeiro negócio no CPF.'],
    ],
  },
  silhuetas: {
    titulo: 'Cabide Silhueta — corpo feminino',
    h1: 'Cabide silhueta: o cabide que veste a peça',
    intro: [
      'O cabide silhueta tem o contorno do corpo feminino: o biquíni, o body ou a lingerie ficam armados como se estivessem vestidos, e a cliente enxerga o caimento sem ir ao provador. É o expositor padrão de moda praia, moda íntima e fitness — na arara, na parede ou na vitrine.',
      'O modelo adulto mede 77 cm de altura por 41 cm de largura, em plástico resistente de 9 mm. Tem nas versões acrílico transparente (a mais vendida — mais de 700 avaliações no Mercado Livre), preto e prata, além da linha infantil e das silhuetas de madeira com arame.',
    ],
    faq: [
      ['Para que serve o cabide silhueta?', 'Pra expor conjuntos completos com cara de vitrine: biquíni, body, lingerie e moda fitness ficam armados no formato do corpo, mostrando o caimento real da peça. Loja que troca o cabide comum pela silhueta vende o conjunto, não a peça solta.'],
      ['Qual o tamanho do cabide silhueta adulto?', 'São 77 cm de altura por 41 cm de largura na parte mais ampla, com 9 mm de espessura — dimensão pensada pra conjuntos adultos de praia e íntima. Também temos a versão infantil, proporcional.'],
      ['Quais cores existem?', 'Acrílico transparente (deixa a cor da peça protagonista), preto (fundo que destaca peças claras) e prata (visual de loja moderna). O transparente é o campeão de vendas.'],
      ['O cabide silhueta é resistente?', 'Sim — plástico de 9 mm de espessura, feito pra uso comercial diário. Mais de 700 lojistas avaliaram o modelo transparente no Mercado Livre com nota média 4,9.'],
    ],
  },
  veludo: {
    titulo: 'Cabide de Veludo',
    h1: 'Cabide de veludo: nada escorrega da arara',
    intro: [
      'O revestimento flocado do cabide de veludo segura a peça no lugar: alça fina, seda, cetim e malha não deslizam nem caem — o problema número 1 de quem trabalha com vestido e blusa fluida. E como o corpo do cabide é fino, cabe quase o dobro de peças na mesma arara.',
      'Disponível em preto, bege, cinza e rosé, a partir de R$ 3,99 a unidade. O tom fosco do veludo dá acabamento de closet de luxo por preço de cabide de giro.',
    ],
    faq: [
      ['Qual a vantagem do cabide de veludo?', 'Aderência e espaço: o flocado impede a peça de escorregar (adeus blusa no chão do provador) e o perfil fino libera até 40% de espaço na arara em comparação com cabide de madeira.'],
      ['Cabide de veludo solta tinta ou mancha a roupa?', 'Não — o flocado é fixado ao corpo do cabide e não transfere cor. É o cabide padrão de closets organizados e lojas de vestido justamente por proteger o tecido.'],
      ['Quais cores de cabide de veludo vocês têm?', 'Preto, bege, cinza e rosé — dá pra combinar com a paleta da loja ou do closet. Todos vendidos por unidade.'],
      ['Aguenta peça pesada?', 'Veludo é ideal pra peça leve e média (blusa, vestido, saia, calça no gancho). Pra casaco pesado e alfaiataria estruturada, indicamos a linha de madeira.'],
    ],
  },
  madeira: {
    titulo: 'Cabide de Madeira',
    h1: 'Cabide de madeira: peso de loja boa',
    intro: [
      'Cabide de madeira é o que separa arara de loja de arara de bazar. O peso e o acabamento transmitem valor antes mesmo de a cliente tocar na peça — e a estrutura maciça aguenta casaco, alfaiataria e jeans sem envergar.',
      'São 3 modelos com o mesmo corpo de madeira: o tradicional, o com barra para dobrar a calça ou a saia, e o com presilhas para prender saia, calça ou bermuda. Todos em preto, marfim (madeira natural clara) e branco. O com presilhas tem presilha e gancho cromados, dourados ou rosé.',
    ],
    faq: [
      ['Por que usar cabide de madeira na loja?', 'Percepção de valor: a mesma peça exposta em cabide de madeira "vale mais" aos olhos da cliente do que em cabide fino de arame. Além disso a estrutura maciça não enverga com casacos e peças estruturadas.'],
      ['Qual a diferença entre o tradicional, o com barra e o com presilhas?', 'O tradicional é o coringa para blusa, camisa, vestido e casaco, e tem entalhes nas pontas para peças de alça. O com barra tem uma barra de madeira embaixo para dobrar a calça ou a saia junto da peça de cima. O com presilhas tem uma barra de metal com duas presilhas para prender saia, calça ou bermuda pelo cós.'],
      ['Quais cores combinam com minha loja?', 'Branco para loja clara e feminina; preto para visual premium; marfim, a madeira natural clara, para um ar mais aconchegante. O gancho é cromado no tradicional e no com barra; no com presilhas você escolhe presilha e gancho cromados, dourados ou rosé.'],
      ['Vendem por unidade?', 'Sim, todos vendidos por unidade.'],
    ],
  },
  acrilico: {
    titulo: 'Cabide de Acrílico Transparente',
    h1: 'Cabide de acrílico: a peça é a protagonista',
    intro: [
      'O cabide transparente some — e a peça aparece. Por isso o acrílico é o padrão das lojas de moda praia, moda íntima e infantil: a cor do biquíni ou do body fica limpa na arara, sem um cabide colorido brigando com o produto.',
      'A linha vai do tradicional fino ao boutique giratório com presilhas, passando pelas silhuetas adultas e infantis. Plástico cristal resistente, feito pra uso comercial diário.',
    ],
    faq: [
      ['Cabide de acrílico é resistente ou quebra fácil?', 'Os nossos são de plástico cristal de uso comercial — feitos pra arara de loja, não pra uso doméstico leve. O silhueta adulto, por exemplo, tem 9 mm de espessura e nota 4,9 em mais de 700 avaliações.'],
      ['Por que loja de moda praia usa cabide transparente?', 'Porque biquíni vende pela cor. O cabide transparente não compete com a estampa — a peça parece flutuar na arara, e a vitrine fica limpa e profissional.'],
      ['Qual a diferença entre o tradicional fino, o médio e o grosso?', 'Espessura e resistência: o fino é pro giro leve (camiseta, biquíni), o médio pro dia a dia geral e o grosso pra peças com mais peso. Todos transparentes, vendidos por unidade.'],
      ['Tem modelo com presilhas?', 'Sim — versões com presilhas pra saia e biquíni, giratórios pra vitrine e o silhueta, que arma o conjunto no formato do corpo.'],
    ],
  },
  plastico: {
    titulo: 'Cabide de Plástico Preto e Prata',
    h1: 'Cabide de plástico: o giro do dia a dia',
    intro: [
      'É o cabide que faz o volume da loja funcionar: leve, resistente e com preço que permite equipar centenas de peças sem pesar no caixa. A linha completa existe em preto — o fundo que faz peça clara saltar na arara — e prata, pro visual de loja moderna e cromada.',
      'Do tradicional ao cavado gaúcho, com versões giratórias, com presilhas, pra saia, lingerie e infantil. Vendido por unidade, com desconto progressivo.',
    ],
    faq: [
      ['Cabide preto ou prata: qual escolher?', 'Preto é o mais versátil — cria contraste com peças claras e uniformiza a arara. Prata combina com araras cromadas e visual contemporâneo. Muitas lojas usam preto no salão e prata na vitrine.'],
      ['Qual modelo pra loja de moda íntima?', 'Os cavados e os de lingerie com encaixes seguram alça fina sem deformar; pra conjuntos completos, o silhueta arma a peça no formato do corpo.'],
      ['O plástico aguenta uso comercial?', 'Sim — são cabides de espessura comercial, feitos pra arara de loja com troca constante de peças. Não confunda com cabide fino descartável de lavanderia.'],
      ['Tem quantidade mínima?', 'Não. Vende por unidade, e o preço cai conforme a quantidade — os kits sugeridos estão em cada página de produto.'],
    ],
  },
  araras: {
    titulo: 'Araras para Loja Profissionais',
    h1: 'Araras de loja: estrutura profissional',
    intro: [
      'Arara de loja não pode balançar. As nossas são de tubo metálico reforçado, com solda limpa e pintura de fábrica — cromado, dourado e rosé — feitas pra aguentar arara cheia de jeans sem envergar e pra durar anos de loja aberta.',
      'A linha cobre araras de desfile, retas simples e duplas, modelos com prateleira e bases quadradas premium. São peças grandes: o frete é calculado no carrinho pelo seu CEP.',
    ],
    faq: [
      ['Qual arara escolher pra minha loja?', 'Reta simples pro salão e liquidação; desfile (mais baixa e elegante) pra coleção em destaque; com prateleira quando você quer expor sapato e acessório junto; dupla pra estoque e provador.'],
      ['As araras aguentam quanto peso?', 'São estruturas de tubo metálico com solda reforçada, dimensionadas pra arara cheia de peças pesadas (jeans, casacos). É produto profissional de loja, não arara doméstica de aço fino.'],
      ['Quais cores de arara existem?', 'Cromado (o clássico das lojas), dourado (visual premium) e rosé (lojas femininas e modernas). Os cabides prata e dourados combinam com o metal correspondente.'],
      ['Como funciona o frete de arara?', 'Por ser volumosa, o valor sai no carrinho pelo seu CEP, nas transportadoras do Melhor Envio. Despachamos em até 1 dia útil após a confirmação.'],
    ],
  },
};

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function fotosDe(p) {
  const sufixos = (p.galeria && p.galeria.length)
    ? p.galeria
    : Array.from({ length: p.fotos || 1 }, (_, i) => (i ? '-' + (i + 1) : ''));
  return sufixos.map((s) => `assets/products/${p.slug}${s}.webp?${VFOTO}`);
}

const SELOS = `
<div class="pp-selos">
  <span><svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.4-2.9 8.2-7 9.6C7.9 19.2 5 15.4 5 11V6l7-3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 11.5l2.2 2.2L15.5 9.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Compra segura</span>
  <span><svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M2.5 9.5h19" stroke="currentColor" stroke-width="1.7"/></svg>Pix ou cartão</span>
  <span><svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="1.7" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17" cy="17.5" r="1.7" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>Despacho em 24h</span>
  <span><svg viewBox="0 0 24 24"><path d="M4 9a8 8 0 0114-3M20 15a8 8 0 01-14 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Troca garantida</span>
</div>`;

function paginaHTML(p) {
  const grupo = grupoDe(p);
  const fotos = fotosDe(p);
  const cat = [...p.cats].reverse().find((c) => CAT_LABEL[c]) || p.cats[0];
  const temPreco = !!p.preco_unit;
  const descCurta = String(p.desc || '').replace(/\s+/g, ' ').slice(0, 155);
  const preco = temPreco ? p.preco_unit.replace(/\./g, '').replace(',', '.') : null;

  const cores = grupo.length > 1 ? `
      <div class="pp-cores">
        <span class="pp-rotulo">Cor</span>
        <div class="pp-cores-chips">
          ${grupo.map((v) => `<a class="pp-cor${v.slug === p.slug ? ' is-on' : ''}" href="${v.slug}.html" title="${esc(corLabel(v))}"><img src="../assets/products/${v.slug}.webp" alt="${esc(corLabel(v))}" loading="lazy"><span>${esc(corLabel(v))}</span></a>`).join('')}
        </div>
      </div>` : '';

  const kitTxt = !temPreco
    ? 'Chama no WhatsApp que passamos o valor na hora.'
    : p.unidades > 1
      ? `Vendido por unidade — levando ${p.unidades} ou mais, rende: ${String(p.kit || '').toLowerCase()} por R$ ${p.preco}.`
      : 'Vendido por unidade.';

  const relacionados = PRODUTOS
    .filter((r) => r.slug !== p.slug && r._base !== p._base && r.cats.some((c) => p.cats.includes(c)))
    .filter((r, i, arr) => arr.findIndex((x) => x._base === r._base) === i)
    .slice(0, 4)
    .map((r) => `
        <a class="pp-rel-card" href="${r.slug}.html">
          <span class="pp-rel-foto"><img src="../assets/products/${r.slug}.webp" alt="${esc(r.nome)}" loading="lazy"></span>
          <span class="pp-rel-nome">${esc(r.nome)}</span>
          <strong>${r.preco_unit ? 'R$ ' + r.preco_unit + ' /un' : 'Consulte'}</strong>
        </a>`).join('');

  const aval = avalDe(p.sku);
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: p.nome, sku: p.sku || undefined,
    image: fotos.map((f) => `${SITE}/${f}`),
    description: descCurta,
    brand: { '@type': 'Brand', name: 'Universo dos Cabides' },
    ...(temPreco ? { offers: { '@type': 'Offer', priceCurrency: 'BRL', price: preco,
      availability: 'https://schema.org/InStock', url: `${SITE}/p/${p.slug}.html` } } : {}),
    ...(aval && aval.total ? { aggregateRating: { '@type': 'AggregateRating',
      ratingValue: aval.media, reviewCount: aval.total } } : {}),
  };

  const notaTopo = aval && aval.total ? `
        <a class="pp-nota" href="#avaliacoes">
          <span class="pp-estrelas">${estrelas(aval.media)}</span>
          <b>${String(aval.media).replace('.', ',')}</b>
          <span>· ${aval.total} avaliaç${aval.total === 1 ? 'ão' : 'ões'} no Mercado Livre</span>
        </a>` : '';

  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const blocoAval = aval && aval.total ? `
    <section class="pp-aval" id="avaliacoes" aria-label="Avaliações de compradores">
      <h2>Avaliações de quem comprou</h2>
      <div class="pp-aval-resumo">
        <strong>${String(aval.media).replace('.', ',')}</strong>
        <div><span class="pp-estrelas">${estrelas(aval.media)}</span>
        <p>${aval.total} avaliaç${aval.total === 1 ? 'ão' : 'ões'} reais · importadas do Mercado Livre</p></div>
      </div>
      ${aval.avaliacoes && aval.avaliacoes.length ? `<div class="pp-aval-lista">
        ${aval.avaliacoes.map((r) => {
          const dt = r.date ? `${meses[parseInt(r.date.slice(5, 7), 10) - 1]}/${r.date.slice(0, 4)}` : '';
          return `<figure class="pp-aval-item">
          <span class="pp-estrelas">${estrelas(r.rate || 5)}</span>
          <blockquote>${esc(r.content)}</blockquote>
          <figcaption>Comprador verificado · Mercado Livre${dt ? ' · ' + dt : ''}</figcaption>
        </figure>`; }).join('')}
      </div>` : ''}
    </section>` : '';

  const zap = `https://wa.me/5511952300060?text=${encodeURIComponent(`Olá! Vi no site e tenho interesse em o produto ${p.nome}${p.sku ? ' (SKU ' + p.sku + ')' : ''}. Pode me ajudar?`)}`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(p.nome)} | Universo dos Cabides</title>
  <meta name="description" content="${esc(descCurta)}">
  <link rel="canonical" href="${SITE}/p/${p.slug}.html">
  <meta property="og:title" content="${esc(p.nome)}">
  <meta property="og:description" content="${esc(descCurta)}">
  <meta property="og:image" content="${SITE}/${fotos[0]}">
  <meta property="og:type" content="product">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/style.css?v=20261229b">
  <link rel="icon" href="../assets/favicon-64.png" type="image/png">
  <script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>
<body class="pp-body">
  <header class="pp-top">
    <div class="container pp-top-inner">
      <a href="../index.html" class="brand"><img src="../assets/logo-site.png" class="brand-logo" alt="Universo dos Cabides"></a>
      <nav class="pp-nav">
        <a href="../index.html#produtos">Catálogo</a>
        <a href="../index.html#atacado">Atacado</a>
        <a href="../index.html#sacola" class="pp-sacola" id="ppSacola">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1.2 11a2 2 0 01-2 1.8H9.2a2 2 0 01-2-1.8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10V7a3 3 0 016 0v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          Sacola <span class="pp-badge" id="ppBadge" hidden>0</span>
        </a>
      </nav>
    </div>
  </header>

  <main class="container pp-main">
    <nav class="pp-crumbs" aria-label="Você está em">
      <a href="../index.html">Início</a><span>/</span>
      <a href="${CATEGORIAS[cat] ? `../c/${cat}.html` : '../index.html#produtos'}">${esc(CAT_LABEL[cat] || cat)}</a><span>/</span>
      <b>${esc(p.nome)}</b>
    </nav>

    <div class="pp-grid">
      <section class="pp-galeria" aria-label="Fotos do produto">
        <div class="pp-palco"><img id="ppImg" src="../${fotos[0]}" alt="${esc(p.nome)}"></div>
        ${fotos.length > 1 ? `<div class="pp-thumbs">${fotos.map((f, i) =>
          `<button class="pp-thumb${i === 0 ? ' is-on' : ''}" data-src="../${f}"><img src="../${f}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
      </section>

      <section class="pp-info">
        <span class="pp-cat">${esc(CAT_LABEL[cat] || cat)}${p.sku ? ' · SKU ' + esc(p.sku) : ''}</span>
        <h1>${esc(p.nome)}</h1>${notaTopo}
        ${cores}
        <div class="pp-preco">${temPreco
          ? `<strong>R$ ${p.preco_unit}</strong><span>/ unidade</span>`
          : '<strong>Consulte o preço</strong>'}</div>
        <p class="pp-kit">${esc(kitTxt)}</p>
        ${temPreco ? `
        <div class="pp-acoes">
          <div class="pp-qtd"><button id="ppMenos" aria-label="Diminuir">−</button><span id="ppQtd">1</span><button id="ppMais" aria-label="Aumentar">+</button></div>
          <button class="pp-add" id="ppAdd" data-slug="${esc(p.slug)}">Adicionar à sacola</button>
        </div>` : ''}
        <a class="pp-whats" href="${zap}" target="_blank" rel="noopener">${temPreco ? 'Prefere fechar pelo WhatsApp? Fala com a gente →' : 'Pedir preço pelo WhatsApp →'}</a>
        ${SELOS}
        <div class="pp-desc">
          <h2>Descrição</h2>
          <p>${esc(p.desc || '')}</p>
        </div>
      </section>
    </div>

    ${blocoAval}

    ${relacionados ? `
    <section class="pp-rel" aria-label="Você também pode gostar">
      <h2>Você também pode gostar</h2>
      <div class="pp-rel-grid">${relacionados}</div>
    </section>` : ''}
  </main>

  <footer class="pp-foot">
    <div class="container pp-foot-inner">
      <span>© <span id="ano"></span> Universo dos Cabides · CNPJ 20.142.079/0005-26</span>
      <span><a href="../sobre.html">Quem somos</a> · <a href="../envio.html">Envio</a> · <a href="../trocas.html">Trocas</a> · <a href="../privacidade.html">Privacidade</a> · <a href="../termos.html">Termos</a></span>
    </div>
  </footer>

  <div class="pp-toast" id="ppToast" hidden>Adicionado à sacola! <a href="../index.html#sacola">Ver sacola →</a></div>

  <script src="produto.js?v=20260914a"></script>
</body>
</html>`;
}

/* ================================================================
   ANÚNCIO PREMIUM (padrão do dono, 28/12/2026)
   Um anúncio = uma página (p/<anuncio>.html) com TODAS as cores:
   capa no fundo branco com 3D girável (model-viewer), foto de medidas,
   vídeo do produto, seletor de cor que troca 3D, preço, SKU e sacola
   sem recarregar. Cada cor continua sendo um item do catálogo (slug
   próprio → sacola, feed e link antigo funcionam); p/<slug>.html de
   cada cor vira um atalho para o anúncio já com a cor escolhida.
   ================================================================ */
const corSlug = (s) => String(s || '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ANUNCIOS = {};
PRODUTOS.forEach((p) => {
  if (p.anuncio) (ANUNCIOS[p.anuncio] = ANUNCIOS[p.anuncio] || []).push(p);
});

function avalDoAnuncio(vars) {
  const lista = vars.map((v) => avalDe(v.sku)).filter((a, i, arr) => a && a.total && arr.indexOf(a) === i);
  if (!lista.length) return null;
  const total = lista.reduce((s, a) => s + a.total, 0);
  const media = Math.round((lista.reduce((s, a) => s + a.media * a.total, 0) / total) * 10) / 10;
  return { total, media, avaliacoes: [].concat(...lista.map((a) => a.avaliacoes || [])) };
}

const MV_SRC = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';

function paginaAnuncioHTML(id, vars) {
  const p0 = vars[0];
  const nome = p0.anuncio_nome || p0.nome;
  const cat = [...p0.cats].reverse().find((c) => CAT_LABEL[c]) || p0.cats[0];
  const url = `${SITE}/p/${id}.html`;
  const foto = (v, suf) => `assets/products/${v.slug}${suf || ''}.webp?${VFOTO}`;
  // 2ª dimensão (28/12/2026): anúncio com `modelo` além da cor
  // (ex.: Cabide de Madeira tradicional / com barra / com presilhas × 3 cores)
  const temModelo = vars.some((v) => v.modelo);
  const unicos = (k) => vars.map((v) => v[k]).filter((x, i, a) => x && a.indexOf(x) === i);
  const cores = unicos('cor');
  const modelos = temModelo ? unicos('modelo') : [];
  const listaE = (arr) => arr.join(', ').replace(/, ([^,]*)$/, ' e $1');
  // rótulo da 2ª dimensão (29/12/2026): "Presilha" no Cabide de Madeira com Presilhas (cromada/dourada/rosé)
  const rot = temModelo ? (p0.modelo_rotulo || '') : '';
  const listaOu = (arr) => arr.join(', ').replace(/, ([^,]*)$/, ' ou $1');
  const modelosMin = modelos.map((m) => m.toLowerCase());
  const qs = (v) => (temModelo ? `?modelo=${corSlug(v.modelo)}&cor=${corSlug(v.cor)}` : `?cor=${corSlug(v.cor)}`);
  const descCurta = (temModelo
    ? (rot ? `${nome}: ${rot.toLowerCase()} ${listaOu(modelosMin)}, em ${listaE(cores)}. ` : `${nome}: ${listaE(modelos)}, em ${listaE(cores)}. `)
    : `${nome} em ${vars.map((v) => v.cor).join(', ').replace(/, ([^,]*)$/, ' e $1')}. `) +
    String(p0.desc || '').replace(/\s+/g, ' ').slice(0, 120);
  const precoNum = (v) => (v.preco_unit || '').replace(/\./g, '').replace(',', '.');
  const zap = (v) => `https://wa.me/5511952300060?text=${encodeURIComponent(`Olá! Vi no site e tenho interesse no ${nome}${temModelo ? (rot ? `, ${rot.toLowerCase()} ${String(v.modelo || '').toLowerCase()},` : ' ' + String(v.modelo || '').toLowerCase()) : ''} na cor ${v.cor}${v.sku ? ' (SKU ' + v.sku + ')' : ''}. Pode me ajudar?`)}`;

  const dados = {
    nome, categoria: CAT_LABEL[cat] || cat,
    variantes: vars.map((v) => Object.assign({
      slug: v.slug, cor: v.cor, corSlug: corSlug(v.cor), variante: v.variante3d || v.cor,
      sku: v.sku, preco: v.preco_unit, material: v.material || '',
      foto: `../${foto(v)}`, med: `../${foto(v, '-med')}`,
      uso: (v.galeria || []).includes('-2') ? `../${foto(v, '-2')}` : '', zap: zap(v),
    }, temModelo ? {
      modelo: v.modelo, modeloSlug: corSlug(v.modelo), modelo3d: v.modelo3d ? `../${v.modelo3d}` : '',
      medidas: v.medidas || {}, indicado: v.indicado || '',
    } : {})),
    ...(temModelo ? {
      modelos: modelos.map((m) => ({ nome: m, slug: corSlug(m) })),
      cores: cores.map((c) => ({ nome: c, slug: corSlug(c) })),
    } : {}),
  };

  // foto em uso: a cor que não tiver a sua esconde a miniatura (p/anuncio.js)
  const temUso = (v) => (v.galeria || []).includes('-2');
  const usoV = vars.find(temUso);
  const aval = avalDoAnuncio(vars);
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'ProductGroup',
    name: nome, productGroupID: temModelo ? id : p0._base, url,
    description: descCurta,
    brand: { '@type': 'Brand', name: 'Universo dos Cabides' },
    image: [].concat(...vars.map((v) => [`${SITE}/${foto(v)}`].concat((v.galeria || []).includes('-2') ? [`${SITE}/${foto(v, '-2')}`] : []))),
    variesBy: ['https://schema.org/color'],
    ...(aval ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: aval.media, reviewCount: aval.total } } : {}),
    hasVariant: vars.map((v) => ({
      '@type': 'Product', name: temModelo ? v.nome : `${nome} ${v.cor}`, sku: v.sku, color: v.cor,
      ...(temModelo ? { model: v.modelo } : {}),
      image: `${SITE}/${foto(v)}`,
      offers: { '@type': 'Offer', priceCurrency: 'BRL', price: precoNum(v),
        availability: 'https://schema.org/InStock', url: `${url}${qs(v)}` },
    })),
  };

  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const notaTopo = aval ? `
        <a class="pp-nota" href="#avaliacoes">
          <span class="pp-estrelas">${estrelas(aval.media)}</span>
          <b>${String(aval.media).replace('.', ',')}</b>
          <span>· ${aval.total} avaliações no Mercado Livre</span>
        </a>` : '';
  const blocoAval = aval ? `
    <section class="pp-aval" id="avaliacoes" aria-label="Avaliações de compradores">
      <h2>Avaliações de quem comprou</h2>
      <div class="pp-aval-resumo">
        <strong>${String(aval.media).replace('.', ',')}</strong>
        <div><span class="pp-estrelas">${estrelas(aval.media)}</span>
        <p>${aval.total} avaliações reais · importadas do Mercado Livre</p></div>
      </div>
      ${aval.avaliacoes.length ? `<div class="pp-aval-lista">
        ${aval.avaliacoes.map((r) => {
          const dt = r.date ? `${meses[parseInt(r.date.slice(5, 7), 10) - 1]}/${r.date.slice(0, 4)}` : '';
          return `<figure class="pp-aval-item">
          <span class="pp-estrelas">${estrelas(r.rate || 5)}</span>
          <blockquote>${esc(r.content)}</blockquote>
          <figcaption>Comprador verificado · Mercado Livre${dt ? ' · ' + dt : ''}</figcaption>
        </figure>`; }).join('')}
      </div>` : ''}
    </section>` : '';

  const ficha = [
    ...Object.entries(p0.medidas || {}).map(([k, v]) => (temModelo ? [k, esc(v), ' data-f="med"'] : [k, v])),
    ...(temModelo ? [[rot ? `${rot}s` : 'Modelos', esc(listaE(modelos))]] : []),
    ['Cores', temModelo ? esc(listaE(cores)) : vars.map((v) => v.cor).join(', ').replace(/, ([^,]*)$/, ' e $1')],
    ['Material', `<span id="anMaterial">${esc(p0.material || '')}</span>`],
    ...(p0.indicado ? [['Indicado para', temModelo ? `<span id="anIndicado">${esc(p0.indicado)}</span>` : esc(p0.indicado)]] : []),
    ['Venda', 'Por unidade'],
  ];

  // com modelo, o 3D que abre depende de ?modelo= — pré-carrega o arquivo certo
  // (um <link> fixo baixaria o do 1º modelo à toa quando o link pede outro)
  const preload3dPorModelo = () => {
    const glb = {};
    modelos.forEach((m) => {
      const v = vars.find((x) => x.modelo === m && x.modelo3d);
      if (v) glb[corSlug(m)] = `../${v.modelo3d}`;
    });
    return `<script>(function(){var g=${JSON.stringify(glb)},m=new URLSearchParams(location.search).get('modelo'),` +
      `l=document.createElement('link');l.rel='preload';l.as='fetch';l.type='model/gltf-binary';l.crossOrigin='anonymous';` +
      `l.href=g[m]||${JSON.stringify(`../${p0.modelo3d}`)};document.head.appendChild(l);})();</script>`;
  };

  // seletor de modelo (só quando há modelo): cada chip mostra a capa do modelo na cor atual
  const capaDe = (modelo, cor) => vars.find((x) => x.modelo === modelo && x.cor === cor) || vars.find((x) => x.modelo === modelo) || vars.find((x) => x.cor === cor);
  const blocoModelo = temModelo ? `
        <div class="pp-cores an-cores an-modelos">
          <span class="pp-rotulo">${esc(rot || 'Modelo')}: <b id="anModeloNome">${esc(p0.modelo)}</b></span>
          <div class="pp-cores-chips">
            ${modelos.map((m) => `<button class="pp-cor an-mod${m === p0.modelo ? ' is-on' : ''}" type="button" data-m="${corSlug(m)}" aria-pressed="${m === p0.modelo}"><img src="../${foto(capaDe(m, p0.cor))}" alt=""><span>${esc(m)}</span></button>`).join('\n            ')}
          </div>
        </div>` : '';
  const chipsCor = temModelo
    ? cores.map((c) => `<button class="pp-cor an-cor${c === p0.cor ? ' is-on' : ''}" type="button" data-c="${corSlug(c)}" aria-pressed="${c === p0.cor}"><img src="../${foto(capaDe(p0.modelo, c))}" alt=""><span>${esc(c)}</span></button>`).join('\n            ')
    : vars.map((v, i) => `<button class="pp-cor an-cor${i === 0 ? ' is-on' : ''}" type="button" data-i="${i}" aria-pressed="${i === 0}"><img src="../${foto(v)}" alt=""><span>${esc(v.cor)}</span></button>`).join('\n            ');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${temModelo ? (rot ? `${esc(nome)} — ${esc(rot.toLowerCase())} ${esc(listaOu(modelosMin))} — ${esc(listaE(cores))}` : `${esc(nome)} ${esc(listaE(modelosMin))} — ${esc(listaE(cores))}`) : `${esc(nome)} — ${esc(vars.map((v) => v.cor).join(', ').replace(/, ([^,]*)$/, ' e $1'))}`} | Universo dos Cabides</title>
  <meta name="description" content="${esc(descCurta.slice(0, 158))}">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${esc(nome)}">
  <meta property="og:description" content="${esc(descCurta.slice(0, 158))}">
  <meta property="og:image" content="${SITE}/${foto(p0)}">
  <meta property="og:type" content="product">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/style.css?v=20261229b">
  <link rel="icon" href="../assets/favicon-64.png" type="image/png">
  ${temModelo ? preload3dPorModelo() : `<link rel="preload" href="../${p0.modelo3d}" as="fetch" type="model/gltf-binary" crossorigin>`}
  <script type="module" src="${MV_SRC}"></script>${/^cabide-silhueta/.test(p0.anuncio) ? `
  <script src="../js/cristal.js?v=20261229" defer></script>` : ''}
  <script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>
<body class="pp-body">
  <header class="pp-top">
    <div class="container pp-top-inner">
      <a href="../index.html" class="brand"><img src="../assets/logo-site.png" class="brand-logo" alt="Universo dos Cabides"></a>
      <nav class="pp-nav">
        <a href="../index.html#produtos">Catálogo</a>
        <a href="../index.html#atacado">Atacado</a>
        <a href="../index.html#sacola" class="pp-sacola" id="ppSacola">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1.2 11a2 2 0 01-2 1.8H9.2a2 2 0 01-2-1.8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10V7a3 3 0 016 0v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          Sacola <span class="pp-badge" id="ppBadge" hidden>0</span>
        </a>
      </nav>
    </div>
  </header>

  <main class="container pp-main">
    <nav class="pp-crumbs" aria-label="Você está em">
      <a href="../index.html">Início</a><span>/</span>
      <a href="${CATEGORIAS[cat] ? `../c/${cat}.html` : '../index.html#produtos'}">${esc(CAT_LABEL[cat] || cat)}</a><span>/</span>
      <b>${esc(nome)}</b>
    </nav>

    <div class="pp-grid">
      <section class="pp-galeria an-galeria" aria-label="Produto em 3D, em uso, medidas e vídeo">
        <div class="pp-palco an-palco">
          ${p0.modelo3d ? `<model-viewer id="anMv" class="an-item" src="../${p0.modelo3d}" poster="../${foto(p0)}"
            alt="${esc(nome)} em 3D: arraste para girar" variant-name="${esc(p0.variante3d || p0.cor)}"
            camera-controls touch-action="pan-y" interaction-prompt="auto" interaction-prompt-threshold="2500"
            camera-orbit="${esc((p0.camera3d || '0deg 90deg 1.68m').replace(/^\S+ \S+/, a => /^cabide-silhueta/.test(p0.anuncio) ? '0deg 90deg' : a))}" min-camera-orbit="auto auto 0.45m" max-camera-orbit="auto auto 2.2m"
            field-of-view="30deg" environment-image="${/^cabide-silhueta/.test(p0.anuncio) ? '../assets/3d/estudio.hdr' : 'neutral'}" exposure="1" shadow-intensity="0" shadow-softness="1"
            auto-rotate-delay="0" rotation-per-second="28deg" loading="eager" reveal="auto"></model-viewer>
          <span class="an-selo3d" id="anSelo3d"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>3D<span class="an-selo-mais"> · arraste para girar</span></span>
          <button class="an-girar" id="anGirar" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 11-3-6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Girar 360°</span></button>` : ''}
          <img id="anImg" class="an-item" src="../${foto(p0, '-med')}" alt="Medidas do ${esc(nome)}" hidden>
          ${p0.video ? `<video id="anVideo" class="an-item" controls playsinline preload="none" poster="../${p0.video_capa}" hidden>
            <source src="../${p0.video}" type="video/mp4">
          </video>` : ''}
        </div>
        <div class="pp-thumbs an-thumbs">
          ${p0.modelo3d ? `<button class="pp-thumb an-thumb is-on" data-tipo="3d" type="button" aria-label="Ver em 3D"><img id="anThumb3d" src="../${foto(p0)}" alt=""><span class="an-tag">3D</span></button>` : ''}
          ${usoV ? `<button class="pp-thumb an-thumb" data-tipo="uso" type="button" aria-label="Ver o cabide em uso"${temUso(p0) ? '' : ' hidden'}><img id="anThumbUso" src="../${foto(temUso(p0) ? p0 : usoV, '-2')}" alt="" loading="lazy"><span class="an-tag">Em uso</span></button>` : ''}
          <button class="pp-thumb an-thumb" data-tipo="med" type="button" aria-label="Ver medidas"><img id="anThumbMed" src="../${foto(p0, '-med')}" alt="" loading="lazy"><span class="an-tag">Medidas</span></button>
          ${p0.video ? `<button class="pp-thumb an-thumb" data-tipo="video" type="button" aria-label="Ver vídeo"><img src="../${p0.video_capa}" alt="" loading="lazy"><span class="an-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span class="an-tag">Vídeo</span></button>` : ''}
        </div>
      </section>

      <section class="pp-info">
        <span class="pp-cat" id="anCat">${esc(CAT_LABEL[cat] || cat)} · SKU ${esc(p0.sku)}</span>
        <h1>${esc(nome)}</h1>${notaTopo}${blocoModelo}
        <div class="pp-cores an-cores">
          <span class="pp-rotulo">Cor: <b id="anCorNome">${esc(p0.cor)}</b></span>
          <div class="pp-cores-chips">
            ${chipsCor}
          </div>
        </div>
        <div class="pp-preco"><strong id="anPreco">R$ ${p0.preco_unit}</strong><span>/ unidade</span></div>
        <p class="pp-kit">Vendido por unidade.</p>
        <div class="pp-acoes">
          <div class="pp-qtd"><button id="ppMenos" aria-label="Diminuir" type="button">−</button><span id="ppQtd">1</span><button id="ppMais" aria-label="Aumentar" type="button">+</button></div>
          <button class="pp-add" id="ppAdd" type="button" data-slug="${esc(p0.slug)}">Adicionar à sacola</button>
        </div>
        <a class="pp-whats" id="anZap" href="${zap(p0)}" target="_blank" rel="noopener">Prefere fechar pelo WhatsApp? Fala com a gente →</a>
        ${SELOS}
        <div class="pp-desc">
          <h2>Descrição</h2>
          <p>${esc(p0.desc || '')}</p>
        </div>
        <div class="an-ficha">
          <h2>Ficha técnica</h2>
          <dl${temModelo ? ' id="anFicha"' : ''}>
            ${ficha.map(([k, v, a]) => `<div${a || ''}><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('\n            ')}
          </dl>
        </div>
      </section>
    </div>

    ${blocoAval}
  </main>

  <footer class="pp-foot">
    <div class="container pp-foot-inner">
      <span>© <span id="ano"></span> Universo dos Cabides · CNPJ 20.142.079/0005-26</span>
      <span><a href="../sobre.html">Quem somos</a> · <a href="../envio.html">Envio</a> · <a href="../trocas.html">Trocas</a> · <a href="../privacidade.html">Privacidade</a> · <a href="../termos.html">Termos</a></span>
    </div>
  </footer>

  <div class="pp-toast" id="ppToast" hidden>Adicionado à sacola! <a href="../index.html#sacola">Ver sacola →</a></div>

  <script id="anDados" type="application/json">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>
  <script src="anuncio.js?v=20261228d"></script>
</body>
</html>`;
}

// atalho: p/<slug-da-cor>.html leva para o anúncio já com a cor escolhida
function atalhoHTML(id, v) {
  const destino = `${id}.html${v.modelo ? `?modelo=${corSlug(v.modelo)}&cor=${corSlug(v.cor)}` : `?cor=${corSlug(v.cor)}`}`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>${v.modelo ? esc(v.nome) : `${esc(v.anuncio_nome || v.nome)} ${esc(v.cor)}`} | Universo dos Cabides</title>
  <link rel="canonical" href="${SITE}/p/${id}.html">
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url=${esc(destino)}">
  <script>location.replace(${JSON.stringify(destino)} + location.hash);</script>
</head>
<body><a href="${esc(destino)}">Ver ${esc(v.nome)}</a></body>
</html>`;
}

const dir = path.join(__dirname, '..', 'p');
fs.mkdirSync(dir, { recursive: true });
let n = 0;
for (const p of PRODUTOS) {
  if (p.anuncio) continue;
  fs.writeFileSync(path.join(dir, `${p.slug}.html`), paginaHTML(p));
  n++;
}
for (const [id, vars] of Object.entries(ANUNCIOS)) {
  fs.writeFileSync(path.join(dir, `${id}.html`), paginaAnuncioHTML(id, vars));
  n++;
  vars.forEach((v) => fs.writeFileSync(path.join(dir, `${v.slug}.html`), atalhoHTML(id, v)));
}

// anúncio que foi dividido (29/12/2026: o Cabide de Madeira virou 3 anúncios): o link antigo
// leva para o anúncio novo pelo ?modelo= (mantendo a cor); sem modelo, para a categoria
const ANUNCIOS_DIVIDIDOS = {
  'cabide-de-madeira': {
    titulo: 'Cabide de Madeira', padrao: '../c/madeira.html',
    porModelo: { tradicional: 'cabide-de-madeira-tradicional', 'com-barra': 'cabide-de-madeira-com-barra', 'com-presilhas': 'cabide-de-madeira-com-presilhas' },
  },
};
for (const [id, cfg] of Object.entries(ANUNCIOS_DIVIDIDOS)) {
  if (ANUNCIOS[id]) continue;
  fs.writeFileSync(path.join(dir, `${id}.html`), `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>${esc(cfg.titulo)} | Universo dos Cabides</title>
  <meta name="robots" content="noindex, follow">
  <script>(function(){var m=${JSON.stringify(cfg.porModelo)},q=new URLSearchParams(location.search),a=m[q.get('modelo')],c=q.get('cor');` +
    `location.replace(a?a+'.html'+(c?'?cor='+encodeURIComponent(c):''):${JSON.stringify(cfg.padrao)});})();</script>
  <noscript><meta http-equiv="refresh" content="0; url=${esc(cfg.padrao)}"></noscript>
</head>
<body><a href="${esc(cfg.padrao)}">Ver ${esc(cfg.titulo)}</a></body>
</html>`);
}

/* ── páginas de categoria ── */
function categoriaHTML(cat, cfg) {
  const prods = PRODUTOS.filter((p) => (p.cats || []).includes(cat));
  const chave = (p) => p.anuncio || p._base;   // anúncio premium = um card só (todas as cores/modelos)
  const grupos = prods.filter((p, i, arr) => arr.findIndex((x) => chave(x) === chave(p)) === i);
  const membrosDe = (p) => (p.anuncio ? prods.filter((v) => v.anuncio === p.anuncio) : grupoDe(p).filter((v) => (v.cats || []).includes(cat)));
  const nModelosDe = (p) => new Set(membrosDe(p).map((v) => v.modelo).filter(Boolean)).size;
  const rotuloDe = (p) => (membrosDe(p).find((v) => v.modelo_rotulo) || {}).modelo_rotulo || '';
  const precos = prods.map((p) => parseFloat((p.preco_unit || '').replace(/\./g, '').replace(',', '.'))).filter((v) => v > 0);
  const aPartir = precos.length ? Math.min(...precos).toFixed(2).replace('.', ',') : null;

  const cards = grupos.map((p) => {
    const nCores = membrosDe(p).length;
    const nModelos = nModelosDe(p);
    const rotP = rotuloDe(p);
    const selo = rotP ? `${new Set(membrosDe(p).map((v) => v.cor)).size} cores · ${nModelos} ${rotP.toLowerCase()}s`
      : (nModelos > 1 ? `${nModelos} modelos` : (nCores > 1 ? `${nCores} cores` : ''));
    const destino = p.anuncio
      ? `${p.anuncio}.html${p.modelo ? `?modelo=${corSlug(p.modelo)}&amp;cor=${corSlug(p.cor)}` : `?cor=${corSlug(p.cor)}`}`
      : `${p.slug}.html`;
    return `
        <a class="pp-rel-card" href="../p/${destino}">
          <span class="pp-rel-foto"><img src="../assets/products/${p.slug}.webp?${VFOTO}" alt="${esc(p.nome)}" loading="lazy"></span>
          <span class="pp-rel-nome">${esc(p.anuncio_nome || p.nome)}${selo ? ` <small class="cat-cores">${selo}</small>` : ''}</span>
          <strong>${p.preco_unit ? 'R$ ' + p.preco_unit + ' /un' : 'Consulte'}</strong>
        </a>`;
  }).join('');

  // conta modelos de verdade: um anúncio com 3 modelos vale 3
  const nTotalModelos = grupos.reduce((t, p) => t + (rotuloDe(p) ? 1 : Math.max(1, nModelosDe(p))), 0);

  const outras = Object.entries(CATEGORIAS).filter(([c]) => c !== cat)
    .map(([c, o]) => `<a href="${c}.html">${esc(CAT_LABEL[c] || o.titulo)}</a>`).join('\n        ');

  const jsonld = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: cfg.faq.map(([q, a]) => ({ '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
  const descMeta = cfg.intro[0].replace(/\s+/g, ' ').slice(0, 155);

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(cfg.titulo)}${aPartir ? ` a partir de R$ ${aPartir}` : ''} | Universo dos Cabides</title>
  <meta name="description" content="${esc(descMeta)}">
  <link rel="canonical" href="${SITE}/c/${cat}.html">
  <meta property="og:title" content="${esc(cfg.titulo)}">
  <meta property="og:description" content="${esc(descMeta)}">
  ${grupos[0] ? `<meta property="og:image" content="${SITE}/assets/products/${grupos[0].slug}.webp">` : ''}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/style.css?v=20261229b">
  <link rel="icon" href="../assets/favicon-64.png" type="image/png">
  <script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>
<body class="pp-body">
  <header class="pp-top">
    <div class="container pp-top-inner">
      <a href="../index.html" class="brand"><img src="../assets/logo-site.png" class="brand-logo" alt="Universo dos Cabides"></a>
      <nav class="pp-nav">
        <a href="../index.html#produtos">Catálogo</a>
        <a href="../index.html#atacado">Atacado</a>
        <a href="../index.html#sacola" class="pp-sacola">Sacola</a>
      </nav>
    </div>
  </header>

  <main class="container pp-main">
    <nav class="pp-crumbs" aria-label="Você está em">
      <a href="../index.html">Início</a><span>/</span>
      <b>${esc(CAT_LABEL[cat] || cfg.titulo)}</b>
    </nav>

    <section class="cat-hero">
      <h1>${esc(cfg.h1)}</h1>
      ${aPartir ? `<p class="cat-apartir">${nTotalModelos} ${nTotalModelos === 1 ? 'modelo' : 'modelos'} · a partir de <strong>R$ ${aPartir}</strong> a unidade</p>` : ''}
      ${cfg.intro.map((t) => `<p>${esc(t)}</p>`).join('\n      ')}
    </section>

    <section class="pp-rel" aria-label="Produtos da categoria">
      <h2>Modelos disponíveis</h2>
      <div class="pp-rel-grid cat-grid">${cards}</div>
    </section>

    <section class="cat-faq" aria-label="Perguntas frequentes">
      <h2>Perguntas frequentes</h2>
      ${cfg.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n      ')}
    </section>

    <nav class="cat-outras" aria-label="Outras categorias">
      <h2>Veja também</h2>
      <div class="cat-outras-links">
        ${outras}
      </div>
    </nav>
  </main>

  <footer class="pp-foot">
    <div class="container pp-foot-inner">
      <span>© <span id="ano"></span> Universo dos Cabides · CNPJ 20.142.079/0005-26</span>
      <span><a href="../sobre.html">Quem somos</a> · <a href="../envio.html">Envio</a> · <a href="../trocas.html">Trocas</a> · <a href="../privacidade.html">Privacidade</a> · <a href="../termos.html">Termos</a></span>
    </div>
  </footer>
  <script>document.getElementById('ano').textContent = new Date().getFullYear();</script>
</body>
</html>`;
}

const dirCat = path.join(__dirname, '..', 'c');
fs.mkdirSync(dirCat, { recursive: true });
let nc = 0;
for (const [cat, cfg] of Object.entries(CATEGORIAS)) {
  fs.writeFileSync(path.join(dirCat, `${cat}.html`), categoriaHTML(cat, cfg));
  nc++;
}

/* sitemap com a home + categorias + todas as páginas de produto */
const hoje = new Date().toISOString().slice(0, 10);
const urls = [`${SITE}/`, `${SITE}/sobre.html`, `${SITE}/envio.html`, `${SITE}/trocas.html`]
  .concat(Object.keys(CATEGORIAS).map((c) => `${SITE}/c/${c}.html`))
  .concat(PRODUTOS.filter((p) => !p.anuncio).map((p) => `${SITE}/p/${p.slug}.html`))
  .concat(Object.keys(ANUNCIOS).map((id) => `${SITE}/p/${id}.html`));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${u}</loc><lastmod>${hoje}</lastmod></url>`).join('\n') + '\n</urlset>\n';
fs.writeFileSync(path.join(__dirname, '..', 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(__dirname, '..', 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`${n} páginas em /p + ${nc} categorias em /c + sitemap.xml (${urls.length} URLs) + robots.txt`);
