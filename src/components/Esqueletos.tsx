interface EsqueletoProps {
    etiqueta : string;
    cantidad? : number;
}

function Linea({ ancho } : { ancho : string }) {
    return <span className="skeleton skeleton-linea" style={{ width : ancho }} />;
}

/** Cuadrícula de tarjetas de libro mientras carga el catálogo. */
export function EsqueletoCatalogo({ etiqueta, cantidad = 6 } : EsqueletoProps) {
    return (
        <div className="catalogo" role="status" aria-busy="true" aria-label={etiqueta}>
            {Array.from({ length : cantidad }, (_, i) => (
                <div key={i} className="tarjeta libro-tarjeta" aria-hidden="true">
                    <span className="skeleton skeleton-portada" />
                    <div className="libro-cuerpo">
                        <Linea ancho="80%" />
                        <Linea ancho="55%" />
                        <Linea ancho="35%" />
                    </div>
                </div>
            ))}
        </div>
    );
}

/** Filas tipo tarjeta (préstamos, listas simples). */
export function EsqueletoLista({ etiqueta, cantidad = 3 } : EsqueletoProps) {
    return (
        <div className="prestamos" role="status" aria-busy="true" aria-label={etiqueta}>
            {Array.from({ length : cantidad }, (_, i) => (
                <div key={i} className="tarjeta prestamo" aria-hidden="true">
                    <div className="prestamo-datos skeleton-bloque">
                        <Linea ancho="60%" />
                        <Linea ancho="40%" />
                    </div>
                    <span className="skeleton skeleton-boton" />
                </div>
            ))}
        </div>
    );
}

/** Tabla con filas de relleno (historial, administración). */
export function EsqueletoTabla({ etiqueta, cantidad = 5 } : EsqueletoProps) {
    return (
        <div className="tarjeta skeleton-tabla" role="status" aria-busy="true" aria-label={etiqueta}>
            <span className="skeleton skeleton-linea skeleton-cabecera" aria-hidden="true" />
            {Array.from({ length : cantidad }, (_, i) => (
                <span key={i} className="skeleton skeleton-linea skeleton-fila" aria-hidden="true" />
            ))}
        </div>
    );
}

/** Totales y ranking de la página de estadísticas. */
export function EsqueletoEstadisticas({ etiqueta } : EsqueletoProps) {
    return (
        <div role="status" aria-busy="true" aria-label={etiqueta}>
            <div className="totales" aria-hidden="true">
                <div className="tarjeta skeleton skeleton-total" />
                <div className="tarjeta skeleton skeleton-total" />
                <div className="tarjeta skeleton skeleton-total" />
            </div>
            <div className="tarjeta skeleton skeleton-lista" aria-hidden="true" />
        </div>
    );
}

/** Ficha de un libro mientras se obtiene su detalle. */
export function EsqueletoDetalle({ etiqueta } : EsqueletoProps) {
    return (
        <div className="tarjeta detalle" role="status" aria-busy="true" aria-label={etiqueta}>
            <span className="skeleton skeleton-portada detalle-portada" aria-hidden="true" />
            <div className="detalle-cuerpo skeleton-bloque" aria-hidden="true">
                <Linea ancho="75%" />
                <Linea ancho="50%" />
                <Linea ancho="65%" />
                <Linea ancho="40%" />
            </div>
        </div>
    );
}
