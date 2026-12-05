import { BarChart3, BookOpen, CornerDownLeft, Hourglass, PackageCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import type { LibroEstadistica } from "../types/Estadisticas";
import { obtenerEstadisticas } from "../services/analiticaService";
import { Pagina } from "../components/Pagina";
import { AvisoError } from "../components/AvisoError";
import { EstadoVacio } from "../components/EstadoVacio";
import { EsqueletoEstadisticas } from "../components/Esqueletos";
import { useCargaAsincrona } from "../components/useCargaAsincrona";
import { plural } from "../components/formato";

function tituloLibro(libro : LibroEstadistica) {
    return libro.titulo ?? `Libro #${libro.libroId}`;
}

function TarjetaTotal({ etiqueta, valor, Icono } : { etiqueta : string; valor : number; Icono : LucideIcon }) {
    return (
        <div className="tarjeta total">
            <div>
                <p className="total-etiqueta">{etiqueta}</p>
                <p className="total-numero">{valor}</p>
            </div>
            <span className="total-icono" aria-hidden="true">
                <Icono size={20} strokeWidth={1.75} />
            </span>
        </div>
    );
}

export function EstadisticasPage() {

    const { getAccessToken } = useAuth();
    const { datos, cargando, error, recargar } = useCargaAsincrona(
        () => getAccessToken().then((token) => obtenerEstadisticas(token)),
        "estadisticas",
    );

    const vacio = datos !== null
        && datos.totalPrestamos === 0
        && datos.masPrestados.length === 0
        && datos.sinStock.length === 0;

    const maximo = datos ? Math.max(1, ...datos.masPrestados.map((l) => l.prestamos)) : 1;

    return (
        <Pagina
            titulo="Estadísticas"
            descripcion="Resumen de la actividad de la biblioteca: préstamos, devoluciones y libros más solicitados."
        >
            {cargando && <EsqueletoEstadisticas etiqueta="Cargando estadísticas" />}

            {error !== null && <AvisoError error={error} onReintentar={recargar} />}

            {datos && (
                vacio ? (
                    <EstadoVacio
                        Icono={BarChart3}
                        titulo="Aún no hay datos para mostrar"
                        descripcion="Cuando se registren los primeros préstamos, las estadísticas aparecerán aquí."
                    />
                ) : (
                    <>
                        <div className="totales">
                            <TarjetaTotal etiqueta="Total préstamos" valor={datos.totalPrestamos} Icono={BookOpen} />
                            <TarjetaTotal etiqueta="Devoluciones" valor={datos.totalDevoluciones} Icono={CornerDownLeft} />
                            <TarjetaTotal etiqueta="Préstamos activos" valor={datos.prestamosActivos} Icono={Hourglass} />
                        </div>

                        <div className="estadisticas-secciones">
                            <section className="seccion" aria-labelledby="titulo-mas-prestados">
                                <h2 id="titulo-mas-prestados">Más prestados</h2>
                                {datos.masPrestados.length === 0 ? (
                                    <p className="texto-suave">Todavía no hay libros prestados.</p>
                                ) : (
                                    <ol className="ranking tarjeta">
                                        {datos.masPrestados.map((libro, i) => (
                                            <li key={libro.libroId} className="ranking-fila">
                                                <span className="ranking-posicion">{i + 1}</span>
                                                <div className="ranking-cuerpo">
                                                    <span className="ranking-titulo">{tituloLibro(libro)}</span>
                                                    <progress
                                                        className="ranking-barra"
                                                        value={libro.prestamos}
                                                        max={maximo}
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                                <span className="ranking-cantidad numero">
                                                    {plural(libro.prestamos, "préstamo", "préstamos")}
                                                </span>
                                            </li>
                                        ))}
                                    </ol>
                                )}
                            </section>

                            <section className="seccion" aria-labelledby="titulo-sin-stock">
                                <h2 id="titulo-sin-stock">Sin stock</h2>
                                {datos.sinStock.length === 0 ? (
                                    <div className="tarjeta aviso-positivo">
                                        <PackageCheck size={20} strokeWidth={1.75} aria-hidden="true" />
                                        <p>Todos los libros tienen ejemplares disponibles.</p>
                                    </div>
                                ) : (
                                    <ul className="sin-stock-lista">
                                        {datos.sinStock.map((libro) => (
                                            <li key={libro.libroId} className="tarjeta sin-stock">
                                                <span className="sin-stock-titulo">{tituloLibro(libro)}</span>
                                                <span className="etiqueta etiqueta-alerta">Stock: {libro.stock ?? 0}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        </div>
                    </>
                )
            )}
        </Pagina>
    );
}
