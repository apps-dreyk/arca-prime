/* Las zonas de la casa: cuarto, cocina, escalera y azotea. Lienzo de 412 de ancho; el suelo empieza en y=470
   y la tarjeta tapa lo que queda debajo de y=576. Escala: 2 unidades = 1 cm en primer plano. */
(function (P) {
  const L = P.LINEA, g = P.gato;
  const trazo = `stroke="${L}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;

  /* Ladrillo pandereta: hiladas trabadas, dibujadas solo con la junta */
  function ladrillos(x, y, w, h, alto = 18, largo = 44) {
    let d = '';
    for (let j = 0, f = y; f < y + h; f += alto, j++) {
      if (j) d += `M${x} ${f}H${x + w}`;
      for (let c = x + (j % 2 ? largo / 2 : largo); c < x + w; c += largo) d += `M${c} ${f}V${Math.min(f + alto, y + h)}`;
    }
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c58468"/><path d="${d}" fill="none" stroke="#a96a50" stroke-width="1.4"/>`;
  }

  const DEFS = `<svg class="defs" width="0" height="0" aria-hidden="true"><defs>
    <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="c1"/><stop offset=".6" class="c2"/><stop offset="1" class="c3"/></linearGradient>
    <linearGradient id="luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbdcb4" stop-opacity=".62"/><stop offset="1" stop-color="#fbdcb4" stop-opacity="0"/></linearGradient>
  </defs></svg>`;

  const ESCENA = {
    cuarto: () => {
      let parque = '';
      for (let j = 0, y = 470; y < 600; y += 22, j++) {
        parque += `M0 ${y}H412`;
        for (let x = (j * 37) % 74; x < 412; x += 74) parque += `M${x} ${y}V${y + 22}`;
      }
      return `<rect y="-300" width="412" height="900" fill="#cddbd0"/>
      <rect y="470" width="412" height="130" fill="#d6a870"/><path d="${parque}" fill="none" stroke="#bd8c55" stroke-width="1.3"/>
      <path d="M0 462H412V470H0Z" fill="#b98350"/><path d="M0 470H412" ${trazo}/>
      <path d="M236 238H364L412 470H186Z" fill="url(#luz)"/>
      <g ${trazo}>
        <rect x="236" y="56" width="128" height="172" fill="url(#cielo)"/>
        <path d="M236 176h18v-22h26v22h4v-34h30v34h14v-14h22v14h14v52h-128z" fill="#9aa3a6"/>
        <path d="M262 154v-10M268 154v-12M296 142v-12M304 142v-10M332 162v-10M338 162v-8" fill="none" stroke-width="1.6"/>
        <path d="M300 59V226M238 142H362" fill="none" stroke="#f2ede4" stroke-width="7"/>
        <rect x="236" y="56" width="128" height="172" fill="none"/><path d="M226 228H374V238H226Z" fill="#f2ede4"/>
        <g class="cortina"><path d="M226 44H262C258 100 262 170 270 236C254 242 238 240 228 236C222 170 224 100 226 44Z" fill="#7f9a86"/>
        <path d="M240 60C238 120 242 180 248 230M252 60C252 120 256 180 260 230" fill="none" stroke="#6a8472" stroke-width="2"/></g>
        <path d="M218 44H382" fill="none" stroke-width="3"/>
      </g>
      <!-- la mochila azul -->
      <g ${trazo}><path d="M112 96V106" fill="none"/><circle cx="112" cy="94" r="2.6" fill="#f2ede4" stroke-width="1.6"/>
        <path d="M102 116C102 102 122 102 122 116" fill="none"/>
        <path d="M94 190C92 206 98 212 96 222M130 190C132 206 126 212 128 222" fill="none" stroke-width="3"/>
        <path d="M86 132C86 116 96 112 112 112C128 112 138 116 138 132V182C138 192 132 194 126 194H98C92 194 86 192 86 182Z" fill="#41608f"/>
        <path d="M94 160H130V186H94Z" fill="#4f70a2" stroke-width="1.6"/><path d="M92 138C100 132 124 132 132 138M112 160V167" fill="none" stroke-width="1.6"/></g>
      ${g('espalda', 'negro', 330, 230)}
      <!-- el ventilador -->
      <g ${trazo}><path d="M356 332V464" fill="none" stroke-width="7"/><path d="M356 332V464" fill="none" stroke="#f4f3ee" stroke-width="3"/>
        <path d="M328 474C328 464 340 460 356 460C372 460 384 464 384 474Z" fill="#f4f3ee"/>
        <circle cx="356" cy="306" r="35" fill="#eef1ec"/>
        <g class="aspas"><circle cx="356" cy="306" r="29" fill="none" stroke="none"/><path d="M356 306C346 292 350 280 360 279C368 280 366 294 356 306ZM356 306C373 304 382 312 379 321C374 328 363 318 356 306ZM356 306C350 322 338 326 333 318C331 309 344 305 356 306Z" fill="#b9c9cc" stroke-width="1.6"/></g>
        <circle cx="356" cy="306" r="24" fill="none" stroke="#a9b3b0" stroke-width="1.2"/><circle cx="356" cy="306" r="35" fill="none"/><circle cx="356" cy="306" r="5" fill="#f4f3ee"/></g>
      <!-- la cama -->
      <g ${trazo}>
        <path d="M30 450V474M294 450V474" fill="none" stroke-width="5"/>
        <path d="M34 384V270C34 252 46 244 64 244H260C278 244 290 252 290 270V384Z" fill="#a8774f"/>
        <path d="M52 372V276C52 266 58 262 68 262H256C266 262 272 266 272 276V372" fill="#b8875c" stroke-width="1.6"/>
        <path d="M58 360C56 340 68 330 100 330C132 330 146 336 146 356C146 372 130 378 100 378C72 378 60 374 58 360Z" fill="#f7f3ec"/>
        <path d="M178 360C176 340 190 330 222 330C254 330 268 336 266 356C266 372 252 378 222 378C194 378 180 374 178 360Z" fill="#f7f3ec"/>
        <path d="M22 380C70 374 250 374 302 380L306 452C290 458 276 450 262 456C246 462 232 452 216 458C200 464 186 452 170 458C154 464 140 452 124 458C108 464 94 452 78 458C62 464 48 452 34 456C26 458 20 454 18 452Z" fill="#d07f55"/>
        <path d="M22 384C70 380 250 380 302 384L302 396C250 392 74 392 22 396Z" fill="#f2ede4" stroke-width="1.8"/>
        <path d="M60 404C64 420 62 440 58 450M120 402C124 420 124 440 122 452M200 402C204 420 204 440 202 452M262 404C266 420 266 440 262 450" fill="none" stroke="#b56a44" stroke-width="2"/></g>
      ${g('dormido', 'gris', 160, 384)}
      <ellipse cx="292" cy="534" rx="92" ry="25" fill="#9db0a0" ${trazo}/><ellipse cx="292" cy="534" rx="77" ry="17" fill="none" stroke="#7f9584" stroke-width="2" stroke-dasharray="6 6"/>
      ${g('despierta', 'naranja', 292, 542, .64, true)}`;
    },

    cocina: (o) => {
      let azulejo = '';
      for (let x = 108; x < 412; x += 38) azulejo += `M${x} 204V288`;
      const comida = o.bloque === 'desayuno';
      return `<rect y="-300" width="412" height="900" style="fill:#e6c37e"/>
      <path d="M0 -300H412V34H0Z" style="fill:#dcb66c"/>
      <rect y="204" width="412" height="86" fill="#eef0ea"/><path d="${azulejo}M0 246H412" fill="none" stroke="#cfd5cd" stroke-width="1.4"/>
      <rect y="204" width="412" height="13" fill="#6b5a4c"/><path d="M0 210.500H412" fill="none" stroke="#e3d3b2" stroke-width="4" stroke-dasharray="7 7"/>
      <path d="M0 204H412M0 217H412" ${trazo} stroke-width="1.8"/>
      <rect y="470" width="412" height="130" fill="#dcdcd2"/><path d="M0 512H412M0 566H412M96 470L64 600M208 470V600M320 470L352 600" fill="none" stroke="#bfc0b4" stroke-width="1.4"/>
      <!-- repisa con frascos -->
      <g ${trazo}><path d="M150 134H330V143H150Z" fill="#c79a6b"/><path d="M168 143V154M312 143V154" fill="none"/>
        <path d="M166 134V104H190V134Z" fill="#f1ead8"/><path d="M164 96H192V104H164Z" fill="#d8a63d"/><path d="M167 118H189" fill="none" stroke="#c9b98e" stroke-width="7" stroke-linecap="butt"/>
        <path d="M206 134V110H226V134Z" fill="#f1ead8"/><path d="M204 102H228V110H204Z" fill="#b4532f"/>
        <path d="M246 134C244 118 248 114 250 108V96H258V108C260 114 264 118 262 134Z" fill="#87a87c"/>
        <path d="M280 134L284 112H308L312 134Z" fill="#c9795a"/><g class="hojas"><path d="M296 112C286 104 280 96 282 86C292 88 297 98 296 112ZM296 112C296 96 302 88 312 88C312 100 306 108 296 112ZM296 112C292 96 292 84 298 76C304 86 302 100 296 112Z" fill="#7fae7a"/></g></g>
      <!-- refrigeradora -->
      <g ${trazo}><path d="M-8 122H102V470H-8Z" fill="#b3babc"/><path d="M-8 238H102M90 150V214M90 262V340" fill="none"/><path d="M12 150H34V172H12Z" fill="#f2ede4" stroke-width="1.6"/><path d="M-4 470V476M94 470V476" fill="none" stroke-width="4"/></g>
      ${g('despierta', 'negro', 50, 122, .64, true)}
      <!-- mesada -->
      <g ${trazo}><path d="M112 302H302V470H112Z" fill="#e0d3c4"/><path d="M124 316H290V470H124Z" fill="#6b5a4c"/><path d="M124 392H290" fill="none"/>
        <path d="M140 392V364H196V392ZM134 364H202M160 364V358H176V364" fill="#a9b3b0"/><path d="M222 392L216 368H274L268 392Z" fill="#4aa3b8"/>
        <path d="M138 470L132 436H198L192 470Z" fill="#7fae7a"/><path d="M224 470V426H262V470Z" fill="#d8a63d"/>
        <path d="M104 290H304V303H104Z" fill="#e2cda2"/></g>
      <!-- cocina a gas -->
      <g ${trazo}><path d="M304 292H424V470H304Z" fill="#f2f1ea"/><path d="M304 326H424" fill="none"/><path d="M322 346H424V436H322Z" fill="#4a4543"/><path d="M322 338H424" fill="none" stroke-width="3"/>
        <circle cx="326" cy="310" r="5" fill="#4a4543"/><circle cx="350" cy="310" r="5" fill="#4a4543"/><circle cx="374" cy="310" r="5" fill="#4a4543"/><circle cx="398" cy="310" r="5" fill="#4a4543"/>
        <path d="M330 288H400" fill="none" stroke-width="4"/>
        <path d="M334 284C332 262 342 252 364 252C386 252 396 262 394 284Z" fill="#c9553a"/><path d="M342 254C344 230 384 230 386 254" fill="none" stroke-width="3.4"/><path d="M394 266L408 256" fill="none" stroke-width="6"/><circle cx="364" cy="250" r="4" fill="${L}"/></g>
      ${comida ? `<g class="vapor" fill="none" stroke="#b9c4bd" stroke-width="2.6" stroke-linecap="round"><path d="M408 248C402 238 414 232 408 222"/><path d="M268 256C262 248 274 242 268 234"/></g>` : ''}
      ${g(comida ? 'sentado' : 'despierta', 'gris', comida ? 158 : 172, 292)}
      ${comida
        ? `<g ${trazo}><path d="M198 290C198 282 246 282 246 290Z" fill="#f7f3ec"/><path d="M206 283C206 272 224 270 230 276C238 276 240 282 238 284Z" fill="#e0ac62"/><path d="M212 277L217 273M221 278L226 274" fill="none" stroke-width="1.5"/>
           <path d="M258 290V266H278V290Z" fill="#f2ede4"/><path d="M278 271C288 271 288 284 278 284" fill="none"/></g>`
        : `<g ${trazo}><path d="M238 290L235 250H263L260 290Z" fill="#f1f6f5"/><path d="M237.200 266H260.800L259 288H239Z" fill="#f0c27a" stroke="none"/><path d="M238 290L235 250H263L260 290Z" fill="none"/>
           <g class="burbujas" fill="#fdf3df" stroke="none"><circle cx="244" cy="284" r="1.8"/><circle cx="250" cy="284" r="2.2"/><circle cx="255" cy="284" r="1.6"/><circle cx="247" cy="284" r="1.4"/></g>
           <path d="M276 290V262H292V290Z" fill="#e08a3c"/><path d="M274 254H294V262H274Z" fill="#f2ede4"/><path d="M276 272H292" fill="none" stroke="#f2ede4" stroke-width="5" stroke-linecap="butt"/></g>`}
      ${g('sentado', 'naranja', 250, 550, .66)}`;
    },

    escalera: () => `<rect y="-300" width="412" height="900" fill="#c9c0b2"/>
      ${ladrillos(0, -300, 412, 416)}
      <path d="M212 -300H412V116H212Z" fill="url(#cielo)"/>
      <path d="M212 -300V116" ${trazo}/>
      <path d="M212 88H262V66H300V88H344V52H412V116H212Z" fill="#b99a86" ${trazo}/><path d="M276 66V52M286 66V48M360 52V36M374 52V40" fill="none" ${trazo} stroke-width="1.6"/>
      <path d="M-4 116H416V136H-4Z" fill="#b5ab9b" ${trazo}/>
      <path d="M232 136H412V254L140 470H20Z" fill="url(#luz)"/>
      <path d="M36 190C60 186 70 196 92 192M150 236C166 232 180 240 196 236M44 300C56 298 62 304 76 301M262 196C280 192 288 200 306 197" fill="none" stroke="#b2a897" stroke-width="2" stroke-linecap="round"/>
      <rect y="470" width="412" height="130" fill="#d9d5ca"/><path d="M0 516H412M0 572H412M120 470L92 600M262 470L272 600" fill="none" stroke="#bdb7a8" stroke-width="1.4"/><path d="M0 470H412" ${trazo}/>
      <g ${trazo}><path d="M34 470V434H86V398H138V362H296V326H346V290H396V254H424V470Z" fill="#a89e90"/>
        <path d="M34 434H86V443H34ZM86 398H138V407H86ZM138 362H296V371H138ZM296 326H346V335H296ZM346 290H396V299H346ZM396 254H424V263H396Z" fill="#d3cabb" stroke-width="1.8"/></g>
      <path d="M180 420C196 416 204 424 220 420M300 410C314 406 322 414 336 410M96 446C106 443 112 449 122 446" fill="none" stroke="#968c7e" stroke-width="2" stroke-linecap="round"/>
      ${g('espalda', 'negro', 366, 291, .64, true)}
      ${g('estira', 'gris', 214, 363)}
      ${g('dormido', 'naranja', 250, 546, .66, true)}`,

    azotea: (o) => {
      const ducha = o.bloque === 'aseo';
      return `<rect y="-300" width="412" height="900" fill="url(#cielo)"/>
      <circle class="sol" cx="92" cy="312" r="30"/>
      <g ${trazo}><path d="M-6 350H50V322H104V350H140V336H196V420H-6Z" fill="#c9ad99"/><path d="M62 336H92V350H62ZM150 354H178V374H150ZM12 364H34V384H12Z" fill="#8b9a9c" stroke-width="1.6"/><path d="M58 322V306M72 322V310M168 336V322M180 336V318" fill="none" stroke-width="1.6"/></g>
      <g>${ladrillos(-4, 398, 200, 72)}<path d="M-4 390H196V400H-4Z" fill="#b5ab9b" ${trazo}/></g>
      <g>${ladrillos(196, 96, 220, 374)}<path d="M196 96H416M196 96V470" ${trazo}/><path d="M188 84H416V98H188Z" fill="#b5ab9b" ${trazo}/></g>
      <rect y="470" width="412" height="130" fill="#cfc6b7"/><path d="M0 470H412" ${trazo}/><path d="M28 492C44 489 52 495 70 492M330 500C346 497 356 503 372 500M18 566C30 563 40 569 54 566" fill="none" stroke="#b5ab9b" stroke-width="2" stroke-linecap="round"/>
      <!-- cordel -->
      <g ${trazo}><path d="M196 168C260 188 340 188 416 164" fill="none" stroke-width="1.8"/>
        <g class="ropa"><path d="M214 173L238 178L236 236L212 232Z" fill="#4aa3b8"/><path d="M213 222L236 227" fill="none" stroke="#eef6f5" stroke-width="3"/></g>
        <g class="ropa b"><path d="M352 181L364 180C366 186 374 186 376 178L388 175L400 194L390 200L388 196L390 230L358 232L356 200L347 204L340 188Z" fill="#f2ede4"/></g></g>
      <!-- tanque de agua -->
      <g ${trazo}><path d="M256 432H396V470H256Z" fill="#b4532f"/><path d="M256 451H396M291 432V451M326 432V451M361 432V451M274 451V470M309 451V470M344 451V470M379 451V470" fill="none" stroke="#8c3c20" stroke-width="1.6"/><path d="M256 432H396V470H256Z" fill="none"/>
        <path d="M264 432V306C264 290 280 284 300 280H352C372 284 388 290 388 306V432Z" fill="#dccdb4"/><path d="M292 281V268H360V281" fill="#cdbd9f"/><path d="M264 322C300 330 352 330 388 322M264 356C300 364 352 364 388 356M264 390C300 398 352 398 388 390" fill="none" stroke="#bfae90" stroke-width="2"/></g>
      ${g('sentado', 'naranja', 322, 269, .6)}
      ${g('espalda', 'negro', 48, 391, .6)}
      <!-- piso de goma EVA -->
      ${ducha
        ? `<path d="M196 556C196 542 236 536 296 536C356 536 398 543 398 556C398 570 352 576 296 576C240 576 196 570 196 556Z" fill="#b3b1a8"/>
           <g ${trazo}><path d="M262 498H346L336 562H272Z" fill="#3f79b5"/><ellipse cx="304" cy="498" rx="42" ry="9" fill="#a9d3dd"/><path class="onda" d="M284 498C292 495 300 501 308 498C316 495 320 499 326 498" fill="none" stroke="#f1f8f8" stroke-width="2"/><path d="M262 500C262 462 346 462 346 500" fill="none" stroke-width="2.6"/>
           <path d="M212 562V538H238V562Z" fill="#c9553a"/><path d="M238 542C250 542 250 556 238 556" fill="none" stroke-width="3"/></g>`
        : `<g ${trazo}><path d="M60 502H164L150 562H32Z" fill="#6fa3b8"/><path d="M164 502H268L274 562H150Z" fill="#e0a05c"/><path d="M268 502H372L400 562H274Z" fill="#8bb08a"/>
           <path d="M160 520C170 514 176 528 157 532M270 520C260 514 256 528 271.500 534" fill="none" stroke-width="1.8"/></g>`}
      ${g(o.pose || 'sentado', 'gris', ducha ? 120 : 206, 550, .7)}`;
    }
  };

  /* Recorte quieto de la escena de una carta, para verla en miniatura */
  const RECORTE = { frazadas: '66 290 190 124', agua: '116 206 186 122', subir: '130 268 180 118', estiramiento: '108 452 200 130', suave: '122 446 168 110',
    respirar: '122 446 168 110', ejercicio: '108 452 200 130', correr: '262 196 150 98', agradecimiento: '0 268 190 124', desayuno: '112 200 190 124', aseo: '206 474 194 122' };
  P.mini = o => `<svg class="mini-e" viewBox="${RECORTE[o.bloque] || RECORTE[{ cocina: 'agua', azotea: 'suave' }[o.zona] || 'frazadas']}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ESCENA[o.zona](o)}</svg>`;

  /* La luz sigue la hora real */
  P.fase = function (d = new Date()) {
    const h = d.getHours() + d.getMinutes() / 60;
    return h < 6.75 ? 'amanecer' : h < 7.75 ? 'manana' : 'claro';
  };
  /* Color del piso de cada zona: sobre él se apoya la baraja */
  P.SUELO = { cuarto: '#d6a870', cocina: '#dcdcd2', escalera: '#d9d5ca', azotea: '#cfc6b7' };
  P.PISO = { cuarto: [0, 0], cocina: [1, 0], escalera: [2, 0], azotea: [2, 1] };

  let actual = null;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  /* Cambia de escena. Entre zonas la cámara recorre la casa; dentro de la misma zona solo se funde. */
  P.verEscena = function (caja, o) {
    const clave = [o.zona, o.pose || '', o.bloque || ''].join('|');
    caja.dataset.fase = P.fase();
    if (!caja.querySelector('.defs')) caja.insertAdjacentHTML('beforeend', DEFS);
    if (actual && actual.clave === clave) return;
    const capa = document.createElement('div');
    capa.className = 'capa';
    capa.innerHTML = `<svg viewBox="0 -300 412 900" aria-hidden="true">${ESCENA[o.zona](o)}</svg>`;
    caja.append(capa);
    const vieja = actual;
    actual = { clave, zona: o.zona, capa };
    if (!vieja) return;
    caja.querySelectorAll('.capa').forEach(c => { if (c !== capa && c !== vieja.capa) c.remove(); });
    const fin = () => vieja.capa.remove();
    if (quieto.matches || vieja.zona === o.zona) {
      capa.animate([{ opacity: 0 }, { opacity: 1 }], { duration: quieto.matches ? 200 : 450, easing: 'ease-out' }).finished.then(fin, fin);
      return;
    }
    const a = P.PISO[vieja.zona], b = P.PISO[o.zona], x = Math.sign(b[0] - a[0]) * 100, y = Math.sign(b[1] - a[1]) * -100;
    const cfg = { duration: 850, easing: 'cubic-bezier(.65,0,.15,1)', fill: 'backwards' };
    vieja.capa.animate([{ transform: 'none' }, { transform: `translate(${-x}%,${-y}%)` }], { ...cfg, fill: 'forwards' });
    capa.animate([{ transform: `translate(${x}%,${y}%)` }, { transform: 'none' }], cfg).finished.then(fin, fin);
  };
})(window.P = window.P || {});
