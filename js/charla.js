/* La conversación: un cajón a la derecha, aparte de la actividad. Se trae deslizando el dedo desde cualquier
   parte (el borde lo usa Android para «atrás»), con la pestaña o desde el inicio.
   La IA devuelve qué cartas van; aquí se muestran en carrusel y, si se acepta, app.js arma la baraja. */
(function (P) {
  const G = P.guardado, el = P.el, $ = id => document.getElementById(id);
  const app = $('app'), cajon = $('cajon'), velo = $('velo'), asa = $('asa');
  const CHAT = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>';
  P.ICO.chat = CHAT;
  /* hilo = [{ de: 'el'|'yo', texto, hora, crudo? }], completo: se guarda con la mañana · mesa = { todas, fuera, corto, enCurso } | null */
  let hilo = G.json('hilo', []), mesa = G.json('mesa', null), abierto = false, turno = 0, ocupado = false, oyente = null;
  const guardar = () => { G.setJson('hilo', hilo); G.setJson('mesa', mesa); };
  const enMesa = () => mesa ? mesa.todas.filter(id => !mesa.fuera.includes(id)) : [];

  /* ---------- Piezas ---------- */
  const lista = el('div', { class: 'hilo', role: 'log', 'aria-live': 'polite' });
  const t = el('textarea', { rows: 1, enterkeyhint: 'send', maxlength: 2000 }), b = el('button', { type: 'submit' });
  const estado = el('p', { class: 'estado', role: 'status' });
  const f = el('form', { class: 'dictar', onsubmit: enviar }, t, b);
  cajon.append(el('header', null, el('h2', { text: 'Conversemos' }), el('button', { class: 'redondo', type: 'button', 'aria-label': 'Guardar la conversación', html: P.ICO.cerrar, onclick: () => P.atras() })),
    lista, el('footer', null, estado, f));
  asa.firstElementChild.innerHTML = CHAT;
  asa.addEventListener('click', () => { if (!arrastro) abrir(); });
  velo.addEventListener('click', () => { if (!arrastro) P.atras(); });

  function ajusta() {
    const hay = !!t.value.trim(), frase = oyente?.manana() ? '¿Cambió algo? Dímelo' : 'Cuéntame cómo despertaste';
    t.placeholder = frase; t.setAttribute('aria-label', frase);
    t.style.height = '46px'; t.style.height = Math.min(132, Math.max(46, t.scrollHeight)) + 'px';
    b.className = hay && !ocupado ? 'enviar' : ''; b.innerHTML = P.ICO[ocupado ? 'espera' : hay ? 'enviar' : 'mic'];
    b.setAttribute('aria-label', ocupado ? 'Esperando respuesta' : hay ? 'Enviar' : 'Escribir o dictar');
    f.classList.toggle('espera', ocupado); t.readOnly = ocupado;
  }
  t.value = G.get('borrador', '');
  t.addEventListener('input', () => { G.set('borrador', t.value); ajusta(); });
  t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); f.requestSubmit(); } });

  /* ---------- Hilo y propuesta ---------- */
  const globo = (de, texto, mas = '') => el('p', { class: `globo ${de} ${mas}`, text: texto });
  function pintar(bajar) {
    const saludo = new Date().getHours() < 12 ? 'Buenos días, Erick. ¿Cómo despertaste?' : 'Hola, Erick. ¿Cómo estás?';
    lista.replaceChildren(globo('el', saludo), ...hilo.map(h => globo(h.de, h.texto)));
    if (ocupado) lista.append(globo('el', 'Acomodando tu mañana…', 'piensa'));
    else if (mesa) lista.append(propuesta());
    ajusta();
    if (bajar) { const ult = lista.querySelectorAll('.globo'); const n = ult[ult.length - 1]; lista.scrollTop = mesa && !ocupado ? n.offsetTop - lista.offsetTop - 8 : lista.scrollHeight; }
  }
  function propuesta() {
    const n = el('div', { class: 'prop' }), pinta = () => {
      const van = enMesa(), x = n.querySelector('.carrusel')?.scrollLeft || 0;
      const carta = id => { const c = P.carta(id); return el('article', null, el('div', { class: 'foto', html: P.mini(P.escenaDe(id)) }),
        el('div', { class: 'dice' }, el('h3', { text: c.nombre }), c.porque && el('p', { class: 'porque', text: c.porque })),
        el('button', { class: 'quitar', type: 'button', text: 'Quitar', 'aria-label': 'Quitar: ' + c.nombre, onclick: () => { mesa.fuera.push(id); guardar(); pinta(); } })); };
      const cerrar = mesa.enCurso && !van.length;
      n.replaceChildren(...[van.length && el('div', { class: 'carrusel', role: 'group', 'aria-label': 'Cartas de tu mañana' }, van.map(carta)),
        mesa.fuera.length && el('div', { class: 'fuera' }, 'Quitadas:', mesa.fuera.map(id => el('button', { type: 'button', text: P.carta(id).nombre + ' +', 'aria-label': 'Devolver: ' + P.carta(id).nombre,
          onclick: () => { mesa.fuera = mesa.fuera.filter(y => y !== id); guardar(); pinta(); } }))),
        el('button', { class: 'btn prin', type: 'button', text: cerrar ? 'Cerrar la mañana' : mesa.enCurso ? 'Seguir con estas' : 'Empezar', disabled: !van.length && !cerrar, onclick: () => {
          const { corto } = mesa; mesa = null; turno++; guardar(); P.cerrarCapas(); oyente.aceptar(van, corto); } }),
        mesa.enCurso && el('button', { class: 'btn', type: 'button', text: 'Dejarla como estaba', onclick: () => { mesa = null; guardar(); P.cerrarCapas(); pintar(); } })].filter(Boolean));
      const c = n.querySelector('.carrusel'); if (c) c.scrollLeft = x;
    };
    pinta(); return n;
  }

  async function enviar(e) {
    e.preventDefault();
    const v = t.value.trim(); if (ocupado) return;
    if (!v) { t.focus(); return; }
    const mio = ++turno, m = oyente.manana(), antes = enMesa();
    ocupado = true; P.estado(estado); hilo.push({ de: 'yo', texto: v, hora: P.hora() }); t.value = ''; pintar(true);
    try {
      let previos = hilo.slice(-8); while (previos.length && previos[0].de !== 'yo') previos = previos.slice(1);
      const r = await P.compania.proponer(previos.map(h => ({ role: h.de === 'yo' ? 'user' : 'assistant', content: h.crudo || h.texto })), m, antes);
      if (mio !== turno) return;
      hilo.push({ de: 'el', texto: r.mensaje, hora: P.hora(), crudo: r.crudo });
      const igual = m && r.bloques.join() === m.plan.slice(m.i).join();
      mesa = igual ? null : { todas: r.bloques, fuera: [], corto: r.corto, enCurso: !!m };
      if (igual) oyente.corto(r.corto);
      G.set('borrador', null); t.blur();
    } catch (err) {
      if (mio !== turno) return;
      hilo.pop(); t.value = v; G.set('borrador', v);
      P.estado(estado, 'mal', err.message, err.ajustes && { texto: 'Ir a Ajustes', hacer: P.abrirAjustes });
    } finally { if (mio === turno) { ocupado = false; guardar(); pintar(true); } }
  }

  /* ---------- Cajón: sigue al dedo ---------- */
  const poner = x => { cajon.style.transform = `translateX(${x * 102}%)`; velo.style.opacity = 1 - x; };
  function mover(o) { abierto = o; app.classList.add('anima'); poner(o ? 0 : 1); velo.style.pointerEvents = o ? 'auto' : 'none'; cajon.inert = !o; if (!o) t.blur(); }
  function abrir(escribir) {
    if (abierto) return;
    P.pausarVideo(); pintar(true); mover(true); P.abrirCapa(() => mover(false));
    if (escribir) t.focus({ preventScroll: true });
  }
  let ini = null, arrastro = false;
  P.arrastro = () => arrastro;
  app.addEventListener('pointerdown', e => { arrastro = false; if (!e.isPrimary || e.target.closest('textarea, input, .carrusel') || (!abierto && !oyente?.puedeHablar())) return; ini = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
  addEventListener('pointermove', e => {
    if (!ini) return;
    const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
    if (!ini.on) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { ini = null; return; }
      if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) || (abierto ? dx < 0 : dx > 0)) return;
      ini.on = arrastro = true; if (!abierto) pintar(true); app.classList.remove('anima');
    }
    poner(Math.min(1, Math.max(0, (abierto ? 0 : 1) + dx / cajon.offsetWidth)));
  });
  const soltar = e => {
    if (!ini) return; const i = ini; ini = null; if (!i.on) return;
    const dx = e.clientX - i.x, cambia = e.type === 'pointerup' && (Math.abs(dx) > cajon.offsetWidth * .3 || Math.abs(dx) / (e.timeStamp - i.t) > .45);
    if (!cambia) mover(abierto); else if (abierto) { mover(false); P.atras(); } else abrir();
    setTimeout(() => { arrastro = false; }, 60);
  };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  addEventListener('resize', () => { if (document.activeElement === t) lista.scrollTop = lista.scrollHeight; });

  P.charla = {
    /* o: { manana(), aceptar(ids, corto), corto(x), puedeHablar() } */
    iniciar(o) { oyente = o; },
    abrir,
    pestana(v) { asa.hidden = !v; },
    /* al empezar o avanzar sin pasar por aquí, la propuesta en pantalla deja de valer */
    soltarMesa() { turno++; ocupado = false; if (mesa) { mesa = null; guardar(); } },
    /* lo conversado hoy, sin el JSON de la IA */
    conversacion: () => hilo.map(({ de, texto, hora }) => ({ hora: hora || null, de: de === 'yo' ? 'yo' : 'prime', texto })),
    olvidar() { turno++; hilo = []; mesa = null; ocupado = false; guardar(); }
  };
})(window.P = window.P || {});
