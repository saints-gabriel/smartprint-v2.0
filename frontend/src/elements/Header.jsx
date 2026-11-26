import { useStatusImpressora } from "../hooks/useStatusImpressora.js";
import { useNavigate, Link } from "react-router-dom";
import { CONFIG, DESTINOS } from "../services/authConfig.js";

export const Header = () => {
    const { esp32, impressora, conectando, conectar } = useStatusImpressora();
    const navigate = useNavigate();
    let perfil = null;
    try { perfil = JSON.parse(sessionStorage.getItem(CONFIG.chaveSessao) || "null")?.perfil; } catch {}

    const sair = () => {
        sessionStorage.removeItem(CONFIG.chaveSessao);
        navigate("/", { replace: true });
    };

    return (
        <header className="bg-white p-3 rounded-sm">
            <div className="container mx-auto flex justify-between items-center">
                <h1 className="text-xl font-bold">SmartPrint</h1>

                <nav className="flex items-center space-x-2 mx-5">
                    {perfil === "administrador" || perfil === "gerente" ? (
                        <Link className="px-3 py-2 rounded-md bg-gray-100" to="/gerente/painel">Gerência</Link>
                    ) : null}
                    {["administrador", "gerente", "operacional"].includes(perfil) ? (
                        <Link className="px-3 py-2 rounded-md bg-gray-100" to="/comandas">Comandas</Link>
                    ) : null}
                    {["administrador", "operacional", "cozinheiro"].includes(perfil) ? (
                        <Link className="px-3 py-2 rounded-md bg-gray-100" to="/cozinha">Cozinha</Link>
                    ) : null}
                    {["administrador", "gerente", "operacional"].includes(perfil) ? (
                        <Link className="px-3 py-2 rounded-md bg-gray-100" to="/caixa">Caixa</Link>
                    ) : null}
                    <button
                        type="button"
                        onClick={conectar}
                        disabled={!esp32 || conectando}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-md transition-colors disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                        {conectando ? "Conectando..." : "Conectar impressora"}
                    </button>
                    {impressora ? (
                        <p className="px-4 py-2 bg-green-100 text-green-500 rounded-md">Impressora Conectada</p>
                    ) : (
                        <p className="px-4 py-2 bg-red-100 text-red-500 rounded-md">
                            {esp32 ? "Impressora Desconectada" : "ESP32 Offline"}
                        </p>
                    )}
                    <button type="button" onClick={sair} className="px-3 py-2 rounded-md bg-red-100 text-red-700">
                        Sair
                    </button>
                </nav>
            </div>
        </header>
    );
};
