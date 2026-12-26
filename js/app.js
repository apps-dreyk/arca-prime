/* El recorrido de la mañana: inicio → baraja de cartas → cierre. */
(function (P) {
  const G = P.guardado, el = P.el, $ = id => document.getElementById(id);
  const app = $('app'), escena = $('escena'), barra = $('barra'), tarjeta = $('tarjeta');
  /* m = { fecha, inicio, plan:[ids], i, desde, hechos:[{id,nombre?,inicio,segundos}], fin, nota, gracias, corto } */
  let m = G.json('manana', null), reloj = 0, ultimo = 0;
  Object.assign(P.libres, G.json('libres', {}));
  const guardar = () => G.setJson('manana', m);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  const redondo = (ico, texto, hacer) => el('button', { class: 'redondo', type: 'button', 'aria-label': texto, html: P.ICO[ico], onclick: hacer });
  function pintar(o) {
    clearInterval(reloj);
    P.verEscena(escena, o.escena);
    app.classList.toggle('mazo', !!o.mazo); app.style.setProperty('--piso', P.SUELO[o.escena.zona]);
    barra.replaceChildren(o.izq || el('span'), o.der || el('span'));
    P.charla.pestana(!!o.mazo);
    tarjeta.replaceChildren(o.mazo || el('div', { class: 'cuerpo entra' }, o.cuerpo)); tarjeta.scrollTop = 0;
    if (o.foco) tarjeta.focus({ preventScroll: true });
  }

  /* ---------- Inicio ---------- */
  function saludo() {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, son = `${d.getHours() % 12 === 1 ? 'Es la' : 'Son las'} ${P.hora(d)}.`;
    if (h < 7) return ['Buenos días, Erick.', `${son} El gato todavía no se decide a levantarse; tú, a tu ritmo.`];
    if (h < 8) return ['Buenos días, Erick.', `${son} Ya estás aquí, y con eso empieza la mañana.`];
    if (h < 12) return ['Buenos días, Erick.', `${son} Hacemos lo que quepa, y eso cuenta entero.`];
    return ['Hola, Erick.', `${son} Cuando quieras, empezamos.`];
  }
  function inicio(foco) {
    const [t, s] = saludo();
    pintar({ escena: { zona: 'cuarto' }, foco, der: redondo('ajustes', 'Ajustes', P.abrirAjustes), cuerpo: [
      el('h1', { text: t }), el('p', { class: 'texto', text: s }),
      el('button', { class: 'btn prin', type: 'button', text: 'Estoy listo', onclick: () => empezar(P.BASE, false) }),
      el('button', { class: 'hablar', type: 'button', onclick: () => { if (!P.arrastro()) P.charla.abrir(true); } }, el('span', { text: 'Cuéntame cómo despertaste' }), el('span', { html: P.ICO.chat }))] });
  }
  function empezar(plan, corto) {
    P.charla.soltarMesa();
    m = { fecha: P.fecha(), inicio: P.hora(), plan: [...plan], i: 0, desde: Date.now(), hechos: [], fin: null, nota: '', gracias: null, corto };
    guardar(); carta(true); pedirGracias();
  }

  /* ---------- Baraja ---------- */
  function pedirGracias() {
    if (!m || m.fin || m.gracias || !m.plan.slice(m.i).includes('agradecimiento')) return;
    const de = m;
    P.compania.agradecer().then(t => {
      if (!t || m !== de) return;
      m.gracias = t; guardar();
      const p = tarjeta.querySelector('[data-gracias]'); if (p) { p.textContent = t; p.className = 'gracias'; tarjeta.querySelector('.porque')?.remove(); }
    }).catch(() => { /* queda la guía general */ });
  }
  const mide = s => (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0');

  function carta(foco) {
    const id = m.plan[m.i], c = P.carta(id), sig = P.carta(m.plan[m.i + 1]), gracias = id === 'agradecimiento' && m.gracias;
    const r = el('span', { class: 'reloj', role: 'timer', 'aria-label': 'Tiempo en esta carta' });
    const medios = c.medios || []; let elegido = medios.find(x => !!x.corto === !!m.corto) || medios[0];
    const video = elegido && /\.(mp4|webm)$/i.test(elegido.src);
    const hoy = el('div', { class: 'carta hoy reparte' }, el('span', { class: 'empuja', html: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-6 7 6"/></svg>' }),
      el('div', { class: 'titulo' }, el('h1', { text: c.nombre }), r),
      (gracias || c.texto) && el('p', { class: gracias ? 'gracias' : 'texto', 'data-gracias': id === 'agradecimiento', text: gracias || c.texto }),
      !gracias && c.porque && el('p', { class: 'porque', text: c.porque }),
      medios.length > 1 && el('div', { class: 'dos', role: 'group', 'aria-label': 'Cuál ver' }, medios.map(x => el('button', { type: 'button', text: x.nombre, 'aria-pressed': String(x === elegido), onclick: e => {
        elegido = x; m.corto = !!x.corto; guardar(); e.target.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.target))); } }))),
      elegido && el('button', { class: 'btn prin ver', type: 'button', onclick: () => P.verMedio(elegido, c.nombre, () => listo()) }, el('span', { html: video ? P.PLAY : '', style: 'display:contents' }), video ? 'Ver el video' : 'Ver la imagen'),
      el('button', { class: 'btn' + (elegido ? '' : ' prin'), type: 'button', text: 'Listo', onclick: lanzar }));
    const mazo = el('div', { class: 'baraja' }, el('div', { class: 'carta sig', text: sig ? 'Después: ' + sig.nombre : 'Y tu mañana está hecha' }), hoy);
    pintar({ escena: P.escenaDe(id), foco, mazo, izq: redondo('atras', m.i ? 'Volver a la carta anterior' : 'Volver al inicio', atras) });
    arrastrar(hoy);
    const tic = () => { r.textContent = mide(Math.max(0, Math.floor((Date.now() - m.desde) / 1000))); };
    tic(); reloj = setInterval(tic, 1000);
  }

  /* Se empuja hacia arriba para terminar; si no llega, vuelve a su sitio */
  function arrastrar(c) {
    let y0 = null, x0, t0, va;
    c.addEventListener('pointerdown', e => { if (!e.isPrimary || e.target.closest('button, .gracias')) return; y0 = e.clientY; x0 = e.clientX; t0 = e.timeStamp; va = false; });
    c.addEventListener('pointermove', e => {
      if (y0 === null) return; const dy = e.clientY - y0;
      if (!va) { if (Math.abs(dy) < 8 || Math.abs(e.clientX - x0) > Math.abs(dy)) return; va = true; c.setPointerCapture(e.pointerId); }
      c.style.transform = `translateY(${dy < 0 ? dy : dy * .2}px) rotate(${Math.max(-6, Math.min(0, dy / 40))}deg)`;
    });
    const fin = e => {
      if (y0 === null) return; const dy = e.clientY - y0; y0 = null; if (!va) return;
      if (e.type === 'pointerup' && (dy < -90 || (dy < -30 && dy / (e.timeStamp - t0) < -.5))) { lanzar(); return; }
      const desde = c.style.transform; c.style.transform = ''; c.animate([{ transform: desde }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
    c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
  }
  function lanzar() {
    const c = tarjeta.querySelector('.carta.hoy'); if (!c || c.dataset.va) return;
    c.dataset.va = '1';
    if (quieto.matches) { listo(); return; }
    tarjeta.querySelector('.carta.sig').animate([{ transform: 'none' }, { transform: 'translateY(26px) scale(1.04)' }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
    const de = m, i = m.i, ya = () => { if (m === de && m.i === i) listo(); };
    c.animate([{ transform: c.style.transform || 'none' }, { transform: 'translateY(-115%) rotate(-7deg)', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).finished.then(ya, ya);
  }
  function listo() {
    if (Date.now() - ultimo < 600) return;   /* un doble toque no se come una carta */
    ultimo = Date.now(); P.charla.soltarMesa();
    const id = m.plan[m.i];
    m.hechos.push({ id, nombre: P.libres[id]?.nombre, inicio: P.hora(new Date(m.desde)), segundos: Math.round((Date.now() - m.desde) / 1000), desde: m.desde });
    m.i++; m.desde = Date.now();
    m.i < m.plan.length ? (guardar(), carta(true)) : terminar();
  }
  function atras() {
    if (P.arrastro()) return;
    P.charla.soltarMesa();
    if (!m.i) { m = null; guardar(); inicio(true); return; }
    m.i--; m.fin = null;
    const h = m.hechos[m.hechos.length - 1];
    /* la carta anterior sigue contando desde donde empezó */
    if (h && h.id === m.plan[m.i]) { m.hechos.pop(); m.desde = h.desde; } else m.desde = Date.now();
    guardar(); carta(true);
  }

  /* ---------- Lo que se acepta en la conversación ---------- */
  function aceptar(ids, corto) {
    if (!m || m.fin) { empezar(ids, corto); return; }
    const actual = m.plan[m.i];
    m.plan = [...m.plan.slice(0, m.i), ...ids]; m.corto = corto;
    if (m.plan[m.i] !== actual) m.desde = Date.now();
    m.i < m.plan.length ? (guardar(), carta(), pedirGracias()) : terminar();
  }
  P.charla.iniciar({ manana: () => m && !m.fin ? m : null, puedeHablar: () => !m || !m.fin, aceptar,
    corto(x) { if (m && x && !m.corto) { m.corto = true; guardar(); if (P.carta(m.plan[m.i])?.medios) carta(); } } });

  /* ---------- Cierre ---------- */
  function terminar() {
    m.fin = P.hora(); guardar();
    if (!m.hechos.length) { m = null; guardar(); inicio(true); return; }
    P.datos.guardar(m); cierre(true);
  }
  function cierre(foco) {
    const e = el('p', { class: 'estado', role: 'status' });
    const t = el('textarea', { class: 'nota', id: 'nota', maxlength: 2000, placeholder: 'Si quieres, cuéntalo aquí' });
    t.value = m.nota;
    const b = el('button', { class: 'btn', type: 'button', text: 'Guardar nota', disabled: true, onclick: () => {
      m.nota = t.value.trim(); guardar(); P.datos.guardar(m); b.disabled = true; P.estado(e, 'bien', 'Nota guardada.');
    } });
    t.addEventListener('input', () => { b.disabled = t.value.trim() === m.nota; P.estado(e); });
    pintar({ escena: { zona: 'azotea', bloque: 'cierre' }, foco, izq: redondo('atras', 'Volver a la última carta', atras), der: redondo('ajustes', 'Ajustes', P.abrirAjustes),
      cuerpo: [el('h1', { text: 'Apareciste, Erick.' }), el('p', { class: 'texto', text: 'El gato ya está despierto, y tú también. Lo que sigue, con calma.' }),
        el('label', { for: 'nota', text: '¿Cómo te sientes?' }), t, e, b] });
  }

  /* ---------- Al abrir ---------- */
  function abrir() {
    const hoy = P.fecha();
    /* una mañana de otro día que quedó a medias se guarda con lo que sí hizo */
    if (m && m.fecha !== hoy) {
      const u = m.hechos[m.hechos.length - 1];
      if (!m.fin && u) { m.fin = P.hora(new Date(u.desde + u.segundos * 1000)); P.datos.guardar(m); }
      m = null; guardar();
    }
    if (G.get('dia') !== hoy) { P.datos.guardarCharla(G.get('dia')); P.charla.olvidar(); if (!m) { Object.keys(P.libres).forEach(k => delete P.libres[k]); G.set('libres', null); } G.set('dia', hoy); }
    if (m && !m.plan.every(P.carta)) { const id = m.plan[m.i]; m.plan = m.plan.filter(P.carta); m.i = Math.min(m.hechos.length, Math.max(0, m.plan.indexOf(id))); guardar(); }
    if (!m) inicio(); else if (m.fin || m.i >= m.plan.length) { m.fin ||= P.hora(); cierre(); } else { carta(); pedirGracias(); }
  }
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('oculta', document.hidden);
    if (document.hidden) return;
    escena.dataset.fase = P.fase();
    if (G.get('dia') !== P.fecha()) { P.cerrarCapas(); abrir(); } else if (!m && !P.hayCapas()) inicio();
    P.datos.traer().then(P.datos.sincronizar);   /* al volver a la app no se recarga la página: se busca aquí lo nuevo */
  });
  /* Al abrirse el teclado, la nota queda a la vista */
  addEventListener('resize', () => { const a = document.activeElement; if (a?.id === 'nota') a.scrollIntoView({ block: 'nearest' }); });
  P.alVestir = () => { if (m && !m.fin) carta(); };
  abrir();
  P.datos.traer().then(() => { pedirGracias(); P.datos.sincronizar(); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})(window.P = window.P || {});
