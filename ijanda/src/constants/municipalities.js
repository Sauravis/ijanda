// Municipios de la comarca de La Janda y textos que los identifican en el campo
// `location` de los lugares (texto libre de la base de datos).
//
// Solo se reconocen estos siete municipios. Lo que quede fuera de la comarca
// (Tarifa, Chiclana…) o sea ambiguo se queda SIN municipio: no se asigna a ninguno.
//
// Los alias se comparan ya normalizados (minúsculas y sin tildes) y como palabras
// completas. Zahara de los Atunes, Zahora y Los Caños de Meca son núcleos de Barbate;
// La Muela es un núcleo de Vejer.
export const MUNICIPALITIES = [
    { name: 'Alcalá de los Gazules', aliases: ['alcala de los gazules'] },
    { name: 'Barbate', aliases: ['barbate', 'zahara de los atunes', 'zahora', 'canos de meca'] },
    { name: 'Benalup-Casas Viejas', aliases: ['benalup', 'casas viejas'] },
    { name: 'Conil de la Frontera', aliases: ['conil'] },
    { name: 'Medina Sidonia', aliases: ['medina sidonia'] },
    { name: 'Paterna de Rivera', aliases: ['paterna de rivera'] },
    { name: 'Vejer de la Frontera', aliases: ['vejer', 'la muela'] },
];

// Expresiones que contienen el nombre de un municipio pero NO indican el municipio.
// «Marismas del Barbate» es el río Barbate: el parque natural abarca varios términos
// municipales, así que por sí solo no permite saber a cuál pertenece el lugar.
export const MUNICIPALITY_FALSE_FRIENDS = ['marismas del barbate'];
