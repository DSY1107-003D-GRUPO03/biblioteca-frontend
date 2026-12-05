import type { PropsWithChildren } from "react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import { InvitacionSesion } from "./InvitacionSesion";

interface RequiereSesionProps {
    Icono : LucideIcon;
    titulo : string;
    descripcion : string;
}

/** Misma regla que ProtectedRoute, pero con una invitación a iniciar sesión propia de cada vista. */
export function RequiereSesion({ Icono, titulo, descripcion, children } : PropsWithChildren<RequiereSesionProps>) {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <InvitacionSesion Icono={Icono} titulo={titulo} descripcion={descripcion} />;
    }

    return <>{children}</>;
}
