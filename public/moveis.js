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
  window.MOVEIS_VISIVEIS = [];
  window.colocandoMovel = null;
  window.estouNaMinhaCasa = false;

  // Desenha um móvel com o centro da base em (x, y)
  function desenharMovel(c, tipo, x, y, e) {
    const M = MOVEIS[tipo];
    if (!M) return;
    c.save();
    c.translate(x, y);
    c.scale(e, e);
    const R = (rx, ry, w, h, cor) => { c.fillStyle = cor; c.fillRect(rx, ry, w, h); };
    const E = (ex, ey, rx, ry, cor) => { c.fillStyle = cor; c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
    if (tipo !== 'tapete') E(0, 0, M.w, 7, 'rgba(0,0,0,0.22)');
    if (tipo === 'cadeira') {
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
  window.desenharMoveisCasa = function (c, lista) {
    const ordenada = lista.slice().sort((a, b) => ((a.tipo === 'tapete' ? -1000 : a.y) - (b.tipo === 'tapete' ? -1000 : b.y)));
    ordenada.forEach((m) => desenharMovel(c, m.tipo, m.x, m.y, 1));
  };

  function preview(canvas, tipo, folga) {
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
    return lerUnidades().filter((u) => u.x !== undefined).map((u) => ({ tipo: u.tipo, x: u.x, y: u.y }));
  }
  function enviarMoveis() {
    window.MOVEIS_VISIVEIS = colocadas();
    socket.emit('moveisCasa', colocadas());
  }
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // Toque no chão da casa: coloca o móvel escolhido ali
  window.colocarMovelEm = function (x, y) {
    const lista = lerUnidades();
    const u = lista.find((m) => m.id === window.colocandoMovel);
    window.colocandoMovel = null;
    if (!u) return;
    if (!window.estouNaMinhaCasa || sala !== 'casa') { avisar('Vá para a sua casa para colocar móveis.'); return; }
    u.x = Math.max(130, Math.min(670, Math.round(x)));
    u.y = Math.max(628, Math.min(745, Math.round(y)));
    salvarUnidades(lista);
    enviarMoveis();
    avisar('Móvel colocado!');
  };

  // ---- Loja de móveis (Vish Sô): um móvel por página ----
  window.JOGOS.moveis = function (el) {
    document.getElementById('jtitulo').textContent = 'Loja de móveis';
    const lerNum = (k) => Number(localStorage.getItem(k) || 0);
    const saldo = () => lerNum('corridaMoedas') + lerNum('pescaMoedas') + lerNum('lanchoneteMoedas') - lerNum('lojaGasto');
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
      window.colocandoMovel = u.id;
      fecharJogo();
      avisar('Toque no chão da casa para colocar: ' + MOVEIS[u.tipo].nome);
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
        if (naCasa) botoes.append(mk('Mover', () => escolher(u), '#f1c40f'), mk('Guardar', () => guardar(u), '#dddddd'));
        else botoes.append(mk('Colocar', () => escolher(u), '#f1c40f'));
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
    const b = document.getElementById('btnV');
    if (b) b.style.display = d.minha ? 'flex' : 'none';
    if (d.minha) enviarMoveis();
  };

  window.addEventListener('load', () => {
    NOMES.moveis = 'Loja de móveis';
    NOMES.meusmoveis = 'Meus móveis';
    // Móveis da loja Vish Sô: tocar em qualquer um abre o livro de móveis
    [
      { ponto: [215, 285], x: 85, y: 114, l: 150, a: 136 },
      { ponto: [320, 360], x: 263, y: 406, l: 121, a: 121 },
      { ponto: [470, 395], x: 417, y: 441, l: 117, a: 114 },
      { ponto: [600, 340], x: 530, y: 390, l: 104, a: 119 },
      { ponto: [470, 270], x: 399, y: 196, l: 50, a: 103 },
      { ponto: [530, 270], x: 505, y: 260, l: 50, a: 110 },
      { ponto: [415, 360], x: 376, y: 326, l: 78, a: 43 },
      { ponto: [700, 300], x: 762, y: 68, l: 138, a: 195 }
    ].forEach((a) => ALVOS.vishso.unshift(Object.assign({ jogo: 'moveis' }, a)));
    // Lista de móveis que chega do servidor (de quem está na casa)
    socket.on('moveisCasa', (lista) => { window.MOVEIS_VISIVEIS = Array.isArray(lista) ? lista : []; });
    // Botão V: só aparece dentro da sua casa
    const btnV = document.createElement('button');
    btnV.id = 'btnV';
    btnV.textContent = 'V';
    btnV.title = 'Meus móveis';
    btnV.style.cssText = 'position:fixed;bottom:10px;right:10px;z-index:5;display:none;width:56px;height:56px;border-radius:12px;border:3px solid #fff;background:#8e44ad;color:#fff;font-size:28px;font-weight:bold;cursor:pointer;box-shadow:0 3px 0 #5b2a73;align-items:center;justify-content:center;padding:0';
    btnV.onclick = () => { window.colocandoMovel = null; abrirJogo('meusmoveis'); };
    document.body.appendChild(btnV);
  });
})();
