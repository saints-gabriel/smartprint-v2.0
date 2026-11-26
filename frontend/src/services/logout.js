import {CONFIG} from './authConfig.js';

export function SairDoSistema(urlLogin = '/login') {
    localStorage.removeItem(CONFIG.chaveSessao);
    localStorage.removeItem(CONFIG.chaveUsuario);
    sessionStorage.clear();

    window.location.replace(urlLogin);
}