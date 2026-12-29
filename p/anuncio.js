/* Página de ANÚNCIO no padrão premium (28/12/2026): capa 3D girável, medidas,
   vídeo e as cores na mesma página. A cor escolhida troca o 3D, a foto de
   medidas, o preço, o SKU e o item que vai para a sacola (univ_cart, a mesma
   do site). ?cor=preto na URL já abre na cor certa.
   Anúncio com MODELO (ex.: Cabide de Madeira): dois seletores, modelo e cor;
   ?modelo=com-barra&cor=preto abre na combinação certa. Trocar de modelo
   troca o arquivo 3D, as medidas e o "Indicado para" da ficha. */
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

  /* ---------------- variações de cor (e de modelo) ---------------- */
  var chips = [].slice.call(document.querySelectorAll('.an-cor'));
  var modChips = [].slice.call(document.querySelectorAll('.an-mod'));
  var comModelo = !!(dados.modelos && dados.modelos.length);
  var add = $('ppAdd');

  // índice da variante com esse modelo e essa cor (−1 se não existir)
  function achar(modeloSlug, corSlug) {
    for (var k = 0; k < V.length; k++) {
      if (V[k].modeloSlug === modeloSlug && V[k].corSlug === corSlug) return k;
    }
    return -1;
  }

  // ficha técnica: as medidas e o "Indicado para" seguem o modelo escolhido
  function fichaDoModelo(v) {
    var dl = $('anFicha');
    if (!dl || !v.medidas) return;
    var velhas = [].slice.call(dl.querySelectorAll('[data-f="med"]'));
    var ref = velhas.length ? velhas[0] : dl.firstChild;
    Object.keys(v.medidas).forEach(function (k) {
      var linha = document.createElement('div');
      linha.setAttribute('data-f', 'med');
      var dt = document.createElement('dt');
      dt.textContent = k;
      var dd = document.createElement('dd');
      dd.textContent = v.medidas[k];
      linha.appendChild(dt);
      linha.appendChild(dd);
      dl.insertBefore(linha, ref);
    });
    velhas.forEach(function (l) { l.parentNode.removeChild(l); });
    if ($('anIndicado') && v.indicado) $('anIndicado').textContent = v.indicado;
  }

  function escolher(i, inicial) {
    atual = i;
    var v = V[i];
    if (mv) {
      // outro modelo = outro arquivo 3D; a pose da câmera e o giro continuam
      if (v.modelo3d && mv.getAttribute('src') !== v.modelo3d) {
        mv.setAttribute('poster', v.foto);
        mv.setAttribute('src', v.modelo3d);
      }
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
    if (comModelo) {
      $('anModeloNome').textContent = v.modelo;
      modChips.forEach(function (c) {
        var on = c.dataset.m === v.modeloSlug;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
        var alvo = achar(c.dataset.m, v.corSlug);
        if (alvo >= 0) c.querySelector('img').src = V[alvo].foto;
      });
      chips.forEach(function (c) {
        var on = c.dataset.c === v.corSlug;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
        var alvo = achar(v.modeloSlug, c.dataset.c);
        if (alvo >= 0) c.querySelector('img').src = V[alvo].foto;
      });
      fichaDoModelo(v);
    } else {
      chips.forEach(function (c, k) {
        c.classList.toggle('is-on', k === i);
        c.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      });
    }
    if (!inicial && history.replaceState) {
      var q = comModelo ? '?modelo=' + v.modeloSlug + '&cor=' + v.corSlug : '?cor=' + v.corSlug;
      history.replaceState(null, '', location.pathname + q + location.hash);
    }
  }
  function aposTrocar() {
    if (modo === 'video') mostrar(mv ? '3d' : 'med');
  }
  if (comModelo) {
    modChips.forEach(function (c) {
      c.addEventListener('click', function () {
        var alvo = achar(c.dataset.m, V[atual].corSlug);
        if (alvo < 0) for (var k = 0; k < V.length; k++) { if (V[k].modeloSlug === c.dataset.m) { alvo = k; break; } }
        if (alvo >= 0) escolher(alvo, false);
        aposTrocar();
      });
    });
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var alvo = achar(V[atual].modeloSlug, c.dataset.c);
        if (alvo < 0) for (var k = 0; k < V.length; k++) { if (V[k].corSlug === c.dataset.c) { alvo = k; break; } }
        if (alvo >= 0) escolher(alvo, false);
        aposTrocar();
      });
    });
  } else {
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        escolher(parseInt(c.dataset.i, 10), false);
        aposTrocar();
      });
    });
  }
  var params = new URLSearchParams(location.search);
  var pedida = params.get('cor');
  var pedidoModelo = params.get('modelo');
  var ini = 0;
  if (comModelo) {
    // modelo e cor; só um dos dois também vale (a 1ª variante que casar)
    var achou = -1;
    V.forEach(function (v, k) {
      if (achou >= 0) return;
      if ((!pedidoModelo || v.modeloSlug === pedidoModelo) && (!pedida || v.corSlug === pedida)) achou = k;
    });
    if (achou < 0 && pedidoModelo) V.forEach(function (v, k) { if (achou < 0 && v.modeloSlug === pedidoModelo) achou = k; });
    if (achou < 0 && pedida) V.forEach(function (v, k) { if (achou < 0 && v.corSlug === pedida) achou = k; });
    ini = achou >= 0 ? achou : 0;
  } else {
    V.forEach(function (v, k) { if (v.corSlug === pedida) ini = k; });
  }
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
