/* SmartPrint · authConfig.js */

export const CONFIG = {
  usarMock: true,          // true = valida usando a lista MOCK_USUARIOS abaixo
  apiUrl: import.meta.env.VITE_LOGIN_API_URL || '',
  tentativasMax: 5,
  bloqueioSeg: 30,
  atrasoRedirecionamentoMs: 900,
  chaveSessao: 'smartprint_sessao',
  chaveUsuario: 'smartprint_ultimo_usuario',
  mostrarDemo: false       // false = esconde o bloco visual de credenciais na tela
};

export const DESTINOS = {
  administrador: { rotulo: 'Administrador', url: '/admin/painel' },
  gerente:       { rotulo: 'Gerente',       url: '/gerente/painel' },
  operacional:   { rotulo: 'Operacional',   url: '/comandas' },
  padrao:        { rotulo: 'Funcionário',   url: '/comandas' }
};

/* Credenciais mantidas para validação interna do login */
export const MOCK_USUARIOS = [
  { nome: 'Ana Souza',  usuario: 'admin',       email: 'admin@smartprint.com',       senha: 'admin123', perfil: 'administrador' },
  { nome: 'Bruno Lima', usuario: 'gerente',     email: 'gerente@smartprint.com',     senha: 'gerente123', perfil: 'gerente' },
  { nome: 'Carla Dias', usuario: 'operacional', email: 'operacional@smartprint.com', senha: 'oper123',   perfil: 'operacional' }
];

export async function autenticar(usuario, senha) {
  if (CONFIG.usarMock) {
    await new Promise(r => setTimeout(r, 600)); // Simula latência de rede
    const u = usuario.trim().toLowerCase();
    const achado = MOCK_USUARIOS.find(m => (m.usuario === u || m.email === u) && m.senha === senha);
    if (!achado) throw Object.assign(new Error('Credenciais inválidas'), { codigo: 'CREDENCIAIS' });
    return { nome: achado.nome, perfil: achado.perfil, token: 'token-demo' };
  }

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