import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface EstadoVacioProps {
    Icono : LucideIcon;
    titulo : string;
    descripcion? : ReactNode;
    accion? : ReactNode;
}

/** Mensaje para listas sin resultados, con una acción opcional para seguir. */
export function EstadoVacio({ Icono, titulo, descripcion, accion } : EstadoVacioProps) {
    return (
        <div className="tarjeta estado-vacio">
            <span className="estado-vacio-icono" aria-hidden="true">
                <Icono size={28} strokeWidth={1.5} />
            </span>
            <h2 className="estado-vacio-titulo">{titulo}</h2>
            {descripcion && <p className="estado-vacio-descripcion">{descripcion}</p>}
            {accion && <div className="estado-vacio-accion">{accion}</div>}
        </div>
    );
}
