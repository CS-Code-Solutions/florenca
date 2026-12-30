const $ = s => document.querySelector(s);
let f, D = structuredClone(window.DADOS), fotos = {}, aba = 'Banner';
const ROTULOS = { chamada: 'Chamada', titulo: 'Título', texto: 'Texto', destaqueTit: 'Título do destaque', destaqueTxt: 'Texto do destaque', projetosTit: 'Título dos projetos', processoTit: 'Título das etapas', contatoTit: 'Título do contato', contatoTxt: 'Texto do contato', rodape: 'Rodapé', whatsapp: 'WhatsApp com DDI e DDD (55...)', telefone: 'Telefone', instagram: 'Instagram', email: 'E-mail', endereco: 'Endereço', cidade: 'Cidade', logo: 'Logo', destaque: 'Foto de destaque' };
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
const aviso = t => $('#aviso').textContent = t;
const mudou = () => aviso('Há alterações não salvas.');
function campo(obj, k, rotulo = ROTULOS[k] || k) {
  const i = el('input', { value: obj[k] ?? '' });
  i.oninput = () => { obj[k] = i.value; mudou(); };
  return el('label', {}, rotulo, i);
}
function reduzir(file, png) {
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => {
      const r = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = el('canvas', { width: img.width * r, height: img.height * r });
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      ok(c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.78));
    };
    img.onerror = erro;
    img.src = URL.createObjectURL(file);
  });
}
function foto(obj, k, rotulo) {
  const img = el('img', { src: fotos[obj[k]] || obj[k], alt: rotulo });
  const i = el('input', { type: 'file', accept: 'image/*' });
  i.onchange = async () => {
    if (!i.files[0]) return;
    const data = await reduzir(i.files[0], k === 'logo');
    if (data.length > 900000) return aviso('Imagem grande demais. Escolha outra.');
    obj[k] = img.src = data; mudou();
  };
  return el('div', { className: 'foto' }, img, el('label', {}, rotulo, i));
}
const card = (...x) => el('div', { className: 'card' }, ...x);
function desenhar() {
  const lista = aba === 'Banner' ? D.banner : aba === 'Projetos' ? D.projetos : null;
  $('#abas').replaceChildren(...['Banner', 'Projetos', 'Textos', 'Contato', 'Imagens'].map(n => el('button', { textContent: n, className: n === aba ? 'on' : '', onclick: () => { aba = n; desenhar(); } })));
  $('#add').hidden = !lista;
  if (lista) {
    $('#itens').replaceChildren(...lista.map((x, i) => {
      const campos = el('div', { className: 'campos' });
      for (const k of aba === 'Banner' ? ['chamada', 'titulo', 'texto'] : ['titulo', 'texto']) campos.append(campo(x, k));
      if (aba === 'Banner') {
        const s = el('select');
        ['Embaixo à esquerda', 'Em cima à direita', 'Centro', 'Embaixo à direita', 'Em cima à esquerda'].forEach((t, n) => s.add(new Option(t, n + 1)));
        s.value = x.pos; s.onchange = () => { x.pos = s.value; mudou(); };
        campos.append(el('label', {}, 'Posição do texto', s));
      }
      const mover = p => { const j = i + p; if (j < 0 || j >= lista.length) return; [lista[i], lista[j]] = [lista[j], lista[i]]; mudou(); desenhar(); };
      campos.append(el('button', { textContent: 'Subir', onclick: () => mover(-1) }), ' ', el('button', { textContent: 'Descer', onclick: () => mover(1) }), ' ',
        el('button', { textContent: 'Remover', onclick: () => { if (confirm('Remover esta foto?')) { lista.splice(i, 1); mudou(); desenhar(); } } }));
      return card(foto(x, 'img', 'Trocar foto'), campos);
    }));
  } else if (aba === 'Imagens') {
    $('#itens').replaceChildren(card(foto(D.imagens, 'logo', ROTULOS.logo), foto(D.imagens, 'destaque', ROTULOS.destaque)));
  } else {
    const o = aba === 'Textos' ? D.textos : D.contato;
    $('#itens').replaceChildren(card(el('div', { className: 'campos' }, ...Object.keys(o).map(k => campo(o, k, ROTULOS[k] || k.replace('etapa', 'Etapa ').replace('Txt', ': descrição'))))));
  }
}
$('#add').onclick = () => {
  const novo = { img: 'img/living.jpg', titulo: 'Novo título', texto: '' };
  if (aba === 'Banner') D.banner.push({ ...novo, chamada: '', pos: '3' }); else D.projetos.push(novo);
  mudou(); desenhar();
};
$('#salvar').onclick = async () => {
  if (!f) return aviso('Configure o Firebase para salvar.');
  const botao = $('#salvar'); botao.disabled = true; aviso('Salvando...');
  try {
    const alvos = [...D.banner, ...D.projetos].map(x => [x, 'img']).concat([[D.imagens, 'logo'], [D.imagens, 'destaque']]);
    for (const [o, k] of alvos) {
      if (!o[k].startsWith('data:')) continue;
      const id = crypto.randomUUID();
      await f.fs.setDoc(f.fs.doc(f.db, 'fotos', id), { data: o[k] });
      fotos['foto:' + id] = o[k]; o[k] = 'foto:' + id;
    }
    await f.fs.setDoc(f.fs.doc(f.db, 'site', 'conteudo'), D);
    aviso('Salvo! O site já mostra as mudanças.');
  } catch (e) { console.error(e); aviso('Não foi possível salvar. Confira as regras e o UID do administrador.'); }
  botao.disabled = false;
};
const abrir = sim => { $('#login').hidden = sim; $('#painel').hidden = !sim; };
(async () => {
  try { f = await iniciarFirebase(); } catch (e) { console.error(e); }
  if (!f) { $('#msg').textContent = 'Firebase ainda não configurado.'; $('#login').onsubmit = e => e.preventDefault(); return; }
  f.au.onAuthStateChanged(f.auth, async u => {
    abrir(!!u);
    if (!u) return;
    try { const r = await lerConteudo(f); D = r.dados; fotos = r.fotos; desenhar(); }
    catch (e) { console.error(e); abrir(false); $('#msg').textContent = 'Erro ao carregar o conteúdo. Recarregue a página.'; }
  });
  $('#login').onsubmit = async e => {
    e.preventDefault();
    try { await f.au.signInWithEmailAndPassword(f.auth, $('#email').value, $('#senha').value); $('#senha').value = ''; }
    catch { $('#msg').textContent = 'E-mail ou senha incorretos.'; }
  };
  $('#sair').onclick = () => f.au.signOut(f.auth);
})();
