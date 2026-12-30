const modal = document.querySelector('#dep-modal');
document.querySelector('#dep-abrir').onclick = () => modal.showModal();
document.querySelector('#dep-fechar').onclick = () => modal.close();
modal.onclick = e => { if (e.target === modal) modal.close(); };
document.querySelector('#dep-form').onsubmit = e => { e.preventDefault(); document.querySelector('#dep-msg').textContent = 'Não foi possível conectar. Tente novamente em instantes.'; };
// Público: envia para "pendentes" e mostra os 10 últimos aprovados.
window.iniciarDepoimentos = async f => {
  const form = document.querySelector('#dep-form'), msg = document.querySelector('#dep-msg'), lista = document.querySelector('#dep-lista');
  const no = (tag, texto, classe) => Object.assign(document.createElement(tag), { textContent: texto, className: classe || '' });
  if (!f) { form.onsubmit = e => { e.preventDefault(); msg.textContent = 'O envio de depoimentos estará disponível em breve.'; }; return; }
  const { fs, db } = f;
  form.onsubmit = async e => {
    e.preventDefault();
    if (form.site.value) return; // armadilha contra robôs
    if (!form.lgpd?.checked) { msg.textContent = 'Marque o aceite da Política de Privacidade para enviar.'; return; }
    const botao = form.querySelector('button'); botao.disabled = true;
    try {
      await fs.addDoc(fs.collection(db, 'pendentes'), { nome: form.nome.value.trim(), texto: form.texto.value.trim(), nota: Number(form.nota.value), criado: fs.serverTimestamp() });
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
    } catch (erro) { console.error(erro); msg.textContent = 'Não foi possível enviar. Tente novamente.'; }
    botao.disabled = false;
  };
  const r = await fs.getDocs(fs.query(fs.collection(db, 'depoimentos'), fs.orderBy('aprovadoEm', 'desc'), fs.limit(10)));
  if (r.empty) return;
  lista.replaceChildren(...r.docs.map(d => {
    const x = d.data(), card = no('blockquote', '');
    card.append(no('div', '★'.repeat(x.nota), 'estrelas'), no('p', x.texto), no('strong', x.nome));
    return card;
  }));
};
