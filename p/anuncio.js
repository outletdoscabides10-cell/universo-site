/* Página de ANÚNCIO no padrão premium (28/12/2026): capa 3D girável, medidas,
   vídeo e as cores na mesma página. A cor escolhida troca o 3D, a foto de
   medidas, o preço, o SKU e o item que vai para a sacola (univ_cart, a mesma
   do site). ?cor=preto na URL já abre na cor certa. */
(function () {
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* medição própria — mesma tabela do main.js (site_visitas, INSERT-only) */
  try {
    var sess = sessionStorage.getItem('univ_sess');
    if (!sess) {
      sess = Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem('univ_sess', sess);
    }
    // mesmo banco e mesma chave pública (anon) do js/main.js — o Supabase antigo foi pausado
    var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InNlbGxlcmh1Yi12bSIsImlhdCI6MTc5MDk1NjA3OSwiZXhwIjoyMTA2MzE2MDc5fQ.lnSa6AVUGaL2HPgpqjfk1VMLUNf8MrpVOJgbIsU1MF0';
    fetch('https://db.universodoscabides.com.br/rest/v1/site_visitas', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ pagina: location.pathname,
        ref: (document.referrer || '').slice(0, 180),
        utm: new URLSearchParams(location.search).get('utm_source') || '',
        sessao: sess }),
      keepalive: true,
    }).catch(function () {});
  } catch (e) { /* medição nunca quebra a página */ }

  var dados = JSON.parse(document.getElementById('anDados').textContent);
  var V = dados.variantes;
  var atual = 0;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- palco: 3D / em uso / medidas / vídeo ---------------- */
  var mv = $('anMv'), img = $('anImg'), video = $('anVideo');
  var selo = $('anSelo3d'), girar = $('anGirar');
  var thumbs = [].slice.call(document.querySelectorAll('.an-thumb'));
  var modo = mv ? '3d' : 'med';

  /* a mesma <img> do palco mostra a foto em uso ou a de medidas, da cor escolhida */
  function fotoDoPalco() {
    var v = V[atual];
    if (modo === 'uso' && v.uso) {
      img.src = v.uso;
      img.alt = dados.nome + ' ' + v.cor + ' em uso';
    } else {
      img.src = v.med;
      img.alt = 'Medidas do ' + dados.nome + ' ' + v.cor;
    }
  }

  function mostrar(tipo) {
    modo = tipo;
    if (mv) mv.hidden = tipo !== '3d';
    if (selo) selo.hidden = tipo !== '3d';
    if (girar) girar.hidden = tipo !== '3d';
    img.hidden = !(tipo === 'med' || tipo === 'uso');
    if (video) {
      video.hidden = tipo !== 'video';
      if (tipo === 'video') { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); }
      else if (!video.paused) video.pause();
    }
    if (tipo === 'med' || tipo === 'uso') fotoDoPalco();
    thumbs.forEach(function (t) { t.classList.toggle('is-on', t.dataset.tipo === tipo); });
  }
  thumbs.forEach(function (t) {
    t.addEventListener('click', function () { mostrar(t.dataset.tipo); });
  });
  if (mv && girar) {
    var rotulo = girar.querySelector('span');
    girar.addEventListener('click', function () {
      mv.autoRotate = !mv.autoRotate;
      girar.classList.toggle('is-on', mv.autoRotate);
      rotulo.textContent = mv.autoRotate ? 'Parar' : 'Girar 360°';
    });
    // quem mexe no 3D com o dedo/mouse assume o controle: para o giro automático
    mv.addEventListener('camera-change', function (e) {
      if (e.detail && e.detail.source === 'user-interaction' && mv.autoRotate) {
        mv.autoRotate = false;
        girar.classList.remove('is-on');
        rotulo.textContent = 'Girar 360°';
      }
    });
  }

  /* ---------------- variações de cor ---------------- */
  var chips = [].slice.call(document.querySelectorAll('.an-cor'));
  var add = $('ppAdd');

  function escolher(i, inicial) {
    atual = i;
    var v = V[i];
    if (mv) {
      mv.setAttribute('variant-name', v.variante);
      if (!mv.loaded) mv.setAttribute('poster', v.foto);
    }
    $('anThumb3d') && ($('anThumb3d').src = v.foto);
    $('anThumbMed').src = v.med;
    var tUso = $('anThumbUso');
    if (tUso) {
      // cor sem foto em uso: some a miniatura (e o palco volta para o 3D)
      if (v.uso) tUso.src = v.uso;
      tUso.parentNode.hidden = !v.uso;
    }
    if (modo === 'uso' && !v.uso) mostrar(mv ? '3d' : 'med');
    else if (modo === 'med' || modo === 'uso') fotoDoPalco();
    $('anCorNome').textContent = v.cor;
    $('anPreco').textContent = 'R$ ' + v.preco;
    $('anCat').textContent = dados.categoria + ' · SKU ' + v.sku;
    if ($('anMaterial')) $('anMaterial').textContent = v.material;
    $('anZap').href = v.zap;
    if (add) add.dataset.slug = v.slug;
    chips.forEach(function (c, k) {
      c.classList.toggle('is-on', k === i);
      c.setAttribute('aria-pressed', k === i ? 'true' : 'false');
    });
    if (!inicial && history.replaceState) {
      history.replaceState(null, '', location.pathname + '?cor=' + v.corSlug + location.hash);
    }
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      escolher(parseInt(c.dataset.i, 10), false);
      if (modo === 'video') mostrar(mv ? '3d' : 'med');
    });
  });
  var pedida = new URLSearchParams(location.search).get('cor');
  var ini = 0;
  V.forEach(function (v, k) { if (v.corSlug === pedida) ini = k; });
  escolher(ini, true);

  /* ---------------- sacola compartilhada com o site ---------------- */
  function lerCart() {
    try { return JSON.parse(localStorage.getItem('univ_cart') || '{}'); } catch (e) { return {}; }
  }
  function badge() {
    var total = 0, c = lerCart();
    for (var k in c) total += c[k];
    var el = $('ppBadge');
    if (el) { el.textContent = total; el.hidden = total === 0; }
  }
  badge();

  var qtd = 1;
  var qtdEl = $('ppQtd');
  $('ppMenos').addEventListener('click', function () { qtd = Math.max(1, qtd - 1); qtdEl.textContent = qtd; });
  $('ppMais').addEventListener('click', function () { qtd += 1; qtdEl.textContent = qtd; });

  if (add) add.addEventListener('click', function () {
    var c = lerCart();
    var slug = add.dataset.slug;
    c[slug] = (c[slug] || 0) + qtd;
    localStorage.setItem('univ_cart', JSON.stringify(c));
    badge();
    var t = $('ppToast');
    t.hidden = false;
    clearTimeout(add._t);
    add._t = setTimeout(function () { t.hidden = true; }, 4500);
  });
})();
