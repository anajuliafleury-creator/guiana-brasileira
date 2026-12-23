const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

// Áreas onde dá para caminhar em cada lugar
const SALAS = {
  vila: {
    poligono: [[30, 690], [866, 690], [866, 1150], [30, 1150]],
    centro: [448, 900],
    spawn: [448, 800]
  },
  vila2: {
    poligono: [[30, 690], [866, 690], [866, 1000], [30, 1000]],
    centro: [448, 850],
    spawn: [448, 850]
  },
  rosa: {
    poligono: [[300, 238], [595, 238], [725, 238], [725, 353], [880, 353], [880, 613], [440, 798], [140, 633], [150, 443], [170, 398]],
    centro: [480, 520],
    spawn: [655, 300]
  },
  onca: {
    poligono: [[115, 440], [215, 370], [300, 345], [750, 345], [760, 600], [115, 600]],
    centro: [448, 520],
    spawn: [448, 520]
  }
};

// Lago e cabana de pesca (imagem reduzida para 900 x 720)
SALAS.pesca = {
  poligono: [[96, 334], [212, 308], [276, 385], [360, 462], [462, 501], [514, 546], [449, 640], [360, 660], [128, 660], [128, 578], [103, 488], [96, 411]],
  centro: [260, 540],
  spawn: [240, 600]
};

// Interior da cabana de pesca (imagem reduzida para 900 x 675)
SALAS.cabana = {
  poligono: [[250, 378], [680, 370], [781, 422], [773, 492], [625, 508], [625, 664], [336, 664], [312, 562], [156, 539], [242, 469]],
  centro: [470, 480],
  spawn: [632, 392]
};

// Segundo andar da cabana (imagem reduzida para 900 x 675)
SALAS.sotao = {
  poligono: [[290, 525], [375, 480], [450, 458], [540, 448], [655, 510], [600, 540], [600, 665], [185, 665], [170, 615]],
  centro: [430, 610],
  spawn: [435, 600]
};

// Interior do Pet Shop (imagem reduzida para 900 x 672)
SALAS.petshop = {
  poligono: [[315, 264], [702, 264], [874, 405], [900, 409], [900, 672], [0, 672], [0, 480], [135, 449], [308, 274]],
  centro: [496, 484],
  spawn: [496, 484]
};

// Interior da loja Vish Sô (imagem reduzida para 900 x 604)
SALAS.vishso = {
  poligono: [[171, 192], [697, 192], [762, 218], [885, 290], [885, 323], [443, 573], [15, 417], [15, 290], [102, 243]],
  centro: [479, 406],
  spawn: [479, 406]
};

// Interior da loja X (imagem reduzida para 900 x 502)
SALAS.lojax = {
  poligono: [[281, 229], [795, 229], [801, 313], [900, 313], [900, 383], [0, 383], [105, 374], [203, 370], [278, 314]],
  centro: [458, 368],
  spawn: [458, 368]
};

// Casa de cada jogador (desenho de 800 x 600): cada jogador tem a sua, numa sala só dele
SALAS.casa = {
  poligono: [[230, 621], [586, 621], [684, 660], [711, 697], [574, 742], [410, 752], [246, 742], [102, 697], [127, 660]],
  centro: [410, 690],
  spawn: [410, 705]
};

// Portas: ponto onde o jogador chega e para onde ele vai
const PORTAS = {
  vila: {
    rosa: { ponto: [195, 715], destino: { sala: 'rosa', x: 655, y: 300 } },
    onca: { ponto: [460, 705], destino: { sala: 'onca', x: 448, y: 520 } },
    direita: { ponto: [845, 900], destino: { sala: 'vila2', x: 70, y: 900 } }
  },
  vila2: {
    esquerda: { ponto: [45, 900], destino: { sala: 'vila', x: 820, y: 900 } }
  },
  rosa: { sair: { ponto: [655, 258], destino: { sala: 'vila', x: 195, y: 725 } } },
  onca: { sair: { ponto: [735, 500], destino: { sala: 'vila', x: 460, y: 715 } } }
};
PORTAS.vila2.pesca = { ponto: [470, 695], destino: { sala: 'pesca', x: 240, y: 600 } };
PORTAS.pesca = { sair: { ponto: [240, 655], destino: { sala: 'vila2', x: 470, y: 720 } } };
PORTAS.pesca.cabana = { ponto: [480, 535], destino: { sala: 'cabana', x: 632, y: 392 } };
PORTAS.cabana = { sair: { ponto: [632, 380], destino: { sala: 'pesca', x: 480, y: 545 } } };
PORTAS.cabana.sotao = { ponto: [465, 392], destino: { sala: 'sotao', x: 435, y: 600 } };
PORTAS.sotao = { sair: { ponto: [435, 575], destino: { sala: 'cabana', x: 465, y: 405 } } };
PORTAS.vila2.petshop = { ponto: [195, 715], destino: { sala: 'petshop', x: 496, y: 484 } };
PORTAS.petshop = { sair: { ponto: [633, 295], destino: { sala: 'vila2', x: 195, y: 725 } } };
PORTAS.vila.vishso = { ponto: [715, 725], destino: { sala: 'vishso', x: 479, y: 406 } };
PORTAS.vishso = { sair: { ponto: [631, 203], destino: { sala: 'vila', x: 715, y: 735 } } };
PORTAS.vila2.lojax = { ponto: [718, 715], destino: { sala: 'lojax', x: 458, y: 368 } };
PORTAS.lojax = { sair: { ponto: [362, 238], destino: { sala: 'vila2', x: 718, y: 725 } } };
PORTAS.casa = { sair: { ponto: [402, 660], destino: { sala: '@voltar' } } };

// Móveis onde o personagem não pode pisar: [x1, y1, x2, y2]
SALAS.onca.obst = [[330, 360, 570, 445], [620, 345, 790, 435], [115, 505, 270, 600], [665, 505, 760, 600]];
SALAS.sotao.obst = [[345, 485, 532, 558]];
SALAS.petshop.obst = [[40, 346, 186, 567], [750, 376, 900, 485], [770, 507, 870, 616]];
SALAS.lojax.obst = [[375, 219, 510, 319], [556, 248, 680, 327], [710, 172, 780, 235]];
SALAS.vishso.obst = [[87, 196, 240, 254], [229, 269, 403, 312], [319, 305, 439, 348], [374, 363, 454, 392], [51, 341, 236, 428], [269, 472, 381, 519], [417, 508, 526, 552], [537, 457, 624, 504], [399, 225, 443, 269], [508, 330, 552, 370], [555, 305, 708, 359], [726, 319, 849, 367], [653, 370, 751, 399], [755, 196, 856, 258]];

// Sala secreta, atrás da pintura da Vish Sô (imagem reduzida para 900 x 506)
SALAS.secreta = {
  poligono: [[258, 236], [642, 236], [655, 330], [800, 420], [800, 506], [175, 506], [165, 400], [265, 320]],
  centro: [290, 460],
  spawn: [450, 250],
  obst: [[325, 265, 586, 442]]
};
PORTAS.vishso.quadro = { precisaCelular: true, direto: true, destino: { sala: 'secreta', x: 450, y: 250 } };
PORTAS.secreta = { sair: { direto: true, destino: { sala: 'vishso', x: 465, y: 205 } } };

function dentro(x, y, poly) {
  let d = false;
  for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) {
    const [xi, yi] = poly[i];
    const [xk, yk] = poly[k];
    if ((yi > y) !== (yk > y) && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) d = !d;
  }
  return d;
}

// Posição livre: dentro da área de caminhada e fora dos móveis (obstáculos)
function livre(x, y, sala) {
  const s = SALAS[sala.split(':')[0]];
  if (!dentro(x, y, s.poligono)) return false;
  return !(s.obst || []).some((o) => x > o[0] && x < o[2] && y > o[1] && y < o[3]);
}

// Se o clique foi fora da área, puxa o ponto para a borda de dentro
function ajustar(x, y, sala) {
  const s = SALAS[sala.split(':')[0]];
  if (dentro(x, y, s.poligono)) return [x, y];
  let ax = s.centro[0], ay = s.centro[1], bx = x, by = y;
  for (let i = 0; i < 20; i++) {
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    if (dentro(mx, my, s.poligono)) { ax = mx; ay = my; } else { bx = mx; by = my; }
  }
  return [ax, ay];
}

const jogadores = {};

function daSala(sala) {
  const lista = {};
  for (const id in jogadores) if (jogadores[id].sala === sala) lista[id] = jogadores[id];
  return lista;
}

// ---------- Casas: cada jogador tem a sua e só entra na dos outros se for convidado ----------
const crypto = require('crypto');
// O nome da sala da casa é um código gerado a partir do id secreto do dono, então ninguém descobre o id
const salaDeCasa = (id) => 'casa:' + crypto.createHash('sha256').update(String(id)).digest('hex').slice(0, 24);
const priv = {}; // dados que nunca vão para os outros jogadores: id do dono da casa e de onde ele veio
const convites = {}; // id do convite -> { de, dono, para, expira }

// Móveis colocados em cada casa (só posição e tipo; o dono envia a lista quando entra e quando muda)
const moveisPorCasa = {};
function limparMoveis(lista) {
  if (!Array.isArray(lista)) return [];
  return lista.slice(0, 40).map((m) => ({
    tipo: String((m && m.tipo) || '').replace(/[^A-Za-z]/g, '').slice(0, 12),
    x: Math.max(0, Math.min(800, Number(m && m.x) || 0)),
    y: Math.max(0, Math.min(900, Number(m && m.y) || 0)),
    esp: m && m.esp ? 1 : 0,
    rot: Math.max(-7, Math.min(7, Number(m && m.rot) || 0))
  })).filter((m) => m.tipo);
}

function irParaCasa(j, sala) {
  const p = priv[j.id] || (priv[j.id] = {});
  if (!j.sala.startsWith('casa:')) p.antes = { sala: j.sala, x: j.x, y: j.y };
  trocarSala(j, { sala, x: SALAS.casa.spawn[0], y: SALAS.casa.spawn[1] });
}

function trocarSala(j, destino) {
  const s = io.sockets.sockets.get(j.id);
  if (!s) return;
  s.leave(j.sala);
  io.to(j.sala).emit('jogadorSaiu', j.id);
  if (destino.sala === '@voltar') destino = (priv[j.id] && priv[j.id].antes) || { sala: 'vila', x: 448, y: 800 };
  j.sala = destino.sala;
  j.x = j.destinoX = destino.x;
  j.y = j.destinoY = destino.y;
  j.porta = null;
  s.join(j.sala);
  s.to(j.sala).emit('jogadorEntrou', j);
  const pj = priv[j.id];
  s.emit('trocouSala', { sala: j.sala.split(':')[0], jogadores: daSala(j.sala), minha: !!(pj && pj.donoId) && j.sala === salaDeCasa(pj.donoId) });
  if (j.sala.startsWith('casa:')) s.emit('moveisCasa', moveisPorCasa[j.sala] || []);
}

// ---------- Jogos online (sinuca e ludo): salas com código e aleatório ----------
const salasJogo = {}; // código -> { jogo, dono, convidado }
const fila = {}; // jogo -> id de quem espera um adversário aleatório

function novoCodigo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let c;
  do {
    c = '';
    for (let i = 0; i < 4; i++) c += letras[Math.floor(Math.random() * letras.length)];
  } while (salasJogo[c]);
  return c;
}

function sairDoJogo(socket) {
  for (const jg in fila) if (fila[jg] === socket.id) delete fila[jg];
  const cod = socket.jogoSala;
  if (!cod) return;
  const s = salasJogo[cod];
  socket.jogoSala = null;
  socket.leave('jogo-' + cod);
  if (!s) return;
  delete salasJogo[cod];
  [s.dono, s.convidado].forEach((id) => {
    const o = io.sockets.sockets.get(id);
    if (o && o.id !== socket.id) {
      o.jogoSala = null;
      o.leave('jogo-' + cod);
      o.emit(s.jogo + ':adversarioSaiu');
    }
  });
}

function comecarPartida(s) {
  const a = io.sockets.sockets.get(s.dono);
  const b = io.sockets.sockets.get(s.convidado);
  if (!a || !b) return;
  a.emit(s.jogo + ':comecou', { voce: 0, adversario: jogadores[b.id] ? jogadores[b.id].nome : 'Amigo' });
  b.emit(s.jogo + ':comecou', { voce: 1, adversario: jogadores[a.id] ? jogadores[a.id].nome : 'Amigo' });
}

// Roupas que o jogador veste (compradas na Nossa Rosa): só aceita formas e cores simples
const SLOTS_ROUPA = ['vestido', 'torso', 'pernas', 'cabeca', 'rosto', 'pescoco', 'pes', 'mao'];
function limparRoupa(r) {
  const out = {};
  if (!r || typeof r !== 'object') return out;
  SLOTS_ROUPA.forEach((s) => {
    const it = r[s];
    if (it && typeof it.f === 'string') {
      out[s] = { f: it.f.replace(/[^A-Za-z]/g, '').slice(0, 12), c: /^#[0-9a-fA-F]{6}$/.test(it.c) ? it.c : '#888888' };
    }
  });
  return out;
}

io.on('connection', (socket) => {
  const j = {
    id: socket.id,
    nome: 'Visitante',
    cor: '#e74c3c',
    sala: 'vila',
    x: 448, y: 800,
    destinoX: 448, destinoY: 800,
    porta: null
  };
  jogadores[socket.id] = j;
  socket.join('vila');
  socket.emit('estadoInicial', { meuId: socket.id, sala: 'vila', jogadores: daSala('vila') });
  socket.to('vila').emit('jogadorEntrou', j);

  socket.on('definirPerfil', (perfil) => {
    j.nome = String(perfil.nome || 'Visitante').slice(0, 14);
    j.cor = String(perfil.cor || '#e74c3c').slice(0, 7);
    if (perfil.roupa) j.roupa = limparRoupa(perfil.roupa);
    io.to(j.sala).emit('perfilAtualizado', { id: j.id, nome: j.nome, cor: j.cor, roupa: j.roupa });
  });

  // Ir para a minha casa (o id secreto fica guardado no navegador de cada jogador)
  socket.on('irCasa', (d) => {
    const id = String((d && d.dono) || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 40);
    if (id.length < 8) return;
    const p = priv[socket.id] || (priv[socket.id] = {});
    p.donoId = id;
    if (j.sala === salaDeCasa(id)) return;
    irParaCasa(j, salaDeCasa(id));
  });

  // Quem está online (para o dono da casa escolher quem convidar)
  socket.on('listarJogadores', () => {
    const lista = [];
    for (const id in jogadores) if (id !== socket.id) lista.push({ id, nome: jogadores[id].nome });
    socket.emit('listaJogadores', lista);
  });

  // Convidar: só de dentro da própria casa
  socket.on('convidar', (d) => {
    const p = priv[socket.id];
    if (!p || !p.donoId || j.sala !== salaDeCasa(p.donoId)) { socket.emit('avisoCasa', 'Você só pode convidar de dentro da sua casa.'); return; }
    const alvo = d && jogadores[d.para];
    if (!alvo || alvo.id === socket.id) return;
    const cid = Math.random().toString(36).slice(2, 10);
    convites[cid] = { de: socket.id, dono: p.donoId, para: alvo.id, expira: Date.now() + 60000 };
    io.to(alvo.id).emit('convite', { id: cid, de: j.nome });
    socket.emit('avisoCasa', 'Convite enviado para ' + alvo.nome + '.');
  });

  // Aceitar o convite: só vale por 1 minuto e se o dono ainda estiver na casa
  socket.on('aceitarConvite', (d) => {
    const c = d && convites[d.id];
    if (!c || c.para !== socket.id || c.expira < Date.now()) { socket.emit('avisoCasa', 'Esse convite expirou.'); return; }
    delete convites[d.id];
    const dono = jogadores[c.de];
    if (!dono || dono.sala !== salaDeCasa(c.dono)) { socket.emit('avisoCasa', 'O dono da casa não está mais lá.'); return; }
    irParaCasa(j, salaDeCasa(c.dono));
    io.to(c.de).emit('avisoCasa', j.nome + ' entrou na sua casa.');
  });

  // Viagem pelo mapa: só para lugares da lista (a casa tem o seu próprio evento, irCasa)
  const DESTINOS = { vila: [448, 800], vila2: [448, 850], pesca: [240, 600] };
  socket.on('irPara', (nome) => {
    if (!Object.prototype.hasOwnProperty.call(DESTINOS, nome) || j.sala === nome) return;
    const d = DESTINOS[nome];
    trocarSala(j, { sala: nome, x: d[0], y: d[1] });
  });

  // Móveis da casa: só o dono, de dentro da própria casa, muda a lista; todos na casa recebem
  socket.on('moveisCasa', (lista) => {
    const p = priv[socket.id];
    if (!p || !p.donoId || j.sala !== salaDeCasa(p.donoId)) return;
    moveisPorCasa[j.sala] = limparMoveis(lista);
    io.to(j.sala).emit('moveisCasa', moveisPorCasa[j.sala]);
  });

  socket.on('vestir', (roupa) => {
    j.roupa = limparRoupa(roupa);
    io.to(j.sala).emit('perfilAtualizado', { id: j.id, nome: j.nome, cor: j.cor, roupa: j.roupa });
  });

  // O jogo avisa que este jogador já desbloqueou o celular
  socket.on('temCelular', () => { j.celular = true; });

  socket.on('andarPara', (d) => {
    const porta = d.porta && (PORTAS[j.sala.split(':')[0]] || {})[d.porta];
    if (porta && porta.precisaCelular && !j.celular) return;
    if (porta && porta.direto) { trocarSala(j, porta.destino); return; }
    if (porta) {
      j.destinoX = porta.ponto[0];
      j.destinoY = porta.ponto[1];
      j.porta = porta;
    } else {
      const [ax, ay] = ajustar(Number(d.x) || j.x, Number(d.y) || j.y, j.sala);
      j.destinoX = ax;
      j.destinoY = ay;
      j.porta = null;
    }
  });

  // Mesmas regras para cada jogo online
  ['sinuca', 'ludo', 'futebol'].forEach((jogo) => {
    // Criar sala: recebe um código para passar ao amigo
    socket.on(jogo + ':criar', () => {
      sairDoJogo(socket);
      const cod = novoCodigo();
      salasJogo[cod] = { jogo, dono: socket.id, convidado: null };
      socket.jogoSala = cod;
      socket.join('jogo-' + cod);
      socket.emit(jogo + ':criada', { codigo: cod });
    });

    // Entrar numa sala com o código
    socket.on(jogo + ':entrar', (codigo) => {
      const cod = String(codigo || '').toUpperCase().trim().slice(0, 4);
      const s = salasJogo[cod];
      if (!s || s.jogo !== jogo || s.dono === socket.id) { socket.emit(jogo + ':erro', 'Não achei essa sala. Confira o código.'); return; }
      if (s.convidado) { socket.emit(jogo + ':erro', 'Essa sala já está cheia.'); return; }
      sairDoJogo(socket);
      s.convidado = socket.id;
      socket.jogoSala = cod;
      socket.join('jogo-' + cod);
      comecarPartida(s);
    });

    // Aleatório: o primeiro espera, o segundo que chegar joga com ele
    socket.on(jogo + ':aleatorio', () => {
      sairDoJogo(socket);
      const espera = fila[jogo];
      const o = espera && io.sockets.sockets.get(espera);
      if (o && o.id !== socket.id) {
        delete fila[jogo];
        const cod = novoCodigo();
        salasJogo[cod] = { jogo, dono: o.id, convidado: socket.id };
        o.jogoSala = cod;
        socket.jogoSala = cod;
        o.join('jogo-' + cod);
        socket.join('jogo-' + cod);
        comecarPartida(salasJogo[cod]);
      } else {
        fila[jogo] = socket.id;
        socket.emit(jogo + ':esperando');
      }
    });

    // Mensagens da partida: o servidor só repassa para o outro jogador
    ['tacada', 'estado', 'acao'].forEach((ev) => {
      socket.on(jogo + ':' + ev, (dados) => {
        if (socket.jogoSala) socket.to('jogo-' + socket.jogoSala).emit(jogo + ':' + ev, dados);
      });
    });

    socket.on(jogo + ':sair', () => sairDoJogo(socket));
  });

  socket.on('disconnect', () => {
    sairDoJogo(socket);
    delete jogadores[socket.id];
    delete priv[socket.id];
    io.to(j.sala).emit('jogadorSaiu', socket.id);
  });
});

// Move os jogadores 20 vezes por segundo
const VELOCIDADE = 5;
setInterval(() => {
  const porSala = {};
  for (const id in jogadores) {
    const j = jogadores[id];
    const dx = j.destinoX - j.x;
    const dy = j.destinoY - j.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > VELOCIDADE) {
      const nx = j.x + (dx / dist) * VELOCIDADE;
      const ny = j.y + (dy / dist) * VELOCIDADE;
      if (livre(nx, ny, j.sala)) {
        j.x = nx; j.y = ny;
      } else {
        if (livre(nx, j.y, j.sala)) j.x = nx;
        else if (livre(j.x, ny, j.sala)) j.y = ny;
        else { j.destinoX = j.x; j.destinoY = j.y; j.porta = null; }
      }
    } else {
      j.x = j.destinoX; j.y = j.destinoY;
      if (j.porta) { trocarSala(j, j.porta.destino); continue; }
    }
    if (!porSala[j.sala]) porSala[j.sala] = {};
    porSala[j.sala][id] = { x: j.x, y: j.y };
  }
  for (const sala in porSala) io.to(sala).emit('posicoes', porSala[sala]);
}, 50);

const PORTA = process.env.PORT || 3000;
server.listen(PORTA, () => {
  console.log('Guiana Brasileira rodando na porta ' + PORTA);
});
