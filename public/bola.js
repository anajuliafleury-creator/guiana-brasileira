// Jogo da bola de hamster (parede de vidro do Pet Shop): fases em água, lava, neve e deserto; a bandeira é o ponto de salvamento
(function () {
  const W = 560, H = 320, R = 18, G = 0.34, A = 0.17, VMAX = 7.4, LIQ = 290;
  const ORDEM = ['tamandua', 'arara', 'onca'];
  const NOMES_PETS = { tamandua: 'A', arara: 'Blue', onca: 'Dona' };
  // fase 1 é a água de sempre; da 2 em diante repete: lava, neve, deserto, lava com jatos, água com jatos
  const CICLO = ['lava', 'neve', 'deserto', 'lava', 'agua'];
  const NOME_TEMA = { agua: 'Água', lava: 'Lava', neve: 'Neve', deserto: 'Deserto' };
  const CEU = { agua: ['#5c94fc', '#a6d1ff'], lava: ['#3b1a2e', '#f08a3c'], neve: ['#b9c9e6', '#f0f6ff'], deserto: ['#f6b25e', '#ffe9bd'] };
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

  const QUEBRA = 60, CACTO = 190; // quadros que a neve aguenta; altura do topo do cacto
  function terrenoEm(f, x, t) {
    for (let i = 0; i < f.segs.length; i++) {
      const s = f.segs[i];
      let x0 = s.x0, x1 = s.x1;
      if (s.mov) { const d = s.mov.amp * Math.sin((t / s.mov.per) * 6.2832 + s.mov.ph); x0 += d; x1 += d; }
      if (x < x0 || x > x1) continue;
      if (s.q && s.q.tempo >= QUEBRA) continue;
      const d = (s.y1 - s.y0) / (x1 - x0);
      return { y: s.y0 + d * (x - x0), s: d, seg: s };
    }
    return null;
  }
  // Moedinhas: no chão só onde há terra firme (um pouco acima dela) e no ar no caminho do pulo
  function moedasDe(f) {
    const ms = [];
    for (let px = 220; px < f.fim - 120; px += 38) {
      if (Math.floor(px / 190) % 2) continue;
      const tr = [px - 14, px, px + 14].map((a) => terrenoEm(f, a, 0));
      if (tr.some((a) => !a || a.seg.plat)) continue;
      ms.push({ x: px, y: Math.min(tr[0].y, tr[1].y, tr[2].y) - 24 });
    }
    return ms.concat(f.noAr);
  }

  // Cada bandeira passada é uma fase nova. Quanto maior a fase, mais difícil.
  function criarFase(n) {
    const tema = n === 1 ? 'agua' : CICLO[(n - 2) % 5];
    const jatos = n > 1 && (n - 2) % 5 >= 3;
    const rnd = sorteio(n * 7 + 3);
    const segs = [], perigos = [], noAr = [];
    const seg = (x0, y0, x1, y1, extra) => { segs.push(Object.assign({ x0, y0, x1, y1 }, extra || {})); return x1; };
    let fim;
    if (n === 1) {
      FASE1.forEach((s) => seg(s[0], s[1], s[2], s[3]));
      fim = 3500;
    } else {
      const buracos = Math.min(7, 3 + Math.floor(n / 2));
      let x = seg(0, 250, 400, 250);
      for (let i = 0; i < buracos; i++) {
        x = seg(x, 250, x + (jatos ? 420 : 220) + Math.floor(rnd() * 140), 250); // espaço para pegar impulso (e para parar antes do jato)
        if (tema === 'deserto') {
          // rampa alta: tem que pular alto para passar por cima dos cactos
          x = seg(x, 250, x + 130, 180);
          const gap = 160 + Math.floor(rnd() * 15);
          perigos.push({ tipo: 'cacto', x: x + gap / 2 });
          noAr.push({ x: x + gap / 2, y: 140 });
          x += gap;
        } else if (jatos) {
          x = seg(x, 250, x + 110, 200);
          const gap = 135 + Math.floor(rnd() * 25);
          perigos.push({ tipo: 'jato', x: x + gap / 2, per: 210, ph: Math.floor(rnd() * 210) });
          noAr.push({ x: x + gap / 2, y: 170 });
          x += gap;
        } else {
          // lava e neve: buraco, plataforma no ar, outro buraco
          x = seg(x, 250, x + 110, 200);
          const vao = 90 + Math.min(20, 2 * n), a = x + vao;
          const extra = { plat: true };
          if (tema === 'neve') extra.q = { tempo: 0 };
          seg(a, 225, a + 100, 225, extra);
          seg(a + 100, 225, a + 170, 195, extra);
          noAr.push({ x: x + vao / 2, y: 172 }, { x: a + 60, y: 201 }, { x: a + 170 + vao / 2, y: 168 });
          x = a + 170 + vao;
        }
      }
      x = seg(x, 250, x + 500, 250);
      fim = x - 250;
    }
    const f = { n, tema, segs, perigos, noAr, fim };
    f.moedas = moedasDe(f);
    return f;
  }

  // Jato: fica quieto, borbulha avisando e depois espirra. Devolve 0, 1 (aviso) ou 2 (espirrando)
  function estadoJato(p, t) {
    const k = (t + p.ph) % p.per;
    return k >= p.per - 70 ? 2 : k >= p.per - 115 ? 1 : 0;
  }
  function tocou(p, x, y, t) {
    if (p.tipo === 'cacto') return Math.abs(x - p.x) < 12 + R * 0.6 && y + R * 0.8 > CACTO;
    return estadoJato(p, t) === 2 && Math.abs(x - p.x) < 14 + R * 0.6 && y + R > 90;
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
      dica.textContent = 'Segure ▶ para pegar impulso e suba nas rampas para pular! Quando borbulhar, espere o jato passar. Passe a bandeira para salvar.';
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

      function posicionar() { x = 60; y = 250 - R - 2; vx = 0; vy = 0; aereo = false; fase.segs.forEach((s) => { if (s.q) s.q.tempo = 0; }); }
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
        const antesX = x, antesY = y;
        x += vx; y += vy;
        if (x < R) { x = R; vx = 0; }
        // a bola segue a inclinação do chão; se o chão acaba ou desce rápido, ela voa (é o pulo)
        let tr = terrenoEm(fase, x, t);
        if (tr && antesY + R > tr.y + 14) {
          // veio por baixo: a plataforma no ar não puxa para cima; a parede de terra segura a bola
          if (!tr.seg.plat) { x = antesX; vx = 0; }
          tr = null;
        }
        if (tr && y + R >= tr.y) {
          y = tr.y - R; vy = tr.s * vx; aereo = false;
          if (tr.seg.q) tr.seg.q.tempo++;
        } else aereo = true;
        // neve que já rachou continua quebrando mesmo se você sair dela
        fase.segs.forEach((s, i) => { const q = s.q; if (q && q.tempo >= 30 && q.tempo < QUEBRA && (!tr || tr.seg.q !== q) && fase.segs.findIndex((o) => o.q === q) === i) q.tempo += 0.25; });
        rot += vx / R;
        if (Math.abs(vx) > 0.2) olhando = vx > 0 ? 1 : -1;
        moedas.forEach((m) => {
          if (!m.pego && Math.hypot(m.x - x, m.y - y) < R + 9) {
            m.pego = true;
            moedasRodada++;
            localStorage.setItem('bolaMoedas', Number(localStorage.getItem('bolaMoedas') || 0) + 1);
          }
        });
        const batido = fase.perigos.find((p) => tocou(p, x, y, t));
        if (batido) morrer(batido.tipo === 'cacto' ? 'Ai! Espetou no cacto.' : fase.tema === 'lava' ? 'A lava espirrou em você!' : 'O jato de água te pegou!');
        else if (aereo && y + R > LIQ) morrer({ lava: 'Caiu na lava!', neve: 'Caiu no gelo!', deserto: 'Caiu nos cactos!', agua: 'Caiu na água!' }[fase.tema]);
        if (x >= fase.fim) passouBandeira();
      }

      function desenharChao(camX) {
        const cor = { agua: ['#b5651d', '#2ecc40'], lava: ['#4a2c2a', '#e8590c'], neve: ['#cfe3f7', '#ffffff'], deserto: ['#c98d4b', '#f2cf7a'] }[fase.tema];
        fase.segs.forEach((s) => {
          let x0 = s.x0, x1 = s.x1;
          if (s.mov) { const d = s.mov.amp * Math.sin((t / s.mov.per) * 6.2832 + s.mov.ph); x0 += d; x1 += d; }
          if (x1 < camX - 20 || x0 > camX + W + 20) return;
          if (s.plat) {
            const q = s.q;
            if (q && q.tempo >= QUEBRA) return;
            const treme = q && q.tempo >= 30 ? Math.sin(t * 2) * 2 : 0;
            c.fillStyle = q ? (q.tempo >= 30 ? '#9ec5e8' : '#d8ecff') : '#6b4038';
            c.beginPath(); c.moveTo(x0, s.y0 + treme); c.lineTo(x1, s.y1 + treme); c.lineTo(x1, s.y1 + 16 + treme); c.lineTo(x0, s.y0 + 16 + treme); c.closePath(); c.fill();
            c.strokeStyle = q ? '#ffffff' : '#e8590c'; c.lineWidth = 6; c.lineCap = 'round';
            c.beginPath(); c.moveTo(x0, s.y0 + 2 + treme); c.lineTo(x1, s.y1 + 2 + treme); c.stroke();
            if (q && q.tempo >= 30) { c.strokeStyle = '#2f5f8f'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 20, s.y0 + 3); c.lineTo(x0 + 34, s.y0 + 13); c.lineTo(x0 + 52, s.y0 + 5); c.lineTo(x0 + 66, s.y0 + 15); c.stroke(); }
            return;
          }
          if (s.mov) {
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
        c.fillStyle = { agua: '#2e86de', lava: '#ff4d0a', neve: '#0f2742', deserto: '#a86f32' }[fase.tema];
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
      function cacto(cx, topo, l) {
        c.strokeStyle = '#1e8449'; c.lineCap = 'round'; c.lineWidth = l;
        c.beginPath(); c.moveTo(cx, H); c.lineTo(cx, topo + l / 2); c.stroke();
        c.lineWidth = l * 0.55;
        c.beginPath(); c.moveTo(cx, topo + 48); c.lineTo(cx - l, topo + 48); c.lineTo(cx - l, topo + 26); c.stroke();
        c.beginPath(); c.moveTo(cx, topo + 62); c.lineTo(cx + l, topo + 62); c.lineTo(cx + l, topo + 40); c.stroke();
        c.strokeStyle = '#f7f9d0'; c.lineWidth = 1;
        for (let py = topo + 8; py < H; py += 11) { c.beginPath(); c.moveTo(cx - l / 2 - 3, py - 3); c.lineTo(cx - l / 2 + 3, py); c.moveTo(cx + l / 2 + 3, py - 3); c.lineTo(cx + l / 2 - 3, py); c.stroke(); }
      }
      function desenharPerigos(camX) {
        fase.perigos.forEach((p) => {
          if (p.x < camX - 100 || p.x > camX + W + 100) return;
          if (p.tipo === 'cacto') {
            cacto(p.x - 52, 245, 11); cacto(p.x + 52, 240, 11); cacto(p.x, CACTO, 18);
            return;
          }
          const e = estadoJato(p, t), lava = fase.tema === 'lava';
          const fora = lava ? '#ff4d0a' : '#3fa0ef', dentro = lava ? '#ffd23a' : '#dff3ff';
          if (e === 1) {
            c.fillStyle = dentro;
            for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(p.x - 20 + i * 10, LIQ - ((t * 2 + i * 13) % 30), 4, 0, Math.PI * 2); c.fill(); }
          }
          if (e === 2) {
            c.fillStyle = fora; c.fillRect(p.x - 14, 100, 28, H - 100);
            c.fillStyle = dentro; c.fillRect(p.x - 5, 108, 10, H - 108);
            c.fillStyle = fora;
            for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(p.x + i * 14, 102 + Math.sin(t * 0.4 + i) * 6, 11, 0, Math.PI * 2); c.fill(); }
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
