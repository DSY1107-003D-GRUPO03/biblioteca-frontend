export type TipoError = "sesion" | "permiso" | "red" | "no-encontrado" | "servidor" | "otro";

export interface ErrorDescrito {
    tipo : TipoError;
    titulo : string;
    detalle : string;
}

// Los servicios lanzan mensajes como "Error al obtener libros: 401" o "... (código 403)".
const PATRON_CODIGO = /(?::\s*|código\s+)(\d{3})\)?\s*$/;

function extraerCodigo(mensaje : string) : number | null {
    const coincidencia = PATRON_CODIGO.exec(mensaje);
    return coincidencia ? Number(coincidencia[1]) : null;
}

function esErrorDeRed(error : unknown, mensaje : string) : boolean {
    if (typeof navigator !== "undefined" && !navigator.onLine) return true;
    return error instanceof TypeError
        || /failed to fetch|networkerror|load failed|network request failed/i.test(mensaje);
}

function esErrorDeSesion(error : unknown, mensaje : string) : boolean {
    const nombre = error instanceof Error ? error.name : "";
    return /InteractionRequired|BrowserAuthError/i.test(nombre)
        || /no hay una cuenta autenticada|interaction_required|login_required/i.test(mensaje);
}

/** Traduce cualquier error de la API o de MSAL a un mensaje comprensible en español. */
export function describirError(error : unknown) : ErrorDescrito {
    const mensaje = error instanceof Error ? error.message : typeof error === "string" ? error : "";
    const codigo = extraerCodigo(mensaje);

    if (codigo === 401 || esErrorDeSesion(error, mensaje)) {
        return {
            tipo : "sesion",
            titulo : "Tu sesión expiró, vuelve a iniciar sesión",
            detalle : "Por seguridad necesitamos que confirmes tu identidad otra vez.",
        };
    }
    if (codigo === 403) {
        return {
            tipo : "permiso",
            titulo : "No tienes permiso para esta acción",
            detalle : "Si crees que es un error, pide a un administrador que revise tu cuenta.",
        };
    }
    if (esErrorDeRed(error, mensaje)) {
        return {
            tipo : "red",
            titulo : "No pudimos conectar con el servidor",
            detalle : "Revisa tu conexión a internet e inténtalo de nuevo.",
        };
    }
    if (codigo === 404) {
        return {
            tipo : "no-encontrado",
            titulo : "No encontramos lo que buscabas",
            detalle : "Es posible que haya sido eliminado o que el enlace no sea correcto.",
        };
    }
    // SyntaxError: la API respondió algo que no es JSON (p. ej. una página de error del proxy).
    if ((codigo !== null && codigo >= 500) || error instanceof SyntaxError) {
        return {
            tipo : "servidor",
            titulo : "El servicio no está disponible en este momento",
            detalle : "Estamos teniendo problemas para responder. Inténtalo de nuevo en unos minutos.",
        };
    }
    return {
        tipo : "otro",
        titulo : "Algo salió mal",
        detalle : mensaje || "Ocurrió un error inesperado. Inténtalo de nuevo.",
    };
}
