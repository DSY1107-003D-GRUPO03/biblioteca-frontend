import { CircleAlert, Lock, LogIn, RotateCcw, ServerCrash, WifiOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import { describirError, type TipoError } from "./errores";

const ICONOS : Record<TipoError, LucideIcon> = {
    sesion : LogIn,
    permiso : Lock,
    red : WifiOff,
    "no-encontrado" : CircleAlert,
    servidor : ServerCrash,
    otro : CircleAlert,
};

interface AvisoErrorProps {
    error : unknown;
    onReintentar? : () => void;
    compacto? : boolean;
}

/** Muestra un error comprensible y, según el caso, la acción para resolverlo. */
export function AvisoError({ error, onReintentar, compacto = false } : AvisoErrorProps) {
    const { login } = useAuth();
    const { tipo, titulo, detalle } = describirError(error);
    const Icono = ICONOS[tipo];
    const puedeReintentar = onReintentar && tipo !== "sesion" && tipo !== "permiso";

    return (
        <div className={compacto ? "aviso aviso-error aviso-compacto" : "aviso aviso-error"} role="alert">
            <Icono className="aviso-icono" size={compacto ? 18 : 22} strokeWidth={1.75} aria-hidden="true" />
            <div className="aviso-cuerpo">
                <p className="aviso-titulo">{titulo}</p>
                <p className="aviso-detalle">{detalle}</p>
                {(tipo === "sesion" || puedeReintentar) && (
                    <div className="aviso-acciones">
                        {tipo === "sesion" && (
                            <button type="button" className="boton" onClick={() => void login()}>
                                <LogIn size={18} strokeWidth={1.75} aria-hidden="true" />
                                Iniciar sesión
                            </button>
                        )}
                        {puedeReintentar && (
                            <button type="button" className="boton-secundario" onClick={onReintentar}>
                                <RotateCcw size={18} strokeWidth={1.75} aria-hidden="true" />
                                Reintentar
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
