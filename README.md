# Site Florença Ambientes Planejados

Site: `index.html` · Painel: `painel-a7f39c2e.html`

## Ligar o Firebase
1. Em console.firebase.google.com, crie um projeto e adicione um app **Web**.
2. Copie os dados do app para `js/firebase-config.js`.
3. Em **Authentication**, ative **E-mail/senha** e crie o usuário administrador. Copie o **UID** dele.
4. Crie o **Firestore Database**.
5. Em Firestore > **Regras**, cole `firestore.rules`, troque o UID e publique.
6. Entre no painel e clique em **Salvar**.

Não é preciso ativar o Storage: as fotos são reduzidas e guardadas no Firestore.

## Publicar no GitHub Pages
Envie o conteúdo desta pasta para o repositório e ative em **Settings > Pages** (branch `main`, pasta raiz).

## Segurança
O nome do painel apenas o esconde; em repositório público ele fica visível. Quem protege os dados são o login e as regras do Firestore. Nunca coloque senhas nos arquivos.
