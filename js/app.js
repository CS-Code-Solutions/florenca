const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let atual = 0, timer, zapAtual = '555182075474';

function render(d, fotos = {}) {
  const src = r => esc(fotos[r] || r);
  $('#slides').innerHTML = d.banner.map((s, i) => `<div class="s k${i % 5 + 1} p${esc(s.pos)}"><img src="${src(s.img)}" alt="${esc(s.titulo)}"><div class="t"><span>${esc(s.chamada)}</span><h2>${esc(s.titulo)}</h2><p>${esc(s.texto)}</p><a href="#contato">Pedir orçamento</a></div></div>`).join('');
  $('#pontos').innerHTML = d.banner.map((_, i) => `<button class="d" data-i="${i}" aria-label="Foto ${i + 1}"></button>`).join('');
  $('#grade').innerHTML = d.projetos.map((p, i) => `<figure class="${i % 2 ? 'abre' : 'sobe'}"><div class="foto"><img src="${src(p.img)}" alt="${esc(p.titulo)}"></div><figcaption><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></figcaption></figure>`).join('');
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = d.textos[e.dataset.t] ?? e.textContent);
  const logoRef = d.imagens?.logo || 'img/logo.png';
  $('#logo').src = fotos[logoRef] || logoRef;
  const c = d.contato || {};
  zapAtual = String(c.whatsapp || '555182075474').replace(/\D/g, '') || '555182075474';
  const insta = String(c.instagram || 'florencaplanejados').replace(/^@/, '').trim() || 'florencaplanejados';
  $('#falar-insta').href = `https://www.instagram.com/${encodeURIComponent(insta)}`;
  $('#falar-insta').textContent = 'Visitar Instagram';
  ir(0);
}

function ir(n) {
  const slides = document.querySelectorAll('.s'), total = slides.length;
  if (!total) return;
  const antes = atual;
  atual = (n + total) % total;
  slides.forEach((s, i) => { s.classList.toggle('on', i === atual); s.classList.toggle('saiu', i === antes && i !== atual); });
  document.querySelectorAll('.d').forEach((b, i) => b.classList.toggle('on', i === atual));
  clearInterval(timer);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => ir(atual + 1), 6500);
}

$('#ant').onclick = () => ir(atual - 1);
$('#prox').onclick = () => ir(atual + 1);
$('#pontos').onclick = e => { if (e.target.dataset.i) ir(+e.target.dataset.i); };

const menu = $('.links'), burger = $('.burger');
const fecharMenu = () => menu.classList.remove('aberto');
burger.onclick = e => { e.stopPropagation(); menu.classList.toggle('aberto'); };
menu.onclick = e => { if (e.target.closest('a')) fecharMenu(); };
document.addEventListener('click', e => { if (menu.classList.contains('aberto') && !e.target.closest('.topo')) fecharMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) fecharMenu(); });

const chipsBox = $('#orc-chips');
chipsBox?.addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  chip.classList.toggle('ativo');
  const aviso = $('#orc-aviso');
  if (aviso) aviso.textContent = '';
});

$('#orc-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const nome = $('#orc-nome').value.trim();
  const cidade = $('#orc-cidade').value.trim();
  const endereco = $('#orc-endereco').value.trim();
  const extra = $('#orc-extra').value.trim();
  const selecionados = [...document.querySelectorAll('#orc-chips .chip.ativo')].map(b => b.dataset.comodo);
  const aviso = $('#orc-aviso');

  if (!nome || !cidade || !endereco) {
    aviso.textContent = 'Preencha nome, cidade e endereço do projeto.';
    return;
  }
  if (!selecionados.length && !extra) {
    aviso.textContent = 'Selecione pelo menos um cômodo ou informe os detalhes.';
    return;
  }

  aviso.textContent = '';
  const comodosTexto = [...selecionados, extra].filter(Boolean).join(', ');
  const msg = [
    'Olá! Gostaria de solicitar um orçamento de móveis planejados.',
    `Nome: ${nome}`,
    `Cidade: ${cidade}`,
    `Endereço do projeto: ${endereco}`,
    `Cômodos desejados: ${comodosTexto}`,
    '',
    'Fico no aguardo do retorno da equipe para darmos seguimento ao orçamento e ao projeto.'
  ].join('\n');

  window.open(`https://wa.me/${zapAtual}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
});

render(window.DADOS);
iniciarFirebase().then(f => {
  if (!f) return;
  window.iniciarDepoimentos?.(f)?.catch(console.error);
  lerConteudo(f).then(r => render(r.dados, r.fotos)).catch(console.error);
}).catch(console.error);
