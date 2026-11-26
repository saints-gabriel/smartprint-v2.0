import {SairDoSistema} from '../services/logout.js';

export function BotaoLogout({confirmar = false , texto = 'Sair', className = ''}) {
    function handleClick() {
        if (confirmar && !window.confirm('Deseja sair do sistema?')) {
            return;
        }
        SairDoSistema();
    }

    return  (
        <button type="button" 
        onClick={handleClick} 
        className={`bg-gray-200 text-gray-900 font-semibold px-4 py-2 rounded-full hover:bg-gray-300 cursor-pointer shrink-0 ${className}`}
        >
            {texto}
            </button>
    );
}