import { useState } from "react";
import { History } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import { obtenerHistorial } from "../services/historialService";
import { Pagina } from "../components/Pagina";
import { AvisoError } from "../components/AvisoError";
import { EstadoVacio } from "../components/EstadoVacio";
import { EsqueletoTabla } from "../components/Esqueletos";
import { useCargaAsincrona } from "../components/useCargaAsincrona";
import { formatearFechaHora, plural } from "../components/formato";

const TIPOS = [
    "prestamo.creado",
    "prestamo.devuelto",
    "libro.creado",
    "libro.eliminado",
];

const NOMBRES_TIPO : Record<string, string> = {
    "prestamo.creado" : "Préstamo creado",
    "prestamo.devuelto" : "Préstamo devuelto",
    "libro.creado" : "Libro creado",
    "libro.eliminado" : "Libro eliminado",
};

function claseTipo(tipo : string) {
    if (tipo.endsWith(".eliminado")) return "etiqueta etiqueta-alerta";
    if (tipo.startsWith("prestamo.")) return "etiqueta etiqueta-laton";
    return "etiqueta";
}

export function HistorialPage() {

    const { getAccessToken } = useAuth();
    const [ tipo, setTipo ] = useState("");
    const { datos, cargando, error, recargar } = useCargaAsincrona(
        () => getAccessToken().then((token) => obtenerHistorial(token, tipo || undefined)),
        tipo,
    );

    const entradas = datos ?? [];

    return (
        <Pagina
            titulo="Historial de eventos"
            descripcion="Registro de préstamos, devoluciones y cambios en el catálogo."
        >
            <div className="barra-herramientas">
                <label className="campo filtro">
                    <span className="campo-etiqueta">Filtrar por tipo</span>
                    <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                        <option value="">Todos los eventos</option>
                        {TIPOS.map((t) => (
                            <option key={t} value={t}>{NOMBRES_TIPO[t] ?? t}</option>
                        ))}
                    </select>
                </label>
                {datos && entradas.length > 0 && (
                    <p className="texto-suave barra-resultado" role="status">
                        {plural(entradas.length, "evento", "eventos")}
                    </p>
                )}
            </div>

            {cargando && <EsqueletoTabla etiqueta="Cargando historial" />}

            {error !== null && <AvisoError error={error} onReintentar={recargar} />}

            {datos && (
                entradas.length === 0 ? (
                    <EstadoVacio
                        Icono={History}
                        titulo={tipo ? "No hay eventos de este tipo" : "Aún no hay eventos registrados"}
                        descripcion={tipo
                            ? "Prueba con otro filtro o muestra todos los eventos."
                            : "Cuando se presten, devuelvan o agreguen libros, cada movimiento quedará registrado aquí."}
                        accion={tipo ? (
                            <button type="button" className="boton-secundario" onClick={() => setTipo("")}>
                                Ver todos los eventos
                            </button>
                        ) : undefined}
                    />
                ) : (
                    <div className="tarjeta tabla-contenedor">
                        <table className="tabla tabla-apilable">
                            <caption className="visualmente-oculto">Historial de eventos</caption>
                            <thead>
                                <tr>
                                    <th scope="col">Fecha</th>
                                    <th scope="col">Tipo</th>
                                    <th scope="col">Libro</th>
                                    <th scope="col">Préstamo</th>
                                    <th scope="col">Usuario</th>
                                </tr>
                            </thead>
                            <tbody>
                                {entradas.map((e) => (
                                    <tr key={e.id}>
                                        <td data-etiqueta="Fecha" className="numero">{formatearFechaHora(e.recibidoEn)}</td>
                                        <td data-etiqueta="Tipo"><span className={claseTipo(e.tipo)}>{NOMBRES_TIPO[e.tipo] ?? e.tipo}</span></td>
                                        <td data-etiqueta="Libro" className="numero">{e.libroId !== null ? `#${e.libroId}` : "—"}</td>
                                        <td data-etiqueta="Préstamo" className="numero">{e.prestamoId !== null ? `#${e.prestamoId}` : "—"}</td>
                                        <td data-etiqueta="Usuario">
                                            {e.usuario
                                                ? <span className="codigo" title={e.usuario}>{e.usuario.slice(0, 8)}…</span>
                                                : "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            )}
        </Pagina>
    );
}
