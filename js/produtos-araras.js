/* Linha de araras profissionais — precos vindos do ERP; sem preco = nao aparece. */
window.PRODUTOS_ARARAS = [];
window.PRODUTOS = (window.PRODUTOS || []).concat(
  window.PRODUTOS_ARARAS.filter(function (p) { return p.preco && p.preco_unit; })
);
