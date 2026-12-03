/* SmartPrint · authConfig.js */

import { API_URL } from '../config.js'

export const CONFIG = {
  apiUrl: import.meta.env.VITE_LOGIN_API_URL || `${API_URL || 'http://localhost:3333'}/api/auth/login`,
  tentativasMax: 5,
  bloqueioSeg: 30,
  atrasoRedirecionamentoMs: 900,
  chaveSessao: 'smartprint_sessao',
  chaveUsuario: 'smartprint_ultimo_usuario',
  mostrarDemo: false       // false = esconde o bloco visual de credenciais na tela
};

export const DESTINOS = {
  administrador: { rotulo: 'Administrador', url: '/gerente/painel' },
  gerente:       { rotulo: 'Gerente',       url: '/gerente/painel' },
  operacional:   { rotulo: 'Operacional',   url: '/comandas' },
  cozinheiro:        { rotulo: 'Cozinheiro',   url: '/cozinha' }
};

export async function autenticar(usuario, senha) {
  let resp;
  try {
    resp = await fetch(CONFIG.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: usuario.trim(), senha })
    });
  } catch {
    throw Object.assign(new Error('Sem conexão'), { codigo: 'REDE' });
  }

  if (resp.status === 401 || resp.status === 403)
    throw Object.assign(new Error('Credenciais inválidas'), { codigo: 'CREDENCIAIS' });
  if (!resp.ok)
    throw Object.assign(new Error('Erro do servidor'), { codigo: 'REDE' });

  return resp.json();
}