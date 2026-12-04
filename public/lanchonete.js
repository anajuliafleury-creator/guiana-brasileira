// Jogo do sanduíche da lanchonete X
window.JOGOS.lanchonete = function (el) {
  document.getElementById('jtitulo').textContent = 'Lanchonete';
  const L = 560, A = 300, BELT = 215, SCAN = 470;
  const INGS = {
    alface: { nome: 'Alface', cor: '#4caf50', alt: 7, txt: '#fff' },
    tomate: { nome: 'Tomate', cor: '#e53935', alt: 7, txt: '#fff' },
    queijo: { nome: 'Queijo', cor: '#ffd54f', alt: 6, txt: '#222' },
    carne: { nome: 'Carne', cor: '#6d3b1f', alt: 11, txt: '#fff' },
    cebola: { nome: 'Cebola', cor: '#e1bee7', alt: 5, txt: '#222' },
    bacon: { nome: 'Bacon', cor: '#d4574a', alt: 6, txt: '#fff' }
  };
  const ORDEM = ['alface', 'tomate', 'queijo', 'carne', 'cebola', 'bacon'];

  const c = document.createElement('canvas');
  c.width = L;
  c.height = A;
  c.style.cssText = 'display:block;margin:0 auto;border-radius:10px;width:min(96vw,600px);max-height:62vh';
  const x = c.getContext('2d');
  let recorde = Number(localStorage.getItem('lanchoneteRecorde') || 0);
  el.parentElement.style.maxWidth = '620px';
  let moedas = Number(localStorage.getItem('lanchoneteMoedas') || 0);

  // Placar no topo
  const placar = document.createElement('div');
  placar.style.cssText = 'display:flex;gap:6px;justify-content:center;margin-bottom:10px;font-weight:bold';
  function caixa(rotulo) {
    const d = document.createElement('div');
    d.style.cssText = 'background:#1e2b37;border:2px solid #f1c40f;border-radius:8px;padding:5px 8px;min-width:64px;text-align:center';
    const r = document.createElement('div');
    r.textContent = rotulo;
    r.style.cssText = 'font-size:11px;opacity:0.8';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:17px;color:#fff';
    d.append(r, v);
    placar.appendChild(d);
    return v;
  }
  const vVidas = caixa('Vidas');
  const vFeitos = caixa('Feitos');
  const vMoedas = caixa('Moedas');
  const vRecorde = caixa('Recorde');

  // Botões dos ingredientes
  const botoes = document.createElement('div');
  botoes.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:10px';
  function botao(texto, cor, txt, f) {
    const b = document.createElement('button');
    b.textContent = texto;
    b.style.cssText = 'padding:10px 12px;border:0;border-radius:8px;font-weight:bold;font-size:14px;cursor:pointer;background:' + cor + ';color:' + txt;
    b.onclick = f;
    return b;
  }
  ORDEM.forEach((k) => botoes.appendChild(botao(INGS[k].nome, INGS[k].cor, INGS[k].txt, () => adicionar(k))));
  botoes.appendChild(botao('Pão de cima', '#e0a458', '#222', () => adicionar('pao')));
  botoes.appendChild(botao('↩ Desfazer', '#dddddd', '#222', () => desfazer()));
  const dica = document.createElement('div');
  dica.textContent = 'Monte o sanduíche igual ao pedido, na ordem, antes dele passar pelo scanner!';
  dica.style.cssText = 'margin-top:10px;font-size:13px;opacity:0.8;text-align:center';

  let pedido = [], montado = [], fechado = false, px = -40, estado = 'andando';
  let certo = false, tRes = 0, vidas = 3, feitos = 0, fim = false, offset = 0, tempo;

  function novoPedido() {
    const n = 1 + Math.min(Math.floor(feitos / 4), 3);
    pedido = Array.from({ length: n }, () => ORDEM[Math.floor(Math.random() * ORDEM.length)]);
    montado = [];
    fechado = false;
    px = -40;
    estado = 'andando';
  }
  function adicionar(k) {
    if (fim || estado !== 'andando' || fechado || montado.length > 7) return;
    montado.push(k);
    if (k === 'pao') fechado = true;
  }
  function desfazer() {
    if (fim || estado !== 'andando' || !montado.length) return;
    montado.pop();
    fechado = false;
  }
  function avaliar() {
    certo = fechado && montado.length === pedido.length + 1 && pedido.every((k, i) => montado[i] === k);
    estado = 'resultado';
    tRes = 0;
    if (certo) {
      feitos++;
      moedas++;
      localStorage.setItem('lanchoneteMoedas', moedas);
    } else vidas--;
  }
  function terminar() {
    fim = true;
    const bateu = feitos > recorde;
    if (bateu) { recorde = feitos; localStorage.setItem('lanchoneteRecorde', recorde); }
    telaFim(el, false, 'Acabaram seus 3 corações. ' + (bateu ? 'Novo recorde: ' + feitos + ' sanduíches!' : 'Você fez ' + feitos + ' sanduíches.'), reiniciar);
  }
  function reiniciar() {
    vidas = 3; feitos = 0; fim = false;
    novoPedido();
  }

  // Desenha um sanduíche de lado: pão de baixo, camadas e (se fechado) pão de cima
  function sanduiche(cx, y, camadas, tampa, e) {
    x.fillStyle = '#d99a4e';
    x.beginPath();
    x.moveTo(cx - 28 * e, y - 10 * e); x.lineTo(cx + 28 * e, y - 10 * e);
    x.quadraticCurveTo(cx + 30 * e, y, cx + 22 * e, y); x.lineTo(cx - 22 * e, y);
    x.quadraticCurveTo(cx - 30 * e, y, cx - 28 * e, y - 10 * e);
    x.fill();
    let topo = y - 10 * e;
    camadas.forEach((k) => {
      const g = INGS[k];
      if (!g) return;
      const h = g.alt * e;
      topo -= h;
      x.fillStyle = g.cor;
      x.fillRect(cx - 29 * e, topo, 58 * e, h);
      if (k === 'alface') {
        for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(cx - 25 * e + i * 10 * e, topo, 5 * e, Math.PI, 0); x.fill(); }
      }
      if (k === 'queijo') {
        x.beginPath(); x.moveTo(cx - 29 * e, topo + h); x.lineTo(cx - 19 * e, topo + h + 5 * e); x.lineTo(cx - 9 * e, topo + h); x.fill();
      }
      if (k === 'tomate') {
        x.fillStyle = 'rgba(255,255,255,0.3)';
        for (let i = 0; i < 4; i++) x.fillRect(cx - 24 * e + i * 14 * e, topo + 2 * e, 5 * e, 2 * e);
      }
    });
    if (tampa) {
      x.fillStyle = '#e0a458';
      x.beginPath(); x.ellipse(cx, topo, 30 * e, 14 * e, 0, Math.PI, 0); x.fill();
      x.fillStyle = '#fff3d6';
      [[-10, -7], [0, -10], [10, -7], [-4, -4], [6, -3]].forEach((p) => { x.beginPath(); x.ellipse(cx + p[0] * e, topo + p[1] * e, 1.6 * e, 1 * e, 0, 0, Math.PI * 2); x.fill(); });
    }
  }

  function quadro() {
    const vel = Math.min(0.9 + feitos * 0.08, 2.6);
    if (!fim) {
      if (estado === 'andando') {
        px += vel;
        offset = (offset + vel) % 20;
        if (px >= SCAN) avaliar();
      } else {
        px += 1.8;
        offset = (offset + 1.8) % 20;
        tRes++;
        if (tRes > 66) { if (vidas <= 0) terminar(); else novoPedido(); }
      }
    }

    // fundo
    x.fillStyle = '#2b2f3a';
    x.fillRect(0, 0, L, A);
    // telão com o pedido
    x.fillStyle = '#10151c';
    x.fillRect(8, 8, L - 16, 118);
    x.strokeStyle = '#6b7280'; x.lineWidth = 4;
    x.strokeRect(8, 8, L - 16, 118);
    x.fillStyle = '#ffd54f'; x.font = 'bold 14px Arial'; x.textAlign = 'left';
    x.fillText('PEDIDO', 18, 28);
    sanduiche(80, 114, pedido, true, 0.85);
    x.fillStyle = '#ffffff'; x.font = '13px Arial';
    pedido.forEach((k, i) => x.fillText((i + 1) + '. ' + INGS[k].nome, 170, 42 + i * 15));
    x.fillText((pedido.length + 1) + '. Pão de cima', 170, 42 + pedido.length * 15);

    // scanner (atrás do sanduíche)
    x.fillStyle = '#5b6270';
    x.fillRect(SCAN - 48, 134, 8, BELT - 134);
    x.fillRect(SCAN + 40, 134, 8, BELT - 134);
    x.fillRect(SCAN - 48, 128, 96, 12);
    x.fillStyle = '#ffffff'; x.font = 'bold 9px Arial'; x.textAlign = 'center';
    x.fillText('SCANNER', SCAN, 137);
    const mostrando = estado === 'resultado' && tRes < 45;
    x.fillStyle = mostrando ? (certo ? '#3ddc84' : '#ff3b3b') : (Math.floor(offset / 5) % 2 ? '#ff3b3b' : '#ff9a9a');
    x.fillRect(SCAN - 1.5, 140, 3, BELT - 140);
    if (mostrando) {
      x.fillStyle = certo ? 'rgba(61,220,132,0.25)' : 'rgba(255,59,59,0.25)';
      x.fillRect(SCAN - 40, 140, 80, BELT - 140);
    }

    // esteira
    x.fillStyle = '#3c3f46';
    x.fillRect(0, BELT, L, 36);
    x.fillStyle = '#4a4e57';
    for (let i = -1; i < L / 20 + 1; i++) x.fillRect(i * 20 + offset, BELT, 10, 36);
    x.fillStyle = '#222';
    x.fillRect(0, BELT + 36, L, 6);
    x.fillStyle = '#8a8f99';
    [10, L - 10].forEach((rx) => { x.beginPath(); x.arc(rx, BELT + 18, 18, 0, Math.PI * 2); x.fill(); });
    x.fillStyle = '#1f2229';
    x.fillRect(0, BELT + 42, L, A - BELT - 42);

    // sanduíche andando na esteira
    sanduiche(px, BELT, montado.filter((k) => k !== 'pao'), fechado, 1.3);

    if (estado === 'resultado') {
      x.fillStyle = certo ? '#7dff9a' : '#ff6b6b';
      x.font = 'bold 16px Arial'; x.textAlign = 'center';
      x.fillText(certo ? '✔ +1 moeda' : '✖ -1 coração', SCAN, 120 - Math.min(tRes, 18));
    }

    vVidas.textContent = '♥'.repeat(Math.max(0, vidas)) + '♡'.repeat(3 - Math.max(0, vidas));
    vVidas.style.color = '#ff6b6b';
    vFeitos.textContent = feitos;
    vMoedas.textContent = moedas;
    vRecorde.textContent = Math.max(recorde, feitos);
    tempo = requestAnimationFrame(quadro);
  }

  el.append(placar, c, botoes, dica);
  novoPedido();
  quadro();
  return () => { cancelAnimationFrame(tempo); el.parentElement.style.maxWidth = '420px'; };
};

// Liga o balcão da lanchonete X ao jogo
window.addEventListener('load', () => {
  NOMES.lanchonete = 'Lanchonete';
  ALVOS.lojax.unshift({ jogo: 'lanchonete', ponto: [300, 345], x: 95, y: 175, l: 175, a: 195 });
});
