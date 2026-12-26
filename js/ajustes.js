/* Ajustes: llave de OpenRouter, modelo, token de GitHub y ficha. Todo queda en este celular. */
(function (P) {
  const G = P.guardado;
  P.el = function (tag, att, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(att || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'text') n.textContent = v; else if (k === 'html') n.innerHTML = v;   /* html: solo íconos propios */
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...hijos.flat().filter(h => h !== null && h !== undefined && h !== false));
    return n;
  };
  const el = P.el;
  P.estado = function (n, tipo, texto, accion) {
    n.className = 'estado ' + (tipo || ''); n.replaceChildren();
    if (!texto) return;
    if (tipo) n.insertAdjacentHTML('beforeend', P.ICO[tipo]);
    n.append(el('span', null, texto + ' ', accion && el('button', { type: 'button', text: accion.texto, onclick: accion.hacer })));
  };

  function secreto(id, nombre, ejemplo) {
    const e = el('input', { id, type: 'password', placeholder: ejemplo, autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off' });
    const b = el('button', { type: 'button' });
    const pinta = () => { const v = !e.value; b.innerHTML = v ? P.ICO.pegar : P.ICO.ojo; b.setAttribute('aria-label', (v ? 'Pegar ' : e.type === 'password' ? 'Mostrar ' : 'Ocultar ') + nombre); };
    b.addEventListener('click', async () => {
      if (e.value) e.type = e.type === 'password' ? 'text' : 'password';
      else { try { e.value = (await navigator.clipboard.readText()).trim(); e.dispatchEvent(new Event('input')); } catch { e.focus(); } }
      pinta();
    });
    e.value = G.get(id, ''); e.addEventListener('input', pinta); pinta();
    return { e, caja: el('div', { class: 'campo' }, e, b) };
  }

  P.abrirAjustes = function () {
    const dlg = document.getElementById('ajustes');
    const llave = secreto('llave', 'la llave', 'sk-or-v1-…'), eLlave = el('p', { role: 'status', class: 'estado' });
    const modelo = el('input', { id: 'modelo', type: 'text', placeholder: P.MODELO, autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off' });
    modelo.value = G.get('modelo', '');
    const bLlave = el('button', { class: 'btn chico', type: 'submit', text: 'Guardar y probar' });
    const fLlave = el('form', { class: 'ajuste', onsubmit: async ev => {
      ev.preventDefault();
      const k = llave.e.value.trim();
      G.set('modelo', modelo.value.trim());
      if (!k) { G.set('llave', null); P.estado(eLlave, '', 'Sin llave. La rutina base funciona igual.'); return; }
      bLlave.disabled = true; P.estado(eLlave, '', 'Probando…');
      try {
        const r = await fetch('https://openrouter.ai/api/v1/key', { headers: { Authorization: 'Bearer ' + k }, signal: AbortSignal.timeout(15000) });
        if (r.status === 401 || r.status === 403) P.estado(eLlave, 'mal', 'OpenRouter no aceptó la llave. Revisa que esté completa o crea otra en openrouter.ai/keys.');
        else if (!r.ok) P.estado(eLlave, 'mal', `OpenRouter respondió con un error (${r.status}). Prueba en unos minutos.`);
        else { G.set('llave', k); P.estado(eLlave, 'bien', 'Funciona. La llave quedó guardada en este celular.'); }
      } catch { P.estado(eLlave, 'mal', 'Sin conexión con OpenRouter. La llave sigue en el campo; vuelve a probar con señal.'); }
      bLlave.disabled = false;
    } },
      el('h2', { text: 'Conversar' }), el('p', { text: 'Para que la mañana se acomode a lo que cuentas hace falta una llave de OpenRouter, propia de esta página y con límite de gasto.' }),
      el('label', { for: 'llave', text: 'Llave de OpenRouter' }), llave.caja,
      el('label', { for: 'modelo', text: 'Modelo' }), el('div', { class: 'campo' }, modelo), eLlave, bLlave);

    const tk = secreto('token', 'el token', 'github_pat_…'), eTk = el('p', { role: 'status', class: 'estado' });
    const bTk = el('button', { class: 'btn chico', type: 'submit', text: 'Guardar y conectar' });
    const ficha = el('div');
    const pintaFicha = () => { const f = G.get('ficha'), s = P.datos.estado();
      ficha.replaceChildren(f ? el('details', null, el('summary', { text: 'Ver la ficha que recibe' }), el('pre', { text: f }))
        : el('p', { text: G.get('token') ? s.leyendo ? 'Buscando tu ficha…' : s.lectura ? 'No se pudo leer tu ficha.' : 'Todavía no hay una ficha tuya en arca-prime/ficha.md. Sin ella, el agradecimiento es una guía general.' : 'Tu ficha se lee de ahí. Sin ella, el agradecimiento es una guía general.' })); };
    let probando = false;
    const pinta = () => {
      pintaFicha();
      if (probando || !G.get('token')) return;
      const s = P.datos.estado();
      if (s.subiendo) P.estado(eTk, '', 'Guardando tus mañanas…');
      else if (s.lectura) P.estado(eTk, 'mal', s.lectura);
      else if (s.error) P.estado(eTk, 'mal', s.error + ' Se vuelve a intentar solo.');
      else P.estado(eTk, 'bien', s.pendientes ? 'Conectado. Tu última mañana sube en un momento.' : 'Conectado. Todo está guardado.');
    };
    const fTk = el('form', { class: 'ajuste', onsubmit: async ev => {
      ev.preventDefault();
      const v = tk.e.value.trim();
      if (!v) { G.set('token', null); P.estado(eTk, '', 'Sin token. Tus mañanas se quedan en este celular y las cartas llevan nombres generales.'); return; }
      probando = bTk.disabled = true; P.estado(eTk, '', 'Probando…');
      try { await P.datos.probar(v); G.set('token', v); await P.datos.traer(); P.datos.sincronizar(); probando = false; pinta(); }
      catch (e) { P.estado(eTk, 'mal', e.status ? e.message + ' Al crearlo, dale acceso a mis-datos con Contents en lectura y escritura.' : 'Sin conexión con GitHub. El token sigue en el campo.'); }
      probando = bTk.disabled = false;
    } },
      el('h2', { text: 'Tus datos' }), el('p', { text: `Cada mañana, con lo que conversaste, se guarda en este celular y, con un token de GitHub, también en ${P.datos.REPO}, en la carpeta arca-prime. De ahí salen los textos de tus cartas y los videos.` }),
      el('label', { for: 'token', text: 'Token de GitHub' }), tk.caja, eTk, bTk, ficha);

    dlg.replaceChildren(el('header', { class: 'cabecera' },
      el('button', { class: 'redondo', type: 'button', 'aria-label': 'Volver', html: P.ICO.atras, onclick: P.atras }),
      el('h1', { id: 'ajustes-titulo', text: 'Ajustes' })), fLlave, fTk);
    pinta(); P.datos.traer();
    const soltar = P.datos.alCambiar(pinta);
    dlg.addEventListener('close', soltar, { once: true });
    P.abrirCapa(() => dlg.close()); dlg.showModal();
  };
})(window.P = window.P || {});
