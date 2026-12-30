import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';

const RAIZ_MOD = path.resolve('.');
const RAIZ_BUK = path.resolve('..');
const SRC = path.join(RAIZ_MOD, 'src');
const ASSETS = path.join(RAIZ_BUK, 'assets');
const AUDIO_DIR = path.join(RAIZ_MOD, 'audios');
const FOTOS_DIR = path.join(RAIZ_MOD, 'fotos');
const SALIDA_WEB = path.join(RAIZ_BUK, 'entregas', 'buk-modulo4-procedimientos', 'index.html');
const SALIDA_SCORM_DIR = path.join(RAIZ_BUK, 'entregas', '_scorm_m4_tmp');
const SALIDA_SCORM_ZIP = path.join(RAIZ_BUK, 'entregas', 'buk-modulo4-procedimientos-scorm12.zip');

const IMS_MANIFEST = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<manifest identifier="buk-nom009-modulo4-procedimientos"
          version="1"
          xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
          xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd
                              http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="org_nom009_m4">
    <organization identifier="org_nom009_m4">
      <title>Módulo 4: Procedimientos seguros por tipo de trabajo (NOM-009-STPS-2011)</title>
      <item identifier="item_1" identifierref="resource_1">
        <title>Módulo 4: Procedimientos seguros por tipo de trabajo (NOM-009-STPS-2011)</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="resource_1" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
    </resource>
  </resources>
</manifest>
`;

function cargarFotos() {
  const mapa = {};
  if (!fs.existsSync(FOTOS_DIR)) return mapa;
  for (const archivo of fs.readdirSync(FOTOS_DIR)) {
    const ext = path.extname(archivo).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : (ext === '.jpg' || ext === '.jpeg') ? 'image/jpeg' : null;
    if (!mime) continue;
    const clave = path.basename(archivo, ext);
    const buf = fs.readFileSync(path.join(FOTOS_DIR, archivo));
    mapa[clave] = `data:${mime};base64,${buf.toString('base64')}`;
  }
  return mapa;
}

function cargarAudios() {
  const mapa = {};
  if (!fs.existsSync(AUDIO_DIR)) return mapa;
  for (const archivo of fs.readdirSync(AUDIO_DIR)) {
    if (!archivo.toLowerCase().endsWith('.mp3')) continue;
    const clave = path.basename(archivo, '.mp3');
    const buf = fs.readFileSync(path.join(AUDIO_DIR, archivo));
    mapa[clave] = `data:audio/mpeg;base64,${buf.toString('base64')}`;
  }
  return mapa;
}

const resultado = await build({
  entryPoints: [path.join(SRC, 'main.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  write: false
});

const jsBundle = resultado.outputFiles[0].text;
const fuenteCss = fs.readFileSync(path.join(SRC, 'nunito-sans.css'), 'utf8');
const estilosCss = fs.readFileSync(path.join(SRC, 'estilos.css'), 'utf8');
const estilosM4Css = fs.existsSync(path.join(SRC, 'estilos-m4.css')) ? fs.readFileSync(path.join(SRC, 'estilos-m4.css'), 'utf8') : '';
const plantilla = fs.readFileSync(path.join(SRC, 'plantilla.html'), 'utf8');
const logoWhite = fs.readFileSync(path.join(ASSETS, 'bukplay-sst-logo-white.svg'), 'utf8');
const logoBlue = fs.readFileSync(path.join(ASSETS, 'bukplay-sst-logo-blue.svg'), 'utf8');
const audios = cargarAudios();
const fotos = cargarFotos();

const generarHtml = (bloquearTramos) => plantilla
  .replace('/*__FUENTE_CSS__*/', () => fuenteCss)
  .replace('/*__ESTILOS_CSS__*/', () => estilosCss)
  .replace('/*__ESTILOS_M4_CSS__*/', () => estilosM4Css)
  .replace('<!--__LOGO_BUK_WHITE__-->', () => logoWhite)
  .replace('<!--__LOGO_BUK_BLUE__-->', () => logoBlue)
  .replace('<!--__AUDIOS_SCRIPT__-->', () => `<script>globalThis.__SCORM_BLOQUEAR_TRAMOS = ${bloquearTramos}; globalThis.__AUDIOS = ${JSON.stringify(audios)}; globalThis.__FOTOS = ${JSON.stringify(fotos)};</script>`)
  .replace('<!--__BUNDLE_SCRIPT__-->', () => `<script>${jsBundle}</script>`);

const htmlWeb = generarHtml(false);
fs.mkdirSync(path.dirname(SALIDA_WEB), { recursive: true });
fs.writeFileSync(SALIDA_WEB, htmlWeb, 'utf8');

const mbWeb = (Buffer.byteLength(htmlWeb, 'utf8') / (1024 * 1024)).toFixed(2);
console.log(`Generado Módulo 4 WEB: ${SALIDA_WEB} (${mbWeb} MB) · Audios: ${Object.keys(audios).length} · Fotos: ${Object.keys(fotos).length}`);

const htmlScorm = generarHtml(true);
fs.rmSync(SALIDA_SCORM_DIR, { recursive: true, force: true });
fs.mkdirSync(SALIDA_SCORM_DIR, { recursive: true });
fs.writeFileSync(path.join(SALIDA_SCORM_DIR, 'index.html'), htmlScorm, 'utf8');
fs.writeFileSync(path.join(SALIDA_SCORM_DIR, 'imsmanifest.xml'), IMS_MANIFEST, 'utf8');
if (fs.existsSync(SALIDA_SCORM_ZIP)) fs.unlinkSync(SALIDA_SCORM_ZIP);
execFileSync('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path "${SALIDA_SCORM_DIR}\\*" -DestinationPath "${SALIDA_SCORM_ZIP}" -Force`]);
fs.rmSync(SALIDA_SCORM_DIR, { recursive: true, force: true });

const mbScorm = (fs.statSync(SALIDA_SCORM_ZIP).size / (1024 * 1024)).toFixed(2);
console.log(`Generado Módulo 4 SCORM 1.2: ${SALIDA_SCORM_ZIP} (${mbScorm} MB)`);
