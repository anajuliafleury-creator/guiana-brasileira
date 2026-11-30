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
    poligono: [[40, 337], [750, 337], [750, 527], [40, 527]],
    centro: [400, 430],
    spawn: [448, 450]
  }
};

// Lago e cabana de pesca (imagem reduzida para 900 x 720)
SALAS.pesca = {
  poligono: [[96, 334], [212, 308], [276, 385], [360, 462], [462, 501], [514, 546], [449, 640], [360, 660], [128, 660], [128, 578], [103, 488], [96, 411]],
  centro: [260, 540],
  spawn: [240, 600]
};

// Portas: ponto onde o jogador chega e para onde ele vai
const PORTAS = {
  vila: {
    rosa: { ponto: [195, 715], destino: { sala: 'rosa', x: 655, y: 300 } },
    onca: { ponto: [460, 705], destino: { sala: 'onca', x: 448, y: 450 } },
    direita: { ponto: [845, 900], destino: { sala: 'vila2', x: 70, y: 900 } }
  },
  vila2: {
    esquerda: { ponto: [45, 900], destino: { sala: 'vila', x: 820, y: 900 } }
  },
  rosa: { sair: { ponto: [655, 258], destino: { sala: 'vila', x: 195, y: 725 } } },
  onca: { sair: { ponto: [735, 440], destino: { sala: 'vila', x: 460, y: 715 } } }
};
PORTAS.vila2.pesca = { ponto: [470, 695], destino: { sala: 'pesca', x: 240, y: 600 } };
PORTAS.pesca = { sair: { ponto: [240, 655], destino: { sala: 'vila2', x: 470, y: 720 } } };

function dentro(x, y, poly) {
  let d = false;
  for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) {
    const [xi, yi] = poly[i];
    const [xk, yk] = poly[k];
    if ((yi > y) !== (yk > y) && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) d = !d;
  }
  return d;
}

// Se o clique foi fora da área, puxa o ponto para a borda de dentro
function ajustar(x, y, sala) {
  const s = SALAS[sala];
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

function trocarSala(j, destino) {
  const s = io.sockets.sockets.get(j.id);
  if (!s) return;
  s.leave(j.sala);
  io.to(j.sala).emit('jogadorSaiu', j.id);
  j.sala = destino.sala;
  j.x = j.destinoX = destino.x;
  j.y = j.destinoY = destino.y;
  j.porta = null;
  s.join(j.sala);
  s.to(j.sala).emit('jogadorEntrou', j);
  s.emit('trocouSala', { sala: j.sala, jogadores: daSala(j.sala) });
}

// ---------- Salas de sinuca (multiplayer) ----------
// salasSinuca[codigo] = { dono, convidado, vez }
const salasSinuca = {};

function novoCodigo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let c;
  do {
    c = '';
    for (let i = 0; i < 4; i++) c += letras[Math.floor(Math.random() * letras.length)];
  } while (salasSinuca[c]);
  return c;
}

function sairDaSinuca(socket) {
  const cod = socket.sinucaSala;
  if (!cod) return;
  const s = salasSinuca[cod];
  socket.sinucaSala = null;
  socket.leave('sinuca-' + cod);
  if (!s) return;
  socket.to('sinuca-' + cod).emit('sinuca:adversarioSaiu');
  delete salasSinuca[cod];
  // quem ficou também sai da sala
  const sockets = io.sockets.sockets;
  [s.dono, s.convidado].forEach((id) => {
    const o = sockets.get(id);
    if (o && o.id !== socket.id) { o.sinucaSala = null; o.leave('sinuca-' + cod); }
  });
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
    io.to(j.sala).emit('perfilAtualizado', { id: j.id, nome: j.nome, cor: j.cor });
  });

  socket.on('andarPara', (d) => {
    const porta = d.porta && PORTAS[j.sala][d.porta];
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

  // Criar sala de sinuca: quem cria joga primeiro
  socket.on('sinuca:criar', () => {
    sairDaSinuca(socket);
    const cod = novoCodigo();
    salasSinuca[cod] = { dono: socket.id, convidado: null };
    socket.sinucaSala = cod;
    socket.join('sinuca-' + cod);
    socket.emit('sinuca:criada', { codigo: cod });
  });

  // Entrar numa sala de sinuca com o código
  socket.on('sinuca:entrar', (codigo) => {
    const cod = String(codigo || '').toUpperCase().trim().slice(0, 4);
    const s = salasSinuca[cod];
    if (!s) { socket.emit('sinuca:erro', 'Não achei essa sala. Confira o código.'); return; }
    if (s.convidado) { socket.emit('sinuca:erro', 'Essa sala já está cheia.'); return; }
    sairDaSinuca(socket);
    s.convidado = socket.id;
    socket.sinucaSala = cod;
    socket.join('sinuca-' + cod);
    const dono = jogadores[s.dono];
    io.to(s.dono).emit('sinuca:comecou', { voce: 0, adversario: j.nome });
    socket.emit('sinuca:comecou', { voce: 1, adversario: dono ? dono.nome : 'Amigo' });
  });

  // Mensagens da partida: o servidor só repassa para o outro jogador
  ['sinuca:tacada', 'sinuca:estado'].forEach((evento) => {
    socket.on(evento, (dados) => {
      if (!socket.sinucaSala) return;
      socket.to('sinuca-' + socket.sinucaSala).emit(evento, dados);
    });
  });

  socket.on('sinuca:sair', () => sairDaSinuca(socket));

  socket.on('disconnect', () => {
    sairDaSinuca(socket);
    delete jogadores[socket.id];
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
      if (dentro(nx, ny, SALAS[j.sala].poligono)) {
        j.x = nx; j.y = ny;
      } else {
        j.destinoX = j.x; j.destinoY = j.y; j.porta = null;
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
