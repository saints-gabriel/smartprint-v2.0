import { useEffect, useState } from "react";
import { INTERVALO_STATUS_IMPRESSORA } from "../config.js";
import { conectarImpressora, statusImpressora } from "../services/impressora.js";

export const useStatusImpressora = () => {
    const [status, setStatus] = useState({ esp32: false, impressora: false });
    const [conectando, setConectando] = useState(false);
    const [versao, setVersao] = useState(0);

    // Consulta o ESP32 ao montar, a cada intervalo e quando `versao` muda.
    useEffect(() => {
        let ativo = true;
        const consultar = () =>
            statusImpressora().then((novo) => {
                if (ativo) setStatus(novo);
            });

        consultar();
        const intervalo = setInterval(consultar, INTERVALO_STATUS_IMPRESSORA);
        return () => {
            ativo = false;
            clearInterval(intervalo);
        };
    }, [versao]);

    const conectar = async () => {
        setConectando(true);
        try {
            await conectarImpressora();
        } catch {
            // o status consultado em seguida reflete o resultado real
        } finally {
            setVersao((atual) => atual + 1);
            setConectando(false);
        }
    };

    return { ...status, conectando, conectar };
};
