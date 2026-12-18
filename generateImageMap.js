// Genera ijanda/assets/imageMap.js a partir del manifiesto de créditos.
//
// Solo se incluyen (y, por tanto, solo se empaquetan en la app) las imágenes de
// ijanda/assets/images/credits.json con verification_status «verified» y con
// autor, licencia y URL de origen. El resto de archivos de la carpeta (imágenes
// retiradas, sin verificar o de reserva) se conservan en disco, pero Metro no
// los incluye porque ningún require() apunta a ellos.
//
// También exporta «imageCredits» con los créditos de cada imagen aprobada
// (autor, licencia, enlaces, modificaciones, lugar y usos), para que la app los
// muestre sin duplicarlos a mano ni empaquetar las notas internas de auditoría,
// e «imageUses», que asigna a cada uso de app_uses (portada, categorías, perfil)
// su imagen aprobada.
//
// Uso (desde la raíz del repositorio):  node generateImageMap.js
// Si el manifiesto tiene un error, el script se detiene sin escribir nada.

const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, 'ijanda/assets/images');
const manifestFile = path.join(imagesDir, 'credits.json');
const outputFile = path.join(__dirname, 'ijanda/assets/imageMap.js');

const validExtensions = ['.png', '.jpg', '.jpeg', '.webp'];
// Misma clave que usa la app (src/utils/placeImage.js): nombre sin extensión, espacios → «_».
const keyOf = (file) => path.basename(file, path.extname(file)).replace(/\s+/g, '_');

function fail(message) {
    console.error(`Error: ${message}`);
    process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
if (!Array.isArray(manifest.images)) fail('credits.json no tiene la lista «images».');

const USE_PATTERN = /^(hero|profile_banner|category:[a-z0-9-]+)$/;
const approved = [];
const keys = new Set();
const uses = {};
for (const entry of manifest.images) {
    if (entry.verification_status !== 'verified') continue;
    const label = entry.file || '(sin archivo)';
    for (const field of ['file', 'author', 'license', 'source_url']) {
        if (!entry[field] || !String(entry[field]).trim()) fail(`${label}: falta «${field}».`);
    }
    if (path.basename(entry.file) !== entry.file) fail(`${label}: el nombre no puede incluir carpetas.`);
    if (!validExtensions.includes(path.extname(entry.file).toLowerCase())) fail(`${label}: extensión no admitida.`);
    if (!fs.existsSync(path.join(imagesDir, entry.file))) fail(`${label}: el archivo no existe en assets/images.`);
    const key = keyOf(entry.file);
    if (keys.has(key)) fail(`${label}: clave duplicada «${key}».`);
    keys.add(key);
    // La app rotula el enlace de origen como «Original en Wikimedia Commons».
    if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(entry.source_url)) {
        fail(`${label}: «source_url» debe ser una página de archivo de Wikimedia Commons.`);
    }
    for (const field of ['license_url', 'source_url']) {
        if (entry[field] && !/^https?:\/\//.test(entry[field])) fail(`${label}: «${field}» no es una URL http(s).`);
    }
    const appUses = entry.app_uses ?? [];
    if (!Array.isArray(appUses)) fail(`${label}: «app_uses» debe ser una lista.`);
    for (const use of appUses) {
        if (!USE_PATTERN.test(use)) fail(`${label}: uso desconocido «${use}».`);
        if (uses[use]) fail(`${label}: el uso «${use}» ya está asignado a ${uses[use]}.`);
        uses[use] = key;
    }
    if (entry.place_id != null && (!Number.isInteger(entry.place_id) || !entry.place_name)) {
        fail(`${label}: place_id debe ser un entero y llevar place_name.`);
    }
    if (entry.place_id == null && !entry.title) fail(`${label}: sin place_id necesita «title» para la pantalla de créditos.`);
    approved.push({
        key,
        file: entry.file,
        credit: {
            author: entry.author,
            license: entry.license,
            license_url: entry.license_url || null,
            source_url: entry.source_url,
            modifications: entry.modifications || null,
            place_id: entry.place_id ?? null,
            place_name: entry.place_name || null,
            title: entry.title || null,
            app_uses: appUses,
        },
    });
}
approved.sort((a, b) => a.key.localeCompare(b.key));

const lines = [
    '// Archivo generado automáticamente por generateImageMap.js a partir de',
    '// assets/images/credits.json: solo imágenes con licencia y autor verificados.',
    '// No editar a mano.',
    '',
    'const images = {',
    ...approved.map(({ key, file }) => `  ${JSON.stringify(key)}: require(${JSON.stringify('./images/' + file)}),`),
    '};',
    '',
    '// Créditos de cada imagen (misma clave que «images»).',
    'export const imageCredits = {',
    ...approved.map(({ key, credit }) => `  ${JSON.stringify(key)}: ${JSON.stringify(credit)},`),
    '};',
    '',
    '// Imagen de cada uso fijo de la app (app_uses en credits.json).',
    'export const imageUses = {',
    ...Object.keys(uses).sort().map((use) => `  ${JSON.stringify(use)}: ${JSON.stringify(uses[use])},`),
    '};',
    '',
    'export default images;',
    '',
];
fs.writeFileSync(outputFile, lines.join('\n'), 'utf8');

const excluded = fs.readdirSync(imagesDir).filter(
    (f) => validExtensions.includes(path.extname(f).toLowerCase()) && !keys.has(keyOf(f)) || /\.jfif$/i.test(f)
);
console.log(`Mapa generado con ${approved.length} imágenes aprobadas en ${outputFile}`);
console.log(`Archivos de imagen que se quedan fuera del bundle: ${excluded.length}`);
