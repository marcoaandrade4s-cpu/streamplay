let usuarioAtual = null, dadosUsuario = null, titulos = [], filtroTipo = 'todos';
const $ = id => document.getElementById(id);
const mostrar = id => ['telaLogin','telaPendente','telaRecusado','telaCatalogo','telaAdmin']
  .forEach(t => $(t).classList.toggle('hidden', t !== id));

async function entrarComGoogle(){
  try{
    const provider = new firebase.auth.GoogleAuthProvider();
    await auth.signInWithPopup(provider);
  }catch(e){ $('erroLogin').textContent = 'Erro ao entrar: ' + e.message; }
}
function sair(){ auth.signOut(); }

auth.onAuthStateChanged(async user => {
  usuarioAtual = user;
  $('btnSair').classList.toggle('hidden', !user);
  $('userEmail').textContent = user ? user.email : '';
  if(!user){ $('menu').classList.add('hidden'); mostrar('telaLogin'); return; }

  const ref = db.collection('usuarios').doc(user.uid);
  const snap = await ref.get();
  if(!snap.exists){
    // Primeiro acesso: cria cadastro PENDENTE (admin já nasce aprovado)
    await ref.set({
      nome: user.displayName || '', email: user.email,
      status: user.email === ADMIN_EMAIL ? 'aprovado' : 'pendente',
      criadoEm: firebase.firestore.FieldValue.serverTimestamp()
    });
  }
  // Escuta mudanças: se o admin aprovar, libera na hora
  ref.onSnapshot(s => {
    dadosUsuario = s.data();
    const aprovado = dadosUsuario.status === 'aprovado' || user.email === ADMIN_EMAIL;
    $('menu').classList.toggle('hidden', !aprovado);
    $('btnAdmin').classList.toggle('hidden', user.email !== ADMIN_EMAIL);
    if(aprovado){ mostrar('telaCatalogo'); ouvirTitulos(); }
    else if(dadosUsuario.status === 'recusado') mostrar('telaRecusado');
    else mostrar('telaPendente');
  });
});

function ouvirTitulos(){
  db.collection('titulos').orderBy('criadoEm','desc').onSnapshot(snap => {
    titulos = snap.docs.map(d => ({id:d.id, ...d.data()}));
    renderizar();
  });
}
function filtrar(tipo){ filtroTipo = tipo; mostrar('telaCatalogo'); renderizar(); }
function renderizar(){
  const termo = $('busca').value.toLowerCase();
  const lista = titulos.filter(t =>
    (filtroTipo==='todos' || t.tipo===filtroTipo) &&
    t.nome.toLowerCase().includes(termo));
  $('vazio').classList.toggle('hidden', lista.length > 0);
  $('grid').innerHTML = lista.map(t => `
    <div class="card">
      <h3>${t.nome}</h3>
      <p>${t.tipo} • ${t.genero} • ${t.ano||''}<br>
      ⭐ ${t.nota||'-'} • ${t.duracao||''}</p>
      <p>${t.sinopse||''}</p>
      ${usuarioAtual.email===ADMIN_EMAIL ? `<button onclick="excluirTitulo('${t.id}')">🗑 Excluir</button>` : ''}
    </div>`).join('');
}
async function excluirTitulo(id){ if(confirm('Excluir este título?')) await db.collection('titulos').doc(id).delete(); }

// ===== ADMIN =====
function mostrarAdmin(){ mostrar('telaAdmin'); ouvirUsuarios(); }
function voltarCatalogo(){ mostrar('telaCatalogo'); }
function ouvirUsuarios(){
  db.collection('usuarios').onSnapshot(snap => {
    const users = snap.docs.map(d => ({id:d.id, ...d.data()}));
    const pend = users.filter(u => u.status==='pendente');
    const aprov = users.filter(u => u.status==='aprovado');
    $('listaPendentes').innerHTML = pend.length ? pend.map(u => `
      <div class="usuario"><span>${u.nome}<br><small>${u.email}</small></span>
      <span><button class="aprovar" onclick="decidir('${u.id}','aprovado')">✅ Aprovar</button>
      <button class="recusar" onclick="decidir('${u.id}','recusado')">❌ Recusar</button></span></div>`).join('')
      : '<p>Nenhum pedido pendente 🎉</p>';
    $('listaAprovados').innerHTML = aprov.map(u => `
      <div class="usuario"><span>${u.nome}<br><small>${u.email}</small></span>
      ${u.email!==ADMIN_EMAIL ? `<button class="recusar" onclick="decidir('${u.id}','recusado')">Remover acesso</button>`:''}
      </div>`).join('');
  });
}
async function decidir(uid, status){ await db.collection('usuarios').doc(uid).update({status}); }

$('formTitulo').addEventListener('submit', async e => {
  e.preventDefault();
  await db.collection('titulos').add({
    nome:$('tNome').value, tipo:$('tTipo').value, genero:$('tGenero').value,
    ano:$('tAno').value, duracao:$('tDuracao').value, nota:$('tNota').value,
    sinopse:$('tSinopse').value,
    criadoEm: firebase.firestore.FieldValue.serverTimestamp()
  });
  e.target.reset(); alert('Título adicionado! 🎬');
});
