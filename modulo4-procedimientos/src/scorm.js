/**
 * Conector SCORM 1.2 ligero y autónomo.
 * Funciona dentro de un LMS (Moodle, SCORM Cloud, etc.) y no falla si se abre local sin LMS.
 */
export function crearScorm12() {
  let api = null;
  let conectado = false;
  let terminado = false;
  let heartbeat = null;
  const inicioMs = Date.now();

  function buscarEnCadena(win) {
    let actual = win;
    let intentos = 0;
    while (actual && intentos < 14) {
      try {
        if (actual.API && typeof actual.API.LMSInitialize === 'function') {
          return actual.API;
        }
        if (actual.parent && actual.parent !== actual) {
          actual = actual.parent;
        } else {
          break;
        }
      } catch {
        break;
      }
      intentos++;
    }
    return null;
  }

  function buscarApi(win) {
    const directa = buscarEnCadena(win);
    if (directa) return directa;
    try {
      if (win.opener) {
        const desdeOpener = buscarEnCadena(win.opener);
        if (desdeOpener) return desdeOpener;
      }
    } catch {}
    try {
      if (win.top && win.top.opener) {
        const desdeTopOpener = buscarEnCadena(win.top.opener);
        if (desdeTopOpener) return desdeTopOpener;
      }
    } catch {}
    return null;
  }

  function tiempoScorm(ms) {
    const segTotal = Math.floor(ms / 1000);
    const h = String(Math.floor(segTotal / 3600)).padStart(4, '0');
    const m = String(Math.floor((segTotal % 3600) / 60)).padStart(2, '0');
    const s = String(segTotal % 60).padStart(2, '0');
    return `${h}:${m}:${s}.00`;
  }

  function iniciar() {
    if (conectado && api) return true;
    api = buscarApi(window);
    if (!api) return false;
    try {
      conectado = String(api.LMSInitialize('')) === 'true';
      if (conectado) {
        const estado = String(api.LMSGetValue('cmi.core.lesson_status') || '');
        if (!estado || estado === 'not attempted' || estado === 'unknown') {
          api.LMSSetValue('cmi.core.lesson_status', 'incomplete');
        }
        if (estado !== 'completed' && estado !== 'passed') {
          api.LMSSetValue('cmi.core.exit', 'suspend');
        }
        api.LMSCommit('');
        if (!heartbeat) {
          heartbeat = setInterval(() => {
            if (!conectado || !api || terminado) return;
            try {
              api.LMSSetValue('cmi.core.session_time', tiempoScorm(Date.now() - inicioMs));
              api.LMSCommit('');
            } catch {}
          }, 30000);
        }
      }
    } catch {
      conectado = false;
    }
    return conectado;
  }

  function asegurarConexion() {
    if (terminado) return false;
    if (!conectado || !api) return iniciar();
    return true;
  }

  function obtenerUbicacion() {
    if (!asegurarConexion()) return null;
    try {
      const loc = String(api.LMSGetValue('cmi.core.lesson_location') || '').trim();
      return loc || null;
    } catch {
      return null;
    }
  }

  function guardarProgreso(indiceEtapa) {
    if (!asegurarConexion()) return;
    try {
      api.LMSSetValue('cmi.core.lesson_location', String(indiceEtapa));
      const estado = String(api.LMSGetValue('cmi.core.lesson_status') || '');
      if (estado !== 'completed' && estado !== 'passed') {
        api.LMSSetValue('cmi.core.exit', 'suspend');
      }
      api.LMSSetValue('cmi.core.session_time', tiempoScorm(Date.now() - inicioMs));
      api.LMSCommit('');
    } catch {}
  }

  function aprobarCurso() {
    if (!asegurarConexion()) return;
    try {
      api.LMSSetValue('cmi.core.score.min', '0');
      api.LMSSetValue('cmi.core.score.max', '100');
      api.LMSSetValue('cmi.core.score.raw', '100');
      api.LMSSetValue('cmi.core.lesson_status', 'completed');
      api.LMSSetValue('cmi.core.exit', '');
      api.LMSSetValue('cmi.core.session_time', tiempoScorm(Date.now() - inicioMs));
      api.LMSCommit('');
    } catch {}
  }

  function finalizar() {
    if (terminado || !asegurarConexion()) return;
    terminado = true;
    if (heartbeat) {
      clearInterval(heartbeat);
      heartbeat = null;
    }
    try {
      const estado = String(api.LMSGetValue('cmi.core.lesson_status') || '');
      if (estado !== 'completed' && estado !== 'passed') {
        api.LMSSetValue('cmi.core.exit', 'suspend');
      }
      api.LMSSetValue('cmi.core.session_time', tiempoScorm(Date.now() - inicioMs));
      api.LMSCommit('');
      api.LMSFinish('');
    } catch {}
  }

  window.addEventListener('beforeunload', finalizar);
  window.addEventListener('unload', finalizar);

  return { iniciar, obtenerUbicacion, guardarProgreso, aprobarCurso, finalizar };
}
