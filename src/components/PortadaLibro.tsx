const VARIANTES = 4;

function iniciales(titulo : string) {
    // Se saltan artículos y preposiciones cortas ("El", "de") cuando hay palabras más largas.
    const palabras = titulo.trim().split(/\s+/);
    const significativas = palabras.filter((p) => p.length > 2);
    const fuente = significativas.length > 0 ? significativas : palabras;
    return fuente.slice(0, 2).map((p) => p.charAt(0)).join("").toUpperCase();
}

interface PortadaLibroProps {
    id : number;
    titulo : string;
    className? : string;
}

/** Portada decorativa generada a partir del título; el color se fija por id. */
export function PortadaLibro({ id, titulo, className = "" } : PortadaLibroProps) {
    const variante = Math.abs(id) % VARIANTES;

    return (
        <span className={`portada portada-${variante} ${className}`.trim()} aria-hidden="true">
            <span className="portada-lomo" />
            <span className="portada-iniciales">{iniciales(titulo)}</span>
        </span>
    );
}
