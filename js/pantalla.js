/* Video o imagen de una carta, a pantalla completa y sin salir de la app. Lo horizontal se muestra girado. */
(function (P) {
  const el = P.el, caja = document.getElementById('pantalla');
  const LLENO = d => `<svg class="lleno" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  P.PLAY = LLENO('M7 4l13 8-13 8z'); const PAUSA = LLENO('M6 4h4v16H6zM14 4h4v16h-4z');
  const mide = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const donde = new Map();   /* por dónde iba cada video, si lo cierras y vuelves */
  let video = null;
  P.pausarVideo = () => video?.pause();

  P.verMedio = function (medio, titulo, listo) {
    let cerrada = false, enlace = '';
    const esVideo = /\.(mp4|webm)$/i.test(medio.src);
    let reloj = 0;
    const raiz = el('div', { class: 'media' + (esVideo ? ' ancha' : ''), role: 'group', 'aria-label': titulo });
    const lienzo = el('div', { class: 'lienzo' }), bajo = el('div', { class: 'bajo' });
    const girar = (w, h) => raiz.classList.toggle('ancha', w > h);
    const mostrar = () => { clearTimeout(reloj); raiz.classList.remove('limpia'); if (video && !video.paused) reloj = setTimeout(() => raiz.classList.add('limpia'), 3000); };
    const pie = el('div', { class: 'pie solo' });
    if (esVideo) {
      const aviso = el('p', { class: 'aviso', role: 'status', text: 'Abriendo el video…' });
      const v = video = el('video', { playsinline: true, preload: 'auto' });
      const van = el('span'), total = el('span'), barra = el('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Avance del video' });
      const b = el('button', { class: 'btn pausa', type: 'button', onclick: () => v.paused ? seguir() : v.pause() });
      const seguir = () => v.play().catch(() => { /* el navegador pide un toque: queda el botón */ });
      const pinta = () => {
        van.textContent = mide(v.currentTime); if (!v.duration) return;
        total.textContent = mide(v.duration); if (!barra.matches(':active')) barra.value = v.currentTime / v.duration * 1000;
        donde.set(medio.src, v.ended ? 0 : v.currentTime);
      };
      const estado = () => { b.innerHTML = v.paused ? P.PLAY : PAUSA; b.setAttribute('aria-label', v.paused ? 'Seguir' : 'Pausar'); mostrar(); };
      v.addEventListener('loadedmetadata', () => { girar(v.videoWidth, v.videoHeight); if (donde.get(medio.src)) v.currentTime = donde.get(medio.src); pinta(); });
      v.addEventListener('timeupdate', pinta); v.addEventListener('play', estado); v.addEventListener('pause', estado);
      v.addEventListener('error', () => { if (video !== v) return; clearTimeout(reloj); raiz.classList.remove('limpia', 'ancha'); bajo.querySelector('.avance').remove(); b.remove(); pie.classList.add('solo');
        bajo.prepend(aviso); aviso.textContent = 'El video no abrió. Ciérralo y vuelve a abrirlo.'; }, { once: true });
      barra.addEventListener('input', () => { if (v.duration) v.currentTime = barra.value / 1000 * v.duration; mostrar(); });
      lienzo.append(v); bajo.append(aviso);
      P.datos.video(medio, parte => { aviso.textContent = `Bajando el video, solo esta vez: ${Math.min(100, Math.round(parte * 100))} %`; }).then(blob => {
        if (cerrada) return;
        enlace = URL.createObjectURL(blob); v.src = enlace;
        aviso.replaceWith(el('div', { class: 'avance' }, van, barra, total)); pie.classList.remove('solo'); pie.prepend(b); estado(); seguir();
      }).catch(e => { aviso.textContent = e.message; });
    } else {
      const i = el('img', { src: medio.src, alt: titulo }); i.addEventListener('load', () => girar(i.naturalWidth, i.naturalHeight)); lienzo.append(i);
    }
    pie.append(el('button', { class: 'btn prin', type: 'button', text: 'Listo', onclick: () => { P.cerrarCapas(); listo(); } }));
    bajo.append(pie);
    lienzo.append(el('div', { class: 'mandos' }, el('div', { class: 'alto' },
      el('button', { class: 'redondo', type: 'button', 'aria-label': 'Volver a la carta', html: P.ICO.cerrar, onclick: P.atras }), titulo), bajo));
    raiz.append(lienzo);
    raiz.addEventListener('click', e => { if (P.arrastro() || e.target.closest('button, input')) return; raiz.classList.contains('limpia') ? mostrar() : video && !video.paused && raiz.classList.add('limpia'); });
    caja.replaceChildren(raiz);
    P.abrirCapa(() => { cerrada = true; clearTimeout(reloj); const v = video; video = null; if (v) { v.pause(); v.removeAttribute('src'); v.load(); } if (enlace) URL.revokeObjectURL(enlace); raiz.remove(); });
  };
})(window.P = window.P || {});
