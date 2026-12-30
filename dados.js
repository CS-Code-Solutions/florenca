// Conteúdo inicial. Depois do primeiro "Salvar" no painel, o Firebase passa a valer.
const b = (img, chamada, titulo, texto, pos) => ({ img: 'img/' + img + '.jpg', chamada, titulo, texto, pos });
const p = (img, titulo, texto) => ({ img: 'img/' + img + '.jpg', titulo, texto });
window.DADOS = {
  banner: [
    b('living', '11 anos transformando lares', 'Sua casa, do seu jeito', 'Móveis planejados e sob medida para a vida que você vive.', '1'),
    b('jantar', 'Ambientes integrados', 'Onde os encontros acontecem', 'Cozinha e jantar desenhados para reunir quem você ama.', '2'),
    b('quarto1', 'Suítes', 'Descansar também é um projeto', 'Madeira, luz e calma na medida do seu quarto.', '3'),
    b('cozinha2', 'Cozinhas', 'Beleza que funciona todo dia', 'Cada gaveta e cada porta no lugar certo.', '4'),
    b('quarto2', 'Quartos', 'Cada centímetro pensado em você', 'Projeto de designers de interiores, do traço à montagem.', '5')
  ],
  projetos: [
    p('sala', 'Sala com adega', 'Painel de TV, lareira e adega iluminada'),
    p('cozinha2', 'Cozinha integrada', 'Armários claros e luz embutida'),
    p('quarto2', 'Quarto do casal', 'Cômoda, painel e roupeiro espelhado'),
    p('quarto1', 'Suíte em madeira', 'Painel, bancada e espelho iluminado'),
    p('lareira', 'Estar com lareira', 'Madeira, pedra e luz indireta'),
    p('bar', 'Área de refeições', 'Projeto Spalding, com @thaisdutra.interiores'),
    p('tv', 'Sala de estar', 'Painel de TV com ripado'),
    p('cozinha', 'Cozinha compacta', 'Torre de forno em madeira'),
    p('hall', 'Hall', 'Espelho curvo iluminado')
  ],
  textos: {
    projetosTit: 'Projetos que viraram casa', depoimentosTit: 'O que dizem os clientes', processoTit: 'Da ideia à montagem',
    etapa1: 'Conversa e medidas', etapa1Txt: 'Entendemos sua rotina e medimos o espaço.',
    etapa2: 'Projeto', etapa2Txt: 'Você vê a proposta e ajusta cores e materiais.',
    etapa3: 'Produção', etapa3Txt: 'As peças são feitas conforme o projeto aprovado.',
    etapa4: 'Montagem', etapa4Txt: 'Instalamos e conferimos cada acabamento.',
    contatoTit: 'Vamos planejar o seu ambiente?', contatoTxt: 'Residencial e corporativo. Conte sua ideia e solicite um orçamento.',
    rodape: 'Florença Ambientes Planejados | Móveis sob medida'
  },
  contato: {
    whatsapp: '555182075474',
    telefone: '+55 51 8207-5474',
    instagram: 'florencaplanejados',
    email: 'florencaplanejados@gmail.com',
    endereco: 'Av. João Pereira de Vargas, 367 - Centro',
    cidade: 'Sapucaia do Sul - RS'
  },
  imagens: { logo: 'img/logo.jpg' }
};
