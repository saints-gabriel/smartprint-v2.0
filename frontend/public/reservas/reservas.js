const CONFIG = {
  nome: 'Casa Modelo',
  whatsapp: '5547999999999',         
  maxPessoas: 12,
  intervaloMin: 30,
  diasFechado: [1],                   
  turnos: [
    { nome: 'Almoço', ini: '11:30', fim: '14:30' },
    { nome: 'Jantar', ini: '18:30', fim: '22:30' }
  ],
  diasAdiante: 60,
  apiUrl: '',                        
  storageKey: 'smartprint_reservas'
};

const $ = id => document.getElementById(id);
const DIAS = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const estado = { pessoas: 2, hora: '', codigo: '' };
let enviada = false;

/* helpers */
const pad = n => String(n).padStart(2,'0');
const toMin = h => { const [a,b] = h.split(':').map(Number); return a*60+b; };
const fromMin = m => pad(Math.floor(m/60)) + ':' + pad(m%60);
const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
const parseISO = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const fmtData = s => { const d = parseISO(s); return `${DIAS[d.getDay()].slice(0,3)}, ${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`; };
const gerarCodigo = () => {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = '';
  for (let i=0;i<4;i++) s += c[Math.floor(Math.random()*c.length)];
  return 'R-' + s;
};

document.querySelectorAll('[data-brand]').forEach(e => e.textContent = CONFIG.nome);
document.querySelectorAll('[data-max]').forEach(e => e.textContent = CONFIG.maxPessoas);
document.title = 'Reservas · ' + CONFIG.nome;
const tel = CONFIG.whatsapp.replace(/\D/g,'');
const telFmt = tel.length >= 12 ? `(${tel.slice(2,4)}) ${tel.slice(4,9)}-${tel.slice(9)}` : tel;
$('f-tel').textContent = telFmt; $('f-tel').href = 'https://wa.me/' + tel;

(() => {
  const linhas = [];
  for (let i=0;i<7;i++){
    const d = (i+1)%7; 
    const fechado = CONFIG.diasFechado.includes(d);
    const txt = fechado ? 'Fechado' : CONFIG.turnos.map(t => `${t.ini} às ${t.fim}`).join(' e ');
    linhas.push(`<tr><th>${DIAS[d]}</th><td class="${fechado?'closed':''}">${txt}</td></tr>`);
  }
  $('tabela').innerHTML = linhas.join('');
})();

const inputData = $('data');
inputData.min = hojeISO();
const max = new Date(); max.setDate(max.getDate()+CONFIG.diasAdiante);
inputData.max = `${max.getFullYear()}-${pad(max.getMonth()+1)}-${pad(max.getDate())}`;

function renderSlots(){
  const box = $('slots');
  estado.hora = ''; atualizarTicket();
  const v = inputData.value;
  if (!v){ box.innerHTML = '<p class="slots-empty">Escolha a data para ver os horários disponíveis.</p>'; return; }
  const d = parseISO(v);
  if (CONFIG.diasFechado.includes(d.getDay())){
    box.innerHTML = `<p class="slots-empty">Fechamos às ${DIAS[d.getDay()].toLowerCase()}s. Escolha outro dia.</p>`; return;
  }
  const agora = new Date();
  const ehHoje = v === hojeISO();
  const minAgora = agora.getHours()*60 + agora.getMinutes() + 60; 
  let html = '', total = 0;
  CONFIG.turnos.forEach((t, ti) => {
    let chips = '';
    for (let m = toMin(t.ini); m <= toMin(t.fim); m += CONFIG.intervaloMin){
      if (ehHoje && m < minAgora) continue;
      const h = fromMin(m); total++;
      chips += `<input type="radio" name="hora" id="h${ti}-${m}" value="${h}"><label for="h${ti}-${m}">${h}</label>`;
    }
    if (chips) html += `<div class="turno"><b>${t.nome}</b><div class="chips">${chips}</div></div>`;
  });
  box.innerHTML = total ? html : '<p class="slots-empty">Não há mais horários hoje. Escolha outro dia.</p>';
}
inputData.addEventListener('change', () => { renderSlots(); $('e-data').textContent=''; inputData.removeAttribute('aria-invalid'); });
$('slots').addEventListener('change', e => {
  if (e.target.name === 'hora'){ estado.hora = e.target.value; $('e-hora').textContent=''; atualizarTicket(); }
});

function setPessoas(n){
  estado.pessoas = Math.min(CONFIG.maxPessoas, Math.max(1, n));
  $('qtd').textContent = estado.pessoas;
  atualizarTicket();
}
$('menos').onclick = () => setPessoas(estado.pessoas-1);
$('mais').onclick = () => setPessoas(estado.pessoas+1);

$('tel').addEventListener('input', e => {
  let v = e.target.value.replace(/\D/g,'').slice(0,11);
  if (v.length > 6) v = `(${v.slice(0,2)}) ${v.slice(2, v.length>10?7:6)}-${v.slice(v.length>10?7:6)}`;
  else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
  e.target.value = v;
});

function setRow(id, valor, vazio='—'){
  const el = $(id);
  el.textContent = valor || vazio;
  el.classList.toggle('empty', !valor);
}
function atualizarTicket(){
  if (enviada) return;
  setRow('t-nome', $('nome').value.trim());
  setRow('t-data', inputData.value ? fmtData(inputData.value) : '');
  setRow('t-hora', estado.hora);
  $('t-pessoas').textContent = estado.pessoas + (estado.pessoas===1 ? ' pessoa' : ' pessoas');
  $('t-area').textContent = document.querySelector('input[name=area]:checked').value;
  const o = $('obs').value.trim();
  $('t-obs-row').hidden = !o; $('t-obs').textContent = o;
}
['nome','obs'].forEach(id => $(id).addEventListener('input', atualizarTicket));
$('areas').addEventListener('change', atualizarTicket);

function erro(campoId, msgId, msg){
  $(msgId).textContent = msg;
  if (campoId) $(campoId).setAttribute('aria-invalid','true');
}
function validar(){
  let ok = true, primeiro = null;
  ['nome','tel','data'].forEach(id => { $(id).removeAttribute('aria-invalid'); $('e-'+id).textContent=''; });
  $('e-hora').textContent='';
  const falha = (id, eid, msg) => { erro(id, eid, msg); ok = false; primeiro = primeiro || $(id || 'slots'); };

  if ($('nome').value.trim().length < 2) falha('nome','e-nome','Digite seu nome.');
  if ($('tel').value.replace(/\D/g,'').length < 10) falha('tel','e-tel','Digite um telefone com DDD.');
  if (!inputData.value) falha('data','e-data','Escolha uma data.');
  else if (CONFIG.diasFechado.includes(parseISO(inputData.value).getDay())) falha('data','e-data','Estamos fechados nesse dia.');
  if (!estado.hora) falha(null,'e-hora','Escolha um horário.');
  if (primeiro && primeiro.focus) primeiro.focus();
  return ok;
}

$('form').addEventListener('submit', async ev => {
  ev.preventDefault();
  if (enviada || !validar()) return;

  const reserva = {
    codigo: gerarCodigo(),
    nome: $('nome').value.trim(),
    telefone: $('tel').value,
    data: inputData.value,
    hora: estado.hora,
    pessoas: estado.pessoas,
    area: document.querySelector('input[name=area]:checked').value,
    obs: $('obs').value.trim(),
    status: 'confirmada',
    criadaEm: new Date().toISOString()
  };

  const btn = $('enviar'); btn.disabled = true; btn.textContent = 'Enviando…';
  const st = $('status'); st.className = 'status'; st.textContent = '';

  try {
    if (CONFIG.apiUrl){
      const r = await fetch(CONFIG.apiUrl, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(reserva) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
    }
    try {
      const lista = JSON.parse(localStorage.getItem(CONFIG.storageKey) || '[]');
      lista.push(reserva);
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(lista));
    } catch(_) { /* armazenamento indisponível: segue sem salvar local */ }
  } catch (e) {
    btn.disabled = false; btn.textContent = 'Confirmar reserva';
    st.className = 'status bad';
    st.textContent = 'Não foi possível enviar a reserva. Verifique a conexão e tente de novo.';
    return;
  }

  enviada = true;
  estado.codigo = reserva.codigo;
  $('t-code').textContent = reserva.codigo;
  $('t-stamp').textContent = 'RESERVA CONFIRMADA';
  $('ticket').classList.add('ok');
  btn.hidden = true;
  st.className = 'status ok';
  st.textContent = `Pronto, ${reserva.nome.split(' ')[0]}! Sua reserva ${reserva.codigo} está confirmada para ${fmtData(reserva.data)} às ${reserva.hora}.`;
  const msg = `Olá! Fiz a reserva ${reserva.codigo} em nome de ${reserva.nome} para ${fmtData(reserva.data)} às ${reserva.hora} (${reserva.pessoas} pessoas).`;
  $('zap').href = `https://wa.me/${tel}?text=${encodeURIComponent(msg)}`;
  $('done').hidden = false;
  $('ticket').scrollIntoView({behavior:'smooth', block:'center'});
});

$('imprimir').onclick = () => window.print();

$('nova').onclick = () => {
  enviada = false; estado.hora = ''; estado.codigo = '';
  $('form').reset(); setPessoas(2); renderSlots();
  $('t-code').textContent = 'R-····';
  $('t-stamp').textContent = 'AGUARDANDO DADOS';
  $('ticket').classList.remove('ok');
  $('enviar').hidden = false; $('enviar').disabled = false; $('enviar').textContent = 'Confirmar reserva';
  $('status').textContent = ''; $('done').hidden = true;
  atualizarTicket();
  $('nome').focus();
};

atualizarTicket();