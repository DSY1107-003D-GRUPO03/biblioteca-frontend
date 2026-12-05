import { useCallback, useEffect, useEffectEvent, useState } from "react";

interface EstadoCarga<T> {
    clave : string | null;
    datos : T | null;
    error : unknown;
}

/**
 * Ejecuta una carga asíncrona cada vez que cambia `clave` (o al llamar a `recargar`).
 * El estado "cargando" se deriva comparando la clave pedida con la última resuelta,
 * así el efecto solo actualiza el estado cuando la promesa termina.
 */
export function useCargaAsincrona<T>(cargar : () => Promise<T>, clave : string, activo = true) {
    const [ estado, setEstado ] = useState<EstadoCarga<T>>({ clave : null, datos : null, error : null });
    const [ version, setVersion ] = useState(0);
    const claveActual = `${clave}#${version}`;

    const ejecutarCarga = useEffectEvent(cargar);

    useEffect(() => {
        if (!activo) return;
        let vigente = true;

        ejecutarCarga()
            .then((datos) => {
                if (vigente) setEstado({ clave : claveActual, datos, error : null });
            })
            .catch((error : unknown) => {
                if (vigente) setEstado({ clave : claveActual, datos : null, error });
            });

        return () => {
            vigente = false;
        };
    }, [claveActual, activo]);

    const recargar = useCallback(() => setVersion((v) => v + 1), []);

    const actualizar = useCallback((cambio : (datos : T) => T) => {
        setEstado((previo) => (previo.datos === null ? previo : { ...previo, datos : cambio(previo.datos) }));
    }, []);

    const cargando = activo && estado.clave !== claveActual;

    return {
        datos : cargando ? null : estado.datos,
        error : cargando ? null : estado.error,
        cargando,
        recargar,
        actualizar,
    };
}
