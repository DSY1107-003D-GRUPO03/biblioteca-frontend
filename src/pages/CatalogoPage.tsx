import { useState } from "react";
import { Link } from "react-router-dom";
import { BookX, Library, Search } from "lucide-react";
import type { Libro } from "../types/Libro";
import { obtenerLibrosPublicos } from "../services/libroService";
import { Pagina } from "../components/Pagina";
import { AvisoError } from "../components/AvisoError";
import { EstadoVacio } from "../components/EstadoVacio";
import { EsqueletoCatalogo } from "../components/Esqueletos";
import { PortadaLibro } from "../components/PortadaLibro";
import { useCargaAsincrona } from "../components/useCargaAsincrona";
import { plural } from "../components/formato";

function normalizar(texto : string) {
    return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function TarjetaLibro({ libro } : { libro : Libro }) {
    return (
        <li className="tarjeta libro-tarjeta">
            <PortadaLibro id={libro.id} titulo={libro.titulo} />
            <div className="libro-cuerpo">
                <h2 className="libro-titulo">
                    <Link to={`/libros/${libro.id}`} className="enlace-tarjeta">{libro.titulo}</Link>
                </h2>
                <p className="libro-autor">{libro.autor}</p>
                <span className={libro.disponible ? "etiqueta" : "etiqueta etiqueta-alerta"}>
                    {libro.disponible ? plural(libro.stock, "disponible", "disponibles") : "Sin stock"}
                </span>
            </div>
        </li>
    );
}

export function CatalogoPage() {

    const { datos, cargando, error, recargar } = useCargaAsincrona(obtenerLibrosPublicos, "catalogo");
    const [ busqueda, setBusqueda ] = useState("");

    const libros = datos ?? [];
    const termino = normalizar(busqueda.trim());
    const filtrados = termino
        ? libros.filter((l) => normalizar(`${l.titulo} ${l.autor}`).includes(termino))
        : libros;
    const disponibles = libros.filter((l) => l.disponible).length;

    return (
        <Pagina
            titulo="Catálogo de libros"
            descripcion={datos
                ? `${plural(libros.length, "título", "títulos")} en la colección · ${disponibles} con ejemplares disponibles`
                : "Explora la colección y revisa la disponibilidad de cada título."}
        >
            {cargando && <EsqueletoCatalogo etiqueta="Cargando catálogo" />}

            {error !== null && <AvisoError error={error} onReintentar={recargar} />}

            {datos && (
                libros.length === 0 ? (
                    <EstadoVacio
                        Icono={Library}
                        titulo="El catálogo está vacío"
                        descripcion="Todavía no se han registrado libros. Cuando un administrador los agregue, aparecerán aquí."
                    />
                ) : (
                    <>
                        <div className="barra-herramientas">
                            <label className="buscador">
                                <span className="visualmente-oculto">Buscar por título o autor</span>
                                <Search className="buscador-icono" size={18} strokeWidth={1.75} aria-hidden="true" />
                                <input
                                    type="search"
                                    placeholder="Buscar por título o autor"
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                />
                            </label>
                            {termino && (
                                <p className="texto-suave barra-resultado" role="status">
                                    {plural(filtrados.length, "resultado", "resultados")}
                                </p>
                            )}
                        </div>

                        {filtrados.length === 0 ? (
                            <EstadoVacio
                                Icono={BookX}
                                titulo="No encontramos coincidencias"
                                descripcion={<>No hay libros que coincidan con «{busqueda.trim()}». Prueba con otro título o autor.</>}
                                accion={
                                    <button type="button" className="boton-secundario" onClick={() => setBusqueda("")}>
                                        Limpiar búsqueda
                                    </button>
                                }
                            />
                        ) : (
                            <ul className="catalogo">
                                {filtrados.map((libro) => (
                                    <TarjetaLibro key={libro.id} libro={libro} />
                                ))}
                            </ul>
                        )}
                    </>
                )
            )}
        </Pagina>
    );
}
