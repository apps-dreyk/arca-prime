/* Capas sobre la mañana (conversación, video, ajustes). El botón o gesto «atrás» del celular cierra la de encima. */
(function (P) {
  const capas = [];
  P.abrirCapa = cerrar => { capas.push(cerrar); history.pushState({ capas: capas.length }, ''); };
  P.atras = () => { if (capas.length) history.back(); };
  P.cerrarCapas = () => { const n = capas.length; while (capas.length) capas.pop()(); if (n) history.go(-n); };
  P.hayCapas = () => capas.length;
  addEventListener('popstate', e => { const quedan = e.state?.capas || 0; while (capas.length > quedan) capas.pop()(); });
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('cancel', e => { e.preventDefault(); P.atras(); }));
  if (history.state?.capas) history.replaceState(null, '');
})(window.P = window.P || {});
