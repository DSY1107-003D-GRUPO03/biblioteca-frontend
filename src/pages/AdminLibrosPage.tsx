import { useState, type FormEvent } from "react";
import { Library, Lock, Plus, Settings, Trash2 } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import { crearLibro, eliminarLibro, obtenerLibrosPublicos, type NuevoLibroRequest } from "../services/libroService";
import { Pagina } from "../components/Pagina";
import { AvisoError } from "../components/AvisoError";
import { EstadoVacio } from "../components/EstadoVacio";
import { EsqueletoTabla } from "../components/Esqueletos";
import { InvitacionSesion } from "../components/InvitacionSesion";
import { useCargaAsincrona } from "../components/useCargaAsincrona";
import { plural } from "../components/formato";

const FORMULARIO_VACIO : NuevoLibroRequest = { titulo : "", autor : "", isbn : "", stock : 1 };

export function AdminLibrosPage() {
    const { isAuthenticated, tieneRolAdmin, getAccessToken } = useAuth();

    const rol = useCargaAsincrona(tieneRolAdmin, "rol-admin", isAuthenticated);
    const esAdmin = rol.datos === true;

    const { datos, cargando, error, recargar } = useCargaAsincrona(obtenerLibrosPublicos, "admin-libros");
    const libros = datos ?? [];

    const [ form, setForm ] = useState<NuevoLibroRequest>(FORMULARIO_VACIO);
    const [ creando, setCreando ] = useState(false);
    const [ eliminandoId, setEliminandoId ] = useState<number | null>(null);
    const [ errorAccion, setErrorAccion ] = useState<unknown>(null);

    async function handleCrear(e : FormEvent) {
        e.preventDefault();
        setErrorAccion(null);
        setCreando(true);

        try {
            const token = await getAccessToken();
            await crearLibro(form, token);
            setForm(FORMULARIO_VACIO);
            recargar();
        } catch (err) {
            setErrorAccion(err);
        } finally {
            setCreando(false);
        }
    }

    async function handleEliminar(id : number) {
        setErrorAccion(null);
        setEliminandoId(id);

        try {
            const token = await getAccessToken();
            await eliminarLibro(id, token);
            recargar();
        } catch (err) {
            setErrorAccion(err);
        } finally {
            setEliminandoId(null);
        }
    }

    if (!isAuthenticated) {
        return (
            <InvitacionSesion
                Icono={Settings}
                titulo="Inicia sesión para administrar el catálogo"
                descripcion="Esta sección permite agregar y eliminar libros. Solo está disponible para administradores."
            />
        );
    }

    if (rol.cargando) {
        return (
            <Pagina titulo="Administrar catálogo" descripcion="Verificando permisos…">
                <EsqueletoTabla etiqueta="Verificando permisos" cantidad={3} />
            </Pagina>
        );
    }

    if (!esAdmin) {
        return (
            <Pagina estrecha>
                <EstadoVacio
                    Icono={Lock}
                    titulo="No tienes permiso para esta acción"
                    descripcion="Administrar el catálogo requiere el rol de administrador. Si crees que es un error, pide a un administrador que revise tu cuenta."
                />
            </Pagina>
        );
    }

    return (
        <Pagina
            titulo="Administrar catálogo"
            descripcion={datos ? `${plural(libros.length, "título registrado", "títulos registrados")} en el catálogo` : "Agrega libros nuevos o elimina los que ya no están en la colección."}
        >
            <form className="tarjeta formulario" onSubmit={(e) => void handleCrear(e)} aria-labelledby="titulo-nuevo-libro">
                <h2 id="titulo-nuevo-libro" className="formulario-titulo">Agregar libro</h2>
                <div className="formulario-campos">
                    <label className="campo">
                        <span className="campo-etiqueta">Título</span>
                        <input
                            placeholder="Ej. Cien años de soledad"
                            value={form.titulo}
                            onChange={(e) => setForm({...form, titulo : e.target.value})}
                            required
                        />
                    </label>
                    <label className="campo">
                        <span className="campo-etiqueta">Autor</span>
                        <input
                            placeholder="Ej. Gabriel García Márquez"
                            value={form.autor}
                            onChange={(e) => setForm({...form, autor : e.target.value})}
                            required
                        />
                    </label>
                    <label className="campo">
                        <span className="campo-etiqueta">ISBN</span>
                        <input
                            placeholder="978-0-00-000000-1"
                            inputMode="numeric"
                            pattern="[0-9\-]{10,17}"
                            title="Solo dígitos y guiones, entre 10 y 17 caracteres (ej. 978-0-00-000000-1)"
                            value={form.isbn}
                            onChange={(e) => setForm({...form, isbn : e.target.value})}
                            required
                        />
                    </label>
                    <label className="campo">
                        <span className="campo-etiqueta">Stock</span>
                        <input
                            type="number"
                            min={0}
                            value={form.stock}
                            onChange={(e) => setForm({...form, stock : Number(e.target.value)})}
                            required
                        />
                    </label>
                </div>
                <div className="formulario-acciones">
                    <button type="submit" className="boton" disabled={creando}>
                        <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                        {creando ? "Agregando…" : "Agregar libro"}
                    </button>
                </div>
            </form>

            {errorAccion !== null && <AvisoError error={errorAccion} compacto />}

            <h2 className="seccion-titulo">Libros del catálogo</h2>

            {cargando && <EsqueletoTabla etiqueta="Cargando libros" />}

            {error !== null && <AvisoError error={error} onReintentar={recargar} />}

            {datos && (
                libros.length === 0 ? (
                    <EstadoVacio
                        Icono={Library}
                        titulo="Aún no hay libros en el catálogo"
                        descripcion="Usa el formulario de arriba para agregar el primero."
                    />
                ) : (
                    <div className="tarjeta tabla-contenedor">
                        <table className="tabla tabla-apilable">
                            <caption className="visualmente-oculto">Libros del catálogo</caption>
                            <thead>
                                <tr>
                                    <th scope="col">Título</th>
                                    <th scope="col">Autor</th>
                                    <th scope="col">Stock</th>
                                    <th scope="col" className="tabla-acciones">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {libros.map((libro) => (
                                    <tr key={libro.id}>
                                        <td data-etiqueta="Título" className="tabla-destacada">{libro.titulo}</td>
                                        <td data-etiqueta="Autor">{libro.autor}</td>
                                        <td data-etiqueta="Stock" className="numero">{libro.stock}</td>
                                        <td className="tabla-acciones">
                                            <button
                                                type="button"
                                                className="boton-peligro"
                                                disabled={eliminandoId === libro.id}
                                                aria-label={`Eliminar ${libro.titulo}`}
                                                onClick={() => void handleEliminar(libro.id)}
                                            >
                                                <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                                                {eliminandoId === libro.id ? "Eliminando…" : "Eliminar"}
                                            </button>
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
