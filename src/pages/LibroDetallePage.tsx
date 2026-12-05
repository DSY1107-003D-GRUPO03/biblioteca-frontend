import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft, BookOpen, BookX, CircleCheck } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import { obtenerLibroPorId } from "../services/libroService";
import { solicitarPrestamo } from "../services/prestamoService";
import { Pagina } from "../components/Pagina";
import { AvisoError } from "../components/AvisoError";
import { EstadoVacio } from "../components/EstadoVacio";
import { EsqueletoDetalle } from "../components/Esqueletos";
import { InvitacionSesion } from "../components/InvitacionSesion";
import { PortadaLibro } from "../components/PortadaLibro";
import { useCargaAsincrona } from "../components/useCargaAsincrona";
import { describirError } from "../components/errores";
import { plural } from "../components/formato";

function VolverAlCatalogo() {
    return (
        <Link to="/" className="enlace-volver">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            Volver al catálogo
        </Link>
    );
}

export function LibroDetallePage() {
    const { id } = useParams();
    const { isAuthenticated, getAccessToken } = useAuth();

    const { datos : libro, cargando, error, recargar, actualizar } = useCargaAsincrona(
        () => getAccessToken().then((token) => obtenerLibroPorId(id ?? "", token)),
        id ?? "",
        isAuthenticated && Boolean(id),
    );
    const [ solicitando, setSolicitando ] = useState(false);
    const [ exito, setExito ] = useState<string | null>(null);
    const [ errorAccion, setErrorAccion ] = useState<unknown>(null);

    async function handleSolicitarPrestamo() {
        if (!libro) return;

        setSolicitando(true);
        setExito(null);
        setErrorAccion(null);

        try {
            const token = await getAccessToken();
            await solicitarPrestamo(libro.id, token);
            setExito("Préstamo solicitado con éxito.");
            actualizar((l) => ({ ...l, stock : l.stock - 1, disponible : l.stock - 1 > 0 }));
        } catch (err) {
            setErrorAccion(err);
        } finally {
            setSolicitando(false);
        }
    }

    if (!isAuthenticated) {
        return (
            <InvitacionSesion
                Icono={BookOpen}
                titulo="Inicia sesión para ver este libro"
                descripcion="El detalle de cada libro y la solicitud de préstamos están disponibles para usuarios registrados."
            />
        );
    }

    return (
        <Pagina>
            <VolverAlCatalogo />

            {cargando && <EsqueletoDetalle etiqueta="Cargando libro" />}

            {error !== null && describirError(error).tipo !== "no-encontrado" && (
                <AvisoError error={error} onReintentar={recargar} />
            )}

            {!cargando && !libro && (error === null || describirError(error).tipo === "no-encontrado") && (
                <EstadoVacio
                    Icono={BookX}
                    titulo="Libro no encontrado"
                    descripcion="Es posible que haya sido retirado del catálogo."
                    accion={<Link to="/" className="boton">Ver catálogo</Link>}
                />
            )}

            {libro && (
                <article className="tarjeta detalle">
                    <PortadaLibro id={libro.id} titulo={libro.titulo} className="detalle-portada" />
                    <div className="detalle-cuerpo">
                        <span className={libro.disponible ? "etiqueta" : "etiqueta etiqueta-alerta"}>
                            {libro.disponible ? "Disponible" : "Sin stock"}
                        </span>
                        <h1 className="detalle-titulo">{libro.titulo}</h1>
                        <p className="detalle-autor">{libro.autor}</p>

                        <dl className="detalle-datos">
                            <dt>ISBN</dt>
                            <dd className="numero">{libro.isbn}</dd>
                            <dt>Ejemplares</dt>
                            <dd>{libro.disponible ? plural(libro.stock, "disponible", "disponibles") : "Ninguno disponible por ahora"}</dd>
                        </dl>

                        <div className="detalle-acciones">
                            <button
                                type="button"
                                className="boton boton-grande"
                                disabled={!libro.disponible || solicitando}
                                aria-describedby={!libro.disponible ? "detalle-sin-stock" : undefined}
                                onClick={() => void handleSolicitarPrestamo()}
                            >
                                {solicitando ? "Solicitando…" : "Solicitar préstamo"}
                            </button>
                            {!libro.disponible && (
                                <p id="detalle-sin-stock" className="texto-suave detalle-nota">
                                    Vuelve más tarde: se liberará cuando alguien lo devuelva.
                                </p>
                            )}
                        </div>

                        <div aria-live="polite">
                            {exito && (
                                <p className="aviso aviso-exito aviso-compacto">
                                    <CircleCheck className="aviso-icono" size={18} strokeWidth={1.75} aria-hidden="true" />
                                    <span>
                                        {exito} <Link to="/prestamos">Ir a mis préstamos</Link>
                                    </span>
                                </p>
                            )}
                        </div>
                        {errorAccion !== null && <AvisoError error={errorAccion} compacto />}
                    </div>
                </article>
            )}
        </Pagina>
    );
}
