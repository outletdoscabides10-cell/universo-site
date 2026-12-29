/* Acrílico CRISTAL no model-viewer: calcula o desvio da luz dentro da barra (n=1,49) contra um
   fundo branco com laterais escuras, como foto de estúdio. Vale para o material "Transparente". */
(function () {
  var GLSL = [
    '{',
    ' vec3 cn = normalize(vNormal); vec3 cv = normalize(vViewPosition);',
    ' float nv = clamp(dot(cn, cv), 0.0, 1.0);',
    ' vec3 lat = cn - cv * dot(cn, cv); float sn = clamp(length(lat), 0.0, 0.9999) * (1.0 - 0.9 * vPlaca); vec2 dir = lat.xy / max(sn, 1e-4);',
    ' float az = dir.x * 0.75 - dir.y * 0.65;',                                  // lado da sombra (luz de cima, da esquerda)
    ' float lado = 0.86 + 0.24 * az;',
    ' float esc = 0.045 + 0.17 * smoothstep(0.12, 0.45, sn);',                    // corpo da barra
    ' esc += 0.44 * smoothstep(0.42, 0.66, sn);',                                 // faixa escura da refração
    ' esc -= 0.36 * smoothstep(0.76, 0.84, sn) * (1.0 - smoothstep(0.87, 0.94, sn));', // filete claro
    ' esc += 0.30 * smoothstep(0.90, 0.985, sn);',                                // contorno
    ' esc -= 0.20 * smoothstep(0.16, 0.24, sn) * (1.0 - smoothstep(0.28, 0.40, sn)) * smoothstep(-0.2, 0.6, -az);', // brilho interno
    ' esc = clamp(esc * lado * (1.0 - 0.88 * vIncl) + 0.05 * vPlaca, 0.0, 0.94);',
    ' vec3 cr = reflect(-cv, cn);',
    ' float br = smoothstep(0.955, 0.985, dot(cr, normalize(vec3(-0.55, 0.62, 0.56)))) + 0.7 * smoothstep(0.97, 0.99, dot(cr, normalize(vec3(0.70, 0.25, 0.66))));',
    ' br = clamp(br, 0.0, 1.0) * 0.95;',
    ' vec3 tinta = mix(vec3(0.40, 0.43, 0.46), vec3(0.13, 0.145, 0.165), smoothstep(0.45, 0.97, sn));',
    ' float al = max(esc, br);',
    ' gl_FragColor = vec4(mix(tinta, vec3(1.0), br), al);',
    '}'].join('\n');
  function cena(mv) {
    var s = Object.getOwnPropertySymbols(mv).filter(function (x) { return x.description === 'scene'; })[0];
    return s && mv[s];
  }
  function vestir(mv) {
    try {
      var c = cena(mv); if (!c) return;
      c.traverse(function (o) {
        var m = o.material;
        if (m && m.name === 'Preto' && !m.userData.cristal) {      // placa preta: segura o reflexo para nao virar cinza
          m.userData.cristal = true;
          m.onBeforeCompile = function (sh) {
            var i = sh.fragmentShader.lastIndexOf('}');
            sh.fragmentShader = 'varying float vPlaca;\n' + sh.fragmentShader.slice(0, i) + 'float lp = max(max(gl_FragColor.r, gl_FragColor.g), 0.001); gl_FragColor.rgb *= mix(1.0, min(1.0, (0.13 + 0.22 * lp) / lp), vPlaca);\n}';
            sh.vertexShader = 'varying float vPlaca;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPlaca = uv.x;');
          };
          m.customProgramCacheKey = function () { return 'preto-1'; }; m.needsUpdate = true; return;
        }
        if (m && m.name === 'Prata' && !m.userData.cristal) {      // cinza chumbo: segura o reflexo para nao clarear de lado
          m.userData.cristal = true;
          m.onBeforeCompile = function (sh) {
            var i = sh.fragmentShader.lastIndexOf('}');
            sh.fragmentShader = 'varying float vPlaca;\n' + sh.fragmentShader.slice(0, i) + 'float lp = max(max(gl_FragColor.r, gl_FragColor.g), 0.001); gl_FragColor.rgb *= min(1.0, (0.42 + mix(0.52, 0.16, vPlaca) * (lp - 0.42)) / lp);\n}';
            sh.vertexShader = 'varying float vPlaca;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPlaca = uv.x;');
          };
          m.customProgramCacheKey = function () { return 'prata-3'; }; m.needsUpdate = true; return;
        }
        if (!m || m.name !== 'Transparente' || m.userData.cristal) return;
        m.userData.cristal = true; m.transparent = true; m.depthWrite = false; m.toneMapped = false;
        m.onBeforeCompile = function (sh) {
          var i = sh.fragmentShader.lastIndexOf('}');
          sh.fragmentShader = 'varying float vPlaca;\nvarying float vIncl;\n' + sh.fragmentShader.slice(0, i) + GLSL + '\n}';
          sh.vertexShader = 'varying float vPlaca;\nvarying float vIncl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPlaca = uv.x; { vec3 ol = normalize((inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - position); vIncl = uv.y * smoothstep(0.35, 0.8, abs(ol.z)); }');
        };
        m.customProgramCacheKey = function () { return 'cristal-3'; };
        m.needsUpdate = true;
      });
      if (c.queueRender) c.queueRender();
    } catch (e) { /* sem o efeito, fica o material simples do arquivo */ }
  }
  window.cristal3d = function (mv) {
    ['load', 'variant-applied'].forEach(function (ev) { mv.addEventListener(ev, function () { vestir(mv); }); });
    if (mv.loaded) vestir(mv);
  };
  var pagina = document.getElementById('anMv');
  if (pagina) window.cristal3d(pagina);
})();
