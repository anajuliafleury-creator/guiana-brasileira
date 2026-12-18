// Jogo da bola de hamster (parede de vidro do Pet Shop): fases em água, lava e neve; a bandeira é o ponto de salvamento
(function () {
  const W = 560, H = 320, R = 18, G = 0.34, A = 0.17, VMAX = 7.4, LIQ = 290;
  const ORDEM = ['tamandua', 'arara', 'onca'];
  const NOMES_PETS = { tamandua: 'A', arara: 'Blue', onca: 'Dona' };
  const TEMAS = ['agua', 'lava', 'neve'];
  const NOME_TEMA = { agua: 'Água', lava: 'Lava', neve: 'Neve' };
  const CEU = { agua: ['#5c94fc', '#a6d1ff'], lava: ['#3b1a2e', '#f08a3c'], neve: ['#b9c9e6', '#f0f6ff'] };
  const sorteio = (sem) => { let s = sem * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };

  // Fase 1: o chão de sempre ([x0, y0, x1, y1]); onde não tem chão é buraco. As rampas dão o impulso do pulo.
  const FASE1 = [
    [0, 250, 450, 250], [450, 250, 560, 200],
    [700, 250, 900, 250], [900, 250, 980, 225], [980, 225, 1060, 250], [1060, 250, 1100, 250],
    [1100, 250, 1300, 170], [1300, 170, 1380, 170], [1380, 170, 1440, 140],
    [1600, 200, 2000, 200], [2000, 200, 2100, 250], [2100, 250, 2300, 250], [2300, 250, 2400, 215],
    [2540, 250, 2800, 250], [2800, 250, 2900, 210], [2900, 210, 3000, 250], [3000, 250, 3100, 210], [3100, 210, 3200, 250],
    [3200, 250, 3700, 250]
  ];

  // Neve: o bloco fica fechado, racha e abre de vez em quando
  function estadoNeve(s, t) {
    const p = (t + s.ph) % s.per;
    return p < s.per * 0.62 ? 0 : p < s.per * 0.78 ? 1 : 2;
  }
  function terrenoEm(f, x, t) {
    for (let i = 0; i < f.segs.length; i++) {
      const s = f.segs[i];
      let x0 = s.x0, x1 = s.x1;
      if (s.mov) { const d = s.mov.amp * Math.sin((t / s.mov.per) * 6.2832 + s.mov.ph); x0 += d; x1 += d; }
      if (x < x0 || x > x1) continue;
      if (s.tipo === 'neve' && estadoNeve(s, t) === 2) continue;
      const d = (s.y1 - s.y0) / (x1 - x0);
      return { y: s.y0 + d * (x - x0), s: d };
    }
    return null;
  }
  // Moedinhas: grupos de 1 a 4, bem espaçados
  function moedasDe(f, rnd) {
    const ms = [];
    let cx = 220;
    while (cx < f.fim - 120) {
      const tam = 1 + Math.floor(rnd() * 4);
      for (let i = 0; i < tam; i++) {
        const px = cx + i * 38;
        const tr = terrenoEm(f, px, 0);
        ms.push({ x: px, y: (tr ? tr.y : 235) - 30 });
      }
      cx += tam * 38 + 220 + Math.floor(rnd() * 180);
    }
    return ms;
  }

  // Cada bandeira passada é uma fase nova: água, lava, neve, e de novo. Quanto maior a fase, mais difícil.
  function criarFase(n) {
    const tema = TEMAS[(n - 1) % 3];
    const rnd = sorteio(n * 7 + 3);
    const segs = [], perigos = [];
    const seg = (x0, y0, x1, y1, extra) => { segs.push(Object.assign({ x0, y0, x1, y1 }, extra || {})); return x1; };
    let fim;
    if (n === 1) {
      FASE1.forEach((s) => seg(s[0], s[1], s[2], s[3]));
      fim = 3500;
    } else {
      const extra = Math.min(30, 10 * (n - 1));
      const buracos = Math.min(9, 3 + n);
      let x = seg(0, 250, 400, 250);
      for (let i = 0; i < buracos; i++) {
        x = seg(x, 250, x + 160 + Math.floor(rnd() * 180), 250);
        if (rnd() < 0.5) { x = seg(x, 250, x + 70, 215); x = seg(x, 215, x + 70, 250); }
        x = seg(x, 250, x + 110, 200); // rampa: o impulso do pulo
        if (tema === 'neve') {
          // blocos de neve em sequência: abrem de vez em quando, então é passar rápido
          const k = 2 + Math.floor(n / 3);
          const gx = x + 50;
          for (let b = 0; b < k; b++) seg(gx + b * 90, 250, gx + (b + 1) * 90, 250, { tipo: 'neve', per: Math.max(150, 270 - 12 * n), ph: Math.floor(rnd() * 200) });
          x = gx + k * 90;
        } else {
          const gap = 120 + extra + Math.floor(rnd() * 25);
          const gx0 = x, gx1 = x + gap;
          // lava: uma ponte de madeira no fim do buraco, é preciso pular nela
          if (tema === 'lava') seg(gx0 + gap * Math.min(0.65, 0.4 + 0.03 * n), 250, gx1, 250, { tipo: 'ponte' });
          // água, a partir da fase 4: plataforma que vai e volta no meio do buraco
          if (tema === 'agua' && n >= 4) seg(gx0 + gap / 2 - 45, 250, gx0 + gap / 2 + 45, 250, { mov: { amp: Math.max(8, gap / 2 - 60), per: 200 + Math.floor(rnd() * 60), ph: rnd() * 6 } });
          // bichos que pulam do líquido: peixes (água, fase 4 em diante) e bolas de fogo (lava, fase 5 em diante)
          if ((tema === 'agua' && n >= 4) || (tema === 'lava' && n >= 5)) perigos.push({ x: gx0 + gap / 2, per: 150 + Math.floor(rnd() * 60), ph: Math.floor(rnd() * 100), tipo: tema });
          x = gx1;
        }
      }
      x = seg(x, 250, x + 500, 250);
      fim = x - 250;
    }
    const f = { n, tema, segs, perigos, fim };
    f.moedas = moedasDe(f, rnd);
    return f;
  }

  function posPerigo(p, t) {
    const k = (t + p.ph) % p.per;
    if (k > 50) return null;
    return [p.x, LIQ - 105 * Math.sin((Math.PI * k) / 50)];
  }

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
      const rec = document.createElement('div');
      rec.textContent = 'Seu recorde: ' + Number(localStorage.getItem('bolaRecorde') || 0) + ' bandeiras';
      rec.style.cssText = 'font-size:13px;color:#6d6d6d';
      folha.appendChild(rec);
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
      dica.textContent = 'Segure ▶ para pegar impulso e suba nas rampas para pular! Passe a bandeira para salvar.';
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
      const sair = document.createElement('button');
      sair.textContent = 'Sair do jogo';
      sair.style.cssText = 'display:block;margin:12px auto 0;padding:10px 20px;border:0;border-radius:10px;background:#ddd;font-weight:bold;font-size:15px;cursor:pointer';
      sair.onclick = () => fimDeJogo(true);
      el.append(c0, dica, botoes, sair);

      const tecla = (e) => {
        const v = e.type === 'keydown';
        if (e.key === 'ArrowLeft') dirE = v;
        if (e.key === 'ArrowRight') dirD = v;
      };
      document.addEventListener('keydown', tecla);
      document.addEventListener('keyup', tecla);
      limpezas.push(() => { document.removeEventListener('keydown', tecla); document.removeEventListener('keyup', tecla); });

      // estado do jogo
      let recorde = Number(localStorage.getItem('bolaRecorde') || 0);
      let recordeInicial = recorde;
      let nivel = 1, vidas = 3, bandeiras = 0, moedasRodada = 0;
      let fase = criarFase(1), moedas = [];
      let x = 60, y = 250 - R, vx = 0, vy = 0, aereo = false, rot = 0, olhando = 1;
      let t = 0, aviso = '', avisoT = 0, fim = false;

      function posicionar() { x = 60; y = 250 - R - 2; vx = 0; vy = 0; aereo = false; }
      function novaFase(n) {
        fase = criarFase(n);
        moedas = fase.moedas.map((m) => ({ x: m.x, y: m.y, pego: false }));
        posicionar();
      }
      function reiniciar() {
        nivel = 1; vidas = 3; bandeiras = 0; moedasRodada = 0; recordeInicial = recorde; fim = false;
        novaFase(1);
        aviso = 'Fase 1: Água'; avisoT = 150;
      }
      // Fim de jogo: perdeu as 3 vidas (carinha triste) ou saiu antes (carinha feliz)
      function fimDeJogo(ganhou) {
        if (fim) return;
        fim = true;
        const bateu = bandeiras > recordeInicial;
        if (bandeiras > recorde) { recorde = bandeiras; localStorage.setItem('bolaRecorde', recorde); }
        const txt = (bateu ? 'Novo recorde: ' + bandeiras + (bandeiras === 1 ? ' bandeira!' : ' bandeiras!') : 'Recorde: ' + recorde + ' • Você fez: ' + bandeiras) + ' • Moedas: ' + moedasRodada;
        telaFim(el, ganhou, txt, reiniciar);
      }
      function morrer(motivo) {
        if (fim) return;
        vidas--;
        if (vidas <= 0) { fimDeJogo(false); return; }
        aviso = motivo + ' Vidas: ' + vidas; avisoT = 130;
        posicionar();
      }
      // Bandeira: salva o ponto, conta no recorde e começa a próxima fase
      function passouBandeira() {
        bandeiras++;
        if (bandeiras > recorde) { recorde = bandeiras; localStorage.setItem('bolaRecorde', recorde); }
        nivel++;
        novaFase(nivel);
        aviso = 'Bandeira ' + bandeiras + '! Fase ' + nivel + ': ' + NOME_TEMA[fase.tema]; avisoT = 170;
      }

      function passo() {
        const dir = (dirD ? 1 : 0) - (dirE ? 1 : 0);
        vx += dir * A * (aereo ? 0.3 : 1);
        if (!dir) vx *= aereo ? 0.998 : 0.988;
        if (!aereo) { const tr0 = terrenoEm(fase, x, t); if (tr0) vx += (G * tr0.s) / (1 + tr0.s * tr0.s); }
        vx = Math.max(-VMAX, Math.min(VMAX, vx));
        vy += G;
        x += vx; y += vy;
        if (x < R) { x = R; vx = 0; }
        // a bola segue a inclinação do chão; se o chão acaba ou desce rápido, ela voa (é o pulo)
        const tr = terrenoEm(fase, x, t);
        if (tr && y + R >= tr.y) { y = tr.y - R; vy = tr.s * vx; aereo = false; } else aereo = true;
        rot += vx / R;
        if (Math.abs(vx) > 0.2) olhando = vx > 0 ? 1 : -1;
        moedas.forEach((m) => {
          if (!m.pego && Math.hypot(m.x - x, m.y - y) < R + 9) {
            m.pego = true;
            moedasRodada++;
            localStorage.setItem('bolaMoedas', Number(localStorage.getItem('bolaMoedas') || 0) + 1);
          }
        });
        fase.perigos.forEach((p) => {
          const q = posPerigo(p, t);
          if (q && Math.hypot(q[0] - x, q[1] - y) < R + 10) morrer('Ai! Um bicho pulou na bola.');
        });
        if (!tr && y + R > LIQ) morrer(fase.tema === 'lava' ? 'Caiu na lava!' : fase.tema === 'neve' ? 'Caiu no gelo!' : 'Caiu na água!');
        if (x >= fase.fim) passouBandeira();
      }

      function desenharChao(camX) {
        const cor = { agua: ['#b5651d', '#2ecc40'], lava: ['#4a2c2a', '#e8590c'], neve: ['#cfe3f7', '#ffffff'] }[fase.tema];
        fase.segs.forEach((s) => {
          let x0 = s.x0, x1 = s.x1;
          if (s.mov) { const d = s.mov.amp * Math.sin((t / s.mov.per) * 6.2832 + s.mov.ph); x0 += d; x1 += d; }
          if (x1 < camX - 20 || x0 > camX + W + 20) return;
          if (s.tipo === 'neve') {
            const e = estadoNeve(s, t);
            if (e === 2) return;
            c.fillStyle = e === 1 ? '#9ec5e8' : '#d8ecff';
            c.fillRect(x0, s.y0, x1 - x0, 18);
            c.fillStyle = '#ffffff'; c.fillRect(x0, s.y0 - 3, x1 - x0, 6);
            c.strokeStyle = '#7fa6c9'; c.lineWidth = 2; c.strokeRect(x0, s.y0 - 3, x1 - x0, 21);
            if (e === 1) { c.strokeStyle = '#3b6b99'; c.beginPath(); c.moveTo(x0 + 20, s.y0); c.lineTo(x0 + 45, s.y0 + 12); c.lineTo(x0 + 62, s.y0 + 2); c.stroke(); }
            return;
          }
          if (s.tipo === 'ponte' || s.mov) {
            c.fillStyle = '#8a5a2b'; c.fillRect(x0, s.y0, x1 - x0, 14);
            c.strokeStyle = '#4e2f12'; c.lineWidth = 1.5;
            for (let px = x0; px < x1; px += 14) { c.beginPath(); c.moveTo(px, s.y0); c.lineTo(px, s.y0 + 14); c.stroke(); }
            c.fillStyle = '#c68642'; c.fillRect(x0, s.y0 - 3, x1 - x0, 5);
            return;
          }
          c.fillStyle = cor[0];
          c.beginPath(); c.moveTo(x0, s.y0); c.lineTo(x1, s.y1); c.lineTo(x1, H + 20); c.lineTo(x0, H + 20); c.closePath(); c.fill();
          c.strokeStyle = cor[1]; c.lineWidth = 9; c.lineCap = 'round';
          c.beginPath(); c.moveTo(x0, s.y0 + 3); c.lineTo(x1, s.y1 + 3); c.stroke();
        });
      }
      function desenharLiquido(camX) {
        c.fillStyle = { agua: '#2e86de', lava: '#ff4d0a', neve: '#0f2742' }[fase.tema];
        c.fillRect(camX, LIQ, W, H - LIQ);
        c.strokeStyle = fase.tema === 'lava' ? '#ffd23a' : 'rgba(255,255,255,0.55)';
        c.lineWidth = 3;
        c.beginPath();
        for (let px = camX; px <= camX + W; px += 10) {
          const py = LIQ + 4 + Math.sin((px + t * 2) * 0.08) * 3;
          if (px === camX) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }
      function desenharPerigos(camX) {
        fase.perigos.forEach((p) => {
          const q = posPerigo(p, t);
          if (!q || q[0] < camX - 30 || q[0] > camX + W + 30) return;
          if (p.tipo === 'agua') {
            c.fillStyle = '#ff8c42';
            c.beginPath(); c.ellipse(q[0], q[1], 14, 8, 0, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.moveTo(q[0] - 12, q[1]); c.lineTo(q[0] - 24, q[1] - 8); c.lineTo(q[0] - 24, q[1] + 8); c.closePath(); c.fill();
            c.fillStyle = '#ffffff'; c.beginPath(); c.arc(q[0] + 6, q[1] - 2, 2.5, 0, Math.PI * 2); c.fill();
          } else {
            c.fillStyle = '#ff3d00'; c.beginPath(); c.arc(q[0], q[1], 11, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(q[0], q[1], 6, 0, Math.PI * 2); c.fill();
          }
        });
      }

      function desenhar() {
        const camX = Math.max(0, Math.min(x - W * 0.35, fase.fim + 250 - W));
        c.clearRect(0, 0, W, H);
        const ceu = c.createLinearGradient(0, 0, 0, H);
        ceu.addColorStop(0, CEU[fase.tema][0]); ceu.addColorStop(1, CEU[fase.tema][1]);
        c.fillStyle = ceu; c.fillRect(0, 0, W, H);
        c.save();
        c.translate(-camX, 0);
        desenharLiquido(camX);
        desenharChao(camX);
        desenharPerigos(camX);
        // bandeira: ponto de salvamento
        const tf = terrenoEm(fase, fase.fim, 0);
        if (tf) {
          c.fillStyle = '#ffffff'; c.fillRect(fase.fim - 2, tf.y - 130, 4, 130);
          c.fillStyle = '#e74c3c'; c.beginPath(); c.moveTo(fase.fim + 2, tf.y - 128); c.lineTo(fase.fim + 38, tf.y - 112); c.lineTo(fase.fim + 2, tf.y - 96); c.closePath(); c.fill();
          c.fillStyle = '#f1c40f'; c.beginPath(); c.arc(fase.fim, tf.y - 132, 6, 0, Math.PI * 2); c.fill();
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
        if (!aereo) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(0, R, R * 0.9, 4, 0, 0, Math.PI * 2); c.fill(); }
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
        // painel: vidas, moedas, fase, bandeiras e recorde
        c.fillStyle = 'rgba(0,0,0,0.5)';
        c.fillRect(8, 8, 150, 44);
        c.textAlign = 'left';
        c.fillStyle = '#ff6b6b'; c.font = 'bold 18px Arial';
        c.fillText('♥'.repeat(vidas) + '♡'.repeat(Math.max(0, 3 - vidas)), 16, 28);
        c.fillStyle = '#ffffff'; c.font = 'bold 14px Arial';
        c.fillText('🪙 ' + moedasRodada, 16, 46);
        c.fillStyle = 'rgba(0,0,0,0.5)';
        c.fillRect(W - 208, 8, 200, 44);
        c.textAlign = 'right';
        c.fillStyle = '#ffffff'; c.font = 'bold 14px Arial';
        c.fillText('Fase ' + nivel + ' • ' + NOME_TEMA[fase.tema], W - 16, 28);
        c.fillText('Bandeiras ' + bandeiras + ' • Recorde ' + Math.max(recorde, bandeiras), W - 16, 46);
        if (avisoT > 0) {
          c.textAlign = 'center';
          c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(W / 2 - 170, 66, 340, 32);
          c.fillStyle = '#fff'; c.font = 'bold 15px Arial'; c.fillText(aviso, W / 2, 87);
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
      reiniciar();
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

  // Liga a parede de vidro do Pet Shop (com a caixinha do hamster) ao jogo
  window.addEventListener('load', () => {
    NOMES.bola = 'Bola hamster';
    ALVOS.petshop.unshift({ jogo: 'bola', ponto: [700, 360], x: 709, y: 8, l: 173, a: 390 });
  });
})();
