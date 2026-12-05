import { LogIn } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import { Pagina } from "./Pagina";

interface InvitacionSesionProps {
    Icono : LucideIcon;
    titulo : string;
    descripcion : string;
}

/** Pantalla que invita a iniciar sesión cuando una vista requiere cuenta. */
export function InvitacionSesion({ Icono, titulo, descripcion } : InvitacionSesionProps) {
    const { login } = useAuth();

    return (
        <Pagina estrecha>
            <section className="tarjeta invitacion" aria-labelledby="invitacion-titulo">
                <span className="invitacion-icono" aria-hidden="true">
                    <Icono size={32} strokeWidth={1.5} />
                </span>
                <h1 id="invitacion-titulo" className="invitacion-titulo">{titulo}</h1>
                <p className="invitacion-descripcion">{descripcion}</p>
                <button type="button" className="boton boton-grande" onClick={() => void login()}>
                    <LogIn size={18} strokeWidth={1.75} aria-hidden="true" />
                    Iniciar sesión
                </button>
                <p className="invitacion-nota">Te llevaremos al inicio de sesión de Microsoft y volverás aquí.</p>
            </section>
        </Pagina>
    );
}
