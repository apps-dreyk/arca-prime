/* Las cartas de la mañana, en su orden fijo: la IA elige cuáles van, nunca las desordena ni toca este código.
   Aquí solo hay nombres generales. Los textos propios (nombre en primera persona · texto: qué es · porque: para qué)
   se leen de arca-prime/cartas.json en el repositorio privado, y los videos de arca-prime/video/. */
(function (P) {
  const i = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  P.ICO = {
    atras: i('<path d="M15 5l-7 7 7 7"/>'),
    ajustes: i('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'),
    mic: i('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    enviar: i('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    espera: i('<path d="M12 3a9 9 0 1 0 9 9"/>'),
    cerrar: i('<path d="M6 6l12 12M18 6L6 18"/>'),
    ojo: i('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/>'),
    pegar: i('<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M9 12h6M9 16h4"/>'),
    bien: i('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
    mal: i('<circle cx="12" cy="12" r="9"/><path d="M12 7.500v5.500M12 16.500v.01"/>')
  };
  P.BLOQUES = {
    frazadas: { nombre: 'Cama', zona: 'cuarto', base: true,
      ico: i('<path d="M3 9c5-2 13-2 18 0v9H3zM3 13c5-2 13-2 18 0"/><path d="M7 6h10"/>') },
    agua: { nombre: 'Agua', zona: 'cocina', base: true,
      ico: i('<path d="M6 4h12l-1.500 16h-9zM7 11h10"/>') },
    subir: { nombre: 'Azotea', zona: 'escalera', base: true, minimo: true,
      ico: i('<path d="M3 20h5v-5h5v-5h5V5h3"/>') },
    estiramiento: { nombre: 'Estiramiento', zona: 'azotea', pose: 'estira', base: true, minimo: true,
      medios: [{ nombre: '10 minutos', src: 'estiramiento-10.mp4', pesa: 31366073 }, { nombre: '5 minutos', src: 'estiramiento-5.mp4', pesa: 16801349, corto: true }],
      ico: i('<circle cx="12" cy="7" r="2.200"/><path d="M5 4l7 8 7-8M12 12v4M12 16l-4 5M12 16l4 5"/>') },
    suave: { nombre: 'Ejercicio suave', zona: 'azotea',
      ico: i('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>') },
    respirar: { nombre: 'Respiración', zona: 'azotea',
      ico: i('<path d="M3 9h10a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6"/>') },
    ejercicio: { nombre: 'Ejercicio', zona: 'azotea', pose: 'estira',
      ico: i('<path d="M7 8v8M4 10v4M17 8v8M20 10v4M7 12h10"/>') },
    correr: { nombre: 'Correr', zona: 'escalera',
      ico: i('<path d="M3 16c3 0 4-2 5-6l4 3 6 1c2 .5 3 1.500 3 4H3z"/>') },
    agradecimiento: { nombre: 'Agradecimiento', zona: 'azotea', base: true,
      ico: i('<path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z"/>') },
    desayuno: { nombre: 'Desayuno', zona: 'cocina', base: true, minimo: true,
      ico: i('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.500a2.500 2.500 0 0 1 0 5H17M8 3v3M12 3v3"/>') },
    aseo: { nombre: 'Ducha', zona: 'azotea', base: true, minimo: true,
      ico: i('<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>') }
  };
  P.ORDEN = Object.keys(P.BLOQUES);
  P.BASE = P.ORDEN.filter(id => P.BLOQUES[id].base);
  /* Pone los textos propios sobre los generales; lo que falte o no sea texto se queda como está */
  P.vestir = propios => P.ORDEN.forEach(id => ['nombre', 'texto', 'porque'].forEach(k => {
    const v = propios?.[id]?.[k]; if (typeof v === 'string' && v.trim()) P.BLOQUES[id][k] = v.trim();
  }));
  /* Cartas libres: las que la IA crea cuando pides algo fuera de las 11. Viven solo ese día. */
  P.libres = {};
  P.carta = id => P.BLOQUES[id] || P.libres[id];
  P.escenaDe = id => ({ zona: P.carta(id).zona, pose: P.carta(id).pose, bloque: id });
})(window.P = window.P || {});
