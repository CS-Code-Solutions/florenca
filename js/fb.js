window.iniciarFirebase = async () => {
  const c = window.FIREBASE_CONFIG;
  if (!c.apiKey) return null;
  const url = n => `https://www.gstatic.com/firebasejs/13.5.1/firebase-${n}.js`;
  const [app, au, fs] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(url(n))));
  const a = app.initializeApp(c);
  return { au, fs, auth: au.getAuth(a), db: fs.getFirestore(a) };
};
// Lê o conteúdo salvo; fotos ficam na coleção "fotos" e são referidas como "foto:ID".
window.lerConteudo = async f => {
  const base = structuredClone(window.DADOS), fotos = {};
  const s = await f.fs.getDoc(f.fs.doc(f.db, 'site', 'conteudo'));
  if (!s.exists()) return { dados: base, fotos };
  const d = { ...base, ...s.data() };
  delete d.imagens; // o logo agora é fixo (img/logo.png)
  for (const k of ['textos', 'contato']) d[k] = { ...base[k], ...d[k] };
  const refs = [...d.banner, ...d.projetos].map(x => x.img);
  await Promise.all(refs.filter(r => r.startsWith('foto:')).map(async r => {
    const x = await f.fs.getDoc(f.fs.doc(f.db, 'fotos', r.slice(5)));
    if (x.exists()) fotos[r] = x.data().data;
  }));
  return { dados: d, fotos };
};
