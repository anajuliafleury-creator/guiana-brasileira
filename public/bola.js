// Jogo da bola de hamster (estante do Pet Shop): o bichinho dentro da bola rola pela fase atrás das moedas
(function () {
  const W = 560, H = 320, R = 18, G = 0.34, A = 0.17, VMAX = 7.4, FIM = 3500;
  const ORDEM = ['tamandua', 'arara', 'onca'];
  const NOMES_PETS = { tamandua: 'A', arara: 'Blue', onca: 'Dona' };

  // Chão da fase: [x0, y0, x1, y1]. Onde não tem chão é buraco! As rampas dão o impulso do pulo.
  const CHAO = [
    [0, 250, 450, 250], [450, 250, 560, 200],
    [700, 250, 900, 250], [900, 250, 980, 225], [980, 225, 1060, 250], [1060, 250, 1100, 250],
    [1100, 250, 1300, 170], [1300, 170, 1380, 170], [1380, 170, 1440, 140],
    [1600, 200, 2000, 200], [2000, 200, 2100, 250], [2100, 250, 2300, 250], [2300, 250, 2400, 215],
    [2540, 250, 2800, 250], [2800, 250, 2900, 210], [2900, 210, 3000, 250], [3000, 250, 3100, 210], [3100, 210, 3200, 250],
    [3200, 250, 3700, 250]
  ];
  const CHECKPOINTS = [0, 700, 1600, 2540];
  function terreno(x) {
    for (let i = 0; i < CHAO.length; i++) {
      const s = CHAO[i];
      if (x >= s[0] && x <= s[2]) {
        const d = (s[3] - s[1]) / (s[2] - s[0]);
        return { y: s[1] + d * (x - s[0]), s: d };
      }
    }
    return null;
  }

  // Moedas: em linha pelo chão e em arco sobre os buracos
  const MOEDAS_BASE = [];
  function linha(x0, x1, passo, folga) {
    for (let x = x0; x <= x1; x += passo) {
      const t = terreno(x);
      if (t) MOEDAS_BASE.push({ x, y: t.y - folga });
    }
  }
  function arco(x0, x1, n, yb, alto) {
    for (let i = 0; i <= n; i++) MOEDAS_BASE.push({ x: x0 + ((x1 - x0) * i) / n, y: yb - alto * Math.sin((Math.PI * i) / n) });
  }
  linha(120, 420, 60, 30);
  arco(575, 685, 4, 172, 10);
  linha(720, 880, 40, 30);
  linha(930, 1030, 50, 30);
  linha(1130, 1290, 50, 30);
  arco(1455, 1590, 4, 112, 8);
  linha(1630, 1980, 50, 30);
  linha(2130, 2290, 40, 30);
  arco(2415, 2530, 3, 190, 8);
  linha(2580, 2780, 50, 30);
  linha(2820, 3180, 45, 30);
  linha(3220, 3480, 50, 30);
  const CANOS = [330, 880, 2200, 2650];
  const BLOCOS = [[230, 165], [262, 165], [294, 165], [1640, 120], [1672, 120], [2840, 140]];

  const pegas = () => (window.PETS_DADOS || {});
  function spriteDe(t) { return pegas()[t] && pegas()[t].spr; }

  window.JOGOS.bola = function (el) {
    document.getElementById('jtitulo').textContent = 'Bola hamster';
    let raf = 0, vivo = true, limpezas = [];

    function meusBichinhos() {
      try {
        const l = JSON.parse(localStorage.getItem('moveisCasa') || '[]');
        return ORDEM.filter((t) => l.some((u) => u.tipo === t));
      } catch (e) { return []; }
    }

    // ---- Primeira tela: escolher o bichinho (só os que você comprou) ----
    function escolher() {
      el.textContent = '';
      const caixa = document.createElement('div');
      caixa.style.cssText = 'max-width:420px;margin:0 auto;background:#2e86de;border-radius:14px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,.5)';
      const folha = document.createElement('div');
      folha.style.cssText = 'background:#fffaf0;color:#2b2b2b;border-radius:8px;padding:12px;min-height:200px;text-align:center';
      const tit = document.createElement('div');
      tit.textContent = 'Escolha o seu bichinho';
      tit.style.cssText = 'font-size:22px;font-weight:bold;color:#1f618d;margin-bottom:6px;font-family:Georgia,serif';
      folha.appendChild(tit);
      const lista = meusBichinhos();
      if (!lista.length) {
        const v = document.createElement('div');
        v.textContent = 'Você ainda não tem bichinhos. Compre um no vidro com os animais do Pet Shop!';
        v.style.cssText = 'margin-top:30px;font-size:15px;line-height:1.4';
        folha.appendChild(v);
      }
      lista.forEach((t) => {
        const card = document.createElement('div');
        card.style.cssText = 'display:flex;align-items:center;gap:12px;background:#fff;border:2px solid #aed6f1;border-radius:10px;padding:8px;margin-top:10px;text-align:left';
        const cv = document.createElement('canvas');
        cv.width = 110;
        cv.height = 90;
        cv.style.cssText = 'flex:0 0 110px;border-radius:8px;background:#eaf6ff';
        const s = spriteDe(t);
        if (s) {
          const w = 100, h = (w * s.height) / s.width;
          cv.getContext('2d').drawImage(s, 5, 85 - h, w, h);
        }
        const nome = document.createElement('div');
        nome.textContent = NOMES_PETS[t];
        nome.style.cssText = 'flex:1;font-size:20px;font-weight:bold';
        const b = document.createElement('button');
        b.textContent = 'Jogar';
        b.style.cssText = 'padding:10px 18px;border:0;border-radius:8px;background:#f1c40f;font-weight:bold;font-size:16px;cursor:pointer';
        b.onclick = () => iniciar(t);
        card.append(cv, nome, b);
        folha.appendChild(card);
      });
      caixa.appendChild(folha);
      el.appendChild(caixa);
    }

    // ---- O jogo ----
    function iniciar(tipo) {
      el.textContent = '';
      const c0 = document.createElement('canvas');
      c0.width = W;
      c0.height = H;
      c0.style.cssText = 'display:block;margin:0 auto;width:min(100%,560px);border-radius:10px;background:#5c94fc';
      const c = c0.getContext('2d');
      const dica = document.createElement('div');
      dica.textContent = 'Segure ▶ para pegar impulso e suba nas rampas para pular os buracos!';
      dica.style.cssText = 'margin:8px 0;font-size:13px;opacity:0.85;text-align:center';
      const botoes = document.createElement('div');
      botoes.style.cssText = 'display:flex;gap:12px;justify-content:center;max-width:560px;margin:0 auto';
      let dirE = false, dirD = false;
      function seta(txt, set) {
        const b = document.createElement('button');
        b.textContent = txt;
        b.style.cssText = 'flex:1;height:76px;border:3px solid #fff;border-radius:14px;background:#e74c3c;color:#fff;font-size:38px;font-weight:bold;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none';
        const liga = (v) => (e) => { e.preventDefault(); set(v); b.style.background = v ? '#c0392b' : '#e74c3c'; };
        b.addEventListener('pointerdown', liga(true));
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, liga(false)));
        b.addEventListener('contextmenu', (e) => e.preventDefault());
        return b;
      }
      botoes.append(seta('◀', (v) => { dirE = v; }), seta('▶', (v) => { dirD = v; }));
      el.append(c0, dica, botoes);

      const tecla = (e) => {
        const v = e.type === 'keydown';
        if (e.key === 'ArrowLeft') dirE = v;
        if (e.key === 'ArrowRight') dirD = v;
      };
      document.addEventListener('keydown', tecla);
      document.addEventListener('keyup', tecla);
      limpezas.push(() => { document.removeEventListener('keydown', tecla); document.removeEventListener('keyup', tecla); });

      // estado da bola
      let x = 60, y = 250 - R, vx = 0, vy = 0, aereo = false, rot = 0, olhando = 1;
      let coletadas = 0, cp = 0, aviso = '', avisoT = 0, fim = false, t = 0;
      let moedas = MOEDAS_BASE.map((m) => ({ x: m.x, y: m.y, pego: false }));

      function reiniciar() {
        x = 60; y = 250 - R; vx = 0; vy = 0; aereo = false; cp = 0; coletadas = 0; fim = false;
        moedas = MOEDAS_BASE.map((m) => ({ x: m.x, y: m.y, pego: false }));
      }
      function reaparecer() {
        const px = cp + 40;
        const tr = terreno(px);
        x = px; y = (tr ? tr.y : 250) - R - 2; vx = 0; vy = 0; aereo = false;
        aviso = 'Caiu! Pegue mais impulso na rampa.'; avisoT = 120;
      }

      function passo() {
        const dir = (dirD ? 1 : 0) - (dirE ? 1 : 0);
        vx += dir * A * (aereo ? 0.3 : 1);
        if (!dir) vx *= aereo ? 0.998 : 0.988;
        if (!aereo) { const tr = terreno(x); if (tr) vx += (G * tr.s) / (1 + tr.s * tr.s); }
        vx = Math.max(-VMAX, Math.min(VMAX, vx));
        vy += G;
        x += vx; y += vy;
        if (x < R) { x = R; vx = 0; }
        // o chão: a bola segue a inclinação; se o chão acaba ou desce rápido, ela voa (é o pulo)
        const tr = terreno(x);
        if (tr && y + R >= tr.y) { y = tr.y - R; vy = tr.s * vx; aereo = false; } else aereo = true;
        rot += vx / R;
        if (Math.abs(vx) > 0.2) olhando = vx > 0 ? 1 : -1;
        // pontos de apoio e moedas
        if (!aereo) CHECKPOINTS.forEach((p) => { if (x > p + 20 && p > cp) cp = p; });
        moedas.forEach((m) => {
          if (!m.pego && Math.hypot(m.x - x, m.y - y) < R + 9) {
            m.pego = true;
            coletadas++;
            localStorage.setItem('bolaMoedas', Number(localStorage.getItem('bolaMoedas') || 0) + 1);
          }
        });
        if (y > H + 80) reaparecer();
        if (x >= FIM && !fim) {
          fim = true;
          telaFim(el, true, 'Fase completa! Você pegou ' + coletadas + ' de ' + moedas.length + ' moedas.', () => { reiniciar(); });
        }
      }

      function pipe(px, base) {
        c.fillStyle = '#2ca02c'; c.fillRect(px - 20, base - 52, 40, 52);
        c.fillStyle = '#1e7a1e'; c.fillRect(px - 24, base - 60, 48, 14);
        c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(px - 15, base - 50, 6, 48);
      }

      function desenhar() {
        const camX = Math.max(0, Math.min(x - W * 0.35, 3700 - W));
        c.clearRect(0, 0, W, H);
        const ceu = c.createLinearGradient(0, 0, 0, H);
        ceu.addColorStop(0, '#5c94fc'); ceu.addColorStop(1, '#a6d1ff');
        c.fillStyle = ceu; c.fillRect(0, 0, W, H);
        // nuvens e morros (se movem mais devagar: profundidade)
        c.fillStyle = '#ffffff';
        for (let i = -1; i < 4; i++) {
          const cx = i * 260 - ((camX * 0.3) % 260) + 80, cy = 50 + ((i + 5) % 3) * 22;
          [[0, 0, 22], [22, 6, 18], [-22, 6, 16], [42, 12, 12]].forEach((p) => { c.beginPath(); c.arc(cx + p[0], cy + p[1], p[2], 0, Math.PI * 2); c.fill(); });
        }
        for (let i = -1; i < 4; i++) {
          const hx = i * 330 - ((camX * 0.5) % 330) + 120;
          c.fillStyle = '#2e9b4a'; c.beginPath(); c.ellipse(hx, 262, 120, 78, 0, Math.PI, 0); c.fill();
          c.fillStyle = '#237a3a'; c.beginPath(); c.ellipse(hx + 90, 262, 70, 46, 0, Math.PI, 0); c.fill();
        }
        c.save();
        c.translate(-camX, 0);
        // chão: terra com tijolinhos e grama
        CHAO.forEach((s) => {
          if (s[2] < camX - 10 || s[0] > camX + W + 10) return;
          c.fillStyle = '#b5651d';
          c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(s[2], s[3]); c.lineTo(s[2], H + 20); c.lineTo(s[0], H + 20); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(80,35,5,0.35)'; c.lineWidth = 1;
          for (let yy = 0; yy < 4; yy++) { c.beginPath(); c.moveTo(s[0], Math.min(s[1], s[3]) + 22 + yy * 20); c.lineTo(s[2], Math.min(s[1], s[3]) + 22 + yy * 20); c.stroke(); }
          c.strokeStyle = '#2ecc40'; c.lineWidth = 9; c.lineCap = 'round';
          c.beginPath(); c.moveTo(s[0], s[1] + 3); c.lineTo(s[2], s[3] + 3); c.stroke();
          c.strokeStyle = '#27ae36'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(s[0], s[1] + 9); c.lineTo(s[2], s[3] + 9); c.stroke();
        });
        // canos e blocos de enfeite
        CANOS.forEach((px) => { const tr = terreno(px); if (tr) pipe(px, tr.y); });
        BLOCOS.forEach((b) => {
          c.fillStyle = '#f1c40f'; c.fillRect(b[0], b[1], 30, 30);
          c.strokeStyle = '#8a5a00'; c.lineWidth = 3; c.strokeRect(b[0], b[1], 30, 30);
          c.fillStyle = '#8a5a00'; c.font = 'bold 20px Arial'; c.textAlign = 'center'; c.fillText('?', b[0] + 15, b[1] + 23);
        });
        // bandeira do final
        const tf = terreno(FIM);
        if (tf) {
          c.fillStyle = '#ffffff'; c.fillRect(FIM - 2, tf.y - 130, 4, 130);
          c.fillStyle = '#e74c3c'; c.beginPath(); c.moveTo(FIM + 2, tf.y - 128); c.lineTo(FIM + 38, tf.y - 112); c.lineTo(FIM + 2, tf.y - 96); c.closePath(); c.fill();
          c.fillStyle = '#f1c40f'; c.beginPath(); c.arc(FIM, tf.y - 132, 6, 0, Math.PI * 2); c.fill();
        }
        // moedas girando
        moedas.forEach((m) => {
          if (m.pego || m.x < camX - 20 || m.x > camX + W + 20) return;
          const w = Math.abs(Math.cos(t * 0.08 + m.x * 0.05)) * 8 + 2;
          c.fillStyle = '#b8860b'; c.beginPath(); c.ellipse(m.x, m.y, w + 1.5, 10, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffd700'; c.beginPath(); c.ellipse(m.x, m.y, w, 8.5, 0, 0, Math.PI * 2); c.fill();
        });
        // a bola de hamster: o bichinho fica em pé e a bola gira
        c.save();
        c.translate(x, y);
        c.fillStyle = 'rgba(0,0,0,0.18)';
        if (!aereo) { c.beginPath(); c.ellipse(0, R, R * 0.9, 4, 0, 0, Math.PI * 2); c.fill(); }
        const s = spriteDe(tipo);
        if (s) {
          const w = R * 1.7, h = (w * s.height) / s.width;
          c.save();
          c.scale(olhando, 1);
          c.drawImage(s, -w / 2, -h / 2 + 3 + Math.sin(t * 0.3) * (Math.abs(vx) > 0.5 ? 1.5 : 0.5), w, h);
          c.restore();
        }
        c.fillStyle = 'rgba(190,235,255,0.3)';
        c.beginPath(); c.arc(0, 0, R + 2, 0, Math.PI * 2); c.fill();
        c.save();
        c.rotate(rot);
        c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.6;
        [0, Math.PI / 3, (2 * Math.PI) / 3].forEach((a) => { c.save(); c.rotate(a); c.beginPath(); c.ellipse(0, 0, R + 2, (R + 2) * 0.35, 0, 0, Math.PI * 2); c.stroke(); c.restore(); });
        c.restore();
        c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2.5;
        c.beginPath(); c.arc(0, 0, R + 2, 0, Math.PI * 2); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.6)';
        c.beginPath(); c.ellipse(-R * 0.4, -R * 0.5, 5, 3, -0.6, 0, Math.PI * 2); c.fill();
        c.restore();
        c.restore();
        // painel
        c.fillStyle = 'rgba(0,0,0,0.45)';
        c.fillRect(8, 8, 150, 28);
        c.fillStyle = '#ffffff'; c.font = 'bold 15px Arial'; c.textAlign = 'left';
        c.fillText('🪙 ' + coletadas + ' / ' + moedas.length, 16, 28);
        c.fillStyle = 'rgba(0,0,0,0.45)';
        c.fillRect(W - 138, 14, 124, 10);
        c.fillStyle = '#ffdf00';
        c.fillRect(W - 136, 16, Math.min(1, x / FIM) * 120, 6);
        if (avisoT > 0) {
          c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(W / 2 - 150, 60, 300, 30);
          c.fillStyle = '#fff'; c.font = 'bold 14px Arial'; c.textAlign = 'center'; c.fillText(aviso, W / 2, 80);
        }
      }

      function laco() {
        if (!vivo) return;
        t++;
        if (avisoT > 0) avisoT--;
        if (!fim) passo();
        desenhar();
        raf = requestAnimationFrame(laco);
      }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(laco);
    }

    escolher();
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      limpezas.forEach((f) => f());
    };
  };

  // Liga a estante do Pet Shop ao jogo
  window.addEventListener('load', () => {
    NOMES.bola = 'Bola hamster';
    ALVOS.petshop.unshift({ jogo: 'bola', ponto: [700, 360], x: 709, y: 8, l: 173, a: 390 });
  });
})();
