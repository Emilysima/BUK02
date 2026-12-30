import { crearScorm12 } from './scorm.js';
import { ControlAudioBuk } from './audio.js';
import {
  ICONOS_RUTA,
  AVISO_SEGURIDAD,
  CASO_REAL_HISTORIA,
  CASO_REAL_PREGUNTA,
  RUTAS_DATA,
  CIERRE_DATA
} from './data-m4.js';
import SUBTITULOS_TIMESTAMPS from './subtitulos-timestamps.json';

const scorm = crearScorm12();
scorm.iniciar();
const audio = new ControlAudioBuk();

const escenario = document.getElementById('escenario');
const fondoEscena = document.getElementById('fondo-escena');
const portada = document.getElementById('portada');
const hud = document.getElementById('hud');
const contenido = document.getElementById('contenido-modulo');
const etapaTitulo = document.getElementById('etapa-titulo');
const contadorAvance = document.getElementById('contador-avance');
const tramosEl = document.getElementById('tramos');
const subtituloCaja = document.getElementById('subtitulo-caja');

const capaModal = document.getElementById('capa-modal');
const capaModalCard = document.getElementById('capa-modal-card');
const modalAyuda = document.getElementById('modal-ayuda');

const btnEmpezar = document.getElementById('btn-empezar');
const btnLogoPortada = document.getElementById('btn-logo-portada');
const btnRepetir = document.getElementById('btn-repetir');
const btnPausa = document.getElementById('btn-pausa');
const lblPausa = document.getElementById('lbl-pausa');
const btnVelocidad = document.getElementById('btn-velocidad');
const lblVelocidad = document.getElementById('lbl-velocidad');
const btnSubtitulos = document.getElementById('btn-subtitulos');
const btnMusicaFondo = document.getElementById('btn-musica-fondo');
const icoMusicaFondo = document.getElementById('ico-musica-fondo');
const btnMusica = document.getElementById('btn-musica');
const icoPausa = document.getElementById('ico-pausa');
const btnPantalla = document.getElementById('btn-pantalla');
const lblPantalla = document.getElementById('lbl-pantalla');
const btnAnterior = document.getElementById('btn-anterior');
const btnSiguiente = document.getElementById('btn-siguiente');
const manoSiguiente = document.getElementById('mano-siguiente');
const btnAyuda = document.getElementById('btn-ayuda');
const btnCerrarAyuda = document.getElementById('btn-cerrar-ayuda');

const avisoRotar = document.getElementById('aviso-rotar');
const btnGirarPantalla = document.getElementById('btn-girar-pantalla');
const btnIgnorarRotacion = document.getElementById('btn-ignorar-rotacion');

let forzarHorizontalCss = false;
let rotacionIgnorada = false;
let cursoIniciado = false;
let recorridoCompletado = false;
let indicePantalla = 0;
let subtitulosVisibles = true;
let pausado = false;
const velocidades = [1, 1.25, 1.5];
let idxVel = 0;
let timersSubtitulo = [];
let timersPortada = [];
let timerParpadeo = null;
let rafRevelar = null;

// Estado específico Módulo 4
const rutasCompletadas = new Set();
let centralIntroReproducida = false;
let centralYaAnimada = false;
let ultimaRutaRecienCompletada = null;
let rutaActivaId = null;
let rutaActivoPaso = 1;

const MANO_SVG = '<svg class="mano-centro" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="m30 17a2.984 2.984 0 0 0 -1.116.22 2.961 2.961 0 0 0 -4.355-1.82 2.94 2.94 0 0 0 -3.529-1.216v-6.184a3 3 0 0 0 -6 0v13.149l-.035-.044a4.587 4.587 0 0 0 -6.365-.805 2.59 2.59 0 0 0 -.6 3.506l4.5 6.754a9.954 9.954 0 0 0 8.3 4.44h2.281a9.963 9.963 0 0 0 9.167-6.044 9.225 9.225 0 0 0 .752-3.656v-5.3a3 3 0 0 0 -3-3z" fill="#ffffff" stroke="#04047F" stroke-width="2.2" stroke-linejoin="round"/></svg>';

// --- ESCALA RESPONSIVE DEL LIENZO 1920x1080 ---
function ajustarEscala() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rotado = forzarHorizontalCss && vh > vw;
  const anchoDisp = rotado ? vh : vw;
  const altoDisp = rotado ? vw : vh;
  const escala = Math.min(anchoDisp / 1920, altoDisp / 1080);
  escenario.style.transform = rotado
    ? `rotate(90deg) scale(${escala})`
    : `scale(${escala})`;
}

function esMovilVertical() {
  return window.innerHeight > window.innerWidth && Math.min(window.innerWidth, window.innerHeight) <= 900;
}

function verificarOrientacion() {
  if (!avisoRotar) return;
  const esMovil = Math.min(window.innerWidth, window.innerHeight) <= 900;
  escenario.classList.toggle('es-movil', esMovil);
  if (window.innerWidth > window.innerHeight && forzarHorizontalCss) {
    forzarHorizontalCss = false;
    ajustarEscala();
  }
  if (esMovilVertical() && !forzarHorizontalCss && !rotacionIgnorada) {
    avisoRotar.classList.add('visible');
  } else {
    avisoRotar.classList.remove('visible');
  }
}

window.addEventListener('resize', () => { ajustarEscala(); verificarOrientacion(); });
window.addEventListener('orientationchange', () => setTimeout(() => { ajustarEscala(); verificarOrientacion(); }, 120));
ajustarEscala();
verificarOrientacion();

btnGirarPantalla?.addEventListener('click', () => {
  audio.asegurarCtx();
  audio.reproducirNotaMenu(0);
  let listo = false;
  const fallback = setTimeout(() => {
    if (listo) return;
    listo = true;
    forzarHorizontalCss = true;
    avisoRotar.classList.remove('visible');
    ajustarEscala();
  }, 450);
  const root = document.documentElement;
  const reqFs = root.requestFullscreen || root.webkitRequestFullscreen;
  const intentarOrientacion = () => {
    if (screen.orientation?.lock) {
      screen.orientation.lock('landscape').then(() => {
        if (listo) return;
        listo = true;
        clearTimeout(fallback);
        avisoRotar.classList.remove('visible');
        ajustarEscala();
      }).catch(() => {});
    }
  };
  if (reqFs) Promise.resolve(reqFs.call(root)).then(intentarOrientacion).catch(() => {});
  else intentarOrientacion();
});

btnIgnorarRotacion?.addEventListener('click', () => {
  audio.asegurarCtx();
  audio.reproducirNotaMenu(1);
  rotacionIgnorada = true;
  avisoRotar.classList.remove('visible');
});

function actualizarEstadoPantalla() {
  const fs = !!(document.fullscreenElement || document.webkitFullscreenElement);
  if (lblPantalla) lblPantalla.textContent = fs ? 'Salir' : 'Pantalla';
}
document.addEventListener('fullscreenchange', actualizarEstadoPantalla);
btnPantalla?.addEventListener('click', () => {
  audio.asegurarCtx();
  audio.reproducirNotaMenu(5);
  const fs = document.fullscreenElement || document.webkitFullscreenElement;
  if (!fs) {
    const root = document.documentElement;
    (root.requestFullscreen || root.webkitRequestFullscreen)?.call(root)?.catch?.(() => {});
  } else {
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
  }
});

// --- UTILIDADES DE AUDIO, SUBTÍTULOS Y REVELADO SIN AUDIO ---
function limpiarTimersSubtitulo() {
  timersSubtitulo.forEach(clearTimeout);
  timersSubtitulo = [];
  if (rafRevelar) {
    cancelAnimationFrame(rafRevelar);
    rafRevelar = null;
  }
}

function limpiarTimersPortada() {
  timersPortada.forEach(clearTimeout);
  timersPortada = [];
}

function dividirEnFrasesCortas(texto, maxChars = 42) {
  const tokens = texto.trim().split(/\s+/);
  const esDebil = (w) => /^(a|al|ante|bajo|con|contra|de|del|desde|durante|e|el|en|entre|hacia|hasta|la|las|lo|los|ni|o|para|por|que|se|si|sin|sobre|su|sus|u|un|una|unos|unas|y|es|son|fue|está|están|módulo|ruta|\d+([.,]\d+)?)$/i.test(w.replace(/^[¿¡«"']|[.,;:?!»"']+$/g, ''));
  const frases = [];
  let actualTokens = [];

  const flush = () => {
    if (actualTokens.length) {
      frases.push(actualTokens.join(' '));
      actualTokens = [];
    }
  };

  for (let i = 0; i < tokens.length; i++) {
    const p = tokens[i];
    const actualStr = actualTokens.join(' ');
    const candidato = actualStr ? `${actualStr} ${p}` : p;
    const terminaPuntuacion = /[.,;:?!]$/.test(actualStr);
    const abreSigno = /^[¿¡]/.test(p);

    if (actualTokens.length && (
      (candidato.length > maxChars) ||
      (terminaPuntuacion && actualStr.length >= 16) ||
      (abreSigno && actualStr.length >= 12)
    )) {
      const movidos = [];
      if (!terminaPuntuacion) {
        while (actualTokens.length > 2 && esDebil(actualTokens[actualTokens.length - 1])) {
          const candidatoSin = actualTokens.slice(0, -1).join(' ');
          if (candidatoSin.length < 14) break;
          movidos.unshift(actualTokens.pop());
        }
      }
      flush();
      actualTokens = [...movidos, p];
    } else {
      actualTokens.push(p);
    }
  }
  flush();

  // Evitar última línea huérfana de 1 palabra o muy corta
  if (frases.length >= 2) {
    const ult = frases[frases.length - 1];
    const pen = frases[frases.length - 2];
    if (!ult.includes(' ') || ult.length < 12) {
      if (pen.length + 1 + ult.length <= 46) {
        frases[frases.length - 2] = `${pen} ${ult}`;
        frases.pop();
      } else {
        const penTokens = pen.split(' ');
        const ultTokens = ult.split(' ');
        while (penTokens.length > 2 && (ultTokens.length < 2 || ultTokens.join(' ').length < 16)) {
          ultTokens.unshift(penTokens.pop());
          while (penTokens.length > 2 && esDebil(penTokens[penTokens.length - 1])) {
            ultTokens.unshift(penTokens.pop());
          }
          if (ultTokens.join(' ').length <= maxChars) break;
        }
        frases[frases.length - 2] = penTokens.join(' ');
        frases[frases.length - 1] = ultTokens.join(' ');
      }
    }
  }
  return frases;
}

function actualizarBarraLineaTiempo(fraccion) {
  const tramoActual = tramosEl?.querySelector('.tramo.actual .tramo-progreso');
  if (tramoActual) {
    tramoActual.style.width = `${Math.round(Math.max(0, Math.min(1, fraccion)) * 100)}%`;
  }
}

function reproducirNarracion(clave, texto, onFin, onAvance = null, ocultarSubtitulos = false, inicioSeg = 0) {
  limpiarTimersSubtitulo();
  const tsReales = SUBTITULOS_TIMESTAMPS?.[clave] || null;
  const frases = tsReales ? null : dividirEnFrasesCortas(texto, 42);
  let umbrales = [];
  if (!tsReales && frases) {
    const pesoLinea = (f) => f.length + (/[.?!:]$/.test(f) ? 6 : /[,;]$/.test(f) ? 2 : 0);
    const totalPeso = frases.reduce((acc, f) => acc + pesoLinea(f), 0) || 1;
    let acc = 0;
    for (const f of frases) {
      umbrales.push({ inicio: acc / totalPeso, texto: f });
      acc += pesoLinea(f);
    }
  }
  let ultimaFrase = '';

  audio.reproducirVoz(clave, {
    inicioSeg,
    onProgreso: (p) => {
      actualizarBarraLineaTiempo(p);
      if (onAvance) onAvance(p);
      const lista = tsReales || umbrales;
      if (ocultarSubtitulos || !subtitulosVisibles || !lista.length) {
        subtituloCaja.classList.add('oculto');
        return;
      }

      let elegida = '';
      if (tsReales) {
        const t = audio.obtenerTiempoVoz();
        if (t < tsReales[0].inicio) {
          subtituloCaja.classList.add('oculto');
          return;
        }
        elegida = tsReales[0].texto;
        for (const u of tsReales) {
          if (t >= u.inicio) elegida = u.texto;
        }
      } else {
        const pNorm = Math.max(0, Math.min(1, (p - 0.015) / 0.945));
        elegida = umbrales[0].texto;
        for (const u of umbrales) {
          if (pNorm >= u.inicio) elegida = u.texto;
        }
      }

      if (elegida !== ultimaFrase) {
        ultimaFrase = elegida;
        subtituloCaja.textContent = elegida;
      }
      subtituloCaja.classList.remove('oculto');
    },
    onFin: () => {
      limpiarTimersSubtitulo();
      actualizarBarraLineaTiempo(1);
      subtituloCaja.textContent = '';
      subtituloCaja.classList.add('oculto');
      if (onFin) onFin();
    }
  });
}

// Animación rápida de texto atenuado -> revelado (1s a 2s) cuando NO hay audio
function revelarTextoSinAudio(elemento, textoRef, onProgreso, onFin) {
  if (rafRevelar) cancelAnimationFrame(rafRevelar);
  const len = (textoRef || elemento?.textContent || '').trim().length;
  const durBase = Math.min(2000, Math.max(1000, Math.round(900 + len * 3.5)));
  const durMs = durBase / velocidades[idxVel];

  if (elemento) {
    elemento.classList.remove('revelado');
    elemento.classList.add('texto-revelar', 'revelando');
    elemento.style.setProperty('--prog-revelar', '0%');
  }

  const inicio = performance.now();
  let acumuladoMs = 0;
  let ultimoTick = inicio;
  const paso = (ahora) => {
    const dt = ahora - ultimoTick;
    ultimoTick = ahora;
    if (!pausado) acumuladoMs += dt;
    const p = Math.min(1, acumuladoMs / durMs);
    if (elemento) elemento.style.setProperty('--prog-revelar', `${Math.round(p * 100)}%`);
    if (onProgreso) onProgreso(p);
    if (p < 1) {
      rafRevelar = requestAnimationFrame(paso);
    } else {
      rafRevelar = null;
      if (elemento) {
        elemento.classList.remove('revelando');
        elemento.classList.add('revelado');
      }
      if (onFin) onFin();
    }
  };
  rafRevelar = requestAnimationFrame(paso);
}

function habilitarSiguiente(activo, mostrarMano = true) {
  btnSiguiente.disabled = !activo;
  btnSiguiente.classList.toggle('activa-halo', activo);
  manoSiguiente.classList.toggle('visible', activo && mostrarMano);
  if (activo) audio.reproducirEfecto('efecto-siguiente');
}

function abrirModal(html, claseBorde = '') {
  capaModalCard.className = `capa-modal-card ${claseBorde}`.trim();
  capaModalCard.innerHTML = html;
  capaModal.classList.remove('oculto');
  audio.reproducirEfecto('efecto-whoosh');
}

function cerrarModal() {
  capaModal.classList.add('oculto');
  audio.detenerVoz();
  limpiarTimersSubtitulo();
}

function actualizarProgreso(idx, pasoRuta = 0) {
  const titulos = [
    '¿Dónde te encuentras hoy?',
    'Aviso de seguridad y cumplimiento',
    '1. El caso real',
    '2. La central de equipos',
    'Ruta 1: Escaleras y plataformas',
    'Ruta 2: Andamios torre y suspendidos',
    'Ruta 3: Azoteas, estructuras y rescate',
    '3. Cierre del módulo'
  ];
  if (idx === 7) {
    recorridoCompletado = true;
    tramosEl.classList.add('desbloqueado');
  }
  etapaTitulo.textContent = titulos[idx] || titulos[3];
  if (contadorAvance) contadorAvance.textContent = `${idx + 1} de 8`;

  tramosEl.querySelectorAll('.tramo').forEach((tr) => {
    const i = Number(tr.dataset.idx);
    tr.classList.remove('actual', 'hecha');
    const prog = tr.querySelector('.tramo-progreso');
    if (i === idx) {
      tr.classList.add('actual');
      if (prog) prog.style.width = '0%';
    } else if (i < idx) {
      tr.classList.add('hecha');
      if (prog) prog.style.width = '100%';
    } else {
      if (prog) prog.style.width = '0%';
    }
  });

  tramosEl.querySelectorAll('.tramo-sub').forEach((sub) => {
    const sIdx = Number(sub.dataset.idx);
    const sPaso = Number(sub.dataset.paso);
    const rutaId = sIdx - 3;
    sub.classList.remove('actual', 'hecha');
    if (rutasCompletadas.has(rutaId)) {
      sub.classList.add('hecha');
    } else if (idx === sIdx) {
      if (sPaso < pasoRuta) sub.classList.add('hecha');
      else if (sPaso === pasoRuta) sub.classList.add('actual');
    }
  });

  btnAnterior.disabled = idx === 0;
  btnSiguiente.textContent = idx === 7 ? 'Salir del curso' : 'Siguiente →';
  scorm.guardarProgreso(`sec_${idx}`);
}

if (!globalThis.__SCORM_BLOQUEAR_TRAMOS) {
  tramosEl.classList.add('desbloqueado');
}

tramosEl.querySelectorAll('.tramo, .tramo-sub').forEach((tr) => {
  tr.addEventListener('click', () => {
    if (globalThis.__SCORM_BLOQUEAR_TRAMOS && !recorridoCompletado && !tramosEl.classList.contains('desbloqueado')) return;
    const destino = Number(tr.dataset.idx);
    audio.reproducirNotaMenu(destino);
    if (destino >= 4 && destino <= 6) {
      const paso = Number(tr.dataset.paso || 1);
      irAPantalla(3, { ruta: destino - 3, paso });
    } else {
      irAPantalla(destino);
    }
  });
});

// --- PORTADA DE SECCIÓN Y TRANSICIÓN DE CORTINA ---
function mostrarPortadaSeccion(secIdx, etiquetaPill, tituloSeccion, renderContenido, oscura = false) {
  limpiarTimersPortada();
  escenario.querySelectorAll('.transicion-cortina').forEach((c) => c.remove());
  audio.detenerVoz();
  subtituloCaja.classList.add('oculto');
  actualizarBarraLineaTiempo(0);
  contenido.classList.add('modo-ruta');

  const textoPlano = tituloSeccion.replace(/<[^>]+>/g, '');
  const esLargo = textoPlano.length > 26;
  const colorAlterno = oscura ? '#0059FF' : '#0240C8';

  contenido.innerHTML = '';
  void contenido.offsetWidth;
  contenido.innerHTML = `
    <div class="portada-seccion ${oscura ? 'oscura' : ''}">
      <div class="ps-contenido">
        <div class="ps-etiqueta">${etiquetaPill}</div>
        <h2 class="ps-titulo ${esLargo ? 'largo' : ''}">${tituloSeccion}</h2>
        <div class="ps-flecha" aria-hidden="true">
          <svg viewBox="0 0 256 256" fill="currentColor"><path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"/></svg>
        </div>
      </div>
      <svg class="ps-rombos" viewBox="0 0 780 784" fill="none" aria-hidden="true">
        <g class="ps-rombo r1"><g transform="translate(690 -72) scale(1.22, 0.70) rotate(45)"><rect x="0" y="0" width="175" height="175" rx="46" fill="#71D6FF"/></g></g>
        <g class="ps-rombo r2"><g transform="translate(565 110) scale(1.22, 0.70) rotate(45)"><rect x="0" y="0" width="175" height="175" rx="46" fill="${colorAlterno}"/></g></g>
        <g class="ps-rombo r3"><g transform="translate(425 298) scale(1.22, 0.70) rotate(45)"><rect x="0" y="0" width="175" height="175" rx="46" fill="#71D6FF"/></g></g>
        <g class="ps-rombo r4"><g transform="translate(305 492) scale(1.22, 0.70) rotate(45)"><rect x="0" y="0" width="175" height="175" rx="46" fill="${colorAlterno}"/></g></g>
        <g class="ps-rombo r5"><g transform="translate(185 680) scale(1.22, 0.70) rotate(45)"><rect x="0" y="0" width="175" height="175" rx="46" fill="#71D6FF"/></g></g>
      </svg>
    </div>`;

  audio.reproducirStinger('m2_stinger_seccion', 0.24);

  const pausablePortada = (ms, cb) => {
    let restante = ms;
    let ultimo = performance.now();
    const tick = () => {
      if (indicePantalla !== secIdx) return;
      const ahora = performance.now();
      const dt = ahora - ultimo;
      ultimo = ahora;
      if (!pausado) restante -= dt;
      if (restante <= 0) {
        cb();
      } else {
        const id = setTimeout(tick, 60);
        timersPortada.push(id);
      }
    };
    timersPortada.push(setTimeout(tick, 60));
  };

  pausablePortada(2650 / velocidades[idxVel], () => {
    audio.atenuarStinger(850);
  });

  pausablePortada(2800 / velocidades[idxVel], () => {
    const cortina = document.createElement('div');
    cortina.className = 'transicion-cortina';
    cortina.innerHTML = '<div class="cortina-banda b1"></div><div class="cortina-banda b2"></div><div class="cortina-banda b3"></div>';
    escenario.appendChild(cortina);

    const tCambio = setTimeout(() => {
      if (indicePantalla !== secIdx) return;
      contenido.classList.remove('modo-ruta');
      renderContenido();
    }, 580);

    const tFinCortina = setTimeout(() => cortina.remove(), 1300);
    timersPortada.push(tCambio, tFinCortina);
  });
}

function volverAPortada() {
  audio.reproducirNotaMenu(0);
  clearTimeout(timerParpadeo);
  limpiarTimersSubtitulo();
  limpiarTimersPortada();
  audio.detenerVoz();
  audio.detenerMusica();
  cerrarModal();
  fondoEscena.innerHTML = '';
  cursoIniciado = false;
  indicePantalla = 0;
  scorm.guardarProgreso('sec_0');
  hud.classList.remove('visible');
  portada.classList.remove('oculta', 'esperando-inicio');
  overlayIniciarModulo?.classList.add('oculta');
  manoEmpezar?.classList.remove('visible');
  audio.reproducirStinger('m2_stinger_portada', 0.16);
  audio.reproducirVoz('NOM-009 M4 Slide 02', {
    onFin: () => manoEmpezar?.classList.add('visible')
  });
}

btnLogoPortada?.addEventListener('click', volverAPortada);

function irAPantalla(idx, rutaDirecta = null) {
  if (pausado) setPausa(false, true);
  clearTimeout(timerParpadeo);
  limpiarTimersSubtitulo();
  limpiarTimersPortada();
  escenario.querySelectorAll('.transicion-cortina').forEach((c) => c.remove());
  audio.detenerVoz();
  cerrarModal();
  fondoEscena.innerHTML = '';
  fondoEscena.classList.remove('desenfocado');
  indicePantalla = idx;
  if (idx !== 3) {
    rutaActivaId = null;
    rutaActivoPaso = 1;
  }
  contenido.classList.toggle('modo-ruta', idx === 0);
  actualizarProgreso(idx);
  habilitarSiguiente(false);

  if (idx === 0) renderMapaModulos();
  else if (idx === 1) mostrarPortadaSeccion(1, 'Introducción', 'Aviso de seguridad y<br>cumplimiento', renderAvisoSeguridad, true);
  else if (idx === 2) mostrarPortadaSeccion(2, 'Sección 1', 'El caso real', renderCasoRealHistoria);
  else if (idx === 3) {
    if (rutaDirecta) {
      const rId = typeof rutaDirecta === 'object' ? rutaDirecta.ruta : rutaDirecta;
      const rPaso = typeof rutaDirecta === 'object' ? rutaDirecta.paso : 1;
      iniciarRuta(rId, rPaso);
    } else {
      rutaActivaId = null;
      rutaActivoPaso = 1;
      mostrarPortadaSeccion(3, 'Sección 2', 'La central de equipos', renderCentralEquipos);
    }
  }
  else if (idx === 7) mostrarPortadaSeccion(7, 'Cierre', 'Cierre del módulo', renderCierre);
}

// --- 0. RUTA DEL CURSO (¿Dónde te encuentras hoy?) ---
function renderMapaModulos() {
  const SVG_CHECK = '<span class="ruta-ico ruta-ico-check" aria-label="Completado"><svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/></svg></span>';
  const SVG_PIN = '<span id="ruta-map-pin" class="ruta-ico ruta-ico-pin" aria-label="Módulo actual"><svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z"/></svg></span>';
  const SVG_LOCK = '<span class="ruta-ico ruta-ico-lock" aria-label="Pendiente"><svg viewBox="0 0 256 256" fill="currentColor"><path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Zm-80,84a12,12,0,1,1,12-12A12,12,0,0,1,128,164Zm32-84H96V56a32,32,0,0,1,64,0Z"/></svg></span>';

  const modulos = [
    { nombre: 'Fundamentos normativos y conceptos críticos', ico: SVG_CHECK },
    { nombre: 'Identificación y evaluación de riesgos en altura', ico: SVG_CHECK },
    { nombre: 'Sistemas de protección contra caídas', ico: SVG_CHECK },
    { nombre: 'Procedimientos seguros por tipo de trabajo', ico: SVG_PIN },
    { nombre: 'Emergencias, rescate y primeros respondientes', ico: SVG_LOCK },
    { nombre: 'Práctica guiada y evaluación', ico: SVG_LOCK }
  ];

  contenido.innerHTML = `
    <div class="ruta-escena">
      <div class="ruta-capa-celeste"></div>
      <div class="ruta-capa-azul"></div>
      <div class="ruta-capa-marino">
        <div class="ruta-norma-pill">NOM-009-STPS-2011 · ¿Dónde te encuentras hoy?</div>
        <div class="ruta-lista">
          ${modulos.map((m, i) => `
            <div class="ruta-item" data-mod="${i}">
              <span class="ruta-num">${i + 1}</span>
              <span class="ruta-txt">${m.nombre}</span>
              ${m.ico}
            </div>
          `).join('')}
        </div>
        <svg class="ruta-chevrones" viewBox="0 0 248 784" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gradChev" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stop-color="#0059FF" stop-opacity="0.12"/>
              <stop offset="100%" stop-color="#0059FF" stop-opacity="0.62"/>
            </linearGradient>
          </defs>
          <path class="ruta-chev c2" d="M248 260 L48 352 C14 368 14 402 48 418 L248 510 Z" fill="#0059FF"/>
          <path class="ruta-chev c1" d="M248 110 L48 202 C14 218 14 252 48 268 L248 360 Z" fill="url(#gradChev)" stroke="rgba(255,255,255,0.42)" stroke-width="2"/>
          <path class="ruta-chev c4" d="M248 545 L48 637 C14 653 14 687 48 703 L248 795 Z" fill="#0059FF"/>
          <path class="ruta-chev c3" d="M248 395 L48 487 C14 503 14 537 48 553 L248 645 Z" fill="url(#gradChev)" stroke="rgba(255,255,255,0.42)" stroke-width="2"/>
        </svg>
      </div>
    </div>`;

  const items = [...contenido.querySelectorAll('.ruta-item')];
  const mapPin = document.getElementById('ruta-map-pin');

  items.forEach((el, i) => {
    const t = setTimeout(() => {
      el.classList.add('visible');
      if (i === 3) el.classList.add('activo');
    }, 180 + i * 150);
    timersPortada.push(t);
  });

  const tFin = setTimeout(() => {
    actualizarBarraLineaTiempo(1);
    mapPin?.classList.add('visible');
    habilitarSiguiente(true, true);
  }, 1300);
  timersPortada.push(tFin);

  if (items[3]) {
    items[3].addEventListener('click', () => {
      if (!items[3].classList.contains('activo')) return;
      audio.reproducirNotaMenu(7);
      irAPantalla(1);
    });
  }
}

// --- HELPER: ANIMACIÓN DE 4 IMÁGENES DE FONDO ---
function montarFondoCuatroFotos(claves) {
  const fotos = globalThis.__FOTOS || {};
  fondoEscena.innerHTML = claves.map((k, idx) =>
    `<img id="fondo-seq-${idx}" class="fondo-foto ${idx === 0 ? 'visible kb-1' : ''}" src="${fotos[k] || ''}" alt="Escena industrial">`
  ).join('') + '<div class="fondo-velo"></div>';
}

function activarFotoSecuencia(idx) {
  const imgs = [...fondoEscena.querySelectorAll('.fondo-foto')];
  imgs.forEach((img, i) => {
    if (i === idx) img.classList.add('visible', i % 2 === 0 ? 'kb-1' : 'kb-2');
    else img.classList.remove('visible');
  });
}

// --- 1. AVISO DE SEGURIDAD Y CUMPLIMIENTO NORMATIVO (Precomp 3 + 2 Ideas Fuerza + Botón Continuar Escena) ---
function renderAvisoSeguridad() {
  const d = AVISO_SEGURIDAD;
  montarFondoCuatroFotos(d.fotos);

  const ICO_ALERTA = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M236.8,188.09,149.35,36.22a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z"/></svg>';
  const ICO_FLECHA = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"/></svg>';
  const ICO_TEORIA = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M208,24H72A32,32,0,0,0,40,56V224a8,8,0,0,0,8,8H192a8,8,0,0,0,0-16H56a16,16,0,0,1,16-16H208a8,8,0,0,0,8-8V32A8,8,0,0,0,208,24ZM120,40h64v72l-32-24-32,24Z"/></svg>';
  const ICO_PRACTICA = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M240,144h-8V128A104.11,104.11,0,0,0,128,24h0A104.11,104.11,0,0,0,24,128v16H16a8,8,0,0,0-8,8v32a16,16,0,0,0,16,16H232a16,16,0,0,0,16-16V152A8,8,0,0,0,240,144ZM120,40.37V88a8,8,0,0,0,16,0V40.37A88.15,88.15,0,0,1,215.63,120H40.37A88.15,88.15,0,0,1,120,40.37ZM232,184H24V160H232Z"/></svg>';

  contenido.innerHTML = `
    <div class="aviso-escena-libre">
      <div class="aviso-norma-top">
        <div id="so-aviso-1" class="sobreimpreso-buk" style="display:none;">
          <div class="so-icono">${ICO_ALERTA}</div>
          <span class="so-texto">Norma de alto riesgo</span>
        </div>
      </div>

      <div class="aviso-centro-zona">
        <div id="aviso-idea-2" class="aviso-idea-2-fila">
          <div class="aviso-flecha-marca" aria-hidden="true">${ICO_FLECHA}</div>
          <div class="aviso-formula-pill">
            <span class="aviso-formula-item aviso-item-teoria">
              <span class="aviso-formula-ico">${ICO_TEORIA}</span>
              <span>Capacitación teórica</span>
            </span>
            <span class="aviso-formula-mas">+</span>
            <span class="aviso-formula-item aviso-item-practica">
              <span class="aviso-formula-ico">${ICO_PRACTICA}</span>
              <span>Capacitación práctica presencial obligatoria</span>
            </span>
          </div>
        </div>
      </div>

      <div id="aviso-cta-wrap" class="aviso-continuar-wrap btn-oculto-audio">
        <button id="btn-comprendido" class="btn-continuar-escena-m4" type="button">
          <span>${d.boton}</span>
          <svg width="32" height="32" viewBox="0 0 256 256" fill="currentColor"><path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"/></svg>
        </button>
        <svg class="mano-centro" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="m30 17a2.984 2.984 0 0 0 -1.116.22 2.961 2.961 0 0 0 -4.355-1.82 2.94 2.94 0 0 0 -3.529-1.216v-6.184a3 3 0 0 0 -6 0v13.149l-.035-.044a4.587 4.587 0 0 0 -6.365-.805 2.59 2.59 0 0 0 -.6 3.506l4.5 6.754a9.954 9.954 0 0 0 8.3 4.44h2.281a9.963 9.963 0 0 0 9.167-6.044 9.225 9.225 0 0 0 .752-3.656v-5.3a3 3 0 0 0 -3-3z" fill="#ffffff" stroke="#04047F" stroke-width="2.2" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>`;

  const so1 = document.getElementById('so-aviso-1');
  const idea2 = document.getElementById('aviso-idea-2');
  const ctaWrap = document.getElementById('aviso-cta-wrap');
  let f1 = false;
  let f2a = false;
  let f2b = false;

  document.getElementById('btn-comprendido').addEventListener('click', () => {
    audio.reproducirNotaMenu(0);
    irAPantalla(2);
  });

  reproducirNarracion(d.audio, d.narracion, () => {
    if (!f2a) idea2?.classList.add('paso-1');
    if (!f2b) idea2?.classList.add('paso-2');
    if (so1 && so1.style.display !== 'none') so1.style.display = 'none';
    idea2?.classList.add('ocultando');
    ctaWrap.classList.remove('btn-oculto-audio');
    audio.reproducirEfecto('efecto-ui');
    habilitarSiguiente(true, false);
  }, (p) => {
    if (p >= 0.75) activarFotoSecuencia(3);
    else if (p >= 0.50) activarFotoSecuencia(2);
    else if (p >= 0.25) activarFotoSecuencia(1);

    if (p >= 0.02 && !f1) {
      f1 = true;
      so1.style.display = 'inline-flex';
      so1.classList.add('pulso-barra');
      setTimeout(() => {
        so1.classList.remove('pulso-barra');
        so1.classList.add('expandido');
      }, 110);
    }

    if (p >= 0.66 && !f2a) {
      f2a = true;
      if (so1) {
        so1.classList.remove('expandido');
        so1.classList.add('pulso-barra');
        setTimeout(() => { so1.style.display = 'none'; }, 320);
      }
      idea2?.classList.add('paso-1');
      audio.reproducirEfecto('efecto-pop');
    }

    if (p >= 0.81 && !f2b) {
      f2b = true;
      idea2?.classList.add('paso-2');
      audio.reproducirEfecto('efecto-whoosh');
    }
  });
}

// --- 2. EL CASO REAL: HISTORIA (Solo ideas fuerza sincronizadas + botón grande a la izquierda) ---
function renderCasoRealHistoria() {
  const d = CASO_REAL_HISTORIA;
  montarFondoCuatroFotos(d.fotos);

  const ICO_ALERTA = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M236.8,188.09,149.35,36.22a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z"/></svg>';
  const ICO_ESCUDO = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.27,47,25.53a8,8,0,0,0,4.2,0c1-.26,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm-80,104a12,12,0,1,1-12,12A12,12,0,0,1,128,144Zm8-24a8,8,0,0,1-16,0V88a8,8,0,0,1,16,0Z"/></svg>';

  contenido.innerHTML = `
    <div class="caso-real-libre">
      <div class="sobreimpreso-wrap">
        <div id="so-caso-1" class="sobreimpreso-buk" style="display:none;">
          <div class="so-icono">${ICO_ESCUDO}</div>
          <span class="so-texto">Un andamio no se usa por salir del apuro</span>
        </div>
        <div id="so-caso-2" class="sobreimpreso-buk" style="display:none;">
          <div class="so-icono">${ICO_ALERTA}</div>
          <span class="so-texto">${d.ideaFuerza2}</span>
        </div>
      </div>
      <div id="caso-hist-cta" class="caso-izquierda-cta btn-oculto-audio">
        <button id="btn-ir-decision-caso" class="btn-continuar-escena-m4" type="button">
          <span>Analizar decisión técnica</span>
          <svg width="32" height="32" viewBox="0 0 256 256" fill="currentColor"><path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"/></svg>
        </button>
        ${MANO_SVG}
      </div>
    </div>`;

  const so1 = document.getElementById('so-caso-1');
  const so2 = document.getElementById('so-caso-2');
  const ctaWrap = document.getElementById('caso-hist-cta');
  let fase = 0;

  function lanzarSobreimpreso(el) {
    el.style.display = 'inline-flex';
    el.classList.remove('expandido');
    el.classList.add('pulso-barra');
    requestAnimationFrame(() => {
      setTimeout(() => {
        el.classList.remove('pulso-barra');
        el.classList.add('expandido');
      }, 120);
    });
  }

  function contraerSobreimpreso(el, cb) {
    el.classList.remove('expandido');
    el.classList.add('pulso-barra');
    setTimeout(() => {
      el.classList.remove('pulso-barra');
      el.style.display = 'none';
      if (cb) cb();
    }, 420);
  }

  document.getElementById('btn-ir-decision-caso').addEventListener('click', () => {
    audio.reproducirNotaMenu(1);
    renderPreguntaYRetro({
      secIdx: 2,
      config: CASO_REAL_PREGUNTA,
      textoBotonAcierto: 'Ir a la Central de Equipos →',
      onAcierto: () => irAPantalla(3)
    });
  });

  reproducirNarracion(d.audio, d.narracion, () => {
    ctaWrap.classList.remove('btn-oculto-audio');
    audio.reproducirEfecto('efecto-ui');
    habilitarSiguiente(true, false);
  }, (p) => {
    if (p >= 0.75) activarFotoSecuencia(3);
    else if (p >= 0.50) activarFotoSecuencia(2);
    else if (p >= 0.25) activarFotoSecuencia(1);

    if (p >= 0.42 && fase < 1) {
      fase = 1;
      lanzarSobreimpreso(so1);
    }
    if (p >= 0.78 && fase < 2) {
      fase = 2;
      contraerSobreimpreso(so1, () => {
        lanzarSobreimpreso(so2);
      });
    }
  });
}

// --- MOTOR UNIFICADO DE PREGUNTA (3 ETAPAS) + RETROALIMENTACIÓN LATERAL AZUL BUK ---
function renderPreguntaYRetro({ secIdx, config, textoBotonAcierto, onAcierto, permitirNormaAlFallar = false, onVerNorma = null }) {
  habilitarSiguiente(false, false);
  const fotos = globalThis.__FOTOS || {};
  const ICO_ALERTA_SO = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M240.26,186.1,152.81,34.23h0a28.74,28.74,0,0,0-49.62,0L15.74,186.1a27.45,27.45,0,0,0,0,27.71A28.31,28.31,0,0,0,40.55,228h174.9a28.31,28.31,0,0,0,24.79-14.19A27.45,27.45,0,0,0,240.26,186.1Zm-20.8,15.7a4.46,4.46,0,0,1-4,2.2H40.55a4.46,4.46,0,0,1-4-2.2,3.56,3.56,0,0,1,0-3.73L124,46.2a4.77,4.77,0,0,1,8,0l87.44,151.87A3.56,3.56,0,0,1,219.46,201.8ZM116,136V104a12,12,0,0,1,24,0v32a12,12,0,0,1-24,0Zm28,40a16,16,0,1,1-16-16A16,16,0,0,1,144,176Z"/></svg>';
  const ICO_ERROR_BOLD = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M168.49,104.49,145,128l23.52,23.51a12,12,0,0,1-17,17L128,145l-23.51,23.52a12,12,0,0,1-17-17L111,128,87.51,104.49a12,12,0,0,1,17-17L128,111l23.51-23.52a12,12,0,0,1,17,17ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z"/></svg>';
  const ICO_EXITO_BOLD = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z"/></svg>';

  fondoEscena.classList.remove('desenfocado');
  fondoEscena.innerHTML = `
    <img class="fondo-foto visible kb-s04" src="${fotos[config.foto] || ''}" alt="${config.etiqueta}">
    <div class="fondo-velo"></div>`;

  const tieneEscenarioSeparado = Boolean(config.audioEscenario);

  contenido.innerHTML = `
    ${tieneEscenarioSeparado ? `
      <div class="sobreimpreso-centro en-superior" id="preg-so-wrap">
        <div id="preg-so-card" class="sobreimpreso-buk en-centro s04-crecer">
          <div class="so-icono">${ICO_ALERTA_SO}</div>
          <span class="so-texto">${config.ideaFuerza}</span>
        </div>
      </div>
    ` : ''}
    <div id="preg-host" class="s04-pregunta-wrap" style="${tieneEscenarioSeparado ? 'display:none;' : 'display:block;'}">
      <div id="preg-panel-card" class="panel-blanco eval-panel sin-gap">
        <span class="badge-seccion">${config.etiqueta}</span>
        <div class="preg-colapso preg-colapso-titulo">
          <div class="preg-colapso-inner">
            <h2 id="preg-titulo-texto" class="titulo-seccion">${config.pregunta}</h2>
          </div>
        </div>
        <div class="preg-colapso preg-colapso-opciones">
          <div class="preg-colapso-inner">
            <div class="opciones-grid-4">
              ${config.opciones.map((o, idx) => `
                <button class="btn-opcion-buk" data-idx="${idx}" type="button">
                  <span class="badge-num">${o.letra}</span>
                  <span>${o.texto}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div id="preg-backdrop" class="s04-backdrop"></div>
    <div id="preg-lista-azul" class="lista-azul-buk" aria-live="polite"></div>`;

  const soCard = document.getElementById('preg-so-card');
  const pregHost = document.getElementById('preg-host');
  const card = document.getElementById('preg-panel-card');
  const tituloEl = document.getElementById('preg-titulo-texto');
  const backdrop = document.getElementById('preg-backdrop');
  const listaAzul = document.getElementById('preg-lista-azul');

  const lanzarPregunta = () => {
    if (indicePantalla !== secIdx) return;
    pregHost.style.display = 'block';
    audio.reproducirEfecto('efecto-ui');

    if (config.audioPregunta) {
      reproducirNarracion(config.audioPregunta, config.pregunta, () => {
        if (indicePantalla !== secIdx) return;
        card?.classList.remove('sin-gap');
        card?.classList.add('mostrar-pregunta', 'mostrar-opciones');
        audio.reproducirEfecto('efecto-ui');
      }, (p) => {
        if (p >= 0.12 && !card?.classList.contains('mostrar-pregunta')) {
          card?.classList.remove('sin-gap');
          card?.classList.add('mostrar-pregunta');
        }
      });
    } else if (config.audio) {
      reproducirNarracion(config.audio, config.narracion, () => {
        if (indicePantalla !== secIdx) return;
        card?.classList.remove('sin-gap');
        card?.classList.add('mostrar-pregunta', 'mostrar-opciones');
        audio.reproducirEfecto('efecto-ui');
      }, (p) => {
        if (p >= 0.18 && !card?.classList.contains('mostrar-pregunta')) {
          card?.classList.remove('sin-gap');
          card?.classList.add('mostrar-pregunta');
        }
      });
    } else {
      card?.classList.remove('sin-gap');
      card?.classList.add('mostrar-pregunta');
      revelarTextoSinAudio(tituloEl, config.pregunta, null, () => {
        if (indicePantalla !== secIdx) return;
        card?.classList.add('mostrar-opciones');
        audio.reproducirEfecto('efecto-ui');
      });
    }
  };

  if (tieneEscenarioSeparado && soCard) {
    soCard.classList.add('pulso-barra');
    setTimeout(() => {
      if (indicePantalla !== secIdx) return;
      soCard.classList.remove('pulso-barra');
      soCard.classList.add('expandido');
    }, 120);

    reproducirNarracion(config.audioEscenario, config.narracionEscenario, () => {
      soCard.classList.remove('expandido');
      soCard.classList.add('pulso-barra');
      const t = setTimeout(() => {
        if (indicePantalla !== secIdx) return;
        soCard.parentElement.style.display = 'none';
        lanzarPregunta();
      }, 420);
      timersPortada.push(t);
    });
  } else {
    lanzarPregunta();
  }

  pregHost.querySelectorAll('.btn-opcion-buk').forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      if (!btn.disabled) audio.reproducirEfecto('efecto-hover');
    });

    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      const op = config.opciones[idx];

      fondoEscena.classList.add('desenfocado');
      backdrop.classList.add('visible');
      audio.reproducirEfecto(op.correcta ? 'efecto-acierto' : 'efecto-alerta');
      setTimeout(() => audio.reproducirEfecto('efecto-whoosh'), 90);

      const mostrarBtnNorma = permitirNormaAlFallar && !op.correcta && typeof onVerNorma === 'function';

      listaAzul.innerHTML = `
        <div class="lab-bloque-sup">
          <span class="lab-pill-estado ${op.correcta ? 'correcta' : 'incorrecta'}">
            ${op.correcta ? ICO_EXITO_BOLD : ICO_ERROR_BOLD}
            <span>${op.correcta ? 'Respuesta correcta' : 'Respuesta incorrecta'}</span>
          </span>
          <h3 class="lab-titulo">${op.correcta ? 'Procedimiento conforme a NOM-009-STPS-2011' : 'Revisa el criterio normativo'}</h3>
          <p id="lab-retro-texto" class="lab-texto">${op.retro}</p>
        </div>
        <div class="lab-bloque-inf">
          <div class="lab-linea-wrap"><div id="lab-linea-progreso" class="lab-linea-progreso"></div></div>
          <div class="lab-acciones" style="display:flex;gap:14px;flex-wrap:wrap;">
            <button id="btn-retro-accion" class="btn-lab-accion" type="button" disabled>
              ${op.correcta ? textoBotonAcierto : 'Intentar otra vez'}
            </button>
            ${mostrarBtnNorma ? '<button id="btn-retro-norma" class="btn-lab-accion" style="background:#71D6FF;color:#04047F;" type="button" disabled>Ver norma aplicable →</button>' : ''}
          </div>
        </div>`;

      requestAnimationFrame(() => listaAzul.classList.add('visible'));

      const btnAccion = document.getElementById('btn-retro-accion');
      const btnNorma = document.getElementById('btn-retro-norma');
      const lineaProg = document.getElementById('lab-linea-progreso');
      const retroTxtEl = document.getElementById('lab-retro-texto');

      const habilitarBotonesRetro = () => {
        if (lineaProg) lineaProg.style.width = '100%';
        btnAccion.disabled = false;
        if (btnNorma) btnNorma.disabled = false;
        audio.reproducirEfecto(op.correcta ? 'efecto-siguiente' : 'efecto-pop');
      };

      if (op.audio) {
        reproducirNarracion(
          op.audio,
          op.retro,
          habilitarBotonesRetro,
          (p) => { if (lineaProg) lineaProg.style.width = `${Math.round(p * 100)}%`; },
          true
        );
      } else {
        revelarTextoSinAudio(
          retroTxtEl,
          op.retro,
          (p) => { if (lineaProg) lineaProg.style.width = `${Math.round(p * 100)}%`; },
          habilitarBotonesRetro
        );
      }

      btnAccion.addEventListener('click', () => {
        audio.detenerVoz();
        limpiarTimersSubtitulo();
        listaAzul.classList.remove('visible');
        backdrop.classList.remove('visible');
        fondoEscena.classList.remove('desenfocado');
        if (op.correcta) {
          contenido.classList.remove('modo-ruta');
          onAcierto();
        } else {
          btn.classList.add('opcion-incorrecta-usada');
          btn.disabled = true;
          audio.reproducirEfecto('efecto-pop');
        }
      });

      btnNorma?.addEventListener('click', () => {
        audio.detenerVoz();
        limpiarTimersSubtitulo();
        listaAzul.classList.remove('visible');
        backdrop.classList.remove('visible');
        fondoEscena.classList.remove('desenfocado');
        onVerNorma();
      });
    });
  });
}

// --- 3. LA CENTRAL DE EQUIPOS (Coreografía sincronizada con Slide 11 + colores por ruta) ---
function renderCentralEquipos() {
  rutaActivaId = null;
  rutaActivoPaso = 1;
  habilitarSiguiente(rutasCompletadas.size === 3);
  fondoEscena.classList.remove('desenfocado');
  fondoEscena.innerHTML = '';
  contenido.classList.add('modo-ruta');

  const totalComp = rutasCompletadas.size;
  const todoListo = totalComp === 3;
  const ICO_RUTA = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M200,168a32.06,32.06,0,0,0-31,24H72a32,32,0,0,1,0-64h96a40,40,0,0,0,0-80H72a8,8,0,0,0,0,16h96a24,24,0,0,1,0,48H72a48,48,0,0,0,0,96h97a32,32,0,1,0,31-40Zm0,48a16,16,0,1,1,16-16A16,16,0,0,1,200,216Z"/></svg>';
  const ICO_CARET_CIRCLE = '<svg width="36" height="36" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm29.66,109.66-40,40a8,8,0,0,1-11.32-11.32L140.69,128,106.34,93.66a8,8,0,0,1,11.32-11.32l40,40A8,8,0,0,1,157.66,133.66Z"/></svg>';
  const ICO_MEDAL_FILL = '<svg width="28" height="28" viewBox="0 0 256 256" fill="currentColor"><path d="M216,96A88,88,0,1,0,72,163.83V240a8,8,0,0,0,11.58,7.16L128,225l44.43,22.21A8.07,8.07,0,0,0,176,248a8,8,0,0,0,8-8V163.83A87.85,87.85,0,0,0,216,96ZM128,32A64,64,0,1,1,64,96,64.07,64.07,0,0,1,128,32Zm0,112A48,48,0,1,0,80,96,48.05,48.05,0,0,0,128,144Z"/></svg>';
  const esRevisita = centralYaAnimada || ultimaRutaRecienCompletada !== null || rutasCompletadas.size > 0;
  const recienId = ultimaRutaRecienCompletada;
  ultimaRutaRecienCompletada = null;

  contenido.innerHTML = `
    <div id="central-escena" class="central-diagrama-escena ${esRevisita ? 'sin-reanimar fase-figuras fase-titulos fase-instruccion' : ''}">
      <div class="central-rombo-deco" aria-hidden="true"></div>
      <div class="central-top-bar">
        <div>
          <div class="central-pill-titulo">
            ${ICO_RUTA}
            <span>Selecciona tu ruta de entrenamiento</span>
          </div>
          <p class="central-subtitulo-ruta">Elige el orden que prefieras. Completa las 3 rutas para avanzar al cierre.</p>
        </div>
        <div style="display:flex;align-items:center;gap:16px;">
          <div class="central-progreso-pill ${todoListo ? 'completo' : ''}">
            <span>${totalComp} de 3 rutas completadas</span>
          </div>
          ${todoListo ? `<button id="btn-central-cierre" class="btn-verde-buk" style="min-height:60px;padding:12px 28px;font-size:21px;background:#BB51B7;color:#FFFFFF;box-shadow:0 12px 28px rgba(187,81,183,0.42);" type="button">Ir al Cierre →</button>` : ''}
        </div>
      </div>

      <div class="central-ruta-diagonal">
        <div class="diag-puntos diag-puntos-1" aria-hidden="true">
          <span class="diag-punto celeste"></span>
          <span class="diag-punto azul"></span>
          <span class="diag-punto celeste"></span>
        </div>
        <div class="diag-puntos diag-puntos-2" aria-hidden="true">
          <span class="diag-punto celeste"></span>
          <span class="diag-punto azul"></span>
          <span class="diag-punto celeste"></span>
        </div>

        ${[1, 2, 3].map((id) => {
          const r = RUTAS_DATA[id];
          const comp = rutasCompletadas.has(id);
          const recien = esRevisita && recienId === id;
          return `
            <button class="diag-nodo-btn diag-nodo-${id} ${comp ? 'completada' : ''} ${recien ? 'recien-completada' : ''}" data-ruta="${id}" type="button">
              <div class="diag-rombo-stack">
                <div class="diag-rombo-base"></div>
                <div class="diag-rombo-top"></div>
                <div class="diag-rombo-contenido">
                  <span class="diag-rombo-num">0${id}</span>
                </div>
              </div>
              <div class="diag-nodo-info">
                <h3 class="diag-nodo-tit">${r.tituloCorto}</h3>
                <span class="diag-nodo-estado">
                  ${comp ? `${ICO_MEDAL_FILL}<span>Ruta completada</span>` : `<span>Iniciar ruta</span>${ICO_CARET_CIRCLE}`}
                </span>
              </div>
            </button>`;
        }).join('')}
      </div>
    </div>`;

  const escenaEl = document.getElementById('central-escena');

  contenido.querySelectorAll('.diag-nodo-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.ruta);
      audio.reproducirNotaMenu(id);
      iniciarRuta(id);
    });
  });

  document.getElementById('btn-central-cierre')?.addEventListener('click', () => {
    audio.reproducirNotaMenu(7);
    irAPantalla(7);
  });

  if (totalComp === 0 && !esRevisita) {
    centralIntroReproducida = true;
    centralYaAnimada = true;
    reproducirNarracion(
      'NOM-009 M4 Slide 11',
      'Antes de subir a cualquier estructura, la NOM-009 nos exige evaluar el riesgo y seleccionar el equipo de acceso correcto. En esta central de equipos tú tienes el control: elige cuál de las tres rutas deseas entrenar primero, según las tareas que realizas en tu turno.',
      () => {
        escenaEl?.classList.add('fase-figuras', 'fase-titulos', 'fase-instruccion');
        if (rutasCompletadas.size === 3) habilitarSiguiente(true);
      },
      (p) => {
        if (p >= 0.02) escenaEl?.classList.add('fase-figuras');
        if (p >= 0.28) escenaEl?.classList.add('fase-titulos');
        if (p >= 0.56) escenaEl?.classList.add('fase-instruccion');
      }
    );
  } else {
    centralYaAnimada = true;
    requestAnimationFrame(() => {
      escenaEl?.classList.add('fase-figuras', 'fase-titulos', 'fase-instruccion');
    });
    actualizarBarraLineaTiempo(1);
  }
}

function iniciarRuta(id, pasoInicial = 1) {
  const ruta = RUTAS_DATA[id];
  const tramoIdx = 3 + id; // 4, 5, 6
  rutaActivaId = id;
  rutaActivoPaso = pasoInicial;
  actualizarProgreso(tramoIdx, pasoInicial);
  habilitarSiguiente(false);
  const lanzarPaso = () => {
    if (pasoInicial === 2) {
      renderNormaRuta(id);
    } else if (pasoInicial === 3) {
      lanzarCheckpoint(id);
    } else {
      renderPreguntaYRetro({
        secIdx: 3,
        config: ruta.caso,
        textoBotonAcierto: 'Ver norma aplicable →',
        permitirNormaAlFallar: true,
        onAcierto: () => renderNormaRuta(id),
        onVerNorma: () => renderNormaRuta(id)
      });
    }
  };
  if (pasoInicial > 1) {
    contenido.classList.remove('modo-ruta');
    lanzarPaso();
  } else {
    mostrarPortadaSeccion(3, `Ruta ${id}`, ruta.tituloCorto, lanzarPaso);
  }
}

function renderNormaRuta(id) {
  const ruta = RUTAS_DATA[id];
  rutaActivaId = id;
  rutaActivoPaso = 2;
  actualizarProgreso(3 + id, 2);
  fondoEscena.classList.remove('desenfocado');
  fondoEscena.innerHTML = '';

  if (id === 1) {
    const fotos = globalThis.__FOTOS || {};
    fondoEscena.innerHTML = `<img class="fondo-foto visible kb-s04" src="${fotos['m4-cielo-1'] || ''}" alt="Cielo azul con nubes">`;
    const revisadas = new Set();
    const ICO_PIN_CP = '<span class="cp-pin-anim" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z"/></svg></span>';
    const ICONOS_CRITERIO = [
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z"/></svg>',
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm40-88a40,40,0,1,1-40-40A40,40,0,0,1,168,128Z"/></svg>',
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M224,48H32A16,16,0,0,0,16,64V192a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48ZM104,168H48V112h56Zm104,0H120V112h88Z"/></svg>',
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/></svg>',
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M236.8,188.09,149.35,36.22a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z"/></svg>',
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.27,47,25.53a8,8,0,0,0,4.2,0c1-.26,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Z"/></svg>'
    ];

    contenido.innerHTML = `
      <div class="norma-pantalla-wrap">
        <div class="tarjetas-giratorias-grid">
          ${ruta.norma.tarjetas.map((t, idx) => `
            <div class="flip-card-buk" data-card="${idx}" role="button" tabindex="0" aria-label="Abrir criterios de ${t.titulo}">
              <div class="flip-card-inner">
                <div class="flip-face flip-front">
                  <div class="flip-front-ico">${ICONOS_RUTA[1]}</div>
                  <div>
                    <h3>${t.titulo}</h3>
                    <p>${t.subtitulo}</p>
                  </div>
                  <div class="flip-cta-wrap">
                    <span class="flip-cta-pill">Toca para ver criterios ↻</span>
                    ${idx === 0 ? MANO_SVG.replace('class="mano-centro"', 'id="mano-inicial-r1" class="mano-centro"') : ''}
                  </div>
                </div>
                <div class="flip-face flip-back"></div>
              </div>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;justify-content:center;">
          <div class="cp-btn-wrap">
            <button id="btn-ir-cp-r1" class="btn-checkpoint-m4" type="button" disabled>
              ${ICO_PIN_CP}
              <span>Ir al Checkpoint Ruta 1 →</span>
            </button>
            ${MANO_SVG}
          </div>
        </div>
      </div>`;

    const btnCp = document.getElementById('btn-ir-cp-r1');
    const manoInicialR1 = document.getElementById('mano-inicial-r1');
    let animandoTarjeta = false;

    contenido.querySelectorAll('.flip-card-buk').forEach((card) => {
      const abrir = () => {
        if (animandoTarjeta) return;
        animandoTarjeta = true;
        manoInicialR1?.remove();
        const idx = Number(card.dataset.card);
        const t = ruta.norma.tarjetas[idx];
        card.classList.add('inflando');
        audio.reproducirEfecto('efecto-pop');

        // 1. Voltear tarjeta azul -> muestra cara blanca del mismo tamaño
        setTimeout(() => {
          card.classList.remove('inflando');
          card.classList.add('volteada');
        }, 120);

        // 2. Medir posición exacta de la cara blanca y expandir sin scroll
        setTimeout(() => {
          const contRect = contenido.getBoundingClientRect();
          const cardRect = card.getBoundingClientRect();
          const escalaX = contRect.width / contenido.offsetWidth || 1;
          const escalaY = contRect.height / contenido.offsetHeight || 1;
          const initLeft = (cardRect.left - contRect.left) / escalaX;
          const initTop = (cardRect.top - contRect.top) / escalaY;
          const initW = cardRect.width / escalaX;
          const initH = cardRect.height / escalaY;

          const host = document.createElement('div');
          host.className = 'r1-flip-expand-host';
          host.innerHTML = `
            <div class="r1-flip-panel" style="left:${initLeft}px;top:${initTop}px;width:${initW}px;height:${initH}px;" role="dialog" aria-modal="true" aria-label="${t.titulo}">
              <div class="r1-panel-body">
                <div>
                  <h3 class="norma-modal-titulo">${t.titulo} · ${t.subtitulo}</h3>
                </div>
                <div class="norma-modal-lista">
                  ${t.puntos.map((pt, i) => `
                    <div class="norma-modal-item" style="animation:none;opacity:0;">
                      <span class="norma-modal-ico">${ICONOS_CRITERIO[i % ICONOS_CRITERIO.length]}</span>
                      <span>${pt}</span>
                    </div>
                  `).join('')}
                </div>
                <div class="norma-modal-cerrar-wrap" id="norma-cerrar-wrap-r1">
                  <button id="btn-cerrar-norma-r1" class="btn-checkpoint-m4" type="button">Cerrar</button>
                </div>
              </div>
            </div>`;
          contenido.appendChild(host);

          const panel = host.querySelector('.r1-flip-panel');
          const cerrarWrap = document.getElementById('norma-cerrar-wrap-r1');
          const items = [...panel.querySelectorAll('.norma-modal-item')];

          requestAnimationFrame(() => {
            host.classList.add('oscuro');
            panel.classList.add('expandido');
            audio.reproducirEfecto('efecto-whoosh');
          });

          // 3. Al terminar de crecer, animar título, líneas con íconos y al final botón Cerrar
          setTimeout(() => {
            panel.classList.add('contenido-visible');
            items.forEach((it, i) => {
              it.style.animation = `entrarLineaModal 0.4s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.12}s forwards`;
            });
            const tCerrar = ((items.length - 1) * 120 + 380) / velocidades[idxVel];
            setTimeout(() => {
              cerrarWrap?.classList.add('visible');
            }, tCerrar);
          }, 460);

          // 4. Al hacer clic en Cerrar: ocultar contenido -> reducir a cara blanca -> voltear a cara azul
          document.getElementById('btn-cerrar-norma-r1').addEventListener('click', () => {
            audio.reproducirNotaMenu(0);
            panel.classList.remove('contenido-visible');
            cerrarWrap?.classList.remove('visible');

            setTimeout(() => {
              host.classList.remove('oscuro');
              panel.classList.remove('expandido');
            }, 200);

            setTimeout(() => {
              host.remove();
              card.classList.remove('volteada');
              audio.reproducirEfecto('efecto-flip');
              revisadas.add(String(idx));
              card.classList.add('revisada');
              const pill = card.querySelector('.flip-cta-pill');
              if (pill) pill.textContent = '✓ Criterios revisados';
              if (revisadas.size === 2) {
                btnCp.disabled = false;
                audio.reproducirEfecto('efecto-siguiente');
              }
              setTimeout(() => { animandoTarjeta = false; }, 520);
            }, 680);
          });
        }, 560);
      };
      card.addEventListener('click', abrir);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
    });

    btnCp.addEventListener('click', () => lanzarCheckpoint(1));
  } else if (id === 2) {
    contenido.classList.add('modo-ruta');
    fondoEscena.innerHTML = '';

    const estacionesHechas = new Set();
    let estAbierta = null;
    let yaAnimadoR2 = false;
    let primeraInteraccionR2 = false;

    const ICO_ANDAMIO2 = '<svg viewBox="0 0 512 512" fill="currentColor"><path d="m497 482h-26.37v-467c0-8.28-6.71-15-15-15-8.28 0-15 6.72-15 15v28.24l-84.815 75.625-84.815-75.625v-28.24c0-8.28-6.72-15-15-15s-15 6.72-15 15v28.24l-84.815 75.625-84.815-75.625v-28.24c0-8.28-6.72-15-15-15-8.29 0-15 6.72-15 15v467h-26.37c-8.229 0-15 6.771-15 15s6.771 15 15 15h82.73c8.229 0 15-6.771 15-15s-6.771-15-15-15h-26.36v-45.46l84.815-60.68 84.815 60.68v45.46h-26.37c-8.229 0-15 6.771-15 15s6.771 15 15 15h82.74c8.229 0 15-6.771 15-15s-6.771-15-15-15h-26.37v-45.46l84.815-60.68 84.815 60.68v45.46h-26.36c-8.229 0-15 6.771-15 15s6.771 15 15 15h82.73c8.229 0 15-6.771 15-15s-6.771-15-15-15zm-56.37-398.57v111.06l-62.278-55.53zm-24.36 129.53h-120.91l60.455-53.905zm-82.992-74-62.278 55.53v-111.06zm107.352 104v28.04h-369.26v-28.04zm-31.75 58.04-53.065 37.967-53.065-37.967zm-199.63 0-53.065 37.967-53.065-37.967zm-113.52-88.04 60.455-53.905 60.455 53.905zm145.27-129.53v111.06l-62.278-55.53zm-107.352 55.53-62.278 55.53v-111.06zm-62.278 260.69v-84.47l59.032 42.234zm110.598-42.236 59.032-42.234v84.47zm89.032 42.236v-84.47l59.032 42.234zm110.598-42.236 59.032-42.234v84.47z"/></svg>';
    const ICO_ETIQUETA = '<svg viewBox="0 0 431.537 431.537" fill="currentColor"><path d="M419.5,207.586L220.6,8.686c-6.1-6.7-12.2-9.2-18.4-8.6h-158.5c-12.2,0-22.6,4.9-30.6,12.9l0,0c-8,8-12.9,19-12.9,30.6v158.5c0,6.1,2.4,12.2,8.6,18.4l198.9,198.899c15.9,15.9,42.199,16.5,58.1,0l76.5-76.5l76.5-76.5C435.398,249.786,435.398,223.486,419.5,207.586z M130,129.886c-17.7,17.7-46.5,17.7-64.3,0c-17.8-17.7-17.7-46.5,0-64.3c17.7-17.8,46.5-17.7,64.3,0C147.799,83.286,147.799,112.086,130,129.886z"/></svg>';
    const ICO_SUSPENDIDO = '<svg viewBox="56 56 400 364" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><line x1="78" y1="68" x2="78" y2="128"/><line x1="106" y1="68" x2="106" y2="128"/><circle cx="92" cy="152" r="24" stroke-width="20"/><line x1="92" y1="176" x2="92" y2="338" stroke-width="20"/><line x1="406" y1="68" x2="406" y2="128"/><line x1="434" y1="68" x2="434" y2="128"/><circle cx="420" cy="152" r="24" stroke-width="20"/><line x1="420" y1="176" x2="420" y2="338" stroke-width="20"/><rect x="112" y="196" width="288" height="142" stroke-width="20"/><line x1="112" y1="267" x2="400" y2="267" stroke-width="18"/><line x1="208" y1="196" x2="208" y2="338" stroke-width="18"/><line x1="304" y1="196" x2="304" y2="338" stroke-width="18"/><rect x="78" y="338" width="356" height="58" stroke-width="20"/><path d="M104 396l26-58M146 396l26-58M188 396l26-58M230 396l26-58M272 396l26-58M314 396l26-58M356 396l26-58M398 396l26-58" stroke-width="14"/></svg>';
    const ICO_CHECK_SQUARE = '<svg class="r2-check-ico" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM181.66,109.66l-64,64a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32L112,156.69l58.34-58.35a8,8,0,0,1,11.32,11.32Z"/></svg>';
    const ICO_LUPA_PLUS = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M229.66,218.34,179.6,168.28a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Zm112,0a8,8,0,0,1-8,8H120v24a8,8,0,0,1-16,0V120H80a8,8,0,0,1,0-16h24V80a8,8,0,0,1,16,0v24h24A8,8,0,0,1,152,112Z"/></svg>';
    const ICO_PIN_CP = '<span class="cp-pin-anim" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z"/></svg></span>';

    const ESTACIONES_R2 = [
      { id: 0, titulo: 'Andamios<br>tipo torre', aria: 'Andamios tipo torre', sub: '(Reglas clave)', ico: ICO_ANDAMIO2 },
      { id: 1, titulo: 'Tarjetas de<br>autorización', aria: 'Tarjetas de autorización', sub: '(Control visual)', ico: ICO_ETIQUETA },
      { id: 2, titulo: 'Andamios<br>suspendidos', aria: 'Andamios suspendidos', sub: '(Criterios innegociables)', ico: ICO_SUSPENDIDO }
    ];

    // Estado Estación 1 (4 puntos con lupa)
    const puntosE1 = [
      { n: 1, x: '50%', y: '91%', titulo: 'Superficie y nivelación', texto: 'Superficie y nivelación: ensamble sobre planos firmes usando únicamente bases niveladoras del fabricante (prohibido usar tabiques o polines).' },
      { n: 2, x: '14%', y: '52%', titulo: 'Relación de estabilidad', texto: 'Relación de estabilidad: la altura no debe superar 4 veces la medida del lado menor de la base (relación 1:4).' },
      { n: 3, x: '50%', y: '20%', titulo: 'Protección en plataforma', texto: 'Protección en plataforma: barandal perimetral de 90 cm, baranda intermedia y rodapiés de al menos 15 cm al ras del piso.' },
      { n: 4, x: '78%', y: '52%', titulo: 'Acceso seguro', texto: 'Acceso seguro: escalera interna integrada de al menos 40 cm de ancho con descansos a máximo 6 m.' }
    ];
    const vistosE1 = new Set();
    let puntoE1 = null;
    let manoLupaOculta = false;

    // Estado Estación 2 (Tarjetas Verde/Roja)
    const vistosE2 = new Set();

    // Estado Estación 3 (Suspendidos)
    let inclActual = 10;
    let proboIncl = false;
    let manoE3Oculta = false;

    const ICO_ALERTA = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M236.8,188.09,149.35,36.22a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z"/></svg>';
    const ICO_CASCO = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M232,160h-8V136A96.15,96.15,0,0,0,152,43.09V40a16,16,0,0,0-16-16H120a16,16,0,0,0-16,16v3.09A96.15,96.15,0,0,0,32,136v24H24a8,8,0,0,0,0,16H74.06l16.71,41.76A24,24,0,0,0,113.05,232h29.9a24,24,0,0,0,22.28-14.24L181.94,176H232a8,8,0,0,0,0-16ZM120,40h16v64H120Zm30.37,171.81A8,8,0,0,1,142.95,216h-29.9a8,8,0,0,1-7.42-4.75L91.32,176h73.36Z"/></svg>';
    const ICO_CALZADO = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,144H155.31L128,116.69V48a16,16,0,0,0-16-16H56A16,16,0,0,0,40,48V184a24,24,0,0,0,24,24H216a24,24,0,0,0,24-24V168A24,24,0,0,0,216,144Zm8,40a8,8,0,0,1-8,8H64a8,8,0,0,1-8-8V176H224Z"/></svg>';

    const evaluarProgreso = () => {
      if (vistosE1.size === 4) estacionesHechas.add(0);
      if (vistosE2.size === 2) estacionesHechas.add(1);
      if (proboIncl) estacionesHechas.add(2);
    };

    const pintarPlataformasR2 = () => {
      evaluarProgreso();
      const todoHecho = estacionesHechas.size === 3;

      contenido.innerHTML = `
        <div class="r2-plataformas-escena ${yaAnimadoR2 ? 'sin-reanimar' : 'animar'}">
          <div class="r2-plat-header">
            <div class="r2-plat-titulo-pill">
              <span>Andamios torre y suspendidos · Explora las 3 estaciones</span>
            </div>
            <div class="cp-btn-wrap">
              <button id="btn-ir-cp-r2" class="btn-checkpoint-m4" type="button" ${todoHecho ? '' : 'disabled'}>
                ${ICO_PIN_CP}
                <span>Ir al Checkpoint Ruta 2 →</span>
              </button>
              ${MANO_SVG}
            </div>
          </div>

          <div class="r2-plat-grid">
            ${ESTACIONES_R2.map((est, idx) => {
              const hecha = estacionesHechas.has(idx);
              return `
                <div class="r2-estacion-col r2-estacion-col-${idx} ${hecha ? 'revisada' : ''}">
                  <div class="r2-plat-conjunto" data-open-est="${idx}" role="button" tabindex="0" aria-label="${est.aria} ${est.sub}">
                    <div class="r2-plat-rombo"></div>
                    <div class="r2-plat-ico">${est.ico}</div>
                    ${idx === 0 && !primeraInteraccionR2 ? MANO_SVG : ''}
                  </div>
                  <div class="r2-plat-btn-wrap">
                    <button class="r2-plat-btn ${hecha ? 'revisada' : ''}" data-open-est="${idx}" type="button">
                      <span class="r2-plat-btn-tit">
                        ${hecha ? ICO_CHECK_SQUARE : ''}
                        <span class="r2-plat-btn-tit-txt">${est.titulo}</span>
                      </span>
                      <span class="r2-plat-btn-sub">${est.sub}</span>
                    </button>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>`;

      yaAnimadoR2 = true;

      contenido.querySelectorAll('[data-open-est]').forEach((el) => {
        const abrirEst = () => {
          primeraInteraccionR2 = true;
          estAbierta = Number(el.dataset.openEst);
          audio.reproducirEfecto('efecto-whoosh');
          abrirModalEstacionR2();
        };
        el.addEventListener('click', abrirEst);
        if (el.getAttribute('role') === 'button') {
          el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirEst(); }
          });
        }
      });

      document.getElementById('btn-ir-cp-r2')?.addEventListener('click', () => lanzarCheckpoint(2));
    };

    const abrirModalEstacionR2 = () => {
      document.getElementById('r2-modal-host')?.remove();
      evaluarProgreso();

      const host = document.createElement('div');
      host.id = 'r2-modal-host';
      host.className = 'r2-modal-host';

      let tituloModal = '';
      if (estAbierta === 0) tituloModal = 'Andamios tipo torre · Reglas clave';
      else if (estAbierta === 1) tituloModal = 'Tarjetas de autorización · Control visual';
      else tituloModal = 'Andamios suspendidos <span class="r2-tit-regular">(Criterios innegociables)</span>';

      host.innerHTML = `
        <div class="r2-modal-card ${estAbierta === 1 ? 'r2-modal-e2' : estAbierta === 2 ? 'r2-modal-e3' : ''}" role="dialog" aria-modal="true" aria-label="${estAbierta === 2 ? 'Andamios suspendidos (Criterios innegociables)' : tituloModal}">
          <div class="r2-modal-top">
            <h3>${tituloModal}</h3>
            ${estAbierta === 0 ? '<span id="r2-modal-prog-pill" class="r2-modal-prog-pill"></span>' : ''}
          </div>
          <div id="r2-modal-body" class="r2-modal-body"></div>
          ${estAbierta === 0 || estAbierta === 2 ? '' : `
            <div class="r2-modal-footer">
              <button id="btn-cerrar-modal-r2" class="btn-checkpoint-m4" type="button">Cerrar</button>
            </div>`}
        </div>`;

      contenido.appendChild(host);

      const progPill = document.getElementById('r2-modal-prog-pill');
      const modalBody = document.getElementById('r2-modal-body');

      const actualizarEstadoModal = () => {
        evaluarProgreso();
        let listoCerrar = false;
        let progTexto = '';
        if (estAbierta === 0) {
          listoCerrar = vistosE1.size === 4;
          progTexto = `${vistosE1.size} de 4 puntos explorados`;
        } else if (estAbierta === 1) {
          listoCerrar = true;
        } else {
          listoCerrar = proboIncl;
        }
        if (progPill) {
          progPill.textContent = progTexto;
          progPill.classList.toggle('completo', listoCerrar);
        }
        const btnCerrar = document.getElementById('btn-cerrar-modal-r2');
        if (btnCerrar) btnCerrar.disabled = !listoCerrar;
      };

      if (estAbierta === 0) {
        const ptInit = puntoE1 !== null ? puntosE1[puntoE1] : null;
        modalBody.innerHTML = `
          <div class="r2-m1-grid">
            <div class="r2-m1-lienzo">
              ${ICO_ANDAMIO2}
              ${puntosE1.map((p, i) => `
                <button class="r2-lupa-btn ${i === puntoE1 ? 'activo' : ''} ${vistosE1.has(i) ? 'visto' : ''}" style="left:${p.x};top:${p.y};" data-pt="${i}" type="button" aria-label="${p.titulo}">
                  <span class="r2-lupa-onda" aria-hidden="true"></span>
                  ${ICO_LUPA_PLUS}
                </button>
                ${i === 0 && !manoLupaOculta ? `<div id="r2-lupa-mano" class="r2-lupa-mano" style="left:${p.x};top:${p.y};">${MANO_SVG}</div>` : ''}
              `).join('')}
            </div>
            <div class="r2-m1-detalle">
              <h4 id="r2-m1-tit">${ptInit ? ptInit.titulo : 'Selecciona una lupa'}</h4>
              <p id="r2-m1-txt">${ptInit ? ptInit.texto : 'Haz clic en cada uno de los 4 puntos con lupa sobre el andamio para revisar las reglas clave de la NOM-009.'}</p>
              <div class="r2-m1-cerrar-wrap">
                <button id="btn-cerrar-modal-r2" class="btn-checkpoint-m4" type="button" disabled>Cerrar</button>
              </div>
            </div>
          </div>`;

        const lupas = modalBody.querySelectorAll('[data-pt]');
        const titEl = document.getElementById('r2-m1-tit');
        const txtEl = document.getElementById('r2-m1-txt');

        lupas.forEach((b) => {
          b.addEventListener('click', () => {
            manoLupaOculta = true;
            document.getElementById('r2-lupa-mano')?.remove();
            puntoE1 = Number(b.dataset.pt);
            const antes = vistosE1.size;
            vistosE1.add(puntoE1);
            audio.reproducirEfecto('efecto-pop');

            lupas.forEach((l) => {
              const li = Number(l.dataset.pt);
              l.classList.toggle('activo', li === puntoE1);
              l.classList.toggle('visto', vistosE1.has(li));
            });

            const pt = puntosE1[puntoE1];
            titEl.textContent = pt.titulo;
            txtEl.textContent = pt.texto;
            actualizarEstadoModal();

            if (antes < 4 && vistosE1.size === 4) {
              setTimeout(() => audio.reproducirEfecto('efecto-siguiente'), 180);
            }
          });
        });
      } else if (estAbierta === 1) {
        vistosE2.add('v');
        vistosE2.add('r');
        modalBody.innerHTML = `
          <div class="r2-e2-wrap">
            <div class="r2-tarjetas-grid">
              <div class="r2-etiqueta-fisica verde r2-e2-card r2-e2-verde">
                <span class="r2-ojal" aria-hidden="true"></span>
                <h3>Tarjeta verde (Autorizado)</h3>
                <p>Colocada en un lugar visible del acceso cuando la estructura está completa, nivelada e inspeccionada.</p>
              </div>
              <div class="r2-etiqueta-fisica roja r2-e2-card r2-e2-roja">
                <span class="r2-ojal" aria-hidden="true"></span>
                <h3>Tarjeta roja (Prohibido)</h3>
                <p>Colocada durante el armado/desarmado o cuando el andamio presenta fallas o falta de componentes.</p>
              </div>
            </div>
            <div class="r2-e2-dato-control">
              <span class="r2-e2-dato-ico">${ICO_ALERTA}</span>
              <span><strong>Dato de control:</strong> la tarjeta debe incluir la fecha de revisión y el nombre de quien la liberó.</span>
            </div>
          </div>`;
      } else {
        const esPelInit = inclActual > 20;
        modalBody.innerHTML = `
          <div class="r2-e3-nuevo-grid">
            <div class="r2-e3-box r2-e3-inclin-box">
              <h4>1. Límite de inclinación (Máx. 20% / 11°)</h4>
              <div class="r2-inclinometro-vis">
                <div id="r2-e3-susp-vis" class="r2-susp-ico-vis ${esPelInit ? 'peligro' : ''}" style="transform:rotate(${esPelInit ? -14 : -5}deg);">
                  ${ICO_SUSPENDIDO}
                </div>
                <span id="r2-e3-incl-txt" class="r2-e3-incl-txt ${esPelInit ? 'peligro' : ''}">
                  ${esPelInit ? '25% · EXCEDE LÍMITE NORMATIVO (Detener)' : '10% · Dentro del rango seguro (≤ 20%)'}
                </span>
              </div>
              <div class="r2-e3-btns">
                <button class="r2-toggle-btn ${!esPelInit ? 'activo-ok' : ''}" data-incl="10" type="button">Probar 10% (Seguro)</button>
                <div class="r2-e3-btn-mano-wrap">
                  <button class="r2-toggle-btn ${esPelInit ? 'activo-err' : ''}" data-incl="25" type="button">Probar 25% (Excede)</button>
                  ${!manoE3Oculta ? `<div id="r2-e3-mano">${MANO_SVG}</div>` : ''}
                </div>
              </div>
            </div>

            <div class="r2-e3-col-der">
              <div class="r2-e3-box r2-e3-contra-box">
                <div class="r2-e3-contra-izq">
                  <h4>Contrapesos sólidos</h4>
                  <p class="r2-e3-contra-txt">Se calculan con un factor de seguridad de 4 mediante la fórmula <strong>(Se prohíbe el uso de agua o materiales granulados.)</strong></p>
                </div>
                <div class="r2-e3-formula" aria-label="W igual a B por C por 4 entre A">
                  <span class="r2-f-izq">W =</span>
                  <span class="r2-f-frac">
                    <span class="r2-f-num">B &times; C &times; 4</span>
                    <span class="r2-f-den">A</span>
                  </span>
                </div>
              </div>

              <div class="r2-e3-epp-bloque">
                <div class="r2-e3-epp-top">
                  <h4>EPP obligatorio</h4>
                  <div class="r2-e3-epp-icos" aria-hidden="true">
                    <span class="r2-e3-epp-ico">${ICO_CASCO}</span>
                    <span class="r2-e3-epp-ico">${ICO_CALZADO}</span>
                    <span class="r2-e3-epp-ico">${ICONOS_RUTA[3]}</span>
                  </div>
                </div>
                <p class="r2-e3-epp-desc">Casco con barboquejo, calzado antiderrapante y arnés de cuerpo completo conectado al punto de anclaje de la plataforma o línea independiente.</p>
                <div class="r2-e3-epp-footer">
                  <button id="btn-cerrar-modal-r2" class="btn-checkpoint-m4" type="button" ${proboIncl ? '' : 'disabled'}>Cerrar</button>
                </div>
              </div>
            </div>
          </div>`;

        const suspVis = document.getElementById('r2-e3-susp-vis');
        const inclTxt = document.getElementById('r2-e3-incl-txt');
        const inclBtns = modalBody.querySelectorAll('[data-incl]');

        inclBtns.forEach((b) => {
          b.addEventListener('click', () => {
            manoE3Oculta = true;
            document.getElementById('r2-e3-mano')?.remove();
            inclActual = Number(b.dataset.incl);
            const esPel = inclActual > 20;
            const estabaListo = proboIncl;
            proboIncl = true;
            audio.reproducirEfecto('efecto-pop');

            suspVis.style.transform = `rotate(${esPel ? -14 : -5}deg)`;
            suspVis.classList.toggle('peligro', esPel);
            inclTxt.classList.toggle('peligro', esPel);
            inclTxt.textContent = esPel
              ? '25% · EXCEDE LÍMITE NORMATIVO (Detener)'
              : '10% · Dentro del rango seguro (≤ 20%)';

            inclBtns.forEach((btn) => {
              const val = Number(btn.dataset.incl);
              btn.classList.toggle('activo-ok', !esPel && val === 10);
              btn.classList.toggle('activo-err', esPel && val === 25);
            });

            actualizarEstadoModal();
            if (!estabaListo && proboIncl) {
              setTimeout(() => audio.reproducirEfecto('efecto-siguiente'), 180);
            }
          });
        });
      }

      actualizarEstadoModal();

      document.getElementById('btn-cerrar-modal-r2')?.addEventListener('click', () => {
        audio.reproducirNotaMenu(0);
        host.remove();
        estAbierta = null;
        pintarPlataformasR2();
        if (estacionesHechas.size === 3) {
          audio.reproducirEfecto('efecto-siguiente');
        }
      });
    };

    pintarPlataformasR2();
  } else {
    contenido.classList.add('modo-ruta');
    const revisados = new Set();
    let yaAnimadoR3 = false;
    let manoCarruselVista = false;
    const ICO_PIN_CP = '<span class="cp-pin-anim" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z"/></svg></span>';
    const ICONOS_BLOQUE_R3 = [
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M240,184h-8V57.9l9.67,2.08a8,8,0,1,0,3.35-15.64L26,9.24A8,8,0,0,0,22.66,24.88L32,26.89V184H24a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM48,30.33,216,54.47V184H192V120a8,8,0,0,0-8-8H80a8,8,0,0,0-8,8v64H48ZM176,128v24H88V128ZM88,168h88v16H88Z"/></svg>',
      '<svg viewBox="0 0 520 520" fill="currentColor"><path d="m504.793 281.513-60.605 11.777-3.108-14.722a7.447 7.447 0 0 1 5.888-8.833c47.852-8.674 46.78-8.506 47.6-8.506a7.314 7.314 0 0 1 7.116 5.889z"/><path d="m510.272 307.113-60.523 11.777-3.108-14.395 60.523-11.777z"/><path d="m509.945 341.873-46.21 8.342a7.262 7.262 0 0 1 -8.506-5.725l-3.108-14.39 60.605-11.777 3.108 14.721a7.45 7.45 0 0 1 -5.889 8.829z"/><path d="m449.5 485.411-86.287 27.154a73.065 73.065 0 0 1 -22.242 3.435 73.914 73.914 0 0 1 -73.365-80.725l.655-6.707c6.22 3.456 13.7 3.85 21.673 0l-.817 8.752a52.209 52.209 0 0 0 67.639 54.634l86.286-27.154a63.493 63.493 0 0 0 43.266-73.854l-6.706-31.98 21.265-3.844 6.625 31.407a85.08 85.08 0 0 1 -57.992 98.882z"/><path d="m479.356 252.233-21.265 3.843-10.632-50.79a42.426 42.426 0 0 0 -14.313-23.719l-49.727-41.548a42.537 42.537 0 0 0 -26.991-9.733 41.911 41.911 0 0 0 -42.039 38.277l-23.064 245.283c-7.546 6.451-15.331 8.855-21.756 1.227l23.231-248.473a63.842 63.842 0 0 1 104.444-43.1l49.727 41.466a63.783 63.783 0 0 1 21.592 35.987z"/><path d="m73.032 250.27c-93.234 16.9 1.535-.276-46.211 8.342a7.305 7.305 0 0 1 -8.506-5.725l-3.108-14.4 60.605-11.777 3.108 14.721a7.448 7.448 0 0 1 -5.888 8.839z"/><path d="m73.359 215.51-60.523 11.777-3.108-14.395 60.523-11.777z"/><path d="m67.879 189.91-60.6 11.777-3.113-14.721a7.447 7.447 0 0 1 5.889-8.834l46.21-8.342a7.3 7.3 0 0 1 8.506 5.725z"/><path d="m252.394 84.73-.655 6.707c-6.228-3.46-13.708-3.846-21.673 0l.817-8.752a52.209 52.209 0 0 0 -67.639-54.634l-86.286 27.149a63.5 63.5 0 0 0 -43.266 73.855l6.708 31.983-21.265 3.845-6.625-31.407a85.08 85.08 0 0 1 57.99-98.882l86.283-27.154a73.834 73.834 0 0 1 95.611 77.29z"/><path d="m250.431 104.932-23.231 248.473a63.842 63.842 0 0 1 -104.444 43.1l-49.724-41.464a63.782 63.782 0 0 1 -21.592-35.988l-10.8-51.281 21.265-3.844 10.632 50.791a42.423 42.423 0 0 0 14.313 23.718l49.727 41.549a42.537 42.537 0 0 0 26.991 9.733 41.912 41.912 0 0 0 42.039-38.277l23.064-245.283c7.55-6.451 15.335-8.859 21.76-1.227z"/></svg>',
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M216,56H176V48a24,24,0,0,0-24-24H104A24,24,0,0,0,80,48v8H40A24,24,0,0,0,16,80V200a24,24,0,0,0,24,24H216a24,24,0,0,0,24-24V80A24,24,0,0,0,216,56ZM96,48a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm64,104H136v24a8,8,0,0,1-16,0V152H96a8,8,0,0,1,0-16h24V112a8,8,0,0,1,16,0v24h24a8,8,0,0,1,0,16Z"/></svg>'
    ];
    const ICONOS_CRITERIO_R3 = [
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/></svg>',
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M236.8,188.09,149.35,36.22a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z"/></svg>',
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.27,47,25.53a8,8,0,0,0,4.2,0c1-.26,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Z"/></svg>',
      '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm40-88a40,40,0,1,1-40-40A40,40,0,0,1,168,128Z"/></svg>'
    ];

    const pintarBloques = () => {
      contenido.innerHTML = `
        <div class="r3-diag03-escena">
          <div class="r3-rombo-deco-1" aria-hidden="true"></div>
          <div class="r3-rombo-deco-2" aria-hidden="true"></div>
          <div class="r3-diag03-header">
            <div class="cp-btn-wrap">
              <button id="btn-ir-cp-r3" class="btn-checkpoint-m4 btn-checkpoint-r3-durazno" type="button" ${revisados.size < 3 ? 'disabled' : ''}>
                ${ICO_PIN_CP}
                <span>Ir al Checkpoint Ruta 3 →</span>
              </button>
              ${MANO_SVG}
            </div>
          </div>
          <div class="r3-diag03-grid">
            ${ruta.norma.bloques.map((b, idx) => `
              <button class="r3-card-diag03 ${revisados.has(b.id) ? 'revisado' : ''} ${yaAnimadoR3 ? 'sin-anim' : ''}" data-b="${idx}" type="button">
                <div class="r3-card-rombo-num">
                  <div class="r3-card-rombo-base"></div>
                  <div class="r3-card-rombo-top"></div>
                  <div class="r3-card-rombo-txt">${idx + 1}</div>
                </div>
                <div class="r3-card-ico-central">${ICONOS_BLOQUE_R3[idx]}</div>
                <h3 class="r3-card-tit">${b.titulo}</h3>
                <span class="r3-card-pill">${revisados.has(b.id) ? '✓ Revisado' : 'Abrir bloque →'}</span>
              </button>
            `).join('')}
          </div>
        </div>`;

      contenido.querySelectorAll('.r3-card-diag03').forEach((btn) => {
        btn.addEventListener('click', () => {
          const b = ruta.norma.bloques[Number(btn.dataset.b)];
          audio.reproducirEfecto('efecto-whoosh');

          let itemIdx = 0;
          const exploradosItem = new Set([0]);
          const ICO_PREV = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"/></svg>';
          const ICO_NEXT = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"/></svg>';

          const overlay = document.createElement('div');
          overlay.className = 'norma-modal-overlay';
          const total = b.puntos.length;

          overlay.innerHTML = `
            <div class="norma-modal-card r3-carrusel-card" role="dialog" aria-modal="true" aria-label="${b.titulo}">
              <div>
                <h3 class="norma-modal-titulo">${b.titulo}</h3>
              </div>
              <div class="r3-carrusel-stage">
                <div class="r3-carrusel-nav-wrap">
                  <button id="r3-car-prev" class="r3-carrusel-nav-btn" type="button" disabled aria-label="Anterior">${ICO_PREV}</button>
                </div>
                <div id="r3-car-slide" class="r3-carrusel-slide">
                  <div class="r3-carrusel-ico">${ICONOS_CRITERIO_R3[0]}</div>
                  <p class="r3-carrusel-texto">${b.puntos[0]}</p>
                </div>
                <div class="r3-carrusel-nav-wrap">
                  <button id="r3-car-next" class="r3-carrusel-nav-btn" type="button" ${total <= 1 ? 'disabled' : ''} aria-label="Siguiente">${ICO_NEXT}</button>
                  ${!manoCarruselVista && total > 1 ? MANO_SVG : ''}
                </div>
              </div>
              <div class="r3-carrusel-footer">
                <div class="r3-carrusel-cerrar-slot"></div>
                <div class="r3-carrusel-dots" role="tablist" aria-label="Ítems del bloque">
                  ${b.puntos.map((_, i) => `
                    <button class="r3-carrusel-dot ${i === 0 ? 'activo' : ''}" data-dot="${i}" type="button" aria-label="Ítem ${i + 1} de ${total}"></button>
                  `).join('')}
                </div>
                <div id="r3-cerrar-slot" class="r3-carrusel-cerrar-slot">
                  ${total <= 1 ? '<button id="btn-cerrar-bloque-r3" class="btn-checkpoint-m4" type="button">Cerrar</button>' : ''}
                </div>
              </div>
            </div>`;

          contenido.appendChild(overlay);

          const prevBtn = overlay.querySelector('#r3-car-prev');
          const nextBtn = overlay.querySelector('#r3-car-next');
          const slideEl = overlay.querySelector('#r3-car-slide');
          const dots = overlay.querySelectorAll('[data-dot]');
          const cerrarSlot = overlay.querySelector('#r3-cerrar-slot');

          const enlazarCerrar = () => {
            overlay.querySelector('#btn-cerrar-bloque-r3')?.addEventListener('click', () => {
              audio.reproducirNotaMenu(0);
              overlay.remove();
              revisados.add(b.id);
              yaAnimadoR3 = true;
              pintarBloques();
            });
          };
          enlazarCerrar();

          const moverA = (nuevoIdx) => {
            if (nuevoIdx < 0 || nuevoIdx >= total || nuevoIdx === itemIdx) return;
            manoCarruselVista = true;
            overlay.querySelector('.r3-carrusel-nav-wrap .mano-centro')?.remove();

            itemIdx = nuevoIdx;
            const antes = exploradosItem.size;
            exploradosItem.add(itemIdx);
            audio.reproducirEfecto('efecto-whoosh');

            prevBtn.disabled = itemIdx === 0;
            nextBtn.disabled = itemIdx >= total - 1;
            dots.forEach((d, i) => d.classList.toggle('activo', i === itemIdx));

            // Re-animar únicamente el ícono y el texto del slide sin tocar la ventana principal
            slideEl.innerHTML = `
              <div class="r3-carrusel-ico">${ICONOS_CRITERIO_R3[itemIdx % ICONOS_CRITERIO_R3.length]}</div>
              <p class="r3-carrusel-texto">${b.puntos[itemIdx]}</p>`;

            if (antes < total && exploradosItem.size === total) {
              setTimeout(() => audio.reproducirEfecto('efecto-siguiente'), 220);
              if (!overlay.querySelector('#btn-cerrar-bloque-r3')) {
                cerrarSlot.innerHTML = '<button id="btn-cerrar-bloque-r3" class="btn-checkpoint-m4" type="button">Cerrar</button>';
                enlazarCerrar();
              }
            }
          };

          prevBtn?.addEventListener('click', () => moverA(itemIdx - 1));
          nextBtn?.addEventListener('click', () => moverA(itemIdx + 1));
          dots.forEach((d) => {
            d.addEventListener('click', () => moverA(Number(d.dataset.dot)));
          });
        });
      });

      document.getElementById('btn-ir-cp-r3')?.addEventListener('click', () => {
        contenido.classList.remove('modo-ruta');
        lanzarCheckpoint(3);
      });
    };

    pintarBloques();
  }
}

function lanzarCheckpoint(id) {
  const ruta = RUTAS_DATA[id];
  rutaActivaId = id;
  rutaActivoPaso = 3;
  actualizarProgreso(3 + id, 3);
  const umbralPregunta = id === 1 ? 0.66 : id === 2 ? 0.70 : 0.72;
  renderCheckpointEscena({
    secIdx: 3,
    config: ruta.checkpoint,
    umbralPregunta,
    textoBotonAcierto: id === 3 ? 'Finalizar Ruta 3 →' : `Completar Ruta ${id} →`,
    onAcierto: () => renderRutaCompletada(id)
  });
}

function renderCheckpointEscena({ secIdx, config, umbralPregunta, textoBotonAcierto, onAcierto }) {
  habilitarSiguiente(false);
  contenido.classList.add('modo-ruta');
  const fotos = globalThis.__FOTOS || {};
  const ICO_MAP_PIN_AREA = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M128,16a56,56,0,0,0-8,111.42V176a8,8,0,0,0,16,0V127.42A56,56,0,0,0,128,16Zm0,96a40,40,0,1,1,40-40A40,40,0,0,1,128,112Zm80,68c0,24.75-38.58,40-80,40s-80-15.25-80-40c0-17.24,18.43-30.2,46.46-36.22a8,8,0,0,1,3.36,15.64C76.7,164.08,64,173.47,64,180c0,10.85,26.64,24,64,24s64-13.15,64-24c0-6.53-12.7-15.92-33.82-20.58a8,8,0,0,1,3.36-15.64C189.57,149.8,208,162.76,208,180Z"/></svg>';
  const ICO_ERROR_BOLD = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M168.49,104.49,145,128l23.52,23.51a12,12,0,0,1-17,17L128,145l-23.51,23.52a12,12,0,0,1-17-17L111,128,87.51,104.49a12,12,0,0,1,17-17L128,111l23.51-23.52a12,12,0,0,1,17,17ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z"/></svg>';
  const ICO_EXITO_BOLD = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z"/></svg>';

  fondoEscena.classList.remove('desenfocado');
  fondoEscena.innerHTML = `
    <img class="fondo-foto visible kb-s04" src="${fotos[config.foto] || ''}" alt="${config.etiqueta}">
    <div class="fondo-velo" style="background:rgba(4, 4, 127, 0.34);"></div>`;

  contenido.innerHTML = `
    <div class="cp-escena-wrap">
      <div id="cp-header-pill" class="cp-header-pill">
        <div class="cp-pin-area-ico">
          <span class="cp-onda-base" aria-hidden="true"></span>
          ${ICO_MAP_PIN_AREA}
        </div>
        <div class="cp-header-textos">
          <span class="cp-etiqueta-txt">${config.etiqueta}</span>
          <div class="cp-pregunta-txt">${config.pregunta}</div>
        </div>
      </div>

      <div id="cp-opciones-host" class="cp-opciones-host">
        <div class="cp-opciones-3col">
          ${config.opciones.map((o, idx) => `
            <div class="cp-card-slot">
              <button class="cp-card-opcion" data-idx="${idx}" type="button">
                <span class="badge-num">${o.letra}</span>
                <span class="cp-card-opcion-txt">${o.texto}</span>
              </button>
              <span class="cp-card-linea-base" aria-hidden="true"></span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
    <div id="cp-backdrop" class="s04-backdrop"></div>
    <div id="cp-lista-azul" class="lista-azul-buk" aria-live="polite"></div>`;

  const pillEl = document.getElementById('cp-header-pill');
  const opHost = document.getElementById('cp-opciones-host');
  const backdrop = document.getElementById('cp-backdrop');
  const listaAzul = document.getElementById('cp-lista-azul');

  requestAnimationFrame(() => pillEl?.classList.add('visible'));

  reproducirNarracion(
    config.audio,
    config.narracion,
    () => {
      if (indicePantalla !== secIdx) return;
      pillEl?.classList.add('con-pregunta');
      opHost?.classList.add('visible');
      audio.reproducirEfecto('efecto-ui');
    },
    (p) => {
      if (indicePantalla !== secIdx) return;
      if (p >= umbralPregunta && !pillEl?.classList.contains('con-pregunta')) {
        pillEl?.classList.add('con-pregunta');
        audio.reproducirEfecto('efecto-ui');
      }
    }
  );

  opHost.querySelectorAll('.cp-card-opcion').forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      if (!btn.disabled) audio.reproducirEfecto('efecto-hover');
    });

    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      const op = config.opciones[idx];

      fondoEscena.classList.add('desenfocado');
      backdrop.classList.add('visible');
      audio.reproducirEfecto(op.correcta ? 'efecto-acierto' : 'efecto-alerta');
      setTimeout(() => audio.reproducirEfecto('efecto-whoosh'), 90);

      listaAzul.innerHTML = `
        <div class="lab-bloque-sup">
          <span class="lab-pill-estado ${op.correcta ? 'correcta' : 'incorrecta'}">
            ${op.correcta ? ICO_EXITO_BOLD : ICO_ERROR_BOLD}
            <span>${op.correcta ? 'Respuesta correcta' : 'Respuesta incorrecta'}</span>
          </span>
          <h3 class="lab-titulo">${op.correcta ? 'Procedimiento conforme a NOM-009-STPS-2011' : 'Revisa el criterio normativo'}</h3>
          <p id="cp-retro-texto" class="lab-texto">${op.retro}</p>
        </div>
        <div class="lab-bloque-inf">
          <div class="lab-linea-wrap"><div id="cp-linea-progreso" class="lab-linea-progreso"></div></div>
          <div class="lab-acciones">
            <button id="btn-cp-retro-accion" class="btn-lab-accion" type="button" disabled>
              ${op.correcta ? textoBotonAcierto : 'Intentar otra vez'}
            </button>
          </div>
        </div>`;

      requestAnimationFrame(() => listaAzul.classList.add('visible'));

      const btnAccion = document.getElementById('btn-cp-retro-accion');
      const lineaProg = document.getElementById('cp-linea-progreso');
      const retroTxtEl = document.getElementById('cp-retro-texto');

      revelarTextoSinAudio(
        retroTxtEl,
        op.retro,
        (p) => { if (lineaProg) lineaProg.style.width = `${Math.round(p * 100)}%`; },
        () => {
          if (lineaProg) lineaProg.style.width = '100%';
          btnAccion.disabled = false;
          audio.reproducirEfecto(op.correcta ? 'efecto-siguiente' : 'efecto-pop');
        }
      );

      btnAccion.addEventListener('click', () => {
        audio.detenerVoz();
        limpiarTimersSubtitulo();
        listaAzul.classList.remove('visible');
        backdrop.classList.remove('visible');
        fondoEscena.classList.remove('desenfocado');
        if (op.correcta) {
          contenido.classList.remove('modo-ruta');
          onAcierto();
        } else {
          btn.classList.add('opcion-incorrecta-usada');
          btn.disabled = true;
          audio.reproducirEfecto('efecto-pop');
        }
      });
    });
  });
}

function renderRutaCompletada(id) {
  const ruta = RUTAS_DATA[id];
  rutasCompletadas.add(id);
  ultimaRutaRecienCompletada = id;
  fondoEscena.classList.remove('desenfocado');
  fondoEscena.innerHTML = '';
  contenido.classList.add('modo-ruta');

  const todosListos = rutasCompletadas.size === 3;
  const textoBtn = todosListos ? 'Ir al Cierre del Módulo →' : 'Regresar a la central de equipos';
  const STAR_SVG = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M234.29,114.85l-45,38.83L203,211.75a16.4,16.4,0,0,1-24.5,17.82L128,198.49,77.47,229.57A16.4,16.4,0,0,1,53,211.75l13.76-58.07-45-38.83A16.46,16.46,0,0,1,31.08,86l59-4.76,22.76-55.08a16.36,16.36,0,0,1,30.27,0l22.75,55.08,59,4.76a16.46,16.46,0,0,1,9.37,28.86Z"/></svg>';
  const MEDAL_SVG = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,96A88,88,0,1,0,72,163.83V240a8,8,0,0,0,11.58,7.16L128,225l44.43,22.21A8.07,8.07,0,0,0,176,248a8,8,0,0,0,8-8V163.83A87.85,87.85,0,0,0,216,96ZM128,32A64,64,0,1,1,64,96,64.07,64.07,0,0,1,128,32Zm0,112A48,48,0,1,0,80,96,48.05,48.05,0,0,0,128,144Z"/></svg>';

  contenido.innerHTML = `
    <div class="win-ruta-escena">
      <div class="win-sunburst" aria-hidden="true"></div>
      <div class="win-header-pill">
        <div class="win-header-ico">${MEDAL_SVG}</div>
        <h2 class="win-titulo">${ruta.completada.titulo}</h2>
      </div>
      <div class="win-centro-grupo">
        <div class="win-medalla-stage">
          <div class="win-medalla-halo" aria-hidden="true"></div>
          <div class="win-estrella win-estrella-1">${STAR_SVG}</div>
          <div class="win-estrella win-estrella-2">${STAR_SVG}</div>
          <div class="win-estrella win-estrella-3">${STAR_SVG}</div>
          <div class="win-estrella win-estrella-4">${STAR_SVG}</div>
          <div class="win-medalla-disco">${ICONOS_RUTA[id]}</div>
        </div>
        <div class="win-cta-wrap">
          <button id="btn-volver-central" class="btn-win-ruta btn-win-ruta-${id}" type="button" disabled>${textoBtn}</button>
        </div>
      </div>
    </div>`;

  const btnVolver = document.getElementById('btn-volver-central');

  audio.reproducirEfecto('efecto-triunfo');

  if (ruta.completada.audio) {
    reproducirNarracion(
      ruta.completada.audio,
      ruta.completada.texto,
      () => {
        btnVolver.disabled = false;
        audio.reproducirEfecto('efecto-siguiente');
      }
    );
  } else {
    timersSubtitulo.push(setTimeout(() => {
      btnVolver.disabled = false;
      audio.reproducirEfecto('efecto-siguiente');
    }, 1400));
  }

  btnVolver.addEventListener('click', () => {
    audio.reproducirNotaMenu(0);
    if (todosListos) irAPantalla(7);
    else {
      actualizarProgreso(3);
      renderCentralEquipos();
    }
  });
}

// --- 4. CIERRE CON 3 INSIGNIAS DE RUTAS ---
function renderCierre() {
  scorm.aprobarCurso();
  habilitarSiguiente(false, false);
  fondoEscena.classList.remove('desenfocado');
  fondoEscena.innerHTML = '';
  contenido.classList.add('modo-ruta');

  const STAR_SVG = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M234.29,114.85l-45,38.83L203,211.75a16.4,16.4,0,0,1-24.5,17.82L128,198.49,77.47,229.57A16.4,16.4,0,0,1,53,211.75l13.76-58.07-45-38.83A16.46,16.46,0,0,1,31.08,86l59-4.76,22.76-55.08a16.36,16.36,0,0,1,30.27,0l22.75,55.08,59,4.76a16.46,16.46,0,0,1,9.37,28.86Z"/></svg>';
  const MEDAL_SVG = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,96A88,88,0,1,0,72,163.83V240a8,8,0,0,0,11.58,7.16L128,225l44.43,22.21A8.07,8.07,0,0,0,176,248a8,8,0,0,0,8-8V163.83A87.85,87.85,0,0,0,216,96ZM128,32A64,64,0,1,1,64,96,64.07,64.07,0,0,1,128,32Zm0,112A48,48,0,1,0,80,96,48.05,48.05,0,0,0,128,144Z"/></svg>';

  contenido.innerHTML = `
    <div class="win-ruta-escena cierre-win-escena">
      <div class="win-sunburst" aria-hidden="true"></div>
      <div class="win-header-pill cierre-header-pill">
        <div class="win-header-ico">${MEDAL_SVG}</div>
        <h2 class="win-titulo cierre-header-tit">¡Felicidades, has completado las 3 rutas<br>de la central de equipos!</h2>
      </div>

      <div class="cierre-medallas-stage">
        ${[1, 2, 3].map((id) => `
          <div id="cierre-slot-${id}" class="cierre-medalla-slot">
            <div class="cierre-medalla-inner">
              <div class="win-medalla-halo" aria-hidden="true"></div>
              <div class="win-estrella win-estrella-1">${STAR_SVG}</div>
              <div class="win-estrella win-estrella-2">${STAR_SVG}</div>
              <div class="win-estrella win-estrella-3">${STAR_SVG}</div>
              <div class="win-estrella win-estrella-4">${STAR_SVG}</div>
              <div class="win-medalla-disco cierre-medalla-disco">${ICONOS_RUTA[id]}</div>
              <span class="cierre-ruta-label">Ruta ${id}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>`;

  audio.reproducirEfecto('efecto-triunfo');

  reproducirNarracion(CIERRE_DATA.audio, CIERRE_DATA.narracion, () => {
    habilitarSiguiente(true, true);
  });

  timersSubtitulo.push(setTimeout(() => {
    document.getElementById('cierre-slot-1')?.classList.add('visible');
    audio.reproducirEfecto('efecto-pop');
  }, 320));

  timersSubtitulo.push(setTimeout(() => {
    document.getElementById('cierre-slot-2')?.classList.add('visible');
    audio.reproducirEfecto('efecto-pop');
  }, 1300));

  timersSubtitulo.push(setTimeout(() => {
    document.getElementById('cierre-slot-3')?.classList.add('visible');
    audio.reproducirEfecto('efecto-pop');
  }, 2280));
}

// --- EVENTOS GLOBALES DEL REPRODUCTOR ---
const portadaFoto1 = document.getElementById('portada-foto-1');
const portadaFoto2 = document.getElementById('portada-foto-2');
if (portadaFoto1 && globalThis.__FOTOS?.['m4-andamio-1']) portadaFoto1.src = globalThis.__FOTOS['m4-andamio-1'];
if (portadaFoto2 && globalThis.__FOTOS?.['m4-azotea-1']) portadaFoto2.src = globalThis.__FOTOS['m4-azotea-1'];

const overlayIniciarModulo = document.getElementById('overlay-iniciar-modulo');
const btnIniciarModulo = document.getElementById('btn-iniciar-modulo');
const btnIniciarModuloTexto = document.getElementById('btn-iniciar-modulo-texto');
const barraCargaModulo = document.getElementById('barra-carga-modulo');
const manoEmpezar = document.querySelector('.mano-empezar');

function desbloquearBotonIniciarModulo() {
  if (!btnIniciarModulo || !btnIniciarModulo.classList.contains('cargando')) return;
  barraCargaModulo?.classList.add('completa');
  setTimeout(() => {
    btnIniciarModulo.disabled = false;
    btnIniciarModulo.setAttribute('aria-busy', 'false');
    btnIniciarModulo.classList.remove('cargando');
    btnIniciarModulo.classList.add('desbloqueado-pop');
    if (btnIniciarModuloTexto) btnIniciarModuloTexto.textContent = 'Iniciar Módulo';
    barraCargaModulo?.classList.add('lista');
  }, 280);
}

if (document.readyState === 'complete') {
  desbloquearBotonIniciarModulo();
} else {
  window.addEventListener('load', desbloquearBotonIniciarModulo, { once: true });
  setTimeout(desbloquearBotonIniciarModulo, 2500);
}

btnIniciarModulo?.addEventListener('click', () => {
  if (btnIniciarModulo.disabled) return;
  overlayIniciarModulo?.classList.add('oculta');
  portada.classList.remove('esperando-inicio');
  manoEmpezar?.classList.remove('visible');
  audio.asegurarCtx();
  audio.reproducirNotaMenu(0);
  audio.reproducirStinger('m2_stinger_portada', 0.16);
  audio.reproducirVoz('NOM-009 M4 Slide 02', {
    onFin: () => manoEmpezar?.classList.add('visible')
  });
});

btnEmpezar.addEventListener('click', () => {
  overlayIniciarModulo?.classList.add('oculta');
  manoEmpezar?.classList.remove('visible');
  audio.asegurarCtx();
  audio.detenerVoz();
  audio.detenerStinger();
  audio.reproducirNotaMenu(0);
  audio.iniciarMusica();
  portada.classList.add('oculta');
  hud.classList.add('visible');
  cursoIniciado = true;
  const guardada = scorm.obtenerUbicacion();
  const m = guardada && guardada.match(/^sec_(\d+)$/);
  const inicio = m ? Math.min(7, Math.max(0, Number(m[1]))) : 0;
  irAPantalla(inicio);
});

btnAnterior.addEventListener('click', () => {
  audio.reproducirNotaMenu(6);
  if (indicePantalla > 0) irAPantalla(indicePantalla - 1);
});

btnSiguiente.addEventListener('click', () => {
  audio.reproducirNotaMenu(7);
  if (indicePantalla < 3) {
    irAPantalla(indicePantalla + 1);
  } else if (indicePantalla === 3) {
    irAPantalla(7);
  } else {
    scorm.aprobarCurso();
    scorm.finalizar();
    subtituloCaja.textContent = 'Curso completado y guardado. Ya puedes cerrar esta ventana.';
    subtituloCaja.classList.remove('oculto');
    try { window.close(); } catch {}
    try { window.top?.close(); } catch {}
    try { window.parent?.close(); } catch {}
  }
});

btnRepetir.addEventListener('click', () => {
  audio.reproducirNotaMenu(0);
  if (indicePantalla === 3 && rutaActivaId) {
    irAPantalla(3, { ruta: rutaActivaId, paso: rutaActivoPaso });
  } else {
    irAPantalla(indicePantalla);
  }
});

const PATH_PAUSA_ON = '<path d="M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z"/>';
const PATH_PLAY_SEGUIR = '<path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/>';

function setPausa(nuevoEstado, silencioso = false) {
  pausado = !!nuevoEstado;
  btnPausa.classList.toggle('activo', pausado);
  escenario.classList.toggle('curso-pausado', pausado);
  lblPausa.textContent = pausado ? 'Seguir' : 'Pausa';
  if (icoPausa) icoPausa.innerHTML = pausado ? PATH_PLAY_SEGUIR : PATH_PAUSA_ON;
  if (pausado) {
    audio.pausarTodo();
  } else {
    audio.reanudarTodo();
    if (!silencioso) audio.reproducirNotaMenu(1);
  }
}

btnPausa.addEventListener('click', () => {
  if (!pausado) audio.reproducirNotaMenu(1);
  setPausa(!pausado);
});

btnVelocidad.addEventListener('click', () => {
  audio.reproducirNotaMenu(2);
  idxVel = (idxVel + 1) % velocidades.length;
  audio.setVelocidad(velocidades[idxVel]);
  lblVelocidad.textContent = `${velocidades[idxVel]}×`;
});

btnSubtitulos.addEventListener('click', () => {
  audio.reproducirNotaMenu(3);
  subtitulosVisibles = !subtitulosVisibles;
  btnSubtitulos.classList.toggle('activo', subtitulosVisibles);
  if (!subtitulosVisibles) subtituloCaja.classList.add('oculto');
  else if (subtituloCaja.textContent.trim()) subtituloCaja.classList.remove('oculto');
});

const PATH_MUSICA_ON = '<path d="M212.92,17.69a8,8,0,0,0-6.86-1.45l-128,32A8,8,0,0,0,72,56V166.08A36,36,0,1,0,88,196V110.25l112-28v51.83A36,36,0,1,0,216,164V24A8,8,0,0,0,212.92,17.69Z"/>';
const PATH_MUSICA_OFF = '<path d="M216,24V164a35.87,35.87,0,0,1-1.91,11.57,8,8,0,0,1-15.16-5.14A19.86,19.86,0,0,0,200,164V82.25l-72,18a8,8,0,0,1-3.88-15.52l80-20A8,8,0,0,1,216,24ZM53.92,34.62A8,8,0,0,0,42.08,45.38L72,78.3v87.78A36,36,0,1,0,88,196V95.9l114.08,125.48a8,8,0,0,0,11.84-10.76Z"/>';

btnMusicaFondo?.addEventListener('click', () => {
  const nueva = !audio.musicaActiva;
  audio.setMusicaActiva(nueva);
  btnMusicaFondo.classList.toggle('activo', nueva);
  if (icoMusicaFondo) icoMusicaFondo.innerHTML = nueva ? PATH_MUSICA_ON : PATH_MUSICA_OFF;
  if (nueva) audio.reproducirNotaMenu(4);
});

const icoAudioEl = document.getElementById('ico-audio');
const lblAudioEl = document.getElementById('lbl-audio');
const PATH_AUDIO_ON = 'M168,32V224a8,8,0,0,1-12.91,6.31L85.25,176H40a16,16,0,0,1-16-16V96A16,16,0,0,1,40,80H85.25l69.84-54.31A8,8,0,0,1,168,32Zm32,64a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V104A8,8,0,0,0,200,96Zm32-16a8,8,0,0,0-8,8v80a8,8,0,0,0,16,0V88A8,8,0,0,0,232,80Z';
const PATH_AUDIO_OFF = 'M192,152V104a8,8,0,0,1,16,0v48a8,8,0,0,1-16,0Zm40-64a8,8,0,0,0-8,8v64a8,8,0,0,0,16,0V96A8,8,0,0,0,232,88ZM53.92,34.62A8,8,0,1,0,42.08,45.38L73.55,80H40A16,16,0,0,0,24,96v64a16,16,0,0,0,16,16H85.25l69.84,54.31A8,8,0,0,0,168,224V184l40.08,44.08a8,8,0,1,0,11.84-10.76ZM152,207.61,90.75,160H40V96H80l72,79.2ZM152,135a8,8,0,0,0,16,0V32a8,8,0,0,0-12.91-6.31l-47.41,36.87a8,8,0,0,0-1.39,11.23,8,8,0,0,0,11.23,1.39L152,48.39Z';

btnMusica.addEventListener('click', () => {
  const nuevoAudioGlobal = audio.silenciado;
  audio.setAudioGlobalActivo(nuevoAudioGlobal);
  btnMusica.classList.toggle('activo', nuevoAudioGlobal);
  if (icoAudioEl) icoAudioEl.innerHTML = `<path d="${nuevoAudioGlobal ? PATH_AUDIO_ON : PATH_AUDIO_OFF}"/>`;
  if (lblAudioEl) lblAudioEl.textContent = nuevoAudioGlobal ? 'Audio' : 'Silencio';
  if (nuevoAudioGlobal) audio.reproducirNotaMenu(4);
});

let pausadoAntesDeAyuda = false;

btnAyuda.addEventListener('click', () => {
  pausadoAntesDeAyuda = pausado;
  audio.reproducirNotaMenu(5);
  if (!pausado) setPausa(true, true);
  modalAyuda.classList.add('visible');
});

btnCerrarAyuda.addEventListener('click', () => {
  modalAyuda.classList.remove('visible');
  if (!pausadoAntesDeAyuda) setPausa(false, true);
  audio.reproducirNotaMenu(0);
});

window.addEventListener('beforeunload', () => {
  if (cursoIniciado) scorm.finalizar();
});
