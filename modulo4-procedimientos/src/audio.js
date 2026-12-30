const ESCALA_MAYOR = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
const VOL_MUSICA_BASE = 0.0256;
const VOL_MUSICA_DUCK = 0.0064;

export class ControlAudioBuk {
  constructor() {
    this.ctx = null;
    this.silenciado = false; // Control global "Audio" (silencia/detiene absolutamente todo)
    this.musicaActiva = true; // Control "Música" (música de fondo + cortinas de portada/sección)
    this.pausado = false;

    this.vozActual = null;
    this.vozEl = new Audio();
    this.vozEl.preload = 'auto';
    this.vozToken = 0;

    this.stingerActual = null;

    // Música de fondo vía Web Audio API (AudioBufferSourceNode con loopStart/loopEnd)
    this.musicaBuffer = null;
    this.musicaSource = null;
    this.musicaGain = null;
    this.musicaCargando = false;
    this.timerDuckRestore = null;

    this.velocidad = 1;
  }

  asegurarCtx() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended' && !this.pausado) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setVelocidad(v) {
    this.velocidad = v;
    if (this.vozActual) {
      this.vozActual.playbackRate = v;
    }
  }

  // --- DUCKING AUTOMÁTICO ---
  aplicarDucking() {
    clearTimeout(this.timerDuckRestore);
    if (!this.musicaGain || !this.ctx || this.silenciado || !this.musicaActiva) return;
    const now = this.ctx.currentTime;
    this.musicaGain.gain.cancelScheduledValues(now);
    this.musicaGain.gain.setValueAtTime(this.musicaGain.gain.value, now);
    this.musicaGain.gain.linearRampToValueAtTime(VOL_MUSICA_DUCK, now + 0.4);
  }

  restaurarDucking() {
    clearTimeout(this.timerDuckRestore);
    this.timerDuckRestore = setTimeout(() => {
      if (this.vozActual || !this.musicaGain || !this.ctx || this.silenciado || !this.musicaActiva) return;
      const now = this.ctx.currentTime;
      this.musicaGain.gain.cancelScheduledValues(now);
      this.musicaGain.gain.setValueAtTime(this.musicaGain.gain.value, now);
      this.musicaGain.gain.linearRampToValueAtTime(VOL_MUSICA_BASE, now + 0.7);
    }, 60);
  }

  // --- MÚSICA DE FONDO CON AUDIOBUFFERSOURCENODE ---
  async iniciarMusicaFondo() {
    if (this.silenciado || !this.musicaActiva || this.musicaSource) return;
    const mapa = globalThis.__AUDIOS || {};
    const src = mapa.m2_musica_fondo || mapa.musica_fondo || mapa.m4_musica_fondo || null;
    if (!src) return; // Sin pista de música de fondo adicional

    const ctx = this.asegurarCtx();
    if (!ctx) return;

    if (!this.musicaBuffer && !this.musicaCargando) {
      this.musicaCargando = true;
      try {
        const res = await fetch(src);
        const ab = await res.arrayBuffer();
        this.musicaBuffer = await ctx.decodeAudioData(ab);
      } catch {
        this.musicaCargando = false;
        return;
      }
      this.musicaCargando = false;
    }

    if (!this.musicaBuffer || this.silenciado || !this.musicaActiva || this.musicaSource) return;

    const source = ctx.createBufferSource();
    source.buffer = this.musicaBuffer;
    source.loop = true;
    source.loopStart = 0;
    source.loopEnd = Math.max(0.1, this.musicaBuffer.duration - 0.05);

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    const objetivo = this.vozActual ? VOL_MUSICA_DUCK : VOL_MUSICA_BASE;
    gain.gain.linearRampToValueAtTime(objetivo, now + 1.5);

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);

    this.musicaSource = source;
    this.musicaGain = gain;
  }

  detenerMusicaFondo() {
    clearTimeout(this.timerDuckRestore);
    if (this.musicaSource) {
      try { this.musicaSource.stop(); } catch {}
      try { this.musicaSource.disconnect(); } catch {}
      this.musicaSource = null;
    }
    if (this.musicaGain) {
      try { this.musicaGain.disconnect(); } catch {}
      this.musicaGain = null;
    }
  }

  // Alias de compatibilidad
  iniciarMusica() { this.iniciarMusicaFondo(); }
  detenerMusica() { this.detenerMusicaFondo(); }

  reproducirVoz(clave, { onDuracion, onProgreso, onFin, inicioSeg = 0 } = {}) {
    this.detenerVoz(true);
    const mapa = globalThis.__AUDIOS || {};
    const src = mapa[clave];
    if (!src) {
      if (onDuracion) onDuracion(6000);
      if (onProgreso) onProgreso(1);
      if (onFin) setTimeout(onFin, 6000 / this.velocidad);
      return;
    }
    const token = ++this.vozToken;
    const el = this.vozEl;
    el.onloadedmetadata = null;
    el.onplaying = null;
    el.ontimeupdate = null;
    el.onended = null;
    el.src = src;
    el.load();
    el.playbackRate = this.velocidad;
    el.volume = this.silenciado ? 0 : 1;
    this.vozActual = el;
    this.aplicarDucking();

    let durReportada = false;
    let inicioAplicado = false;
    let rafId = null;

    const aplicarInicio = () => {
      if (inicioAplicado || inicioSeg <= 0) return;
      if (Number.isFinite(el.duration) && el.duration > 0) {
        inicioAplicado = true;
        el.currentTime = Math.min(inicioSeg, Math.max(0, el.duration - 0.1));
      }
    };

    const reportarDur = () => {
      if (this.vozToken !== token) return;
      aplicarInicio();
      if (durReportada) return;
      if (Number.isFinite(el.duration) && el.duration > 0) {
        durReportada = true;
        if (onDuracion) onDuracion(el.duration * 1000);
      }
    };

    const tick = () => {
      if (this.vozToken !== token || this.vozActual !== el) return;
      reportarDur();
      if (Number.isFinite(el.duration) && el.duration > 0 && onProgreso) {
        onProgreso(Math.min(1, el.currentTime / el.duration));
      }
      if (!el.ended && !el.paused) {
        rafId = requestAnimationFrame(tick);
      }
    };

    el.onloadedmetadata = reportarDur;
    el.onplaying = () => {
      if (this.vozToken !== token) return;
      reportarDur();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    };
    el.ontimeupdate = () => {
      if (this.vozToken !== token || this.vozActual !== el) return;
      if (Number.isFinite(el.duration) && el.duration > 0 && onProgreso) {
        onProgreso(Math.min(1, el.currentTime / el.duration));
      }
    };
    el.onended = () => {
      if (this.vozToken !== token || this.vozActual !== el) return;
      cancelAnimationFrame(rafId);
      if (onProgreso) onProgreso(1);
      if (this.vozActual === el) this.vozActual = null;
      this.restaurarDucking();
      if (onFin) onFin();
    };
    el.play().catch(() => {
      if (this.vozToken !== token) return;
      if (this.vozActual === el) this.vozActual = null;
      this.restaurarDucking();
      if (onDuracion) onDuracion(6000);
      if (onProgreso) onProgreso(1);
      if (onFin) setTimeout(() => {
        if (this.vozToken === token) onFin();
      }, 1500);
    });
  }

  obtenerTiempoVoz() {
    return this.vozActual ? (this.vozActual.currentTime || 0) : 0;
  }

  pausarTodo() {
    this.pausado = true;
    if (this.vozActual && !this.vozActual.paused) {
      this.vozActual.pause();
    }
    if (this.stingerActual && !this.stingerActual.paused) {
      this.stingerActual.pause();
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  reanudarTodo() {
    this.pausado = false;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.vozActual && this.vozActual.paused && !this.vozActual.ended) {
      this.vozActual.play().catch(() => {});
    }
    if (this.stingerActual && this.stingerActual.paused && !this.stingerActual.ended) {
      this.stingerActual.play().catch(() => {});
    }
  }

  pausarVoz() { this.pausarTodo(); }
  reanudarVoz() { this.reanudarTodo(); }

  reproducirStinger(clave, volumen = 0.68) {
    this.detenerStinger();
    if (this.silenciado || !this.musicaActiva) return;
    const mapa = globalThis.__AUDIOS || {};
    const src = mapa[clave];
    if (!src) return;
    const el = new Audio(src);
    el.volume = volumen;
    this.stingerActual = el;
    el.addEventListener('ended', () => {
      if (this.stingerActual === el) this.stingerActual = null;
    });
    el.play().catch(() => {});
  }

  atenuarStinger(durMs = 800) {
    const el = this.stingerActual;
    if (!el) return;
    const inicioVol = el.volume;
    const inicio = performance.now();
    const paso = (ahora) => {
      if (this.stingerActual !== el) return;
      const t = Math.min(1, (ahora - inicio) / durMs);
      el.volume = Math.max(0, inicioVol * (1 - t));
      if (t < 1) requestAnimationFrame(paso);
      else this.detenerStinger();
    };
    requestAnimationFrame(paso);
  }

  detenerStinger() {
    if (this.stingerActual) {
      this.stingerActual.pause();
      this.stingerActual.currentTime = 0;
      this.stingerActual = null;
    }
  }

  detenerVoz(reemplazo = false) {
    this.vozToken++;
    if (this.vozActual) {
      try {
        this.vozActual.onloadedmetadata = null;
        this.vozActual.onplaying = null;
        this.vozActual.ontimeupdate = null;
        this.vozActual.onended = null;
        this.vozActual.pause();
        this.vozActual.currentTime = 0;
      } catch {}
      this.vozActual = null;
    }
    if (!reemplazo) this.restaurarDucking();
  }

  // Botón Música (en barra inferior): enciende/apaga música de fondo y cortinas
  setMusicaActiva(activa) {
    this.musicaActiva = activa;
    if (!activa) {
      this.detenerStinger();
      this.detenerMusicaFondo();
    } else if (!this.silenciado) {
      this.iniciarMusicaFondo();
    }
  }

  // Botón global Audio: silencia/detiene absolutamente todo
  setAudioGlobalActivo(activo) {
    this.silenciado = !activo;
    if (this.vozActual) {
      this.vozActual.volume = this.silenciado ? 0 : 1;
    }
    if (this.silenciado) {
      this.detenerStinger();
      this.detenerMusicaFondo();
    } else if (this.musicaActiva) {
      this.iniciarMusicaFondo();
    }
  }

  reproducirNotaMenu(indice = 0) {
    if (this.silenciado) return;
    const ctx = this.asegurarCtx();
    if (!ctx) return;
    const octava = Math.floor(indice / ESCALA_MAYOR.length);
    const freq = ESCALA_MAYOR[indice % ESCALA_MAYOR.length] * Math.pow(2, octava);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  reproducirEfecto(tipo) {
    if (this.silenciado) return;
    const ctx = this.asegurarCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (tipo === 'efecto-whoosh' || tipo === 'efecto-resumen') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(tipo === 'efecto-resumen' ? 392 : 280, now);
      osc.frequency.exponentialRampToValueAtTime(tipo === 'efecto-resumen' ? 659.25 : 520, now + 0.18);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      return;
    }

    if (tipo === 'efecto-flip') {
      [0, 0.065].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(i === 0 ? 480 : 620, now + offset);
        osc.frequency.exponentialRampToValueAtTime(i === 0 ? 240 : 340, now + offset + 0.08);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.linearRampToValueAtTime(0.08, now + offset + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.1);
      });
      return;
    }

    if (tipo === 'efecto-siguiente' || tipo === 'efecto-ui') {
      [587.33, 880.0].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.0001, now + i * 0.055);
        gain.gain.linearRampToValueAtTime(0.075, now + i * 0.055 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.24);
      });
      return;
    }

    if (tipo === 'efecto-acierto') {
      [523.25, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.0001, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.08, now + i * 0.08 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.28);
      });
      return;
    }

    if (tipo === 'efecto-hover') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.035);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
      return;
    }

    if (tipo === 'efecto-pop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(820, now + 0.065);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);

      const chime = ctx.createOscillator();
      const cGain = ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(1046.5, now + 0.03);
      cGain.gain.setValueAtTime(0.0001, now + 0.03);
      cGain.gain.linearRampToValueAtTime(0.07, now + 0.04);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      chime.connect(cGain);
      cGain.connect(ctx.destination);
      chime.start(now + 0.03);
      chime.stop(now + 0.19);
      return;
    }

    if (tipo === 'efecto-triunfo') {
      // Acorde arpegiado sutil de triunfo (Do5 - Mi5 - Sol5 - Do6)
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.0001, now + i * 0.09);
        gain.gain.linearRampToValueAtTime(0.055, now + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.09 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.48);
      });
      return;
    }

    if (tipo === 'efecto-alerta') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(190, now + 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  }
}
