/* Patas, cuerpo y cola terminan en la misma línea: SUELO. Si algo baja más, el gato parece flotar. */
/* Los tres gatos de la casa, en SVG. Cada postura se dibuja en una caja de 200 de ancho, centrada en x=100.
   El trazo se compensa con la escala (k) para que gatos y muebles tengan la misma línea. */
(function (P) {
  const LINEA = '#3b2f2c';
  const PELAJE = {
    gris:    { c: '#a9a6a1', lejos: '#96938e', raya: '#8d8a86', claro: '#f3efe7', oreja: '#e9c9bd', nariz: '#cf8f8b', ojo: LINEA },
    naranja: { c: '#e39a5a', lejos: '#cf8748', raya: '#c4703a', claro: '#f3efe7', oreja: '#f0cdb8', nariz: '#cf8f8b', ojo: LINEA },
    negro:   { c: '#3d3537', lejos: '#322b2d', raya: '#322b2d', claro: '#574c4e', oreja: '#7a6163', nariz: '#a87a76', ojo: '#e8cf6a' }
  };
  const SUELO = { dormido: 135, despierta: 135, estira: 142, sentado: 143, espalda: 229 };

  const tubo = (d, color, ancho, k) =>
    `<path d="${d}" fill="none" stroke-width="${ancho + 4.4 * k}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}"/>`;
  const punta = (d, color, ancho) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}"/>`;
  const rayas = (d, p) => `<path d="${d}" fill="none" stroke="${p.raya}" stroke-width="5"/>`;
  const bigotes = (d, k) => `<path d="${d}" fill="none" stroke-width="${1.2 * k}"/>`;

  function nariz(x, y, p, k, boca = true) {
    return `<path d="M${x - 3.4} ${y} Q${x} ${y - .8} ${x + 3.4} ${y} Q${x + 2.6} ${y + 2} ${x} ${y + 3} Q${x - 2.6} ${y + 2} ${x - 3.4} ${y} Z" fill="${p.nariz}" stroke-width="${1.1 * k}"/>` +
      (boca ? `<path d="M${x} ${y + 3} V${y + 5.4} Q${x - 2} ${y + 8} ${x - 4.6} ${y + 7} M${x} ${y + 5.4} Q${x + 2} ${y + 8} ${x + 4.6} ${y + 7}" fill="none" stroke-width="${1.3 * k}"/>` : '');
  }
  function ojos(x1, x2, y, p) {
    const ojo = x => p.ojo === LINEA
      ? `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="3.8" fill="${LINEA}"/>`
      : `<ellipse cx="${x}" cy="${y}" rx="4" ry="4.2" fill="${p.ojo}"/><ellipse cx="${x}" cy="${y}" rx="1.5" ry="3.2" fill="#1f191a"/>`;
    return `<g class="ojos" stroke="none">${ojo(x1)}${ojo(x2)}</g>`;
  }

  const POSE = {
    dormido: (p, k) => `<g class="respira">
      <path d="M40 128 C30 96 56 66 104 64 C148 62 176 92 168 124 C166 132 150 134 120 134 L60 134 C48 134 42 132 40 128 Z" fill="${p.c}"/>
      ${rayas('M97 69 C100 75 98 80 94 84 M117 68 C120 74 119 79 116 83 M136 71 C139 76 138 81 135 85', p)}
      <path d="M34 118 C32 98 46 86 64 86 C84 86 94 98 92 116 C91 128 78 134 62 134 C44 134 35 128 34 118 Z" fill="${p.c}"/>
      <path d="M44 99 L42 78 L58 89 M70 87 L84 74 L86 96" fill="${p.c}"/>
      <path d="M46 92 L45 83 L52 88 Z M75 87 L81 81 L82 90 Z" fill="${p.oreja}" stroke="none"/>
      <path d="M46 126 C46 114 56 110 63 116 C70 110 80 114 80 126 C76 132 50 132 46 126 Z" fill="${p.claro}" stroke="none"/>
      <path d="M48 108 Q53 111 58 108 M68 108 Q73 111 78 108" fill="none"/>
      ${nariz(63, 114, p, k)}${bigotes('M44 118 L30 116 M44 122 L31 124 M82 118 L96 115 M82 122 L95 123', k)}
      ${tubo('M167 112 C174 130 156 127.6 104 127.6', p.c, 12.6, k)}${punta('M116 127.6 H104', p.claro, 12.6)}
      <path d="M84 134 C84 126 97 126 98 134 Z" fill="${p.claro}"/></g>`,

    despierta: (p, k) => `
      <g class="respira"><path d="M40 128 C34 100 60 72 106 70 C150 68 176 94 168 124 C166 132 150 134 120 134 L60 134 C48 134 42 132 40 128 Z" fill="${p.c}"/>
      ${rayas('M111 75 C114 81 113 86 110 90 M131 75 C134 81 133 86 130 90 M148 81 C151 86 150 90 147 94', p)}</g>
      ${tubo('M167 112 C174 130 156 127.6 104 127.6', p.c, 12.6, k)}${punta('M116 127.6 H104', p.claro, 12.6)}
      <path d="M46 132 C44 112 54 96 70 96 C84 96 88 114 86 132 Z" fill="${p.claro}"/>
      <path d="M52 134 C50 126 62 124 64 134 M70 134 C70 126 82 125 82 134" fill="${p.claro}"/>
      <g class="cabeza"><g transform="rotate(-6 64 74)">
      <path d="M36 76 C34 56 48 44 66 44 C86 44 96 56 94 74 C93 88 80 96 64 96 C46 96 37 88 36 76 Z" fill="${p.c}"/>
      <path d="M42 58 L40 34 L58 46 M74 45 L90 32 L92 57" fill="${p.c}"/>
      <path d="M45 50 L44 41 L51 46 Z M80 45 L86 39 L87 49 Z" fill="${p.oreja}" stroke="none"/>
      <path d="M48 88 C48 76 58 72 65 78 C72 72 82 76 82 88 C78 94 52 94 48 88 Z" fill="${p.claro}" stroke="none"/>
      ${ojos(54, 76, 68.6, p)}${nariz(65, 76, p, k)}${bigotes('M46 80 L32 78 M46 84 L33 86 M84 80 L98 77 M84 84 L97 85', k)}</g></g>`,

    estira: (p, k) => `<g class="estirando">
      <g class="cola-alta">${tubo('M162 68 C178 56 170 34 184 22', p.c, 10.6, k)}${punta('M180.6 25.6 C181.6 24.2 182.8 23 184 22', p.claro, 10.6)}</g>
      <path d="M140 92 C136 106 136 114 141 122 C142 130 140 133 136 134 C131 135 131 141 136 141 H152 C154 128 160 112 158 92 Z" fill="${p.lejos}"/>
      <path d="M66 118 C50 122 34 127 20 129 C13 130 13 138 20 138 H52 C66 138 78 134 84 128 Z" fill="${p.claro}"/>
      <path d="M58 106 C84 104 100 92 118 76 C134 61 158 56 170 69 C180 80 179 97 172 110 C168 117 168 124 169 131 C170 138 168 141 163 141 H150 C146 141 146 134 151 133 C155 132 156 128 154 122 C152 115 149 111 145 109 C128 116 110 128 86 131 C68 133 55 129 53 120 C52 112 54 107 58 106 Z" fill="${p.c}"/>
      ${rayas('M119 82 C123 88 122 93 118 97 M138 70 C142 77 141 83 137 87 M156 66 C159 73 158 79 155 83', p)}
      <path d="M78 119 C62 126 48 131 34 132 C27 133 27 141 34 141 H66 C82 141 94 136 99 128" fill="${p.claro}"/>
      <path d="M30 104 C28 88 40 78 56 78 C72 78 82 88 80 104 C79 116 68 122 55 122 C40 122 31 116 30 104 Z" fill="${p.c}"/>
      <path d="M35 91 L29 70 L47 80 M63 79 L79 68 L78 92" fill="${p.c}"/>
      <path d="M37 84 L35 77 L42 81 Z M69 81 L75 76 L75 86 Z" fill="${p.oreja}" stroke="none"/>
      <path d="M37 112 C37 101 47 98 54 104 C61 98 71 101 71 112 C67 120 41 120 37 112 Z" fill="${p.claro}" stroke="none"/>
      <path d="M40 96 Q45 92.5 50 96 M60 96 Q65 92.5 70 96" fill="none"/>
      ${nariz(54, 101, p, k, false)}<path class="bostezo" d="M48.5 107 C48.5 116 59.5 116 59.5 107 Z" fill="#b8635d" stroke-width="${1.3 * k}"/>
      ${bigotes('M36 104 L22 101 M36 108 L23 110 M73 104 L87 101 M73 108 L86 110', k)}</g>`,

    sentado: (p, k) => `
      <g class="cola-suelo">${tubo('M114 135.5 H134 C150 135.5 157 126 151 115', p.c, 10.6, k)}${punta('M153.4 121.5 C153.200 119 152.400 117 151 115', p.claro, 10.6)}</g>
      <g class="respira"><path d="M74 142 C66 120 70 92 84 80 L116 80 C130 92 136 120 128 142 Z" fill="${p.c}"/>
      ${rayas('M121 98 C125 102 126 107 125 112 M124 118 C127 122 128 126 127 131', p)}
      <path d="M86 140 C82 118 88 96 100 92 C112 96 118 118 114 140 Z" fill="${p.claro}" stroke="none"/>
      <path d="M86 142 L86 120 M114 142 L114 120" fill="none" stroke-width="${1.5 * k}"/></g>
      <path d="M80 142 C80 135 92 135 92 142 Z M108 142 C108 135 120 135 120 142 Z" fill="${p.claro}"/>
      <g class="cabeza"><path d="M70 62 C68 42 82 30 100 30 C118 30 132 42 130 62 C129 76 116 84 100 84 C82 84 71 76 70 62 Z" fill="${p.c}"/>
      <path d="M75 46 L72 20 L92 33 M108 33 L128 20 L125 46" fill="${p.c}"/>
      <path d="M78 38 L77 28 L85 34 Z M115 34 L123 28 L122 38 Z" fill="${p.oreja}" stroke="none"/>
      <path d="M83 76 C83 64 93 60 100 66 C107 60 117 64 117 76 C113 82 87 82 83 76 Z" fill="${p.claro}" stroke="none"/>
      ${ojos(88, 112, 56, p)}${nariz(100, 64, p, k)}${bigotes('M80 68 L66 66 M80 72 L67 74 M120 68 L134 66 M120 72 L133 74', k)}</g>`,

    /* De espaldas, mirando afuera (dibujado a tamaño real en la escena del cuarto) */
    espalda: (p, k) => `<g transform="translate(-230 0)">
      <g class="cola-alta">${tubo('M338 227 C362 229 372 221 370 211', p.c, 6, k)}</g>
      <path d="M312 228 C306 210 310 190 320 184 L338 184 C348 190 352 210 346 228Z" fill="${p.c}"/>
      <g class="cabeza"><path d="M314 186 C312 172 318 164 329 164 C340 164 346 172 344 186 C340 192 318 192 314 186Z" fill="${p.c}"/>
      <path d="M316 172 L314 156 L325 165 M333 165 L344 156 L342 172" fill="${p.c}"/></g></g>`
  };

  /* x: centro del gato · y: línea donde se apoya · s: escala (0.64 = un gato real frente a los muebles) */
  P.gato = function (pose, color, x, y, s = .64, voltear = false) {
    if (pose === 'espalda') s = s / .64;
    const k = 1 / s, r = n => Math.round(n * 100) / 100;
    return `<g class="gato ${color}" transform="translate(${r(voltear ? x + 100 * s : x - 100 * s)} ${r(y - SUELO[pose] * s)}) scale(${voltear ? -s : s} ${s})">` +
      `<g stroke="${LINEA}" stroke-width="${r(2.2 * k)}" stroke-linecap="round" stroke-linejoin="round">${POSE[pose](PELAJE[color], k)}</g></g>`;
  };
  P.LINEA = LINEA;
})(window.P = window.P || {});
