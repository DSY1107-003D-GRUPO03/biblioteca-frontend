import { useState } from "react";
import { Link } from "react-router-dom";
import { BookMarked, CircleCheck } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import type { Prestamo } from "../types/Prestamo";
import { devolverPrestamo, obtenerMisPrestamos } from "../services/prestamoService";
import { Pagina } from "../components/Pagina";
import { AvisoError } from "../components/AvisoError";
import { EstadoVacio } from "../components/EstadoVacio";
import { EsqueletoLista } from "../components/Esqueletos";
import { useCargaAsincrona } from "../components/useCargaAsincrona";
import { formatearFecha, plural } from "../components/formato";

interface FilaPrestamoProps {
    prestamo : Prestamo;
    devolviendo : boolean;
    onDevolver : (id : number) => void;
}

function FilaPrestamo({ prestamo : p, devolviendo, onDevolver } : FilaPrestamoProps) {
    const activo = p.estado === "ACTIVO";

    return (
        <li className={activo ? "tarjeta prestamo" : "tarjeta prestamo prestamo-devuelto"}>
            <div className="prestamo-datos">
                <span className="prestamo-titulo">{p.titulo}</span>
                <span className="texto-suave prestamo-fechas">
                    Desde el {formatearFecha(p.fechaPrestamo)}
                    {activo && p.fechaDevolucionEstimada && <> · Devolver antes del {formatearFecha(p.fechaDevolucionEstimada)}</>}
                    {!activo && p.fechaDevolucionReal && <> · Devuelto el {formatearFecha(p.fechaDevolucionReal)}</>}
                </span>
            </div>
            <div className="prestamo-acciones">
                <span className={activo ? "etiqueta etiqueta-laton" : "etiqueta"}>
                    {activo ? "Activo" : "Devuelto"}
                </span>
                {activo && (
                    <button
                        type="button"
                        className="boton-secundario"
                        disabled={devolviendo}
                        aria-label={`Devolver ${p.titulo}`}
                        onClick={() => onDevolver(p.id)}
                    >
                        {devolviendo ? "Devolviendo…" : "Devolver"}
                    </button>
                )}
            </div>
        </li>
    );
}

export function MisPrestamosPage() {

    const { getAccessToken } = useAuth();
    const { datos, cargando, error, recargar, actualizar } = useCargaAsincrona(
        () => getAccessToken().then(obtenerMisPrestamos),
        "mis-prestamos",
    );
    const [ devolviendoId, setDevolviendoId ] = useState<number | null>(null);
    const [ exito, setExito ] = useState<string | null>(null);
    const [ errorAccion, setErrorAccion ] = useState<unknown>(null);

    async function handleDevolver(id : number) {
        setDevolviendoId(id);
        setExito(null);
        setErrorAccion(null);

        try {
            const token = await getAccessToken();
            const actualizado = await devolverPrestamo(id, token);
            actualizar((lista) => lista.map((p) => (p.id === id ? actualizado : p)));
            setExito("Préstamo devuelto con éxito");
        } catch (err) {
            setErrorAccion(err);
        } finally {
            setDevolviendoId(null);
        }
    }

    const prestamos = datos ?? [];
    const activos = prestamos.filter((p) => p.estado === "ACTIVO").length;

    return (
        <Pagina
            titulo="Mis préstamos"
            descripcion={datos && prestamos.length > 0
                ? `${plural(activos, "préstamo activo", "préstamos activos")} · ${plural(prestamos.length - activos, "devuelto", "devueltos")}`
                : "Revisa los libros que tienes y devuélvelos cuando termines."}
        >
            <div aria-live="polite">
                {exito && (
                    <p className="aviso aviso-exito aviso-compacto">
                        <CircleCheck className="aviso-icono" size={18} strokeWidth={1.75} aria-hidden="true" />
                        <span>{exito}</span>
                    </p>
                )}
            </div>
            {errorAccion !== null && <AvisoError error={errorAccion} compacto />}

            {cargando && <EsqueletoLista etiqueta="Cargando tus préstamos" />}

            {error !== null && <AvisoError error={error} onReintentar={recargar} />}

            {datos && (
                prestamos.length === 0 ? (
                    <EstadoVacio
                        Icono={BookMarked}
                        titulo="Aún no tienes préstamos"
                        descripcion="Explora el catálogo y solicita tu primer libro. Tus préstamos aparecerán aquí."
                        accion={<Link to="/" className="boton">Ir al catálogo</Link>}
                    />
                ) : (
                    <ul className="prestamos">
                        {prestamos.map((p) => (
                            <FilaPrestamo
                                key={p.id}
                                prestamo={p}
                                devolviendo={devolviendoId === p.id}
                                onDevolver={(id) => void handleDevolver(id)}
                            />
                        ))}
                    </ul>
                )
            )}
        </Pagina>
    );
}
