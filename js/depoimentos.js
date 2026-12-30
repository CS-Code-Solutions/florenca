const modal = document.querySelector('#dep-modal');
document.querySelector('#dep-abrir').onclick = () => modal.showModal();
document.querySelector('#dep-fechar').onclick = () => modal.close();
modal.onclick = e => { if (e.target === modal) modal.close(); };
document.querySelector('#dep-form').onsubmit = e => {
  e.preventDefault();
  document.querySelector('#dep-msg').textContent = 'Não foi possível conectar. Tente novamente em instantes.';
};

// Público: envia para "pendentes" e mostra os 10 últimos aprovados.
window.iniciarDepoimentos = async f => {
  const form = document.querySelector('#dep-form');
  const msg = document.querySelector('#dep-msg');
  const lista = document.querySelector('#dep-lista');
  const reduzMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const no = (tag, texto, classe) => Object.assign(document.createElement(tag), { textContent: texto, className: classe || '' });

  if (!f) {
    form.onsubmit = e => {
      e.preventDefault();
      msg.textContent = 'O envio de depoimentos estará disponível em breve.';
    };
    return;
  }

  const { fs, db } = f;

  form.onsubmit = async e => {
    e.preventDefault();
    if (form.site.value) return; // armadilha contra robôs
    if (!form.lgpd?.checked) {
      msg.textContent = 'Marque o aceite da Política de Privacidade para enviar.';
      return;
    }
    const botao = form.querySelector('button');
    botao.disabled = true;
    try {
      await fs.addDoc(fs.collection(db, 'pendentes'), {
        nome: form.nome.value.trim(),
        texto: form.texto.value.trim(),
        nota: Number(form.nota.value),
        criado: fs.serverTimestamp()
      });
      form.reset();
      msg.textContent = 'Obrigado! Seu depoimento aparecerá após a aprovação.';
      modal.close();
      let aviso = lista.parentElement.querySelector('.dep-enviado');
      if (!aviso) {
        aviso = no('p', '', 'dep-enviado');
        aviso.setAttribute('role', 'status');
        lista.before(aviso);
      }
      aviso.textContent = 'Obrigado! Seu depoimento foi enviado e aparecerá após a aprovação.';
    } catch (erro) {
      console.error(erro);
      msg.textContent = 'Não foi possível enviar. Tente novamente.';
    }
    botao.disabled = false;
  };

  const ativarEfeito = item => {
    if (reduzMov) return;
    const reset = () => {
      item.classList.remove('ativo');
      item.style.setProperty('--mx', '50%');
      item.style.setProperty('--my', '50%');
      item.style.setProperty('--rx', '0deg');
      item.style.setProperty('--ry', '0deg');
    };
    const atualizar = e => {
      const r = item.getBoundingClientRect();
      const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
      const y = Math.max(0, Math.min(r.height, e.clientY - r.top));
      const px = (x / r.width) * 100;
      const py = (y / r.height) * 100;
      const rx = ((py - 50) / 50) * -4;
      const ry = ((px - 50) / 50) * 4;
      item.classList.add('ativo');
      item.style.setProperty('--mx', `${px.toFixed(1)}%`);
      item.style.setProperty('--my', `${py.toFixed(1)}%`);
      item.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      item.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    };
    item.addEventListener('pointermove', atualizar);
    item.addEventListener('pointerleave', reset);
    item.addEventListener('pointercancel', reset);
  };

  const r = await fs.getDocs(fs.query(fs.collection(db, 'depoimentos'), fs.orderBy('aprovadoEm', 'desc'), fs.limit(10)));
  if (r.empty) return;

  lista.replaceChildren(...r.docs.map(d => {
    const x = d.data();
    const nome = (x.nome || 'Cliente').trim();
    const nota = Math.max(1, Math.min(5, Number(x.nota) || 5));
    const inicial = nome.charAt(0).toUpperCase() || 'C';

    const item = no('div', '', 'dep-item');
    const led = no('div', '', 'dep-led');
    led.setAttribute('aria-hidden', 'true');

    const card = no('blockquote', '', 'dep-card');

    const topo = no('div', '', 'dep-topo');
    topo.append(
      no('div', '★'.repeat(nota), 'estrelas'),
      no('span', 'Projeto verificado', 'dep-selo')
    );

    const aspas = no('span', '“', 'dep-aspas');
    aspas.setAttribute('aria-hidden', 'true');

    const rodape = no('div', '', 'dep-rodape');
    const avatar = no('div', inicial, 'dep-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    const meta = no('div', '', 'dep-meta');
    meta.append(no('strong', nome), no('small', 'Cliente · Ambiente planejado'));
    rodape.append(avatar, meta);

    card.append(topo, aspas, no('p', x.texto || ''), rodape);
    item.append(led, card);
    ativarEfeito(item);
    return item;
  }));
};
