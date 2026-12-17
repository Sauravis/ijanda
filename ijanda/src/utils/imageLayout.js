// Calcula tamaño y desplazamiento para que la imagen cubra el contenedor ("cover")
// manteniendo visible su punto de interés (focalX/focalY), en vez de recortar por el centro.
export function coverWithFocalPoint(containerW, containerH, { aspectRatio, focalX = 0.5, focalY = 0.5 }) {
    let width = containerW;
    let height = containerW / aspectRatio;
    if (height < containerH) {
        height = containerH;
        width = containerH * aspectRatio;
    }
    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
    return {
        width,
        height,
        left: clamp(containerW / 2 - focalX * width, containerW - width, 0),
        top: clamp(containerH / 2 - focalY * height, containerH - height, 0),
    };
}
