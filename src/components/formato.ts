const fecha = new Intl.DateTimeFormat("es", { day : "numeric", month : "short", year : "numeric" });
const fechaHora = new Intl.DateTimeFormat("es", { day : "numeric", month : "short", year : "numeric", hour : "2-digit", minute : "2-digit" });

export function formatearFecha(iso : string) {
    return fecha.format(new Date(iso));
}

export function formatearFechaHora(iso : string) {
    return fechaHora.format(new Date(iso));
}

/** "1 ejemplar" / "3 ejemplares" */
export function plural(cantidad : number, singular : string, pluralTexto : string) {
    return `${cantidad} ${cantidad === 1 ? singular : pluralTexto}`;
}
