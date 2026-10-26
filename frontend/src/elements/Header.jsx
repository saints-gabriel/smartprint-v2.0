import { useStatusImpressora } from "../hooks/useStatusImpressora.js";

export const Header = () => {
    const { esp32, impressora, conectando, conectar } = useStatusImpressora();

    return (
        <header className="bg-white p-4 rounded-sm">
            <div className="container mx-auto flex justify-between items-center">
                <h1 className="text-xl font-bold">SmartPrint</h1>

                <div className="flex space-x-2">
                    <button className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-md transition-colors">
                        Carregar Logs
                    </button>
                    <button className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 rounded-md transition-colors">
                        Testar Logs
                    </button>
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
                </div>
            </div>
        </header>
    );
};
