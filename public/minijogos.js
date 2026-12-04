<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Guiana Brasileira</title>
<style>
  body { margin: 0; background: #1e2b37; font-family: Arial, sans-serif; color: white; text-align: center; }
  #topo { padding: 8px; font-size: 14px; }
  #topo input[type=text] { padding: 6px; border-radius: 6px; border: none; width: 140px; }
  #topo input[type=color] { vertical-align: middle; border: none; width: 36px; height: 30px; background: none; }
  #topo button { padding: 6px 12px; border: none; border-radius: 6px; background: #f1c40f; cursor: pointer; font-weight: bold; }
  #dica { font-size: 12px; opacity: 0.7; margin-left: 8px; }
  canvas#tela { display: block; margin: 0 auto; cursor: pointer; max-width: 100vw; max-height: calc(100vh - 56px); }
  #janela { display: none; position: fixed; inset: 0; background: rgba(10,20,30,0.94); z-index: 10; overflow: auto; padding: 12px; box-sizing: border-box; }
  #janela button { cursor: pointer; }
  #boasvindas { position: fixed; inset: 0; z-index: 100; background: #009c3b; display: flex; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box; }
  .bv-caixa { width: 100%; max-width: 360px; text-align: center; }
  .bv-titulo { font-size: 30px; font-weight: 900; color: #ffdf00; text-shadow: 0 3px 0 #002776; margin-bottom: 24px; line-height: 1.15; }
  .bv-rotulo { display: block; margin: 14px 0 6px; font-weight: bold; color: #fff; }
  #boasvindas input[type=text] { width: 100%; box-sizing: border-box; padding: 14px; font-size: 18px; border: 0; border-radius: 10px; text-align: center; }
  #boasvindas input[type=color] { width: 80px; height: 48px; border: 3px solid #fff; border-radius: 10px; padding: 0; background: none; cursor: pointer; }
  #boasvindas button { margin-top: 26px; width: 100%; padding: 16px; font-size: 20px; font-weight: 900; color: #002776; background: #ffdf00; border: 0; border-radius: 12px; cursor: pointer; box-shadow: 0 4px 0 #b39b00; }
</style>
</head>
<body>
<div id="topo">
  <!-- o nome e a cor ficam na tela de boas-vindas -->
  <!-- -->
  <!-- -->
  <span id="dica">Clique no chão, numa loja, numa máquina ou na seta.</span>
</div>
<div id="boasvindas">
  <div class="bv-caixa">
    <div class="bv-titulo">BEM-VINDO À<br>GUIANA BRASILEIRA</div>
    <label class="bv-rotulo">Seu nome</label>
    <input type="text" id="nome" maxlength="14" placeholder="Digite seu nome">
    <label class="bv-rotulo">Cor do seu personagem</label>
    <input type="color" id="cor" value="#e9e9ee">
    <button id="ok">Entrar no jogo</button>
  </div>
</div>
<canvas id="tela" width="896" height="1200"></canvas>

<div id="janela">
  <div style="max-width:420px;margin:0 auto">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <b id="jtitulo" style="font-size:18px"></b>
      <button id="jfechar" style="padding:8px 16px;border:0;border-radius:6px;background:#f1c40f;font-weight:bold">Fechar</button>
    </div>
    <div id="jconteudo"></div>
  </div>
</div>

<script src="/socket.io/socket.io.js"></script>
<script src="minijogos.js"></script>
<script src="armario.js"></script>
<script src="lanchonete.js"></script>
<script>
const socket = io();
const tela = document.getElementById('tela');
const ctx = tela.getContext('2d');

// Cada lugar: imagem, tamanho da tela, recorte da imagem e rótulo opcional
const SALAS = {
  vila: { img: 'image_7175d5d7.jpg', l: 896, a: 1200, corte: null, rotulo: ['→', 850, 900] },
  vila2: { img: '1795789146655.jpg', l: 896, a: 1200, corte: null, rotulo: ['←', 45, 900] },
  rosa: { img: 'image_79224556.jpg', l: 896, a: 823, corte: [0, 257, 896, 823] },
  onca: { img: 'image_b13bcd14.jpg', l: 896, a: 657, corte: [0, 343, 896, 657] }
};
SALAS.pesca = { img: 'file_00000000e0e881f4898b3f254a435510.png', l: 900, a: 720, corte: null, rotulo: ['↓', 240, 700] };
SALAS.cabana = { img: 'Interna.CABANA.jpeg', l: 793, a: 633, corte: [55, 109, 793, 633] };
SALAS.sotao = { img: 'Segundame.CABANA.jpeg', l: 848, a: 774, corte: null };
SALAS.petshop = { img: 'interna.PETSHOP.png', l: 900, a: 672, corte: null };
SALAS.vishso = { img: 'interna.VISHSO.jpeg', l: 900, a: 604, corte: null };
SALAS.lojax = { img: 'interna.X.jpeg', l: 900, a: 502, corte: null };
const fundos = {};
for (const k in SALAS) { fundos[k] = new Image(); fundos[k].src = SALAS[k].img; }

// Áreas clicáveis. 'porta' troca de lugar, 'jogo' abre um minijogo, 'ponto' é onde o personagem anda.
const ALVOS = {
  vila: [
    { porta: 'direita', x: 790, y: 700, l: 106, a: 450 },
    { porta: 'rosa', x: 0, y: 390, l: 315, a: 280 },
    { porta: 'onca', x: 315, y: 345, l: 310, a: 305 },
    { porta: 'vishso', x: 625, y: 395, l: 271, a: 295 }
  ],
  vila2: [
    { porta: 'esquerda', x: 0, y: 700, l: 100, a: 320 },
    { porta: 'petshop', x: 0, y: 395, l: 320, a: 265 },
    { porta: 'lojax', x: 610, y: 400, l: 286, a: 290 }
  ],
  rosa: [
    { porta: 'sair', x: 612, y: 88, l: 88, a: 133 }
  ],
  onca: [
    { jogo: 'corrida', ponto: [150, 352], x: 65, y: 132, l: 140, a: 175 },
    { jogo: 'sudoku', ponto: [230, 347], x: 145, y: 77, l: 135, a: 165 },
    { jogo: 'paciencia', ponto: [700, 347], x: 630, y: 135, l: 190, a: 137 },
    { porta: 'sair', x: 760, y: 285, l: 136, a: 235 }
  ]
};

// Caminho do meio da segunda vila leva ao lago; a faixa de baixo do lago volta
ALVOS.vila2.unshift({ porta: 'pesca', x: 340, y: 290, l: 260, a: 310 });
ALVOS.pesca = [{ porta: 'cabana', x: 490, y: 290, l: 80, a: 100 }, { porta: 'sair', x: 0, y: 665, l: 500, a: 55 }];
ALVOS.cabana = [{ porta: 'sotao', x: 385, y: 145, l: 75, a: 180 }, { porta: 'sair', x: 525, y: 203, l: 68, a: 110 }];
ALVOS.sotao = [{ porta: 'sair', x: 370, y: 395, l: 130, a: 95 }];
ALVOS.petshop = [{ porta: 'sair', x: 589, y: 105, l: 90, a: 152 }];
ALVOS.vishso = [{ porta: 'sair', x: 587, y: 71, l: 85, a: 118 }];
ALVOS.lojax = [{ porta: 'sair', x: 340, y: 47, l: 210, a: 190 }];

let sala = 'vila';
let meuId = null;
const jogadores = {};

// Janela dos minijogos
let limparJogo = null;
const NOMES = { sudoku: 'Sudoku', corrida: 'Corrida de carros', paciencia: 'Paciência' };
function fecharJogo() {
  if (limparJogo) limparJogo();
  limparJogo = null;
  document.getElementById('jconteudo').innerHTML = '';
  document.getElementById('jconteudo').style.cssText = '';
  document.getElementById('janela').style.display = 'none';
}
function abrirJogo(nome) {
  fecharJogo();
  document.getElementById('jtitulo').textContent = NOMES[nome];
  document.getElementById('janela').style.display = 'block';
  limparJogo = window.JOGOS[nome](document.getElementById('jconteudo'));
}
document.getElementById('jfechar').onclick = fecharJogo;

function trocarLugar(nova, lista) {
  fecharJogo();
  sala = nova;
  tela.width = SALAS[nova].l;
  tela.height = SALAS[nova].a;
  for (const id in jogadores) delete jogadores[id];
  Object.assign(jogadores, lista);
}

socket.on('estadoInicial', (d) => { meuId = d.meuId; trocarLugar(d.sala, d.jogadores); });
socket.on('trocouSala', (d) => { trocarLugar(d.sala, d.jogadores); });
socket.on('jogadorEntrou', (j) => { jogadores[j.id] = j; });
socket.on('jogadorSaiu', (id) => { delete jogadores[id]; });
socket.on('perfilAtualizado', (p) => {
  if (jogadores[p.id]) { jogadores[p.id].nome = p.nome; jogadores[p.id].cor = p.cor; jogadores[p.id].roupa = p.roupa; }
});
socket.on('posicoes', (pos) => {
  for (const id in pos) {
    if (jogadores[id]) { jogadores[id].x = pos[id].x; jogadores[id].y = pos[id].y; }
  }
});

function roupaSalva() {
  try { return JSON.parse(localStorage.getItem('lojaVestido') || '{}') || {}; } catch (e) { return {}; }
}
function entrar() {
  socket.emit('definirPerfil', {
    nome: document.getElementById('nome').value,
    cor: document.getElementById('cor').value,
    roupa: roupaSalva()
  });
}
document.getElementById('ok').onclick = () => {
  if (!document.getElementById('nome').value.trim()) document.getElementById('nome').value = 'Visitante';
  entrar();
  document.getElementById('boasvindas').style.display = 'none';
};
document.getElementById('nome').onkeydown = (e) => { if (e.key === 'Enter') document.getElementById('ok').onclick(); };

// Clique (ou toque) para andar
tela.addEventListener('click', (e) => {
  const r = tela.getBoundingClientRect();
  const x = (e.clientX - r.left) * (tela.width / r.width);
  const y = (e.clientY - r.top) * (tela.height / r.height);
  for (const alvo of ALVOS[sala]) {
    if (x > alvo.x && x < alvo.x + alvo.l && y > alvo.y && y < alvo.y + alvo.a) {
      if (alvo.porta) { socket.emit('andarPara', { porta: alvo.porta }); return; }
      socket.emit('andarPara', { x: alvo.ponto[0], y: alvo.ponto[1] });
      if (alvo.jogo) abrirJogo(alvo.jogo);
      return;
    }
  }
  socket.emit('andarPara', { x, y });
});

const ESC = 1.5; // tamanho dos personagens

function desenharJogador(j) {
  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.scale(ESC, ESC);
  ctx.fillStyle = 'rgba(60,80,110,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 22, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = j.cor;
  ctx.fillRect(-10, -6, 20, 26);
  ctx.fillStyle = '#ffd7b0';
  ctx.beginPath(); ctx.arc(0, -14, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = j.cor;
  ctx.beginPath(); ctx.arc(0, -17, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-11, -18, 22, 4);
  ctx.beginPath(); ctx.arc(0, -29, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(-5, -14, 3, 3);
  ctx.fillRect(2, -14, 3, 3);
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  ctx.font = 'bold 18px Arial';
  ctx.textAlign = 'center';
  ctx.strokeText(j.nome, j.x, j.y - 58);
  ctx.fillText(j.nome, j.x, j.y - 58);
}

// Profundidade: quanto mais para a frente (embaixo) na cena, um pouco maior o personagem
const PROF = { vila: [690, 1150], vila2: [690, 1000], rosa: [240, 800], onca: [337, 527], pesca: [310, 660], cabana: [320, 626], sotao: [440, 760], petshop: [273, 664], vishso: [191, 587], lojax: [229, 383] };
function escalaProf(y) {
  const p = PROF[sala] || [0, 1];
  const t = Math.max(0, Math.min(1, (y - p[0]) / (p[1] - p[0])));
  return 1.15 + t * 0.35;
}
// Escurece (k negativo) ou clareia (k positivo) uma cor #rrggbb
function sombrear(cor, k) {
  const n = parseInt(String(cor).slice(1), 16) || 0;
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + 255 * k)));
  return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
}

// Chapéus e gorros comprados na Nossa Rosa
function desenharChapeu(it) {
  const c = it.c || '#e74c3c';
  if (it.f === 'chapeu') {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, -50, 17, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -51, 10.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-10.5, -55, 21, 3.5);
  } else if (it.f === 'bone') {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -50, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = sombrear(c, -0.2); ctx.beginPath(); ctx.ellipse(7, -49, 11, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -55, 2, 0, Math.PI * 2); ctx.fill();
  } else if (it.f === 'coroa') {
    ctx.fillStyle = '#ffd700';
    ctx.beginPath(); ctx.moveTo(-9, -52); ctx.lineTo(-9, -61); ctx.lineTo(-4.5, -56); ctx.lineTo(0, -63); ctx.lineTo(4.5, -56); ctx.lineTo(9, -61); ctx.lineTo(9, -52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.arc(0, -56.5, 1.7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -50, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-11.5, -53, 23, 6);
    ctx.beginPath(); ctx.arc(0, -62, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function desenharPersonagem(j) {
  const agora = Date.now();
  const mexe = j.ox !== undefined && Math.hypot(j.x - j.ox, j.y - j.oy) > 0.3;
  j.ox = j.x; j.oy = j.y;
  const passo = mexe ? Math.sin(agora / 90) : 0;
  const bob = mexe ? Math.abs(Math.sin(agora / 90)) * 1.5 : 0;
  const s = escalaProf(j.y);
  const cor = j.cor || '#e74c3c';
  const escuro = sombrear(cor, -0.18);
  const r = j.roupa || {};
  ctx.save();
  ctx.translate(j.x, j.y + 33);
  ctx.scale(s, s);
  // sombra no chão
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
  // pernas e botas (balançam ao andar)
  [-1, 1].forEach((lado) => {
    const mov = passo * lado * 3;
    ctx.fillStyle = (r.pernas && r.pernas.f === 'calca') ? r.pernas.c : '#34495e';
    ctx.fillRect(lado * 4 - 3 + mov * 0.4, -16, 6, 13);
    ctx.fillStyle = r.pes ? r.pes.c : '#5a3a22';
    ctx.fillRect(lado * 4 - 4 + mov, -4, 8, 4);
    ctx.fillStyle = '#fff';
    ctx.fillRect(lado * 4 - 4 + mov, -1.2, 8, 1.4);
  });
  ctx.translate(0, -bob);
  // braços com luvas
  [-1, 1].forEach((lado) => {
    ctx.save();
    ctx.translate(lado * 12, -32);
    ctx.rotate(lado * 0.15 - passo * lado * 0.5);
    ctx.fillStyle = escuro;
    ctx.fillRect(-3, 0, 6, 15);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 16, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  // casaco
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(-11, -33); ctx.quadraticCurveTo(-13, -22, -12, -13); ctx.lineTo(12, -13); ctx.quadraticCurveTo(13, -22, 11, -33);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(-9, -31, 4, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-12, -15, 24, 3);
  ctx.fillStyle = escuro;
  ctx.fillRect(-0.7, -32, 1.4, 17);
  ctx.fillRect(-11, -23, 22, 2);
  ctx.fillStyle = '#ffd34d';
  ctx.fillRect(-2, -24, 4, 4);
  // cachecol
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(0, -33, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(-9, -34, 2, 4); ctx.fillRect(-3, -34, 2, 4); ctx.fillRect(3, -34, 2, 4);
  // roupas compradas: vestido, blusa, saia, lenço, colar e bolsa
  if (r.vestido) {
    ctx.fillStyle = r.vestido.c;
    ctx.beginPath(); ctx.moveTo(-11, -33); ctx.lineTo(11, -33); ctx.lineTo(16, -3); ctx.lineTo(-16, -3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-9, -31, 4, 26);
    if (r.vestido.f === 'vestidoBol') {
      ctx.fillStyle = '#ffffff';
      [[-6, -26], [5, -20], [-3, -12], [8, -9], [-9, -8]].forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, Math.PI * 2); ctx.fill(); });
    }
  } else {
    if (r.torso) {
      ctx.fillStyle = r.torso.c; ctx.fillRect(-11.5, -33, 23, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-9, -31, 4, 16);
    }
    if (r.pernas && r.pernas.f === 'saia') {
      ctx.fillStyle = r.pernas.c;
      ctx.beginPath(); ctx.moveTo(-11, -15); ctx.lineTo(11, -15); ctx.lineTo(15, -4); ctx.lineTo(-15, -4); ctx.closePath(); ctx.fill();
    }
  }
  if (r.pescoco && r.pescoco.f === 'lenco') {
    ctx.fillStyle = r.pescoco.c;
    ctx.beginPath(); ctx.ellipse(0, -33, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(3, -33, 4, 9);
  }
  if (r.pescoco && r.pescoco.f === 'colar') {
    ctx.strokeStyle = '#c9a23a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -35, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.fillStyle = r.pescoco.c; ctx.beginPath(); ctx.arc(0, -29, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  if (r.mao) {
    ctx.fillStyle = r.mao.c; ctx.fillRect(-19, -17, 9, 8);
    ctx.strokeStyle = r.mao.c; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(-14.5, -17, 3, Math.PI, 0); ctx.stroke();
  }
  // cabeça e orelhas
  ctx.fillStyle = '#ffd7b0';
  ctx.beginPath(); ctx.arc(0, -44, 10.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-10.5, -43, 2.2, 0, Math.PI * 2); ctx.arc(10.5, -43, 2.2, 0, Math.PI * 2); ctx.fill();
  // cabelo: franja e laterais
  ctx.fillStyle = '#5b3a29';
  ctx.beginPath(); ctx.ellipse(-10, -44, 2.5, 5, 0, 0, Math.PI * 2); ctx.ellipse(10, -44, 2.5, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10.5, -47); ctx.quadraticCurveTo(-2, -41, 0, -46); ctx.quadraticCurveTo(2, -41, 10.5, -47); ctx.closePath(); ctx.fill();
  // rosto: olhos, bochechas, nariz e sorriso
  [-4, 4].forEach((ex) => {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(ex, -43, 2.6, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1d14';
    ctx.beginPath(); ctx.arc(ex, -42.7, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex + 0.6, -43.6, 0.6, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,120,140,0.45)';
  ctx.beginPath(); ctx.arc(-7, -39, 2.2, 0, Math.PI * 2); ctx.arc(7, -39, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(0, -40.2, 0.9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a8553a'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0, -39.5, 3, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  // gorro (padrão) ou o chapéu comprado
  if (r.cabeca) desenharChapeu(r.cabeca);
  else {
  ctx.fillStyle = cor;
  ctx.beginPath(); ctx.arc(0, -50, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-11.5, -53, 23, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.07)';
  ctx.fillRect(-8, -53, 2, 6); ctx.fillRect(-2, -53, 2, 6); ctx.fillRect(4, -53, 2, 6);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, -62, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.1)';
  ctx.beginPath(); ctx.arc(1.2, -61, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // óculos comprados
  if (r.rosto) {
    ctx.fillStyle = 'rgba(20,20,30,0.9)';
    ctx.beginPath(); ctx.arc(-4.2, -43, 3.8, 0, Math.PI * 2); ctx.arc(4.2, -43, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-1, -44, 2, 1.2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.arc(-5.4, -44.2, 1, 0, Math.PI * 2); ctx.arc(3, -44.2, 1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // nome acima da cabeça
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'center';
  ctx.strokeText(j.nome, j.x, j.y + 33 - 70 * s);
  ctx.fillText(j.nome, j.x, j.y + 33 - 70 * s);
}

// Personagem principal: boneco liso e sem rosto, com sombreado suave em 3D.
// A cor escolhida na tela de boas-vindas pinta o corpo; as roupas do armário vão por cima.
function desenharBoneco(j) {
  const agora = Date.now();
  const mexe = j.ox !== undefined && Math.hypot(j.x - j.ox, j.y - j.oy) > 0.3;
  j.ox = j.x; j.oy = j.y;
  const passo = mexe ? Math.sin(agora / 90) : 0;
  const bob = mexe ? Math.abs(Math.sin(agora / 90)) * 1.5 : 0;
  const s = escalaProf(j.y);
  const cor = j.cor || '#e9e9ee';
  const claro = sombrear(cor, 0.22);
  const escuro = sombrear(cor, -0.2);
  const r = j.roupa || {};
  const grad = (x0, x1) => {
    const g2 = ctx.createLinearGradient(x0, 0, x1, 0);
    g2.addColorStop(0, claro); g2.addColorStop(0.55, cor); g2.addColorStop(1, escuro);
    return g2;
  };
  ctx.save();
  ctx.translate(j.x, j.y + 33);
  ctx.scale(s, s);
  // sombra no chão
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
  // pernas e pés (balançam ao andar)
  [-1, 1].forEach((lado) => {
    const mov = passo * lado * 3;
    const cx = lado * 4 + mov * 0.4;
    ctx.fillStyle = (r.pernas && r.pernas.f === 'calca') ? r.pernas.c : grad(cx - 4, cx + 4);
    ctx.beginPath(); ctx.moveTo(cx - 4, -17); ctx.lineTo(cx + 4, -17); ctx.lineTo(cx + 3.5, -3); ctx.lineTo(cx - 3.5, -3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = r.pes ? r.pes.c : grad(cx - 5, cx + 5);
    ctx.beginPath(); ctx.ellipse(cx + mov * 0.3, -2, 5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  });
  ctx.translate(0, -bob);
  // braços lisos
  [-1, 1].forEach((lado) => {
    ctx.save();
    ctx.translate(lado * 11, -32);
    ctx.rotate(lado * 0.12 - passo * lado * 0.5);
    ctx.lineCap = 'round'; ctx.lineWidth = 5.5;
    ctx.strokeStyle = lado < 0 ? claro : escuro;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 14); ctx.stroke();
    ctx.restore();
  });
  // tronco
  ctx.fillStyle = grad(-12, 12);
  ctx.beginPath(); ctx.moveTo(-11, -33); ctx.quadraticCurveTo(0, -38, 11, -33); ctx.quadraticCurveTo(10, -24, 8.5, -15); ctx.lineTo(-8.5, -15); ctx.quadraticCurveTo(-10, -24, -11, -33); ctx.closePath(); ctx.fill();
  // roupas compradas: vestido, blusa, saia, lenço, colar e bolsa
  if (r.vestido) {
    ctx.fillStyle = r.vestido.c;
    ctx.beginPath(); ctx.moveTo(-11, -33); ctx.lineTo(11, -33); ctx.lineTo(16, -3); ctx.lineTo(-16, -3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-9, -31, 4, 26);
    if (r.vestido.f === 'vestidoBol') {
      ctx.fillStyle = '#ffffff';
      [[-6, -26], [5, -20], [-3, -12], [8, -9], [-9, -8]].forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, Math.PI * 2); ctx.fill(); });
    }
  } else {
    if (r.torso) {
      ctx.fillStyle = r.torso.c; ctx.fillRect(-11.5, -33, 23, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-9, -31, 4, 16);
    }
    if (r.pernas && r.pernas.f === 'saia') {
      ctx.fillStyle = r.pernas.c;
      ctx.beginPath(); ctx.moveTo(-11, -15); ctx.lineTo(11, -15); ctx.lineTo(15, -4); ctx.lineTo(-15, -4); ctx.closePath(); ctx.fill();
    }
  }
  if (r.pescoco && r.pescoco.f === 'lenco') {
    ctx.fillStyle = r.pescoco.c;
    ctx.beginPath(); ctx.ellipse(0, -33, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(3, -33, 4, 9);
  }
  if (r.pescoco && r.pescoco.f === 'colar') {
    ctx.strokeStyle = '#c9a23a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -35, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.fillStyle = r.pescoco.c; ctx.beginPath(); ctx.arc(0, -29, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  if (r.mao) {
    ctx.fillStyle = r.mao.c; ctx.fillRect(-19, -17, 9, 8);
    ctx.strokeStyle = r.mao.c; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(-14.5, -17, 3, Math.PI, 0); ctx.stroke();
  }
  // cabeça: esfera lisa com brilho
  const gh = ctx.createRadialGradient(-4, -48, 2, 0, -44, 13);
  gh.addColorStop(0, claro); gh.addColorStop(0.6, cor); gh.addColorStop(1, escuro);
  ctx.fillStyle = gh;
  ctx.beginPath(); ctx.arc(0, -44, 11.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath(); ctx.ellipse(-4.5, -49, 3.2, 2, -0.5, 0, Math.PI * 2); ctx.fill();
  // chapéu e óculos comprados
  if (r.cabeca) desenharChapeu(r.cabeca);
  if (r.rosto) {
    ctx.fillStyle = 'rgba(20,20,30,0.9)';
    ctx.beginPath(); ctx.arc(-4.2, -43, 3.8, 0, Math.PI * 2); ctx.arc(4.2, -43, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-1, -44, 2, 1.2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.arc(-5.4, -44.2, 1, 0, Math.PI * 2); ctx.arc(3, -44.2, 1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // nome acima da cabeça
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'center';
  ctx.strokeText(j.nome, j.x, j.y + 33 - 66 * s);
  ctx.fillText(j.nome, j.x, j.y + 33 - 66 * s);
}

function desenhar() {
  const S = SALAS[sala];
  const f = fundos[sala];
  ctx.clearRect(0, 0, tela.width, tela.height);
  if (f.complete && f.naturalWidth) {
    if (S.corte) ctx.drawImage(f, S.corte[0], S.corte[1], S.corte[2], S.corte[3], 0, 0, S.l, S.a);
    else ctx.drawImage(f, 0, 0, S.l, S.a);
  } else {
    ctx.fillStyle = '#dcebf7';
    ctx.fillRect(0, 0, tela.width, tela.height);
  }
  if (S.rotulo) {
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#1e2b37';
    ctx.lineWidth = 6;
    ctx.fillStyle = '#fff';
    ctx.strokeText(S.rotulo[0], S.rotulo[1], S.rotulo[2]);
    ctx.fillText(S.rotulo[0], S.rotulo[1], S.rotulo[2]);
  }
  Object.values(jogadores)
    .sort((a, b) => a.y - b.y)
    .forEach(desenharBoneco);
  requestAnimationFrame(desenhar);
}
desenhar();
</script>
</body>
</html>
