import appConfig from '../../app.json';

// Configuración del mapa. El servidor de teselas no se fija en el código del mapa
// (lo recomienda la política de OpenStreetMap): para cambiar de proveedor basta
// con cambiar estos valores, respetando las condiciones y la atribución del nuevo.
//
// Política de uso de las teselas de OpenStreetMap:
//   https://operations.osmfoundation.org/policies/tiles/
//   - HTTPS, atribución visible sobre el mapa, sin descargas masivas ni uso offline.
//   - Web: el navegador envía su User-Agent y el Referer (no se restringe).
//   - Android/iOS: la WebView añade a su User-Agent el nombre de la app
//     (MAP_USER_AGENT_APP_NAME), porque la política exige identificar la aplicación.
//   - No se desactiva la caché: la WebView y el navegador respetan la del servidor.
export const MAP_TILES = {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    maxZoom: 19,
    attributionText: '© OpenStreetMap contributors',
    attributionUrl: 'https://www.openstreetmap.org/copyright',
};

// Se añade al User-Agent por defecto de la WebView (no lo sustituye).
export const MAP_USER_AGENT_APP_NAME = `iJanda/${appConfig.expo.version}`;

// Encuadre inicial: se ajusta a los lugares, sin acercarse demasiado si hay pocos.
export const MAP_FIT_MAX_ZOOM = 13;
