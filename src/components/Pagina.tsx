import type { PropsWithChildren, ReactNode } from "react";

interface PaginaProps {
    titulo? : string;
    descripcion? : ReactNode;
    acciones? : ReactNode;
    estrecha? : boolean;
}

/** Contenedor principal de cada vista: región <main> con encabezado opcional. */
export function Pagina({ titulo, descripcion, acciones, estrecha = false, children } : PropsWithChildren<PaginaProps>) {
    return (
        <main id="contenido" tabIndex={-1} className={estrecha ? "contenedor pagina pagina-estrecha" : "contenedor pagina"}>
            {titulo && (
                <header className="pagina-encabezado">
                    <div className="pagina-encabezado-texto">
                        <h1>{titulo}</h1>
                        {descripcion && <p className="pagina-descripcion">{descripcion}</p>}
                    </div>
                    {acciones && <div className="pagina-acciones">{acciones}</div>}
                </header>
            )}
            {children}
        </main>
    );
}
