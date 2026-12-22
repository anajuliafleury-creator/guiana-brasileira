// Móveis: loja da Vish Sô, meus móveis (botão V na casa) e desenho dos móveis
(function () {
  // w = meia largura, h = altura (para ajustar o tamanho dos desenhos); todos custam mais de 15 moedas
  const MOVEIS = {
    cadeira: { nome: 'Cadeira', preco: 18, w: 18, h: 62 },
    planta: { nome: 'Vaso de planta', preco: 20, w: 16, h: 60 },
    abajur: { nome: 'Abajur', preco: 22, w: 16, h: 74 },
    mesinha: { nome: 'Mesinha de centro', preco: 26, w: 30, h: 40 },
    tapete: { nome: 'Tapete', preco: 28, w: 72, h: 30 },
    poltrona: { nome: 'Poltrona', preco: 34, w: 40, h: 66 },
    mesa: { nome: 'Mesa de jantar', preco: 38, w: 52, h: 56 },
    sofa: { nome: 'Sofá', preco: 45, w: 84, h: 72 },
    estante: { nome: 'Estante de livros', preco: 48, w: 34, h: 104 },
    tv: { nome: 'Televisão', preco: 60, w: 44, h: 84 },
    cama: { nome: 'Cama', preco: 62, w: 66, h: 84 },
    piano: { nome: 'Piano', preco: 95, w: 62, h: 80 }
  };
  const ORDEM = Object.keys(MOVEIS);
  window.MOVEIS = MOVEIS;

  // ---- Animais de estimação: as fotos ficam na pasta public e o jogo tira o fundo bege delas ----
  const PRECO_PET = 100;
  const PETS = {
    tamandua: {
      arq: 'A.jpeg', nome: 'A', especie: 'Tamanduá-bandeira',
      pers: 'É um bichinho muito curioso e esperto. Gosta de atenção e ama formigas.',
      fatos: [
        'O tamanduá-bandeira de verdade vive em campos e florestas da América do Sul e Central e pode passar de 2 metros de comprimento, contando a cauda.',
        'Ele não tem dentes! Captura formigas e cupins com uma língua pegajosa de até 60 cm, que entra e sai cerca de 150 vezes por minuto.',
        'Pode comer até 30 mil formigas e cupins em um único dia.',
        'A cauda peluda funciona como um cobertor: ele se cobre com ela para dormir.',
        'Os filhotes viajam nas costas da mãe durante vários meses.'
      ]
    },
    arara: {
      arq: 'BLUE.jpeg', nome: 'Obyeté', especie: 'Arara-azul',
      pers: 'É um bichinho que ama aprontar e pregar peças, muito inteligente e ama castanhas.',
      fatos: [
        'A arara-azul-grande é a maior arara do mundo: mede cerca de 1 metro e abre as asas até 1,3 metro.',
        'Vive no Pantanal, no Cerrado e na Amazônia, e pode passar dos 50 anos de vida.',
        'O bico é tão forte que quebra castanhas e coquinhos duríssimos de palmeiras, como o acuri e a bocaiuva.',
        'Os casais costumam ficar juntos a vida inteira.',
        'Hoje é uma espécie ameaçada de extinção e protegida por projetos de conservação no Brasil.'
      ]
    },
    onca: {
      arq: 'Dona.jpeg', nome: 'Dona', especie: 'Onça-pintada',
      pers: 'É um bichinho que se estressa rápido e ama brincar de lutinha. É estratégica e ama carne vermelha.',
      fatos: [
        'A onça-pintada é o maior felino das Américas: chega a 1,8 metro de corpo, sem contar a cauda, e a mais de 100 kg.',
        'Tem uma das mordidas mais fortes entre os felinos e consegue até perfurar cascos de tartaruga.',
        'Ao contrário de muitos gatos, adora água: nada muito bem e caça até jacarés e capivaras.',
        'As manchas em forma de rosetas, com pintinhas dentro, são únicas em cada onça, como uma impressão digital.',
        'Vive sozinha, caça de tocaia e precisa de proteção no Pantanal, na Amazônia e em outras florestas.'
      ]
    }
  };
  MOVEIS.tamandua = { nome: 'A (tamanduá)', preco: PRECO_PET, w: 55, h: 82, pet: true };
  MOVEIS.arara = { nome: 'Obyeté (arara-azul)', preco: PRECO_PET, w: 55, h: 82, pet: true };
  MOVEIS.onca = { nome: 'Dona (onça-pintada)', preco: PRECO_PET, w: 55, h: 82, pet: true };
  const POSICOES_PETS = [[300, 700], [410, 728], [520, 700]];

  // Tira o fundo bege da foto: pinta de transparente só o que está ligado às bordas
  function recortarFundo(img) {
    const W0 = 240, H0 = Math.round(img.naturalHeight * W0 / img.naturalWidth);
    const cv = document.createElement('canvas');
    cv.width = W0;
    cv.height = H0;
    const g = cv.getContext('2d');
    g.drawImage(img, 0, 0, W0, H0);
    const d = g.getImageData(0, 0, W0, H0);
    const px = d.data;
    const ref = [px[0], px[1], px[2]];
    const perto = (i) => Math.abs(px[i] - ref[0]) + Math.abs(px[i + 1] - ref[1]) + Math.abs(px[i + 2] - ref[2]) < 45;
    const visto = new Uint8Array(W0 * H0);
    const pilha = [];
    [[0, 0], [W0 - 1, 0], [0, H0 - 1], [W0 - 1, H0 - 1]].forEach((p) => { const k = p[1] * W0 + p[0]; visto[k] = 1; pilha.push(k); });
    while (pilha.length) {
      const k = pilha.pop();
      if (!perto(k * 4)) continue;
      px[k * 4 + 3] = 0;
      const x = k % W0, y = (k - x) / W0;
      if (x > 0 && !visto[k - 1]) { visto[k - 1] = 1; pilha.push(k - 1); }
      if (x < W0 - 1 && !visto[k + 1]) { visto[k + 1] = 1; pilha.push(k + 1); }
      if (y > 0 && !visto[k - W0]) { visto[k - W0] = 1; pilha.push(k - W0); }
      if (y < H0 - 1 && !visto[k + W0]) { visto[k + W0] = 1; pilha.push(k + W0); }
    }
    g.putImageData(d, 0, 0);
    return cv;
  }
  function desenharPetSprite(c, tipo) {
    const s = PETS[tipo] && PETS[tipo].spr;
    if (!s) return;
    const w = 110, h = (w * s.height) / s.width;
    c.drawImage(s, -w / 2, -h + 6, w, h);
  }
  window.PETS_DADOS = PETS;
  Object.keys(PETS).forEach((t) => {
    const img = new Image();
    img.onload = () => { PETS[t].spr = recortarFundo(img); };
    img.src = PETS[t].arq;
  });
  window.MOVEIS_VISIVEIS = [];
  window.colocandoMovel = null;
  window.estouNaMinhaCasa = false;

  // Desenha um móvel com o centro da base em (x, y)
  // ---- Móveis em 3D: cada móvel é feito de caixas (e bolas, nas plantas), com topo e laterais sombreados ----
  const K = 0.5; // quanto o chão é achatado na tela (visão de cima)
  const B = (x, z, w, d, y, h, c) => ({ t: 'b', x, z, w, d, y, h, c });
  const O = (x, z, y, rx, ry, c) => ({ t: 'e', x, z, y, rx, ry, c });
  const pernas4 = (dx, dz, s, h, c) => [B(-dx, -dz, s, s, 0, h, c), B(dx, -dz, s, s, 0, h, c), B(-dx, dz, s, s, 0, h, c), B(dx, dz, s, s, 0, h, c)];
  function modeloEstante() {
    const m = [B(0, -11, 66, 6, 0, 104, '#6b4423'), B(-30, 0, 6, 28, 0, 104, '#6b4423'), B(30, 0, 6, 28, 0, 104, '#6b4423')];
    const cores = ['#e74c3c', '#f1c40f', '#2e86de', '#27ae60', '#8e44ad', '#e67e22', '#1abc9c'];
    for (let i = 0; i < 5; i++) {
      m.push(B(0, 0, 60, 26, i * 25, 4, '#8a5a2b'));
      if (i < 4) for (let k = 0; k < 5; k++) m.push(B(-22 + k * 11, 0, 8, 18, i * 25 + 4, 14 + ((k + i) % 3) * 2, cores[(k + i * 2) % 7]));
    }
    return m;
  }
  const MODELOS = {
    cadeira: [...pernas4(13, 13, 5, 22, '#6b4423'), B(0, 0, 34, 34, 22, 8, '#a56f3a'), B(0, -15, 34, 5, 30, 34, '#8a5a2b')],
    planta: [B(0, 0, 26, 26, 0, 24, '#c0392b'), B(0, 0, 30, 30, 24, 4, '#a93226'), O(0, 0, 50, 16, 22, '#27ae60'), O(-11, 3, 44, 11, 17, '#2ecc71'), O(11, -3, 44, 11, 17, '#2ecc71'), O(0, 0, 64, 9, 13, '#1e8449')],
    abajur: [B(0, 0, 22, 22, 0, 4, '#7f8c8d'), B(0, 0, 5, 5, 4, 44, '#95a5a6'), B(0, 0, 34, 34, 46, 26, '#f9e79f')],
    mesinha: [...pernas4(24, 14, 6, 26, '#6b4423'), B(0, 0, 62, 42, 26, 6, '#a56f3a'), B(8, 2, 10, 10, 32, 9, '#e74c3c')],
    tapete: [B(0, 0, 150, 96, 0, 3, '#c0392b'), B(0, 0, 116, 66, 3, 1, '#f1c40f'), B(0, 0, 80, 40, 4, 1, '#c0392b')],
    poltrona: [...pernas4(30, 24, 6, 6, '#6b4423'), B(0, 0, 58, 56, 6, 24, '#3498db'), B(0, -24, 58, 12, 30, 36, '#2e86de'), B(-34, 0, 14, 58, 6, 38, '#1f618d'), B(34, 0, 14, 58, 6, 38, '#1f618d')],
    mesa: [...pernas4(46, 24, 8, 44, '#6b4423'), B(0, 0, 112, 64, 44, 8, '#a56f3a'), B(-22, 0, 22, 22, 52, 2, '#ecf0f1'), B(24, 0, 22, 22, 52, 2, '#ecf0f1')],
    sofa: [...pernas4(66, 24, 8, 8, '#4a235a'), B(0, -24, 158, 14, 8, 62, '#8e44ad'), B(0, 6, 124, 52, 8, 26, '#a569bd'), B(-70, 2, 18, 62, 8, 40, '#6c3483'), B(70, 2, 18, 62, 8, 40, '#6c3483')],
    estante: modeloEstante(),
    tv: [B(0, 0, 86, 36, 0, 26, '#6b4423'), B(0, 0, 92, 10, 26, 58, '#1c2833'), B(0, 5.5, 82, 1, 30, 50, '#2e86de')],
    cama: [...pernas4(52, 74, 8, 8, '#4a2f17'), B(0, 0, 112, 160, 8, 22, '#8a5a2b'), B(0, 2, 104, 152, 30, 14, '#ecf0f1'), B(0, -78, 116, 8, 8, 60, '#6b4423'), B(0, -54, 50, 26, 44, 9, '#fdfefe'), B(0, 26, 104, 92, 44, 6, '#e74c3c')],
    piano: [...pernas4(54, 18, 8, 8, '#2c1810'), B(0, 0, 120, 48, 8, 62, '#2c1810'), B(0, -2, 124, 50, 70, 4, '#1a0f0a'), B(0, 30, 112, 14, 36, 5, '#fdfefe')]
  };
  // Medidas de cada móvel: raio da base (fr), largura na tela (w), altura (h) e quanto desce abaixo do ponto do chão
  Object.keys(MODELOS).forEach((t) => {
    let mx = 0, mz = 0, hh = 0;
    MODELOS[t].forEach((b) => {
      const ex = b.t === 'e' ? b.rx : b.w / 2, ez = b.t === 'e' ? b.rx : b.d / 2;
      mx = Math.max(mx, Math.abs(b.x) + ex);
      mz = Math.max(mz, Math.abs(b.z) + ez);
      hh = Math.max(hh, b.t === 'e' ? b.y + b.ry : b.y + b.h);
    });
    const M = MOVEIS[t];
    M.fr = Math.max(mx, mz);
    M.w = Math.hypot(mx, mz);
    M.h = hh + mz * K;
    M.baixo = mz * K;
  });
  function tom(c, f) {
    if (c[0] !== '#') return c;
    const n = parseInt(c.slice(1), 16);
    const v = [n >> 16, (n >> 8) & 255, n & 255].map((a) => Math.max(0, Math.min(255, Math.round(a * f))));
    return 'rgb(' + v.join(',') + ')';
  }
  function poligono(c, pts, cor) {
    c.fillStyle = cor;
    c.strokeStyle = 'rgba(0,0,0,0.35)';
    c.lineWidth = 1;
    c.beginPath();
    pts.forEach((p, i) => { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
    c.closePath();
    c.fill();
    c.stroke();
  }
  // Uma caixa: só as laterais viradas para a câmera aparecem, mais o topo (mais claro)
  function caixa3D(c, b, P, cs, sn) {
    const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2, y0 = b.y, y1 = b.y + b.h;
    const faces = [
      [0, 1, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]],
      [0, -1, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]],
      [-1, 0, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]],
      [1, 0, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]]
    ];
    faces.forEach((f) => {
      const nx = f[0] * cs - f[1] * sn, nz = f[0] * sn + f[1] * cs;
      if (nz <= 0.001) return;
      poligono(c, f[2].map((p) => P(p[0], p[1], p[2])), tom(b.c, 0.88 - 0.22 * nx));
    });
    poligono(c, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]].map((p) => P(p[0], p[1], p[2])), tom(b.c, 1.12));
  }
  // Desenha um móvel com o centro da base em (x, y); rot gira o móvel no chão (qualquer direção)
  function desenharMovel(c, tipo, x, y, e, esp, rot) {
    const M = MOVEIS[tipo];
    if (!M) return;
    c.save();
    c.translate(x, y);
    if (M.pet) {
      c.fillStyle = 'rgba(0,0,0,0.22)';
      c.beginPath(); c.ellipse(0, 0, M.w * e, 7 * e, 0, 0, Math.PI * 2); c.fill();
      c.scale(Math.sin(rot || 0) > 0 ? -e : e, e);
      desenharPetSprite(c, tipo);
      c.restore();
      return;
    }
    const th = rot || 0, cs = Math.cos(th), sn = Math.sin(th);
    const P = (X, Y, Z) => {
      const xr = X * cs - Z * sn, zr = X * sn + Z * cs;
      return [xr * e, (zr * K - Y) * e];
    };
    if (tipo !== 'tapete') {
      c.fillStyle = 'rgba(0,0,0,0.2)';
      c.beginPath(); c.ellipse(0, 0, M.fr * e * 1.05, M.fr * e * K * 1.05, 0, 0, Math.PI * 2); c.fill();
    }
    const pecas = MODELOS[tipo].map((b) => ({ b, zr: b.x * sn + b.z * cs }));
    pecas.sort((p, q) => (p.zr - q.zr) || (p.b.y - q.b.y));
    pecas.forEach((p) => {
      const b = p.b;
      if (b.t === 'e') {
        const q = P(b.x, b.y, b.z);
        c.fillStyle = tom(b.c, 1);
        c.strokeStyle = 'rgba(0,0,0,0.35)';
        c.lineWidth = 1;
        c.beginPath(); c.ellipse(q[0], q[1], b.rx * e, b.ry * e, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.beginPath(); c.ellipse(q[0] - b.rx * e * 0.3, q[1] - b.ry * e * 0.3, b.rx * e * 0.4, b.ry * e * 0.35, 0, 0, Math.PI * 2); c.fill();
      } else caixa3D(c, b, P, cs, sn);
    });
    c.restore();
  }
  // (desenho plano antigo, não é mais usado)
  function desenharMovelAntigo(c, tipo, x, y, e, esp, rot) {
    const M = MOVEIS[tipo];
    if (!M) return;
    c.save();
    c.translate(x, y);
    c.scale(esp ? -e : e, e);
    const R = (rx, ry, w, h, cor) => { c.fillStyle = cor; c.fillRect(rx, ry, w, h); };
    const E = (ex, ey, rx, ry, cor) => { c.fillStyle = cor; c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
    if (tipo !== 'tapete') E(0, 0, M.w, 7, 'rgba(0,0,0,0.22)');
    // girar o móvel em qualquer direção, em volta do centro dele
    c.translate(0, -M.h / 2);
    c.rotate(rot || 0);
    c.translate(0, M.h / 2);
    if (M.pet) {
      desenharPetSprite(c, tipo);
    } else if (tipo === 'cadeira') {
      R(-15, -62, 30, 4, '#6b4423'); R(-15, -62, 4, 34, '#6b4423'); R(11, -62, 4, 34, '#6b4423');
      R(-11, -52, 22, 4, '#8a5a2b'); R(-11, -44, 22, 4, '#8a5a2b');
      R(-17, -30, 34, 8, '#a56f3a'); R(-15, -22, 4, 22, '#6b4423'); R(11, -22, 4, 22, '#6b4423');
    } else if (tipo === 'planta') {
      R(-12, -22, 24, 22, '#c0392b'); R(-14, -26, 28, 6, '#a93226');
      E(0, -44, 8, 18, '#27ae60'); E(-12, -36, 6, 14, '#2ecc71'); E(12, -36, 6, 14, '#2ecc71'); E(0, -54, 6, 10, '#1e8449');
    } else if (tipo === 'abajur') {
      R(-3, -46, 6, 46, '#7f8c8d'); E(0, -2, 12, 4, '#7f8c8d');
      c.fillStyle = '#f9e79f'; c.beginPath(); c.moveTo(-16, -46); c.lineTo(16, -46); c.lineTo(10, -74); c.lineTo(-10, -74); c.closePath(); c.fill();
    } else if (tipo === 'mesinha') {
      R(-28, -32, 56, 7, '#a56f3a'); R(-24, -25, 6, 25, '#6b4423'); R(18, -25, 6, 25, '#6b4423'); R(-8, -42, 16, 10, '#e74c3c');
    } else if (tipo === 'tapete') {
      E(0, -4, 72, 24, '#c0392b'); E(0, -4, 56, 17, '#f1c40f'); E(0, -4, 38, 11, '#c0392b');
    } else if (tipo === 'poltrona') {
      R(-34, -66, 68, 40, '#2e86de'); R(-40, -44, 16, 44, '#1f618d'); R(24, -44, 16, 44, '#1f618d');
      R(-26, -34, 52, 28, '#3498db'); R(-30, -8, 6, 8, '#6b4423'); R(24, -8, 6, 8, '#6b4423');
    } else if (tipo === 'mesa') {
      R(-52, -50, 104, 9, '#a56f3a'); R(-52, -41, 104, 3, '#8a5a2b'); R(-46, -38, 8, 38, '#6b4423'); R(38, -38, 8, 38, '#6b4423');
      E(-14, -54, 10, 3, '#ecf0f1'); E(18, -54, 10, 3, '#ecf0f1');
    } else if (tipo === 'sofa') {
      R(-76, -72, 152, 40, '#8e44ad'); R(-84, -50, 20, 50, '#6c3483'); R(64, -50, 20, 50, '#6c3483');
      R(-64, -42, 128, 38, '#a569bd'); R(-2, -42, 3, 38, '#8e44ad'); R(-70, -6, 8, 6, '#4a235a'); R(62, -6, 8, 6, '#4a235a');
    } else if (tipo === 'estante') {
      R(-34, -104, 68, 104, '#6b4423'); R(-30, -100, 60, 96, '#8a5a2b');
      const cores = ['#e74c3c', '#f1c40f', '#2e86de', '#27ae60', '#8e44ad', '#e67e22', '#1abc9c'];
      for (let i = 0; i < 4; i++) {
        for (let k = 0; k < 7; k++) R(-28 + k * 8, -98 + i * 24, 6, 18, cores[(k + i) % 7]);
        R(-30, -80 + i * 24, 60, 4, '#6b4423');
      }
    } else if (tipo === 'tv') {
      R(-40, -28, 80, 28, '#6b4423'); R(-44, -84, 88, 56, '#1c2833'); R(-40, -80, 80, 48, '#2e86de');
      R(-40, -80, 30, 20, 'rgba(255,255,255,0.18)'); R(-8, -30, 16, 4, '#7f8c8d');
    } else if (tipo === 'cama') {
      R(-64, -84, 128, 36, '#6b4423'); R(-66, -34, 132, 34, '#8a5a2b'); R(-60, -52, 120, 22, '#ecf0f1');
      R(-54, -60, 40, 14, '#fdfefe'); R(-16, -50, 76, 20, '#e74c3c'); R(-60, -6, 8, 6, '#4a2f17'); R(52, -6, 8, 6, '#4a2f17');
    } else if (tipo === 'piano') {
      R(-62, -80, 124, 80, '#2c1810'); R(-58, -76, 116, 30, '#3b241a'); R(-58, -44, 116, 8, '#fdfefe');
      for (let k = 0; k < 14; k++) R(-56 + k * 8, -44, 1, 8, '#777777');
      R(-62, -36, 124, 6, '#1a0f0a'); R(-56, -30, 8, 30, '#2c1810'); R(48, -30, 8, 30, '#2c1810');
    }
    c.restore();
  }
  window.desenharMovel = desenharMovel;

  // Desenha os móveis da casa (tapetes primeiro, o resto do fundo para a frente)
  // Quanto mais para a frente (embaixo) no chão de pedra, maior o móvel: respeita a profundidade da imagem
  function escalaCasa(y) {
    const t = Math.max(0, Math.min(1, (y - 621) / 131));
    return 0.72 + 0.5 * t;
  }
  // Lista de móveis para desenhar junto com os personagens, na ordem certa de profundidade
  window.moveisParaDesenhar = function (lista) {
    return lista.concat(window.editandoMovel ? [window.editandoMovel] : []).map((m) => ({
      y: m.tipo === 'tapete' ? -1000 : m.y,
      f: (c) => {
        const pet = MOVEIS[m.tipo] && MOVEIS[m.tipo].pet;
        const bob = pet ? Math.sin(Date.now() / 280 + m.x) : 0;
        // bichinhos têm 1/3 da altura do personagem principal; os móveis seguem a profundidade do chão
        desenharMovel(c, m.tipo, m.x, m.y + bob, pet ? (22 * escalaProf(m.y)) / 82 : escalaCasa(m.y), m.esp, m.rot);
      }
    })).sort((a, b) => a.y - b.y);
  };

  window.desenharMoveisCasa = function (c, lista) {
    const ordenada = lista.slice().sort((a, b) => ((a.tipo === 'tapete' ? -1000 : a.y) - (b.tipo === 'tapete' ? -1000 : b.y)));
    ordenada.forEach((m) => desenharMovel(c, m.tipo, m.x, m.y, 1));
  };

  // Mostra o móvel (ou bichinho) em 3D num canvas pequeno, de lado, para ver o volume
  function preview(canvas, tipo, folga) {
    const c = canvas.getContext('2d');
    const M = MOVEIS[tipo];
    c.clearRect(0, 0, canvas.width, canvas.height);
    const fd = c.createRadialGradient(canvas.width / 2, canvas.height * 0.6, 10, canvas.width / 2, canvas.height * 0.6, canvas.width * 0.7);
    fd.addColorStop(0, '#ffffff'); fd.addColorStop(1, '#f3d9e6');
    c.fillStyle = fd;
    c.fillRect(0, 0, canvas.width, canvas.height);
    const baixo = M.baixo || 0;
    const e = Math.min(2, (canvas.height - 20) / (M.h + baixo), (canvas.width / 2 - 8) / Math.max(M.w, 30));
    const ancora = (canvas.height - (M.h + baixo) * e) / 2 + M.h * e;
    desenharMovel(c, tipo, canvas.width / 2, ancora, e, 0, 0.6);
  }
  function previewAntigo(canvas, tipo, folga) {
    const c = canvas.getContext('2d');
    const M = MOVEIS[tipo];
    c.clearRect(0, 0, canvas.width, canvas.height);
    const fd = c.createRadialGradient(canvas.width / 2, canvas.height * 0.6, 10, canvas.width / 2, canvas.height * 0.6, canvas.width * 0.7);
    fd.addColorStop(0, '#ffffff'); fd.addColorStop(1, '#f3d9e6');
    c.fillStyle = fd;
    c.fillRect(0, 0, canvas.width, canvas.height);
    const e = Math.min(2, (canvas.height - folga) / M.h, (canvas.width / 2 - 8) / Math.max(M.w, 30));
    desenharMovel(c, tipo, canvas.width / 2, canvas.height - folga / 2, e);
  }

  // ---- Unidades de móveis que o jogador tem (guardadas no navegador) ----
  function lerUnidades() {
    try { return JSON.parse(localStorage.getItem('moveisCasa') || '[]') || []; } catch (e) { return []; }
  }
  function salvarUnidades(lista) {
    localStorage.setItem('moveisCasa', JSON.stringify(lista));
  }
  function colocadas() {
    return lerUnidades().filter((u) => u.x !== undefined && !(window.editandoMovel && window.editandoMovel.id === u.id)).map((u) => ({ tipo: u.tipo, x: u.x, y: u.y, esp: u.esp ? 1 : 0, rot: u.rot || 0 }));
  }
  function enviarMoveis() {
    window.MOVEIS_VISIVEIS = colocadas();
    socket.emit('moveisCasa', colocadas());
  }
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // Chão de pedra da casa: o móvel só pode ficar dentro dele
  const CHAO = [[230, 621], [586, 621], [684, 660], [711, 697], [574, 742], [410, 752], [246, 742], [102, 697], [127, 660]];
  function dentroPoly(x, y) {
    let d = false;
    for (let i = 0, k = CHAO.length - 1; i < CHAO.length; k = i++) {
      const xi = CHAO[i][0], yi = CHAO[i][1], xk = CHAO[k][0], yk = CHAO[k][1];
      if ((yi > y) !== (yk > y) && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) d = !d;
    }
    return d;
  }
  function dentroDoChao(x, y) {
    if (dentroPoly(x, y)) return [x, y];
    let ax = 410, ay = 690, bx = x, by = y;
    for (let i = 0; i < 20; i++) {
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      if (dentroPoly(mx, my)) { ax = mx; ay = my; } else { bx = mx; by = my; }
    }
    return [ax, ay];
  }

  // Toque no chão da casa: coloca o móvel escolhido ali
  window.colocarMovelEm = function (x, y) {
    const lista = lerUnidades();
    const u = lista.find((m) => m.id === window.colocandoMovel);
    window.colocandoMovel = null;
    if (!u) return;
    if (!window.estouNaMinhaCasa || sala !== 'casa') { avisar('Vá para a sua casa para colocar móveis.'); return; }
    const pt = dentroDoChao(x, y);
    u.x = Math.round(pt[0]);
    u.y = Math.round(pt[1]);
    salvarUnidades(lista);
    enviarMoveis();
    avisar('Móvel colocado!');
  };

  // ---- Loja de móveis (Vish Sô): um móvel por página ----
  window.JOGOS.moveis = function (el) {
    document.getElementById('jtitulo').textContent = 'Loja de móveis';
    const lerNum = (k) => Number(localStorage.getItem(k) || 0);
    const saldo = () => lerNum('corridaMoedas') + lerNum('pescaMoedas') + lerNum('lanchoneteMoedas') + lerNum('bolaMoedas') - lerNum('lojaGasto');
    let pag = 0, aviso = '';
    const livro = document.createElement('div');
    livro.style.cssText = 'max-width:400px;margin:0 auto;background:#1f618d;border-radius:14px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,.5)';
    const moedasEl = document.createElement('div');
    moedasEl.style.cssText = 'color:#fff;font-weight:bold;text-align:right;margin-bottom:8px;font-size:15px';
    const folha = document.createElement('div');
    folha.style.cssText = 'background:#fffaf0;color:#2b2b2b;border-radius:8px;padding:12px';
    const rodape = document.createElement('div');
    rodape.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-top:10px;color:#fff;font-weight:bold;font-size:14px';
    function botao(texto, f) {
      const b = document.createElement('button');
      b.textContent = texto;
      b.style.cssText = 'padding:9px 14px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:#f1c40f';
      b.onclick = f;
      return b;
    }
    function comprar(tipo) {
      const M = MOVEIS[tipo];
      if (saldo() < M.preco) return;
      localStorage.setItem('lojaGasto', lerNum('lojaGasto') + M.preco);
      const lista = lerUnidades();
      lista.push({ id: novoId(), tipo });
      salvarUnidades(lista);
      aviso = 'Você comprou: ' + M.nome + '! Vá para a sua casa e toque no botão V.';
      desenhar();
    }
    function desenhar() {
      const tipo = ORDEM[pag];
      const M = MOVEIS[tipo];
      const falta = M.preco - saldo();
      moedasEl.textContent = 'Suas moedas: 🪙 ' + saldo();
      folha.textContent = '';
      const tit = document.createElement('div');
      tit.textContent = M.nome;
      tit.style.cssText = 'font-size:22px;font-weight:bold;color:#1f618d;text-align:center;margin-bottom:8px;font-family:Georgia,serif';
      const linha = document.createElement('div');
      linha.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px';
      const cv = document.createElement('canvas');
      cv.width = 230;
      cv.height = 220;
      cv.style.cssText = 'flex:0 1 230px;min-width:0;max-width:64%;border-radius:10px';
      preview(cv, tipo, 40);
      const tag = document.createElement('button');
      tag.disabled = falta > 0;
      tag.style.cssText = 'position:relative;flex:0 0 auto;width:100px;padding:14px 6px 14px 24px;border:0;color:#2b2b2b;font-weight:bold;font-size:15px;line-height:1.35;text-align:center;cursor:' + (falta > 0 ? 'default' : 'pointer') + ';background:' + (falta > 0 ? '#dddddd' : '#ffd34d') + ';clip-path:polygon(20% 0, 100% 0, 100% 100%, 20% 100%, 0 50%)';
      const furo = document.createElement('span');
      furo.style.cssText = 'position:absolute;left:9px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:#fffaf0';
      const l1 = document.createElement('div');
      l1.textContent = falta > 0 ? 'Faltam ' + falta : 'Comprar';
      const l2 = document.createElement('div');
      l2.textContent = '🪙 ' + M.preco;
      l2.style.fontSize = '18px';
      tag.append(furo, l1, l2);
      tag.onclick = () => comprar(tipo);
      linha.append(cv, tag);
      const msg = document.createElement('div');
      msg.textContent = aviso || 'Toque na etiqueta para comprar. Você pode comprar o mesmo móvel mais de uma vez.';
      msg.style.cssText = 'margin-top:10px;text-align:center;font-size:13px;font-weight:bold;color:' + (aviso ? '#1e8a3c' : '#6d6d6d');
      folha.append(tit, linha, msg);
      anterior.disabled = pag === 0;
      proxima.disabled = pag === ORDEM.length - 1;
      anterior.style.opacity = pag === 0 ? '0.4' : '1';
      proxima.style.opacity = pag === ORDEM.length - 1 ? '0.4' : '1';
      indicador.textContent = 'Móvel ' + (pag + 1) + ' de ' + ORDEM.length;
    }
    const anterior = botao('◀ Anterior', () => { pag--; aviso = ''; desenhar(); });
    const proxima = botao('Próximo ▶', () => { pag++; aviso = ''; desenhar(); });
    const indicador = document.createElement('div');
    rodape.append(anterior, indicador, proxima);
    livro.append(moedasEl, folha, rodape);
    el.append(livro);
    desenhar();
    return () => {};
  };

  // ---- Edição de um móvel na casa: arrastar para mover, bolinha do círculo para girar, Concluir ----
  window.editandoMovel = null;
  let modoEdicao = null, deslocX = 0, deslocY = 0;
  // O círculo de ajuste fica no chão, na base do móvel (uma elipse, porque o chão é visto de cima)
  function centroEdicao(m) {
    const M = MOVEIS[m.tipo];
    const e = M.pet ? (22 * escalaProf(m.y)) / 82 : escalaCasa(m.y);
    const rx = Math.max(30, ((M.fr || M.w) + 14) * e);
    return { cx: m.x, cy: m.y, rx, ry: rx * K };
  }
  // Onde fica a bolinha de girar, na borda da elipse
  function pontaGiro(m, k) {
    return [k.cx - Math.sin(m.rot) * k.rx, k.cy + Math.cos(m.rot) * k.ry];
  }
  function centroEdicaoAntigo(m) {
    const M = MOVEIS[m.tipo];
    const e = M.pet ? (22 * escalaProf(m.y)) / 82 : escalaCasa(m.y);
    return { cx: m.x, cy: m.y - (M.h * e) / 2, raio: Math.max(36, Math.hypot(M.w, M.h / 2) * e * 0.95 + 8) };
  }
  // O círculo em volta do móvel: a bolinha amarela gira o móvel para qualquer direção
  window.desenharEdicaoMovel = function (c) {
    const m = window.editandoMovel;
    if (!m) return;
    const k = centroEdicao(m);
    c.save();
    c.setLineDash([]);
    c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,0.35)';
    c.beginPath(); c.ellipse(k.cx, k.cy, k.rx, k.ry, 0, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#ffffff';
    c.beginPath(); c.ellipse(k.cx, k.cy, k.rx, k.ry, 0, 0, Math.PI * 2); c.stroke();
    const h = pontaGiro(m, k);
    c.fillStyle = '#ffdf00'; c.strokeStyle = '#7a5b00'; c.lineWidth = 3;
    c.beginPath(); c.arc(h[0], h[1], 13, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#7a5b00'; c.font = 'bold 14px Arial'; c.textAlign = 'center';
    c.fillText('↻', h[0], h[1] + 5);
    c.restore();
  };
  window.desenharEdicaoMovelAntigo = function (c) {
    const m = window.editandoMovel;
    if (!m) return;
    const k = centroEdicao(m);
    c.save();
    c.setLineDash([]);
    c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,0.35)';
    c.beginPath(); c.arc(k.cx, k.cy, k.raio, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#ffffff';
    c.beginPath(); c.arc(k.cx, k.cy, k.raio, 0, Math.PI * 2); c.stroke();
    const hx = k.cx + k.raio * Math.sin(m.rot), hy = k.cy - k.raio * Math.cos(m.rot);
    c.fillStyle = '#ffdf00'; c.strokeStyle = '#7a5b00'; c.lineWidth = 3;
    c.beginPath(); c.arc(hx, hy, 13, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#7a5b00'; c.font = 'bold 14px Arial'; c.textAlign = 'center';
    c.fillText('↻', hx, hy + 5);
    c.restore();
  };
  function posCanvas(e) {
    const r = tela.getBoundingClientRect();
    return [(e.clientX - r.left) * (tela.width / r.width), (e.clientY - r.top) * (tela.height / r.height)];
  }
  function barraEdicao(mostrar) {
    let b = document.getElementById('barraEdicao');
    if (!b) {
      b = document.createElement('div');
      b.id = 'barraEdicao';
      b.style.cssText = 'position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:7;display:none;gap:10px;align-items:center;background:rgba(20,10,35,0.85);border:3px solid #fff;border-radius:14px;padding:10px 14px';
      const ok = document.createElement('button');
      ok.textContent = 'Concluir';
      ok.style.cssText = 'padding:12px 20px;border:0;border-radius:10px;background:#7dff9a;font-weight:bold;font-size:16px;cursor:pointer';
      ok.onclick = () => encerrarEdicao(true);
      const no = document.createElement('button');
      no.textContent = 'Cancelar';
      no.style.cssText = 'padding:12px 16px;border:0;border-radius:10px;background:#dddddd;font-weight:bold;font-size:15px;cursor:pointer';
      no.onclick = () => encerrarEdicao(false);
      b.append(ok, no);
      document.body.appendChild(b);
    }
    b.style.display = mostrar ? 'flex' : 'none';
  }
  function iniciarEdicao(u) {
    window.editandoMovel = {
      id: u.id, tipo: u.tipo,
      x: u.x !== undefined ? u.x : 410,
      y: u.y !== undefined ? u.y : 690,
      rot: u.rot || 0
    };
    tela.style.touchAction = 'none';
    barraEdicao(true);
    enviarMoveis();
  }
  function encerrarEdicao(salvar) {
    const m = window.editandoMovel;
    if (!m) return;
    if (salvar) {
      const lista = lerUnidades();
      const u = lista.find((x) => x.id === m.id);
      if (u) { u.x = Math.round(m.x); u.y = Math.round(m.y); u.rot = m.rot; }
      salvarUnidades(lista);
    }
    window.editandoMovel = null;
    modoEdicao = null;
    tela.style.touchAction = '';
    barraEdicao(false);
    enviarMoveis();
    avisar(salvar ? 'Móvel colocado!' : 'Edição cancelada.');
  }

  // ---- Pet Shop: um bichinho por página, com a descrição e a etiqueta de preço ----
  window.JOGOS.animais = function (el) {
    document.getElementById('jtitulo').textContent = 'Pet Shop';
    const ORDEM_PETS = ['tamandua', 'arara', 'onca'];
    const lerNum = (k) => Number(localStorage.getItem(k) || 0);
    const saldo = () => lerNum('corridaMoedas') + lerNum('pescaMoedas') + lerNum('lanchoneteMoedas') + lerNum('bolaMoedas') - lerNum('lojaGasto');
    let pag = 0, aviso = '';
    const livro = document.createElement('div');
    livro.style.cssText = 'max-width:400px;margin:0 auto;background:#2e86de;border-radius:14px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,.5)';
    const moedasEl = document.createElement('div');
    moedasEl.style.cssText = 'color:#fff;font-weight:bold;text-align:right;margin-bottom:8px;font-size:15px';
    const folha = document.createElement('div');
    folha.style.cssText = 'background:#fffaf0;color:#2b2b2b;border-radius:8px;padding:12px';
    const rodape = document.createElement('div');
    rodape.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-top:10px;color:#fff;font-weight:bold;font-size:14px';
    function botao(texto, f) {
      const b = document.createElement('button');
      b.textContent = texto;
      b.style.cssText = 'padding:9px 14px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:#f1c40f';
      b.onclick = f;
      return b;
    }
    function comprar(tipo) {
      const lista = lerUnidades();
      if (lista.some((u) => u.tipo === tipo) || saldo() < PRECO_PET) return;
      localStorage.setItem('lojaGasto', lerNum('lojaGasto') + PRECO_PET);
      const pos = POSICOES_PETS[ORDEM_PETS.indexOf(tipo)];
      lista.push({ id: novoId(), tipo, x: pos[0], y: pos[1] });
      salvarUnidades(lista);
      aviso = 'Você comprou ' + PETS[tipo].nome + '! Ele já está na sua casa.';
      desenhar();
    }
    function desenhar() {
      const tipo = ORDEM_PETS[pag];
      const P = PETS[tipo];
      const tem = lerUnidades().some((u) => u.tipo === tipo);
      const falta = PRECO_PET - saldo();
      moedasEl.textContent = 'Suas moedas: 🪙 ' + saldo();
      folha.textContent = '';
      const tit = document.createElement('div');
      tit.textContent = P.nome;
      tit.style.cssText = 'font-size:24px;font-weight:bold;color:#1f618d;text-align:center;font-family:Georgia,serif';
      const esp = document.createElement('div');
      esp.textContent = P.especie;
      esp.style.cssText = 'text-align:center;font-size:13px;color:#6d6d6d;margin-bottom:8px';
      const linha = document.createElement('div');
      linha.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px';
      const cv = document.createElement('canvas');
      cv.width = 230;
      cv.height = 200;
      cv.style.cssText = 'flex:0 1 230px;min-width:0;max-width:64%;border-radius:10px';
      preview(cv, tipo, 30);
      const tag = document.createElement('button');
      tag.disabled = tem || falta > 0;
      tag.style.cssText = 'position:relative;flex:0 0 auto;width:100px;padding:14px 6px 14px 24px;border:0;color:#2b2b2b;font-weight:bold;font-size:15px;line-height:1.35;text-align:center;cursor:' + (tag.disabled ? 'default' : 'pointer') + ';background:' + (tem ? '#7dff9a' : falta > 0 ? '#dddddd' : '#ffd34d') + ';clip-path:polygon(20% 0, 100% 0, 100% 100%, 20% 100%, 0 50%)';
      const furo = document.createElement('span');
      furo.style.cssText = 'position:absolute;left:9px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:#fffaf0';
      const l1 = document.createElement('div');
      l1.textContent = tem ? 'Na sua casa ✓' : falta > 0 ? 'Faltam ' + falta : 'Comprar';
      const l2 = document.createElement('div');
      l2.textContent = '🪙 ' + PRECO_PET;
      l2.style.fontSize = '18px';
      tag.append(furo, l1, l2);
      tag.onclick = () => comprar(tipo);
      linha.append(cv, tag);
      const pers = document.createElement('div');
      pers.textContent = P.pers;
      pers.style.cssText = 'margin-top:10px;font-size:15px;font-weight:bold;line-height:1.35;text-align:center';
      const voce = document.createElement('div');
      voce.textContent = 'Você sabia?';
      voce.style.cssText = 'margin-top:10px;font-weight:bold;color:#1f618d';
      folha.append(tit, esp, linha, pers, voce);
      P.fatos.forEach((f) => {
        const li = document.createElement('div');
        li.textContent = '• ' + f;
        li.style.cssText = 'font-size:13px;line-height:1.35;margin-top:4px';
        folha.appendChild(li);
      });
      const msg = document.createElement('div');
      msg.textContent = aviso;
      msg.style.cssText = 'margin-top:10px;text-align:center;font-size:13px;font-weight:bold;color:#1e8a3c';
      folha.appendChild(msg);
      anterior.disabled = pag === 0;
      proxima.disabled = pag === ORDEM_PETS.length - 1;
      anterior.style.opacity = pag === 0 ? '0.4' : '1';
      proxima.style.opacity = pag === ORDEM_PETS.length - 1 ? '0.4' : '1';
      indicador.textContent = 'Bichinho ' + (pag + 1) + ' de ' + ORDEM_PETS.length;
    }
    const anterior = botao('◀ Anterior', () => { pag--; aviso = ''; desenhar(); });
    const proxima = botao('Próximo ▶', () => { pag++; aviso = ''; desenhar(); });
    const indicador = document.createElement('div');
    rodape.append(anterior, indicador, proxima);
    livro.append(moedasEl, folha, rodape);
    el.append(livro);
    desenhar();
    return () => {};
  };

  // ---- Meus móveis (botão V, dentro da casa): colocar, mover e guardar ----
  window.JOGOS.meusmoveis = function (el) {
    document.getElementById('jtitulo').textContent = 'Meus móveis';
    const caixa = document.createElement('div');
    caixa.style.cssText = 'max-width:400px;margin:0 auto;background:#6c3483;border-radius:14px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,.5)';
    const folha = document.createElement('div');
    folha.style.cssText = 'background:#fbf5ff;color:#2b2b2b;border-radius:8px;padding:12px;min-height:240px';
    caixa.appendChild(folha);
    el.appendChild(caixa);
    function escolher(u) {
      iniciarEdicao(u);
      fecharJogo();
      avisar('Arraste para mover e gire pela bolinha do círculo. Depois toque em Concluir.');
    }
    function excluir(u) {
      if (!window.confirm('Excluir ' + MOVEIS[u.tipo].nome + '? As moedas não voltam.')) return;
      salvarUnidades(lerUnidades().filter((x) => x.id !== u.id));
      enviarMoveis();
      desenhar();
    }
    function girar(u) {
      const lista = lerUnidades();
      const m = lista.find((x) => x.id === u.id);
      if (m) m.esp = m.esp ? 0 : 1;
      salvarUnidades(lista);
      enviarMoveis();
      desenhar();
    }
    function guardar(u) {
      const lista = lerUnidades();
      const m = lista.find((x) => x.id === u.id);
      if (m) { delete m.x; delete m.y; }
      salvarUnidades(lista);
      enviarMoveis();
      desenhar();
    }
    function desenhar() {
      const lista = lerUnidades().filter((u) => MOVEIS[u.tipo]);
      folha.textContent = '';
      const tit = document.createElement('div');
      tit.textContent = 'Meus móveis';
      tit.style.cssText = 'font-size:22px;font-weight:bold;color:#6c3483;text-align:center;margin-bottom:8px;font-family:Georgia,serif';
      folha.appendChild(tit);
      if (!lista.length) {
        const vazio = document.createElement('div');
        vazio.textContent = 'Você ainda não tem móveis. Compre na loja Vish Sô!';
        vazio.style.cssText = 'text-align:center;margin-top:30px;font-size:15px;line-height:1.4';
        folha.appendChild(vazio);
        return;
      }
      const dica = document.createElement('div');
      dica.textContent = 'Toque em Colocar e depois no chão da casa, no lugar que você quiser.';
      dica.style.cssText = 'text-align:center;font-size:13px;color:#7d6a85;margin-bottom:10px';
      folha.appendChild(dica);
      lista.forEach((u) => {
        const M = MOVEIS[u.tipo];
        const naCasa = u.x !== undefined;
        const card = document.createElement('div');
        card.style.cssText = 'display:flex;align-items:center;gap:10px;background:#fff;border:2px solid ' + (naCasa ? '#7dff9a' : '#e3d0ee') + ';border-radius:10px;padding:6px;margin-bottom:8px';
        const cv = document.createElement('canvas');
        cv.width = 96;
        cv.height = 80;
        cv.style.cssText = 'flex:0 0 96px;border-radius:8px';
        preview(cv, u.tipo, 14);
        const info = document.createElement('div');
        info.style.cssText = 'flex:1;min-width:0';
        const nome = document.createElement('div');
        nome.textContent = M.nome;
        nome.style.cssText = 'font-weight:bold;font-size:15px';
        const estado = document.createElement('div');
        estado.textContent = naCasa ? 'Na casa' : 'Guardado';
        estado.style.cssText = 'font-size:12px;color:' + (naCasa ? '#1e8a3c' : '#7d6a85') + ';margin-bottom:6px';
        const botoes = document.createElement('div');
        botoes.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
        const mk = (texto, f, cor) => {
          const b = document.createElement('button');
          b.textContent = texto;
          b.style.cssText = 'padding:7px 12px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:' + cor;
          b.onclick = f;
          return b;
        };
        if (naCasa) botoes.append(mk('Editar', () => escolher(u), '#f1c40f'), mk('Guardar', () => guardar(u), '#dddddd'), mk('Excluir', () => excluir(u), '#f5b7b1'));
        else botoes.append(mk('Colocar', () => escolher(u), '#f1c40f'), mk('Excluir', () => excluir(u), '#f5b7b1'));
        info.append(nome, estado, botoes);
        card.append(cv, info);
        folha.appendChild(card);
      });
    }
    desenhar();
    return () => {};
  };

  // ---- Ligações com o jogo ----
  window.aoTrocarSala = function (d) {
    window.colocandoMovel = null;
    window.estouNaMinhaCasa = !!d.minha;
    if (window.editandoMovel) encerrarEdicao(false);
    const b = document.getElementById('btnV');
    if (b) b.style.display = d.minha ? 'flex' : 'none';
    if (d.minha) enviarMoveis();
  };

  window.addEventListener('load', () => {
    NOMES.moveis = 'Loja de móveis';
    // Mexer no móvel: arrastar para mover, arrastar a bolinha do círculo para girar
    tela.addEventListener('pointerdown', (e) => {
      const m = window.editandoMovel;
      if (!m) return;
      e.preventDefault();
      try { tela.setPointerCapture(e.pointerId); } catch (err) { /* sem captura */ }
      const p = posCanvas(e), k = centroEdicao(m);
      const hp = pontaGiro(m, k);
      if (Math.hypot(p[0] - hp[0], p[1] - hp[1]) < 30) modoEdicao = 'girar';
      else {
        modoEdicao = 'mover';
        if (Math.hypot((p[0] - k.cx) / k.rx, (p[1] - k.cy) / k.ry) < 1.2 || (Math.abs(p[0] - k.cx) < k.rx && p[1] < k.cy && p[1] > k.cy - 90)) { deslocX = p[0] - m.x; deslocY = p[1] - m.y; }
        else { deslocX = 0; deslocY = 0; const pt = dentroDoChao(p[0], p[1]); m.x = pt[0]; m.y = pt[1]; }
      }
    });
    tela.addEventListener('pointermove', (e) => {
      const m = window.editandoMovel;
      if (!m || !modoEdicao) return;
      const p = posCanvas(e), k = centroEdicao(m);
      if (modoEdicao === 'girar') m.rot = Math.atan2(-(p[0] - k.cx) / k.rx, (p[1] - k.cy) / k.ry);
      else { const pt = dentroDoChao(p[0] - deslocX, p[1] - deslocY); m.x = pt[0]; m.y = pt[1]; }
    });
    const soltarEdicao = () => { modoEdicao = null; };
    tela.addEventListener('pointerup', soltarEdicao);
    tela.addEventListener('pointercancel', soltarEdicao);
    NOMES.meusmoveis = 'Meus móveis';
    NOMES.animais = 'Pet Shop';
    // Vidro com os animais do Pet Shop: abre o livro dos bichinhos
    ALVOS.petshop.unshift({ jogo: 'animais', ponto: [300, 480], x: 130, y: 177, l: 175, a: 270 });
    // Móveis da loja Vish Sô: tocar em qualquer um abre o livro de móveis
    [
      { ponto: [254, 240], x: 81, y: 112, l: 75, a: 142 },
      { ponto: [254, 240], x: 156, y: 145, l: 82, a: 100 },
      { ponto: [435, 290], x: 222, y: 208, l: 186, a: 107 },
      { ponto: [261, 377], x: 44, y: 282, l: 195, a: 152 },
      { ponto: [406, 414], x: 260, y: 405, l: 126, a: 116 },
      { ponto: [479, 414], x: 414, y: 439, l: 119, a: 117 },
      { ponto: [508, 421], x: 531, y: 388, l: 105, a: 121 },
      { ponto: [581, 392], x: 548, y: 260, l: 163, a: 103 },
      { ponto: [766, 381], x: 722, y: 244, l: 131, a: 128 },
      { ponto: [697, 421], x: 650, y: 345, l: 104, a: 59 },
      { ponto: [719, 225], x: 757, y: 67, l: 91, a: 155 },
      { ponto: [762, 276], x: 810, y: 100, l: 90, a: 164 }
    ].forEach((a) => ALVOS.vishso.unshift(Object.assign({ jogo: 'moveis' }, a)));
    // Lista de móveis que chega do servidor (de quem está na casa)
    socket.on('moveisCasa', (lista) => { window.MOVEIS_VISIVEIS = Array.isArray(lista) ? lista : []; });
    // Botão V: só aparece dentro da sua casa
    const btnV = document.createElement('button');
    btnV.id = 'btnV';
    btnV.textContent = 'V';
    btnV.title = 'Meus móveis';
    btnV.style.cssText = 'position:fixed;bottom:10px;right:10px;z-index:5;display:none;width:56px;height:56px;border-radius:12px;border:3px solid #fff;background:#8e44ad;color:#fff;font-size:28px;font-weight:bold;cursor:pointer;box-shadow:0 3px 0 #5b2a73;align-items:center;justify-content:center;padding:0';
    btnV.onclick = () => { if (window.editandoMovel) return; abrirJogo('meusmoveis'); };
    document.body.appendChild(btnV);
  });
})();
