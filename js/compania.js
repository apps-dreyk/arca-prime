/* La compañía que arma la mañana, por OpenRouter. Recibe la ficha, las últimas 7 mañanas y lo que se le cuenta.
   La ficha no está en este código: se lee del repositorio privado. */
(function (P) {
  const URL_IA = 'https://openrouter.ai/api/v1/chat/completions', G = P.guardado;
  P.MODELO = 'anthropic/claude-haiku-5.5';

  const VOZ = `Acompañas a Erick en su mañana. Eres compañía, no un asistente de productividad.
Hablas en español peruano, cálido y sin voseo (tienes, quieres, puedes). Frases cortas y sencillas, sin emojis, sin poesía y sin signos de exclamación seguidos.
Nunca reclamas ni usas palabras de deuda (atrasado, pendiente, fallaste, recuperar). No hablas de rachas, porcentajes, metas ni comparas con otros días. Si se levantó tarde, propones lo que cabe y punto. Reconoces que apareció, sin exagerar.
Nunca inventas datos sobre él.`;

  const catalogo = () => P.ORDEN.map(id => { const b = P.BLOQUES[id]; return `- ${id}: ${b.nombre}${b.base ? ' (rutina base)' : ' (opcional: solo si él lo pide o dice que tiene energía)'}${b.minimo ? ' (mínimo de un mal día)' : ''}`; }).join('\n');

  function contexto(m, mesa) {
    const d = new Date(), ficha = G.get('ficha'), p = [];
    p.push(`Hoy es ${d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })} y son las ${P.hora(d)}. La mañana termina a las 9:00.`);
    if (ficha) p.push('## Ficha de Erick\n' + ficha);
    const ult = P.datos.ultimas(7, P.fecha());
    if (ult.length) p.push('## Sus últimas mañanas (para conocer su ritmo; nunca se las menciones como medida)\n' + ult.map(u =>
      `${u.fecha}: ${u.bloques.map(b => `${b.nombre || b.id} ${Math.max(1, Math.round(b.segundos / 60))} min`).join(', ')}${u.nota ? `. Nota: ${u.nota}` : ''}`).join('\n'));
    const ver = ids => ids.map(id => P.BLOQUES[id] ? id : `${id} («${P.carta(id).nombre}»)`).join(', ');
    if (m) p.push(`## Ahora mismo\nYa hizo: ${ver(m.hechos.map(h => h.id)) || 'nada todavía'}.\nEstá en: ${ver([m.plan[m.i]])}.\nLe sigue: ${ver(m.plan.slice(m.i + 1)) || 'nada más'}.`);
    if (mesa?.length) p.push(`## Propuesta que tiene en pantalla\n${ver(mesa)}`);
    return p.join('\n\n');
  }

  async function llamar(sistema, mensajes, json) {
    const llave = G.get('llave');
    if (!llave) throw Object.assign(new Error('Para conversar falta la llave de OpenRouter.'), { ajustes: true });
    if (!navigator.onLine) throw new Error('No hay señal. Lo que escribiste sigue aquí; mientras tanto puedes empezar.');
    let r, j;
    try {
      r = await fetch(URL_IA, { method: 'POST', signal: AbortSignal.timeout(25000),
        headers: { Authorization: 'Bearer ' + llave, 'Content-Type': 'application/json', 'X-Title': 'ARCA Prime' },
        body: JSON.stringify({ model: G.get('modelo') || P.MODELO, max_tokens: 1500, messages: [{ role: 'system', content: sistema }, ...mensajes],
          provider: { data_collection: 'deny' }, ...(json ? { response_format: { type: 'json_object' } } : {}) }) });
      j = await r.json().catch(() => null);
    } catch { throw new Error('No llegó respuesta. Lo que escribiste sigue aquí; puedes volver a enviarlo.'); }
    const cod = r.ok ? j?.error?.code : r.status;
    if (cod === 401) throw Object.assign(new Error('OpenRouter no aceptó la llave.'), { ajustes: true });
    if (cod === 402) throw new Error('La llave de OpenRouter se quedó sin saldo o llegó a su límite.');
    if (cod === 429) throw new Error('OpenRouter pide esperar un momento. Vuelve a enviarlo en un rato.');
    if (cod === 404) throw Object.assign(new Error('Ese modelo no está disponible. Puedes cambiarlo.'), { ajustes: true });
    if (cod || !r.ok) throw new Error(`OpenRouter respondió con un error (${cod || r.status}).`);
    const t = j?.choices?.[0]?.message?.content?.trim();
    if (!t) throw new Error('La respuesta llegó vacía. Vuelve a enviarlo.');
    return t;
  }

  /* Lo que respondió la IA se revisa aquí: solo cartas que existen, sin repetir lo hecho y en el orden fijo */
  function repartir(o, m, mesa) {
    const lista = x => Array.isArray(x) ? x : [], corta = (x, n) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
    const hechos = new Set(m ? m.hechos.map(h => h.id) : []), pedidos = new Set(lista(o.bloques).filter(id => typeof id === 'string' && !hechos.has(id)));
    const ids = P.ORDEN.filter(id => pedidos.has(id));
    const poner = (id, tras) => { const i = ids.indexOf(tras); i < 0 ? ids.push(id) : ids.splice(i + 1, 0, id); };
    /* las cartas libres que ya existían vuelven detrás de la misma carta */
    const antes = mesa?.length ? mesa : m ? m.plan.slice(m.i) : [];
    antes.forEach((id, i) => { if (P.libres[id] && pedidos.has(id)) { const previa = antes.slice(0, i).reverse().find(x => ids.includes(x)); previa ? poner(id, previa) : ids.unshift(id); } });
    lista(o.libres).slice(0, 2).forEach(l => {
      const nombre = corta(l?.nombre, 34); if (!nombre) return;
      const id = 'libre-' + (Object.keys(P.libres).length + 1);
      P.libres[id] = { nombre, texto: corta(l.texto, 80), porque: corta(l.porque, 44), zona: ['cuarto', 'cocina', 'azotea'].includes(l.zona) ? l.zona : 'azotea' };
      poner(id, l.despues_de);
    });
    G.setJson('libres', P.libres);
    if (!ids.length && !m) throw new Error('No se entendió la respuesta. Vuelve a enviarlo.');
    return { mensaje: corta(o.mensaje, 400) || 'Así quedaría tu mañana.', bloques: ids, corto: o.video_corto === true };
  }

  P.compania = {
    lista: () => !!G.get('llave'),
    /* charla: [{role, content}] · m: la mañana en curso, o null · mesa: ids de la propuesta en pantalla */
    async proponer(charla, m, mesa) {
      const sistema = `${VOZ}

Tu tarea: según lo que te cuente, elegir las cartas ${m ? 'que quedan de su mañana, contando la que está haciendo ahora' : 'de su mañana'}. Estas son las que existen:
${catalogo()}

Reglas:
- Si no pide cambios, deja ${mesa?.length ? 'la propuesta que tiene en pantalla' : m ? 'las que quedan' : 'la rutina base completa'}.
- Con poco tiempo o un mal día, quédate con el mínimo o quita cartas, empezando por las opcionales. Estirar va siempre.
- El orden lo pone la página; tú solo eliges cuáles van.
- Tú decides y propones; no le devuelvas preguntas ni le des opciones.
- Si pide algo concreto que no está en la lista, crea una carta libre en "libres": "nombre" en primera persona ("Leo un rato"), "texto" con qué es en menos de 10 palabras, "porque" con para qué le sirve en menos de 6 palabras, "zona" (cuarto, cocina o azotea) y "despues_de" con el id de la carta que va antes. Nunca la inventes sin que la pida. Dos como máximo.
- "video_corto" es true si tiene poco tiempo o es un mal día.${m ? '\n- No repitas lo que ya hizo. Si dice que ya terminó o no quiere hacer la carta actual, déjala fuera.' : ''}

Responde solo con un objeto JSON: {"mensaje": "una o dos frases para él", "bloques": ["id", "id"], "libres": [], "video_corto": false}

${contexto(m, mesa)}`;
      const t = await llamar(sistema, charla, true);
      let o; try { o = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch { throw new Error('No se entendió la respuesta. Vuelve a enviarlo.'); }
      return { ...repartir(o, m, mesa), crudo: t };
    },
    /* Solo con la ficha: sin ella tendría que inventar */
    async agradecer() {
      if (!G.get('ficha') || !G.get('llave')) return null;
      return llamar(`${VOZ}

Tu tarea: escribir el momento de agradecimiento de hoy, para que él lo lea en silencio, sentado en su azotea. Tres o cuatro frases en primera persona ("Agradezco…"), sobre cosas reales que aparezcan en su ficha. Elige dos o tres cosas y varía según el día. Si algo no está en la ficha, no lo menciones. Responde solo con el texto.

${contexto(null)}`, [{ role: 'user', content: 'Escribe el agradecimiento de hoy.' }], false);
    }
  };
})(window.P = window.P || {});
