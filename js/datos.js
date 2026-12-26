/* Datos: la mañana en curso y las ya hechas viven en este celular. Si hay token de GitHub, cada mañana
   se sube a la carpeta arca-prime/ del repositorio privado de datos, y de ahí se leen la ficha, los textos de las cartas y los videos. */
(function (P) {
  const REPO = 'CattCloud/mis-datos', CARPETA = 'arca-prime/', API = `https://api.github.com/repos/${REPO}/contents/`;

  P.guardado = {
    get(k, def = null) { try { const v = localStorage.getItem('prime:' + k); return v === null ? def : v; } catch { return def; } },
    set(k, v) { try { v === null || v === '' ? localStorage.removeItem('prime:' + k) : localStorage.setItem('prime:' + k, v); return true; } catch { return false; } },
    json(k, def) { try { return JSON.parse(this.get(k)) ?? def; } catch { return def; } },
    setJson(k, v) { return this.set(k, v === null ? null : JSON.stringify(v)); }
  };
  P.vestir(P.guardado.json('cartas', null));
  const G = P.guardado, token = () => G.get('token', '');
  const dos = n => String(n).padStart(2, '0');
  P.fecha = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  P.hora = (d = new Date()) => `${d.getHours()}:${dos(d.getMinutes())}`;

  /* ---------- GitHub ---------- */
  function falla(status) {
    const e = new Error(status === 401 ? 'GitHub no aceptó el token.' : status === 403 || status === 404 ? 'El token no tiene acceso a tus datos.' : `GitHub respondió con un error (${status}).`);
    e.status = status; return e;
  }
  const pedir = (ruta, tk, extra = {}) => fetch(ruta, { cache: 'no-store', signal: AbortSignal.timeout(15000), ...extra,
    headers: { Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json', ...extra.headers } });
  const aTexto = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const aBase64 = t => btoa(Array.from(new TextEncoder().encode(t), b => String.fromCharCode(b)).join(''));

  /* Ver el repositorio no basta: sin el permiso Contents, GitHub lo muestra pero no deja leer sus archivos */
  async function probar(tk) {
    const r = await pedir(`https://api.github.com/repos/${REPO}`, tk); if (!r.ok) throw falla(r.status);
    const a = await pedir(API + 'README.md?ref=main', tk); if (a.ok) return;
    throw a.status === 403 || a.status === 404 ? Object.assign(new Error('El token ve mis-datos, pero no puede leer sus archivos: le falta el permiso Contents.'), { status: a.status }) : falla(a.status);
  }
  /* null = el archivo no existe */
  async function bajar(ruta) {
    const r = await pedir(API + CARPETA + ruta + '?ref=main', token());
    if (r.status === 404 || r.status === 403) { await probar(token()); if (r.status === 404) return null; }
    if (!r.ok) throw falla(r.status);
    return r.json();
  }
  async function subir(fecha) {
    const m = historial()[fecha]; if (!m) return;
    const ruta = `mananas/${fecha}.json`;
    for (let n = 0; n < 3; n++) {
      const antes = await bajar(ruta);
      const r = await pedir(API + CARPETA + ruta, token(), { method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'arca-prime: mañana del ' + fecha, content: aBase64(JSON.stringify(m, null, 2) + '\n'), sha: antes?.sha, branch: 'main' }) });
      if (r.ok) return;
      if (r.status !== 409 && r.status !== 422) throw falla(r.status);
    }
    throw new Error('GitHub no pudo guardar la mañana.');
  }

  /* ---------- Mañanas ---------- */
  const historial = () => G.json('mananas', {});
  const estado = { subiendo: false, error: null, leyendo: false, lectura: null }, oyentes = new Set();
  let espera = 0;
  const avisar = () => oyentes.forEach(f => f());

  async function sincronizar() {
    clearTimeout(espera);
    if (estado.subiendo || !token() || !G.json('cola', []).length) return;
    if (!navigator.onLine) { estado.error = 'Sin señal.'; avisar(); return; }
    estado.subiendo = true; estado.error = null; avisar();
    try {
      for (let cola; (cola = G.json('cola', [])).length;) {
        const f = cola[0], version = JSON.stringify(historial()[f]);
        await subir(f);
        /* si cambió mientras subía, se queda en la cola */
        if (JSON.stringify(historial()[f]) === version) G.setJson('cola', G.json('cola', []).filter(x => x !== f));
      }
    } catch (e) {
      estado.error = e.status || /GitHub/.test(e.message) ? e.message : 'Sin conexión con GitHub.';
      espera = setTimeout(sincronizar, 60000);
    }
    estado.subiendo = false; avisar();
  }

  /* ---------- Videos ----------
     Se bajan una vez del repositorio privado y quedan en el celular. Si se vuelve a exportar uno, cambiarle el nombre. */
  const bajando = new Map();
  function video({ src, pesa }, avance) {
    let b = bajando.get(src);
    if (!b) { b = { avisos: new Set() }; b.fin = traerVideo(src, n => b.avisos.forEach(f => f(n / pesa))).finally(() => bajando.delete(src)); bajando.set(src, b); }
    b.avisos.add(avance);
    return b.fin;
  }
  async function traerVideo(src, avance) {
    const clave = new URL('video/' + src, location.href).href, c = await caches.open('arca-prime-videos').catch(() => null);
    const hit = await c?.match(clave); if (hit) return hit.blob();
    if (!token()) throw new Error('Para ver el video falta el token de GitHub, en Ajustes.');
    if (!navigator.onLine) throw new Error('No hay señal. El video queda en el celular la primera vez que lo ves.');
    avance(0);
    const partes = [];
    try {
      const r = await pedir(API + CARPETA + 'video/' + src + '?ref=main', token(), { signal: undefined, headers: { Accept: 'application/vnd.github.raw+json' } });
      if (!r.ok) throw falla(r.status);
      const lector = r.body.getReader(); let van = 0;
      for (let x; !(x = await lector.read()).done;) { partes.push(x.value); avance(van += x.value.length); }
    } catch (e) { throw e.status ? e : new Error('El video no terminó de bajar. Vuelve a abrirlo con señal.'); }
    const blob = new Blob(partes, { type: 'video/mp4' });
    await c?.put(clave, new Response(blob, { headers: { 'Content-Type': 'video/mp4' } })).catch(() => { /* sin espacio: se ve igual, pero no queda guardado */ });
    return blob;
  }

  function anotar(h, fecha) {
    Object.keys(h).sort().slice(0, -30).forEach(k => { if (!G.json('cola', []).includes(k)) delete h[k]; });
    G.setJson('mananas', h);
    const cola = G.json('cola', []); if (!cola.includes(fecha)) G.setJson('cola', [...cola, fecha]);
    clearTimeout(espera); espera = setTimeout(sincronizar, 2500); avisar();
  }
  P.datos = {
    REPO,
    /* Lo hecho, con su duración, la nota, el agradecimiento y la conversación; lo que se saltó no se anota */
    guardar(m) {
      const h = historial();
      h[m.fecha] = { formato: 2, fecha: m.fecha, inicio: m.inicio, fin: m.fin, bloques: m.hechos.map(({ id, nombre, inicio, segundos }) => ({ id, nombre, inicio, segundos })), nota: m.nota || '', gracias: m.gracias || '', conversacion: P.charla.conversacion() };
      anotar(h, m.fecha);
    },
    /* Al cambiar de día: lo conversado queda aunque esa mañana no se haya empezado o cerrado */
    guardarCharla(fecha) {
      const c = P.charla.conversacion(), h = historial(); if (!fecha || !c.length) return;
      if (JSON.stringify(h[fecha]?.conversacion) === JSON.stringify(c)) return;
      h[fecha] = { formato: 2, fecha, inicio: null, fin: null, bloques: [], nota: '', gracias: '', ...h[fecha], conversacion: c };
      anotar(h, fecha);
    },
    ultimas(n, menos) { const h = historial(); return Object.keys(h).filter(f => f !== menos && h[f].bloques.length).sort().slice(-n).map(f => h[f]); },
    video,
    /* Los textos de las cartas, la ficha y, en un celular nuevo, las últimas mañanas */
    async traer() {
      if (!token() || !navigator.onLine) return;
      estado.leyendo = true; avisar();
      try {
        const t = await bajar('cartas.json');
        if (t) { const propios = JSON.parse(aTexto(t.content)), antes = G.get('cartas'); G.setJson('cartas', propios); P.vestir(propios); if (G.get('cartas') !== antes) P.alVestir?.(); }
        const f = await bajar('ficha.md');
        G.set('ficha', f ? aTexto(f.content).trim() : null);
        if (Object.keys(historial()).length < 7) {
          const lista = await bajar('mananas');
          for (const a of (lista || []).filter(a => /^\d{4}-\d\d-\d\d\.json$/.test(a.name)).slice(-7)) {
            const k = a.name.slice(0, 10); if (historial()[k]) continue;
            const j = await bajar('mananas/' + a.name); if (!j) continue;
            const m = JSON.parse(aTexto(j.content)), h = historial(); if (!h[k]) { h[k] = m; G.setJson('mananas', h); }
          }
        }
        estado.lectura = null;
      } catch (e) { estado.lectura = e.status ? e.message : 'No llegó respuesta de GitHub.'; /* se sigue con lo que hay en el celular */ }
      estado.leyendo = false; avisar();
    },
    probar, sincronizar,
    estado: () => ({ ...estado, pendientes: G.json('cola', []).length }),
    alCambiar(f) { oyentes.add(f); return () => oyentes.delete(f); }
  };
  addEventListener('online', sincronizar);
})(window.P = window.P || {});
