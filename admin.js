const $ = s => document.querySelector(s);
let f, D = structuredClone(window.DADOS), fotos = {}, aba = 'Banner', editando = null, cascataAberta = false;
const ABAS = ['Banner', 'Projetos', 'Textos', 'Contato', 'Imagens', 'Depoimentos'];
const ROTULOS = { chamada: 'Chamada', titulo: 'Título', texto: 'Texto', projetosTit: 'Título dos projetos', processoTit: 'Título das etapas', depoimentosTit: 'Título dos depoimentos', contatoTit: 'Título do contato', contatoTxt: 'Texto do contato', rodape: 'Rodapé', whatsapp: 'WhatsApp com DDI e DDD (55...)', telefone: 'Telefone', instagram: 'Instagram', email: 'E-mail', endereco: 'Endereço', cidade: 'Cidade', logo: 'Logo' };
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
const aviso = t => $('#aviso').textContent = t;
const mudou = () => aviso('Há alterações não salvas.');

function campo(obj, k, rotulo = ROTULOS[k] || k, aoMudar) {
  const i = el('input', { value: obj[k] ?? '' });
  i.oninput = () => {
    obj[k] = i.value;
    mudou();
    aoMudar?.();
  };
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

function foto(obj, k, rotulo, aberto = true) {
  const img = el('img', { src: fotos[obj[k]] || obj[k], alt: rotulo });
  const i = el('input', { type: 'file', accept: 'image/*' });
  i.onchange = async () => {
    if (!i.files[0]) return;
    const data = await reduzir(i.files[0], k === 'logo');
    if (data.length > 900000) return aviso('Imagem grande demais. Escolha outra.');
    obj[k] = img.src = data; mudou();
  };
  return aberto
    ? el('div', { className: 'foto' }, img, el('label', {}, rotulo, i))
    : el('div', { className: 'foto' }, img);
}

const card = (classe, ...x) => el('div', { className: `card ${classe}`.trim() }, ...x);

function garantirContainerAbas() {
  const nav = $('#abas');
  let wrap = nav.parentElement.classList.contains('abas-wrap') ? nav.parentElement : null;
  if (!wrap) {
    wrap = el('div', { className: 'abas-wrap' });
    nav.replaceWith(wrap);
    wrap.append(nav);
  }
  let cascata = wrap.querySelector('.mais-cascata');
  if (!cascata) {
    cascata = el('div', { className: 'mais-cascata', hidden: true });
    wrap.append(cascata);
  }
  return { nav, cascata };
}

function montarAbas() {
  const { nav, cascata } = garantirContainerAbas();
  const criarBotao = n => el('button', {
    textContent: n,
    className: n === aba ? 'on' : '',
    onclick: () => { aba = n; editando = null; cascataAberta = false; desenhar(); }
  });

  const botoes = ABAS.map(criarBotao);
  const maisBtn = el('button', {
    textContent: '+ Mais',
    className: `mais-btn ${cascataAberta ? 'on' : ''}`,
    type: 'button',
    onclick: e => {
      e.stopPropagation();
      cascataAberta = !cascataAberta;
      cascata.hidden = !cascataAberta;
      maisBtn.classList.toggle('on', cascataAberta);
    }
  });

  nav.replaceChildren(...botoes, maisBtn);

  // Mede quais abas cabem na largura disponível sem quebrar nem rolar
  const larguraDisp = nav.clientWidth;
  const gap = 8;
  const reservadoMais = 92;
  let usadas = 0;
  let corte = ABAS.length;

  for (let i = 0; i < ABAS.length; i++) {
    const w = botoes[i].offsetWidth + (i > 0 ? gap : 0);
    const sobram = i < ABAS.length - 1;
    const limite = sobram ? larguraDisp - reservadoMais : larguraDisp;
    if (usadas + w > limite && i > 0) {
      corte = i;
      break;
    }
    usadas += w;
  }

  const visiveis = botoes.slice(0, corte);
  const extras = ABAS.slice(corte);

  if (extras.length) {
    cascata.replaceChildren(...extras.map(criarBotao));
    cascata.hidden = !cascataAberta;
    nav.replaceChildren(...visiveis, maisBtn);
  } else {
    cascataAberta = false;
    cascata.hidden = true;
    nav.replaceChildren(...visiveis);
  }
}

document.addEventListener('click', e => {
  if (!cascataAberta) return;
  if (!e.target.closest('.abas-wrap')) {
    cascataAberta = false;
    const cascata = document.querySelector('.mais-cascata');
    const maisBtn = document.querySelector('.mais-btn');
    if (cascata) cascata.hidden = true;
    if (maisBtn) maisBtn.classList.remove('on');
  }
});

window.addEventListener('resize', () => {
  if (!$('#painel').hidden) montarAbas();
});

function criarPreviewTextos() {
  const box = el('div', { className: 'preview-box', id: 'pv-textos' });
  atualizarPreviewTextos(box);
  return box;
}

function atualizarPreviewTextos(box = $('#pv-textos')) {
  if (!box) return;
  const t = D.textos || {};
  const proj0 = D.projetos?.[0] || { img: 'img/cozinha2.jpg', titulo: 'Cozinha integrada', texto: 'Armários claros e luz embutida' };
  const imgProj = fotos[proj0.img] || proj0.img;

  box.replaceChildren(
    el('p', { className: 'preview-label', textContent: 'Pré-visualização no site (atualiza ao digitar)' }),
    el('div', { className: 'pv-sec' },
      el('h3', { textContent: t.projetosTit || 'Título dos projetos' }),
      el('div', { className: 'pv-proj' },
        el('img', { src: imgProj, alt: proj0.titulo || 'Projeto' }),
        el('div', {},
          el('strong', { textContent: proj0.titulo || 'Projeto' }),
          el('p', { textContent: proj0.texto || '' })
        )
      )
    ),
    el('div', { className: 'pv-sec claro', style: 'text-align:center' },
      el('h3', { textContent: t.depoimentosTit || 'Título dos depoimentos' }),
      el('span', { className: 'pv-dep', textContent: '★ Deixar meu depoimento' })
    ),
    el('div', { className: 'pv-sec claro' },
      el('h3', { textContent: t.processoTit || 'Título das etapas' }),
      el('div', { className: 'pv-etapas' },
        ...[1, 2, 3, 4].map(n => el('div', { className: 'pv-etapa' },
          el('strong', { textContent: t[`etapa${n}`] || `Etapa ${n}` }),
          el('span', { textContent: t[`etapa${n}Txt`] || '' })
        ))
      )
    ),
    el('div', { className: 'pv-sec escuro' },
      el('h3', { textContent: t.contatoTit || 'Título do contato' }),
      el('p', { textContent: t.contatoTxt || '' }),
      el('span', { className: 'pv-dep', textContent: 'Chamar no WhatsApp' })
    )
  );
}

function desenhar() {
  const lista = aba === 'Banner' ? D.banner : aba === 'Projetos' ? D.projetos : null;
  montarAbas();
  $('#add').hidden = !lista;
  if (aba === 'Depoimentos') return depoimentos();
  if (lista) {
    $('#itens').replaceChildren(...lista.map((x, i) => {
      const chave = `${aba}:${i}`;
      const aberto = editando === chave;
      const campos = el('div', { className: 'campos' },
        el('p', { className: 'resumo-titulo', textContent: x.titulo || 'Sem título' }),
        el('p', { className: 'resumo-sub', textContent: x.chamada || x.texto || '' })
      );
      const mover = p => {
        const j = i + p;
        if (j < 0 || j >= lista.length) return;
        [lista[i], lista[j]] = [lista[j], lista[i]];
        if (editando === chave) editando = `${aba}:${j}`;
        else if (editando === `${aba}:${j}`) editando = chave;
        mudou(); desenhar();
      };
      campos.append(el('div', { className: 'acoes-card' },
        el('button', {
          textContent: aberto ? 'Fechar' : 'Editar',
          className: aberto ? 'on' : 'p',
          onclick: () => { editando = aberto ? null : chave; desenhar(); }
        }),
        el('button', { textContent: 'Subir', onclick: () => mover(-1) }),
        el('button', { textContent: 'Descer', onclick: () => mover(1) }),
        el('button', {
          textContent: 'Remover',
          onclick: () => {
            if (confirm('Remover esta foto?')) {
              lista.splice(i, 1);
              if (editando === chave) editando = null;
              mudou(); desenhar();
            }
          }
        })
      ));
      if (aberto) {
        const extra = el('div', { className: 'editor-extra' });
        for (const k of aba === 'Banner' ? ['chamada', 'titulo', 'texto'] : ['titulo', 'texto']) extra.append(campo(x, k));
        if (aba === 'Banner') {
          const s = el('select');
          ['Embaixo à esquerda', 'Em cima à direita', 'Centro', 'Embaixo à direita', 'Em cima à esquerda'].forEach((t, n) => s.add(new Option(t, n + 1)));
          s.value = x.pos; s.onchange = () => { x.pos = s.value; mudou(); };
          extra.append(el('label', {}, 'Posição do texto', s));
        }
        campos.append(extra);
      }
      return card(aberto ? 'aberto' : '', foto(x, 'img', 'Trocar foto', aberto), campos);
    }));
  } else if (aba === 'Imagens') {
    $('#itens').replaceChildren(card('aberto', foto(D.imagens, 'logo', ROTULOS.logo, true)));
  } else if (aba === 'Textos') {
    const o = D.textos;
    const preview = criarPreviewTextos();
    const formCampos = el('div', { className: 'campos' },
      ...Object.keys(o).map(k => campo(o, k, ROTULOS[k] || k.replace('etapa', 'Etapa ').replace('Txt', ': descrição'), () => atualizarPreviewTextos(preview)))
    );
    $('#itens').replaceChildren(card('aberto', preview), card('aberto', formCampos));
  } else {
    const o = D.contato;
    $('#itens').replaceChildren(card('aberto', el('div', { className: 'campos' }, ...Object.keys(o).map(k => campo(o, k, ROTULOS[k] || k)))));
  }
}

$('#add').onclick = () => {
  const novo = { img: 'img/living.jpg', titulo: 'Novo título', texto: '' };
  if (aba === 'Banner') D.banner.push({ ...novo, chamada: '', pos: '3' }); else D.projetos.push(novo);
  editando = `${aba}:${(aba === 'Banner' ? D.banner : D.projetos).length - 1}`;
  mudou(); desenhar();
};
$('#salvar').onclick = async () => {
  if (!f) return aviso('Configure o Firebase para salvar.');
  const botao = $('#salvar'); botao.disabled = true; aviso('Salvando...');
  try {
    const alvos = [...D.banner, ...D.projetos].map(x => [x, 'img']).concat([[D.imagens, 'logo']]);
    for (const [o, k] of alvos) {
      if (!o[k].startsWith('data:')) continue;
      const id = crypto.randomUUID();
      await f.fs.setDoc(f.fs.doc(f.db, 'fotos', id), { data: o[k] });
      fotos['foto:' + id] = o[k]; o[k] = 'foto:' + id;
    }
    await Promise.race([f.fs.setDoc(f.fs.doc(f.db, 'site', 'conteudo'), D), new Promise((_, erro) => setTimeout(() => erro({ code: 'sem resposta do banco' }), 30000))]);
    aviso('Salvo! O site já mostra as mudanças.');
  } catch (e) { console.error(e); aviso(e.code === 'permission-denied' ? `Não salvou: sem permissão. Nas Regras do Firestore, use o UID ${f.auth.currentUser.uid} e publique.` : `Não salvou (${e.code || e.message}).`); }
  botao.disabled = false;
};
const abrir = sim => { $('#login').hidden = sim; $('#painel').hidden = !sim; };
(async () => {
  try { f = await iniciarFirebase(); } catch (e) { console.error(e); }
  if (!f) {
    window.AntiFlicker?.reveal?.();
    $('#msg').textContent = window.FIREBASE_CONFIG?.apiKey ? 'Não foi possível carregar o Firebase. Verifique a conexão e recarregue.' : 'Firebase ainda não configurado.';
    $('#login').onsubmit = e => e.preventDefault();
    return;
  }
  f.au.onAuthStateChanged(f.auth, async u => {
    abrir(!!u);
    if (!u) {
      window.AntiFlicker?.clearSession?.();
      window.AntiFlicker?.reveal?.();
      return;
    }
    window.AntiFlicker?.reveal?.({ uid: u.uid });
    try { const r = await lerConteudo(f); D = r.dados; fotos = r.fotos; delete D.imagens.destaque; delete D.textos.destaqueTit; delete D.textos.destaqueTxt; desenhar(); }
    catch (e) { console.error(e); abrir(false); $('#msg').textContent = 'Erro ao carregar o conteúdo. Recarregue a página.'; }
  });
  $('#login').onsubmit = async e => {
    e.preventDefault();
    try { await f.au.signInWithEmailAndPassword(f.auth, $('#email').value, $('#senha').value); $('#senha').value = ''; }
    catch (erro) { $('#msg').textContent = `Não foi possível entrar (${erro.code}). Confira o e-mail e a senha.`; }
  };
  $('#sair').onclick = () => {
    window.AntiFlicker?.clearSession?.();
    f.au.signOut(f.auth);
  };
})();

async function depoimentos() {
  const caixa = $('#itens');
  if (!f) return caixa.replaceChildren('Configure o Firebase para ver os depoimentos.');
  caixa.replaceChildren('Carregando...');
  const { fs, db } = f;
  const ler = async (col, campo) => (await fs.getDocs(fs.query(fs.collection(db, col), fs.orderBy(campo, 'desc'), fs.limit(50)))).docs;
  try {
    const [novos, aceitos] = await Promise.all([ler('pendentes', 'criado'), ler('depoimentos', 'aprovadoEm')]);
    if (aba !== 'Depoimentos') return;
    const agir = async acao => { try { await acao(); } catch (e) { console.error(e); alert('Não foi possível concluir. Confira as regras.'); } depoimentos(); };
    const item = (d, extra, ...botoes) => { const x = d.data(); return card('aberto', el('div', { className: 'campos' }, el('strong', { textContent: `${x.nome} · ${'★'.repeat(x.nota)}` }), el('p', { textContent: x.texto }), el('small', { textContent: extra }), el('div', { className: 'acoes-card' }, ...botoes))); };
    const botao = (textContent, onclick, className = '') => el('button', { textContent, onclick, className });
    caixa.replaceChildren(
      el('h2', { textContent: `Aguardando aprovação (${novos.length})` }),
      ...novos.map(d => item(d, '', botao('Aceitar', () => agir(() => {
        const lote = fs.writeBatch(db);
        lote.set(fs.doc(db, 'depoimentos', d.id), { ...d.data(), aprovadoEm: fs.serverTimestamp() });
        lote.delete(d.ref);
        return lote.commit();
      }), 'p'), botao('Recusar', () => { if (confirm('Recusar e apagar?')) agir(() => fs.deleteDoc(d.ref)); }))),
      el('h2', { textContent: 'Aprovados' }),
      ...aceitos.map((d, i) => item(d, i < 10 ? 'Aparecendo no site' : 'Fora dos 10 mais recentes', botao('Remover', () => { if (confirm('Remover do site?')) agir(() => fs.deleteDoc(d.ref)); })))
    );
  } catch (e) { console.error(e); caixa.replaceChildren('Erro ao carregar. Publique as novas regras do Firestore.'); }
}
