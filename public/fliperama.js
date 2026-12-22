// Fliperama da Onça Pintada: Tetris (máquina azul) e futebol de mesa em dupla
(function () {
  const estilo = 'padding:12px 18px;margin:5px;font-size:16px;font-weight:bold;border:0;border-radius:8px;cursor:pointer;background:#f1c40f;touch-action:manipulation';
  const btn = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = estilo; b.onclick = f; return b; };
  const linha = (t) => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = 'margin:8px;font-size:15px;font-weight:bold'; return d; };
  const br = () => document.createElement('br');
  function tela(L, A) {
    const c = document.createElement('canvas');
    c.width = L; c.height = A;
    c.style.cssText = 'display:block;margin:0 auto;border-radius:10px;max-width:92vw;max-height:62vh;touch-action:none';
    return c;
  }
  // NOMES só existe depois que a página carrega
  window.addEventListener('load', () => {
    NOMES.tetris = 'Tetris';
    NOMES.futebol = 'Futebol de mesa';
  });

  window.JOGOS.tetris = function (el) {
    const C = 10, L = 18, T = 24, LIMITE = 3; // as 3 fileiras de cima ficam acima da linha
    const PECAS = [['1111'], ['11', '11'], ['010', '111'], ['100', '111'], ['001', '111'], ['110', '011'], ['011', '110']];
    const CORES = ['#48dbfb', '#f1c40f', '#a55eea', '#2e86de', '#e67e22', '#e74c3c', '#2ecc71'];
    let mesa, p, timer, ganhas, fim, acum = 0, antes = 0;
    el.style.cssText = 'text-align:center';
    const info = linha(''), c = tela(C * T, L * T), g = c.getContext('2d'), barra = document.createElement('div');
    const bate = (f, px, py) => f.some((r, j) => r.some((v, i) => v && (px + i < 0 || px + i >= C || py + j >= L || mesa[py + j][px + i])));
    function nova() {
      const n = Math.floor(Math.random() * PECAS.length);
      p = { f: PECAS[n].map((r) => [...r].map(Number)), x: 3, y: 0, cor: CORES[n] };
      if (bate(p.f, p.x, p.y)) acabar();
    }
    function desenhar() {
      g.fillStyle = '#141428'; g.fillRect(0, 0, C * T, L * T);
      const q = (x, y, cor) => { g.fillStyle = cor; g.fillRect(x * T + 1, y * T + 1, T - 2, T - 2); };
      mesa.forEach((r, y) => r.forEach((cor, x) => cor && q(x, y, cor)));
      const frac = !fim && !bate(p.f, p.x, p.y + 1) ? Math.min(1, acum / 600) : 0;
      p.f.forEach((r, j) => r.forEach((v, i) => v && q(p.x + i, p.y + j + frac, p.cor)));
      g.fillStyle = '#ff4757'; g.fillRect(0, LIMITE * T - 2, C * T, 3);
      info.textContent = 'Moedas ganhas: ' + ganhas;
    }
    function acabar() {
      fim = true; cancelAnimationFrame(timer); soltar();
      telaFim(el, false, 'As peças passaram da linha. Moedas ganhas: ' + ganhas, comecar);
    }
    function fixar() {
      let passou = false;
      p.f.forEach((r, j) => r.forEach((v, i) => { if (v) mesa[p.y + j][p.x + i] = p.cor; }));
      const resto = mesa.filter((r) => r.some((v) => !v));
      const n = L - resto.length;
      while (resto.length < L) resto.unshift(Array(C).fill(0));
      mesa = resto;
      if (n) {
        ganhas += n;
        localStorage.setItem('bolaMoedas', Number(localStorage.getItem('bolaMoedas') || 0) + n);
      }
      passou = mesa.slice(0, LIMITE).some((r) => r.some(Boolean));
      if (passou) acabar(); else nova();
    }
    function descer() { if (fim) return; acum = 0; if (bate(p.f, p.x, p.y + 1)) fixar(); else p.y++; desenhar(); }
    function laco(t) {
      acum += antes ? Math.min(50, t - antes) : 0; antes = t;
      if (acum >= 600) descer(); else desenhar();
      if (!fim) timer = requestAnimationFrame(laco);
    }
    // Segurar o botão repete o movimento
    let rep = 0;
    function soltar() { clearTimeout(rep); }
    function segurar(texto, f) {
      const b = btn(texto, null);
      b.style.cssText += ';padding:18px 24px;font-size:24px;user-select:none;touch-action:none';
      b.onpointerdown = (e) => {
        e.preventDefault(); soltar(); f();
        const de_novo = (ms) => { rep = setTimeout(() => { f(); de_novo(70); }, ms); };
        if (f !== girar) de_novo(180);
      };
      b.onpointerup = b.onpointerleave = b.onpointercancel = soltar;
      b.oncontextmenu = (e) => e.preventDefault();
      return b;
    }
    function lado(d) { if (!fim && !bate(p.f, p.x + d, p.y)) { p.x += d; desenhar(); } }
    function girar() {
      if (fim) return;
      const f = p.f[0].map((_, i) => p.f.map((r) => r[i]).reverse());
      for (const d of [0, -1, 1, -2, 2]) if (!bate(f, p.x + d, p.y)) { p.f = f; p.x += d; break; }
      desenhar();
    }
    function comecar() {
      mesa = Array.from({ length: L }, () => Array(C).fill(0));
      ganhas = 0; fim = false; cancelAnimationFrame(timer); acum = 0; antes = 0;
      nova(); desenhar(); timer = requestAnimationFrame(laco);
    }
    const tecla = (e) => {
      const a = { ArrowLeft: () => lado(-1), ArrowRight: () => lado(1), ArrowUp: girar, ArrowDown: descer }[e.key];
      if (a) { e.preventDefault(); a(); }
    };
    document.addEventListener('keydown', tecla);
    barra.append(segurar('◀', () => lado(-1)), segurar('⟳', girar), segurar('▼', descer), segurar('▶', () => lado(1)));
    el.append(info, c, barra);
    comecar();
    return () => { fim = true; soltar(); cancelAnimationFrame(timer); document.removeEventListener('keydown', tecla); };
  };

  window.JOGOS.futebol = function (el) {
    const W = 340, H = 560, RB = 14, RJ = 26, GOL = 130, TEMPO = 90;
    let modo = null, eu = 0, adv = 'Computador', emSala = false, raf = 0;
    let bola, jog, placar, resta, antes, envio, fim, c, g, info;
    function sair() { if (emSala) { socket.emit('futebol:sair'); emSala = false; } }
    const online = (ev, d) => { emSala = true; socket.emit('futebol:' + ev, d); };
    function limpar() { cancelAnimationFrame(raf); el.textContent = ''; el.style.cssText = 'text-align:center;padding:8px'; }
    function menu(aviso) {
      sair(); limpar();
      el.append(linha(typeof aviso === 'string' ? aviso : 'Como você quer jogar?'),
        btn('Contra o computador', () => iniciar('cpu')), br(),
        btn('Com um amigo', () => amigo()), br(),
        btn('Jogar com aleatório', () => online('aleatorio')));
    }
    function amigo(aviso) {
      limpar();
      const campo = document.createElement('input');
      campo.maxLength = 4; campo.placeholder = 'CÓDIGO';
      campo.style.cssText = 'padding:10px;font-size:18px;width:110px;text-align:center;text-transform:uppercase;border-radius:8px;border:0';
      el.append(linha(aviso || 'Crie uma sala ou digite o código do seu amigo.'),
        btn('Criar sala', () => online('criar')), br(),
        campo, btn('Entrar', () => online('entrar', campo.value)), br(), btn('Voltar', menu));
    }
    // jog[0] joga embaixo, jog[1] em cima; o dono da sala (0) calcula a bola
    function saque(para) {
      bola = { x: W / 2, y: H / 2 + (para === 0 ? 60 : para === 1 ? -60 : 0), vx: 0, vy: 0 };
    }
    function iniciar(m) {
      modo = m; if (m === 'cpu') { eu = 0; adv = 'Computador'; }
      limpar();
      placar = [0, 0]; resta = TEMPO; fim = false; antes = 0; envio = 0;
      jog = [{ x: W / 2, y: H - 70, vx: 0, vy: 0 }, { x: W / 2, y: 70, vx: 0, vy: 0 }];
      saque();
      info = linha(''); c = tela(W, H); g = c.getContext('2d');
      const mover = (e) => {
        if (fim) return;
        const r = c.getBoundingClientRect();
        let x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
        x = Math.max(RJ, Math.min(W - RJ, x));
        y = Math.max(H / 2 + RJ, Math.min(H - RJ, y));
        if (eu === 1) { x = W - x; y = H - y; }
        jog[eu].x = x; jog[eu].y = y;
        if (modo === 'online' && eu === 1) socket.emit('futebol:acao', { x, y });
      };
      c.onpointerdown = mover; c.onpointermove = mover;
      el.append(info, c, linha('Arraste o seu disco. Quem fizer mais gols vence!'));
      raf = requestAnimationFrame(laco);
    }
    function simular(dt) {
      if (modo === 'cpu') {
        const j = jog[1], atras = bola.y < H / 2;
        const ax = bola.x, ay = atras ? (bola.y < j.y ? bola.y - 30 : bola.y) : 80;
        const d = Math.hypot(ax - j.x, ay - j.y), passo = Math.min(d, 230 * dt);
        if (d) { j.x += (ax - j.x) / d * passo; j.y += (ay - j.y) / d * passo; }
        j.y = Math.max(RJ, Math.min(H / 2 - RJ, j.y));
      }
      jog.forEach((j) => { j.vx = (j.x - (j.ax ?? j.x)) / dt; j.vy = (j.y - (j.ay ?? j.y)) / dt; j.ax = j.x; j.ay = j.y; });
      for (let s = 0; s < 6; s++) {
        bola.x += bola.vx * dt / 6; bola.y += bola.vy * dt / 6;
        for (const j of jog) {
          const dx = bola.x - j.x, dy = bola.y - j.y, d = Math.hypot(dx, dy) || 1;
          if (d >= RB + RJ) continue;
          const nx = dx / d, ny = dy / d, v = (bola.vx - j.vx) * nx + (bola.vy - j.vy) * ny;
          bola.x = j.x + nx * (RB + RJ); bola.y = j.y + ny * (RB + RJ);
          if (v < 0) { bola.vx -= 1.8 * v * nx; bola.vy -= 1.8 * v * ny; }
        }
        if (bola.x < RB) { bola.x = RB; bola.vx = Math.abs(bola.vx); }
        if (bola.x > W - RB) { bola.x = W - RB; bola.vx = -Math.abs(bola.vx); }
        const noGol = Math.abs(bola.x - W / 2) < GOL / 2;
        if (bola.y < RB) { if (noGol) { placar[0]++; saque(1); } else { bola.y = RB; bola.vy = Math.abs(bola.vy); } }
        if (bola.y > H - RB) { if (noGol) { placar[1]++; saque(0); } else { bola.y = H - RB; bola.vy = -Math.abs(bola.vy); } }
      }
      const v = Math.hypot(bola.vx, bola.vy), k = v > 750 ? 750 / v : 1 - 0.5 * dt;
      bola.vx *= k; bola.vy *= k;
    }
    function desenhar() {
      g.save();
      if (eu === 1) { g.translate(W, H); g.rotate(Math.PI); }
      g.fillStyle = '#27ae60'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4);
      g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
      g.beginPath(); g.arc(W / 2, H / 2, 55, 0, 7); g.stroke();
      g.fillStyle = '#111'; g.fillRect((W - GOL) / 2, 0, GOL, 9); g.fillRect((W - GOL) / 2, H - 9, GOL, 9);
      jog.forEach((j, i) => {
        g.fillStyle = i ? '#2e86de' : '#e74c3c'; g.beginPath(); g.arc(j.x, j.y, RJ, 0, 7); g.fill(); g.stroke();
      });
      g.font = RB * 2 + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('⚽', bola.x, bola.y + 2);
      g.restore();
      info.textContent = 'Você ' + placar[eu] + ' x ' + placar[1 - eu] + ' ' + adv + '   ⏱ ' + Math.ceil(resta) + 's';
    }
    function acabar() {
      fim = true; emSala = emSala && modo === 'online';
      const a = placar[eu], b = placar[1 - eu];
      telaFim(el, a === b ? null : a > b, 'Placar final: ' + a + ' x ' + b, () => (modo === 'cpu' ? iniciar('cpu') : menu()));
    }
    function laco(t) {
      const dt = antes ? Math.min(0.05, (t - antes) / 1000) : 0.016;
      antes = t;
      if (modo === 'cpu' || eu === 0) {
        resta = Math.max(0, resta - dt);
        if (resta > 0) simular(dt);
        if (modo === 'online' && (t - envio > 33 || resta === 0)) {
          envio = t;
          socket.emit('futebol:estado', { bola, p: { x: jog[0].x, y: jog[0].y }, placar, resta });
        }
      }
      desenhar();
      if (resta <= 0) acabar(); else raf = requestAnimationFrame(laco);
    }
    const eventos = {
      'futebol:criada': (d) => { limpar(); el.append(linha('Passe este código ao seu amigo:'), linha(d.codigo), linha('Esperando ele entrar...'), btn('Cancelar', menu)); },
      'futebol:esperando': () => { limpar(); el.append(linha('Procurando outro jogador...'), btn('Cancelar', menu)); },
      'futebol:comecou': (d) => { eu = d.voce; adv = d.adversario; emSala = true; el.querySelector('.telaFim')?.remove(); iniciar('online'); },
      'futebol:erro': (m) => amigo(m),
      'futebol:adversarioSaiu': () => { emSala = false; if (fim) return; fim = true; cancelAnimationFrame(raf); telaFim(el, true, 'Seu adversário saiu: você venceu!'); },
      'futebol:acao': (d) => { if (eu === 0 && jog) { jog[1].x = d.x; jog[1].y = d.y; } },
      'futebol:estado': (d) => { if (eu === 1 && jog) { bola = d.bola; Object.assign(jog[0], d.p); placar = d.placar; resta = d.resta; } }
    };
    for (const k in eventos) socket.on(k, eventos[k]);
    menu();
    return () => { cancelAnimationFrame(raf); for (const k in eventos) socket.off(k, eventos[k]); sair(); };
  };
})();
