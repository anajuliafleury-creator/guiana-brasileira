// Tela de fim de partida: carinha feliz (ganhou), triste (perdeu) ou neutra (empate), com botão de fechar
window.telaFim = function (el, ganhou, texto, reiniciar) {
  if (el.querySelector('.telaFim')) return;
  const cx = document.createElement('div');
  cx.className = 'telaFim';
  cx.style.cssText = 'position:fixed;inset:0;z-index:20;background:rgba(10,20,30,0.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;text-align:center;padding:20px';
  const cor = ganhou === false ? '#9fb3c8' : '#f1c40f';
  const olhos = '<circle cx="35" cy="42" r="6" fill="#222"/><circle cx="65" cy="42" r="6" fill="#222"/>';
  let boca;
  if (ganhou === true) boca = '<path d="M28 60 Q50 85 72 60" fill="none" stroke="#222" stroke-width="5" stroke-linecap="round"/>';
  else if (ganhou === false) boca = '<path d="M30 74 Q50 54 70 74" fill="none" stroke="#222" stroke-width="5" stroke-linecap="round"/><path d="M72 50 Q78 60 72 66 Q66 60 72 50Z" fill="#4aa3df"/>';
  else boca = '<path d="M32 68 L68 68" stroke="#222" stroke-width="5" stroke-linecap="round"/>';
  const rosto = document.createElement('div');
  rosto.innerHTML = '<svg width="150" height="150" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="' + cor + '" stroke="rgba(0,0,0,0.25)" stroke-width="3"/>' + olhos + boca + '</svg>';
  const titulo = document.createElement('div');
  titulo.textContent = ganhou === true ? 'Você ganhou!' : ganhou === false ? 'Você perdeu...' : 'Empate!';
  titulo.style.cssText = 'font-size:28px;font-weight:bold';
  const sub = document.createElement('div');
  sub.textContent = texto || '';
  sub.style.cssText = 'font-size:16px;opacity:0.9;margin-bottom:6px';
  const estilo = 'padding:12px 20px;margin:4px;font-size:16px;font-weight:bold;border:0;border-radius:8px;cursor:pointer;background:#f1c40f';
  const botoes = document.createElement('div');
  if (reiniciar) {
    const r = document.createElement('button');
    r.textContent = 'Jogar de novo';
    r.style.cssText = estilo;
    r.onclick = () => { cx.remove(); reiniciar(); };
    botoes.appendChild(r);
  }
  const f = document.createElement('button');
  f.textContent = 'Fechar';
  f.style.cssText = estilo;
  f.onclick = () => fecharJogo();
  botoes.appendChild(f);
  cx.append(rosto, titulo, sub, botoes);
  el.appendChild(cx);
};

window.JOGOS = {
  sudoku(el) {
    const P = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
    const S = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';
    const v = P.split('').map(Number);
    let sel = -1;
    const grade = document.createElement('div');
    grade.style.cssText = 'display:grid;grid-template-columns:repeat(9,1fr);gap:2px;width:min(88vw,360px);margin:0 auto';
    const cel = [];
    for (let i = 0; i < 81; i++) {
      const b = document.createElement('button');
      b.style.cssText = 'aspect-ratio:1;font-size:18px;border:0;border-radius:4px;cursor:pointer';
      b.onclick = () => { if (P[i] === '0') { sel = i; desenhar(); } };
      grade.appendChild(b);
      cel.push(b);
    }
    const msg = document.createElement('div');
    msg.style.cssText = 'margin-top:10px;font-weight:bold;color:#7dff9a;min-height:22px;text-align:center';
    function desenhar() {
      let ok = true;
      cel.forEach((b, i) => {
        b.textContent = v[i] || '';
        const fixa = P[i] !== '0';
        const erro = v[i] && String(v[i]) !== S[i];
        if (v[i] === 0 || erro) ok = false;
        b.style.background = i === sel ? '#f1c40f' : fixa ? '#ccd6e0' : '#fff';
        b.style.color = erro ? '#c0392b' : fixa ? '#222' : '#2060c0';
        const r = Math.floor(i / 9), c = i % 9;
        b.style.marginRight = c % 3 === 2 && c < 8 ? '4px' : '0';
        b.style.marginBottom = r % 3 === 2 && r < 8 ? '4px' : '0';
      });
      msg.textContent = ok ? 'Parabéns, você completou o Sudoku!' : '';
    }
    const teclas = document.createElement('div');
    teclas.style.cssText = 'display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:12px';
    for (let n = 1; n <= 10; n++) {
      const b = document.createElement('button');
      const num = n % 10;
      b.textContent = num === 0 ? 'Apagar' : num;
      b.style.cssText = 'padding:10px 14px;font-size:16px;border:0;border-radius:6px;cursor:pointer';
      b.onclick = () => { if (sel >= 0) { v[sel] = num; desenhar(); } };
      teclas.appendChild(b);
    }
    el.append(grade, teclas, msg);
    desenhar();
    return () => {};
  },

  corrida(el) {
    const L = 300, A = 420;
    const c = document.createElement('canvas');
    c.width = L;
    c.height = A;
    c.style.cssText = 'display:block;margin:0 auto;border-radius:8px;max-width:88vw;max-height:62vh;touch-action:none';
    const x = c.getContext('2d');
    let recorde = Number(localStorage.getItem('corridaRecorde') || 0);
    let moedasTotal = Number(localStorage.getItem('corridaMoedas') || 0);
    const placar = document.createElement('div');
    placar.style.cssText = 'display:flex;gap:8px;justify-content:center;margin-bottom:10px;font-weight:bold;font-size:14px';
    function caixa(rotulo) {
      const d = document.createElement('div');
      d.style.cssText = 'background:#1e2b37;border:2px solid #f1c40f;border-radius:8px;padding:6px 10px;min-width:78px;text-align:center';
      const r = document.createElement('div');
      r.textContent = rotulo;
      r.style.cssText = 'font-size:11px;opacity:0.8';
      const v = document.createElement('div');
      v.style.cssText = 'font-size:18px;color:#fff';
      d.append(r, v);
      placar.appendChild(d);
      return v;
    }
    const vRecorde = caixa('Recorde');
    const vMoedas = caixa('Moedas');
    const vPontos = caixa('Pontos');
    const dica = document.createElement('div');
    dica.textContent = 'Arraste o dedo para os lados para mover o carro';
    dica.style.cssText = 'margin-top:10px;font-size:14px;opacity:0.8;text-align:center';
    let px = 150, alvo = 150, obst = [], moedas = [], pontos = 0, moedasRodada = 0;
    let fim = false, t = 0, tempo, offset = 0, teclaEsq = false, teclaDir = false;
    const PISTAS = [60, 150, 240];
    function atualizarPlacar() {
      vRecorde.textContent = Math.max(recorde, pontos);
      vMoedas.textContent = moedasTotal + moedasRodada;
      vPontos.textContent = pontos;
      vPontos.style.color = pontos > recorde && recorde > 0 ? '#7dff9a' : '#fff';
    }
    function carro(cx, y, cor, escuro, eu) {
      x.save();
      x.translate(cx, y);
      x.fillStyle = 'rgba(0,0,0,0.3)';
      x.beginPath(); x.ellipse(3, 40, 24, 38, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#111';
      [[-22, 10], [14, 10], [-22, 50], [14, 50]].forEach((r) => x.fillRect(r[0], r[1], 8, 16));
      x.fillStyle = escuro;
      x.fillRect(-18, eu ? 62 : 2, 36, 7);
      x.fillStyle = cor;
      x.beginPath();
      if (eu) {
        x.moveTo(-6, 0); x.lineTo(6, 0); x.lineTo(14, 22); x.lineTo(16, 56); x.lineTo(10, 66);
        x.lineTo(-10, 66); x.lineTo(-16, 56); x.lineTo(-14, 22);
      } else {
        x.moveTo(-6, 70); x.lineTo(6, 70); x.lineTo(14, 48); x.lineTo(16, 14); x.lineTo(10, 4);
        x.lineTo(-10, 4); x.lineTo(-16, 14); x.lineTo(-14, 48);
      }
      x.closePath();
      x.fill();
      x.fillStyle = '#fff';
      x.fillRect(-3, eu ? 4 : 8, 6, 58);
      x.fillStyle = '#1e2b37';
      x.beginPath(); x.ellipse(0, 36, 8, 12, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#8fd0f5';
      x.beginPath(); x.ellipse(0, eu ? 33 : 39, 5, 6, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = eu ? '#fff6a8' : '#ff3b3b';
      x.fillRect(-11, eu ? 2 : 66, 5, 3);
      x.fillRect(6, eu ? 2 : 66, 5, 3);
      x.restore();
    }
    function moeda(cx, cy, giro) {
      const w = Math.abs(Math.cos(giro)) * 10 + 2;
      x.fillStyle = '#b8860b';
      x.beginPath(); x.ellipse(cx, cy, w + 1.5, 12, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#ffd700';
      x.beginPath(); x.ellipse(cx, cy, w, 10.5, 0, 0, Math.PI * 2); x.fill();
      if (w > 7) {
        x.fillStyle = '#b8860b';
        x.font = 'bold 12px Arial';
        x.textAlign = 'center';
        x.fillText('$', cx, cy + 4);
      }
    }
    function cone(cx, y) {
      x.fillStyle = 'rgba(0,0,0,0.3)';
      x.beginPath(); x.ellipse(cx + 2, y + 26, 14, 5, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#ff6a00';
      x.beginPath(); x.moveTo(cx - 3, y); x.lineTo(cx + 3, y); x.lineTo(cx + 11, y + 22); x.lineTo(cx - 11, y + 22); x.closePath(); x.fill();
      x.fillStyle = '#fff';
      x.fillRect(cx - 7, y + 9, 14, 4);
      x.fillStyle = '#c24d00';
      x.fillRect(cx - 14, y + 22, 28, 6);
    }
    function pista() {
      x.fillStyle = '#3b3f45';
      x.fillRect(0, 0, L, A);
      for (let i = -1; i < 12; i++) {
        const yy = ((i * 40 + offset) % (A + 40));
        x.fillStyle = i % 2 ? '#e74c3c' : '#fff';
        x.fillRect(0, yy, 8, 20);
        x.fillRect(L - 8, yy, 8, 20);
      }
      x.strokeStyle = '#f5f5f5';
      x.lineWidth = 3;
      x.setLineDash([22, 22]);
      x.lineDashOffset = -offset;
      [105, 195].forEach((lx) => { x.beginPath(); x.moveTo(lx, 0); x.lineTo(lx, A); x.stroke(); });
      x.setLineDash([]);
    }
    function quadro() {
      const vel = Math.min(3 + pontos * 0.12, 12);
      offset += vel;
      pista();
      if (!fim) {
        t++;
        const intervalo = Math.max(24, Math.round(240 / vel));
        if (t % intervalo === 0) {
          const cores = [['#e67e22', '#a85414'], ['#27ae60', '#1a7a43'], ['#8e44ad', '#612f78'], ['#f1c40f', '#a8890b']];
          const cor = cores[Math.floor(Math.random() * cores.length)];
          obst.push({ px: PISTAS[Math.floor(Math.random() * 3)], y: -80, cor: cor[0], esc: cor[1] });
        }
        if (t % (intervalo * 2 + 17) === 0) obst.push({ px: Math.random() < 0.5 ? 105 : 195, y: -40, cone: true });
        if (t % Math.max(30, intervalo + 14) === 0) {
          const livres = PISTAS.filter((p) => !obst.some((o) => o.px === p && o.y < 40));
          if (livres.length) moedas.push({ px: livres[Math.floor(Math.random() * livres.length)], y: -20 });
        }
        if (teclaEsq) alvo = Math.max(30, alvo - 8);
        if (teclaDir) alvo = Math.min(270, alvo + 8);
        px += (alvo - px) * 0.35;
        obst.forEach((o) => { o.y += vel * 0.9; });
        moedas.forEach((m) => { m.y += vel * 0.9; });
        obst = obst.filter((o) => {
          if (o.y > A) { if (!o.cone) pontos++; return false; }
          return true;
        });
        moedas = moedas.filter((m) => {
          if (Math.abs(m.px - px) < 26 && m.y > 330 && m.y < 410) { moedasRodada++; return false; }
          return m.y < A + 20;
        });
        if (obst.some((o) => (o.cone ? Math.abs(o.px - px) < 24 && o.y + 28 > 346 && o.y < 404 : Math.abs(o.px - px) < 32 && o.y + 70 > 346 && o.y < 404))) {
          fim = true;
          const bateu = pontos > recorde;
          if (bateu) { recorde = pontos; localStorage.setItem('corridaRecorde', recorde); }
          telaFim(el, bateu, bateu ? 'Novo recorde: ' + pontos + ' pontos!' : 'Você fez ' + pontos + ' pontos', () => c.onclick());
          moedasTotal += moedasRodada;
          moedasRodada = 0;
          localStorage.setItem('corridaMoedas', moedasTotal);
        }
      }
      moedas.forEach((m) => moeda(m.px, m.y, t * 0.15));
      obst.forEach((o) => (o.cone ? cone(o.px, o.y) : carro(o.px, o.y, o.cor, o.esc, false)));
      carro(px, 340, '#e74c3c', '#8f241a', true);
      if (fim) {
        x.fillStyle = 'rgba(0,0,0,0.6)';
        x.fillRect(0, 150, L, 130);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'bold 26px Arial';
        x.fillText('Bateu!', L / 2, 190);
        x.font = '16px Arial';
        x.fillText(pontos >= recorde && pontos > 0 ? 'Novo recorde: ' + pontos + '!' : 'Pontos: ' + pontos, L / 2, 218);
        x.fillText('Toque aqui para jogar de novo', L / 2, 254);
      }
      atualizarPlacar();
      tempo = requestAnimationFrame(quadro);
    }
    function mover(e) {
      const r = c.getBoundingClientRect();
      alvo = Math.max(30, Math.min(270, (e.clientX - r.left) * (L / r.width)));
    }
    let arrastando = false;
    c.addEventListener('pointerdown', (e) => { arrastando = true; mover(e); });
    c.addEventListener('pointermove', (e) => { if (arrastando) mover(e); });
    const soltar = () => { arrastando = false; };
    window.addEventListener('pointerup', soltar);
    c.onclick = () => {
      if (fim) {
        obst = []; moedas = []; pontos = 0; moedasRodada = 0;
        fim = false; t = 0; px = 150; alvo = 150;
      }
    };
    const tecla = (e) => {
      if (e.key === 'ArrowLeft') teclaEsq = e.type === 'keydown';
      if (e.key === 'ArrowRight') teclaDir = e.type === 'keydown';
    };
    document.addEventListener('keydown', tecla);
    document.addEventListener('keyup', tecla);
    el.append(placar, c, dica);
    quadro();
    return () => {
      cancelAnimationFrame(tempo);
      window.removeEventListener('pointerup', soltar);
      document.removeEventListener('keydown', tecla);
      document.removeEventListener('keyup', tecla);
    };
  },

  pesca(el) {
    document.getElementById('jtitulo').textContent = 'Pesca';
    const L = 320, A = 440, AGUA = 64;
    const c = document.createElement('canvas');
    c.width = L;
    c.height = A;
    c.style.cssText = 'display:block;margin:0 auto;border-radius:10px;max-width:92vw;max-height:62vh;touch-action:none';
    const x = c.getContext('2d');
    let recorde = Number(localStorage.getItem('pescaRecorde') || 0);
    let moedas = Number(localStorage.getItem('pescaMoedas') || 0);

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
    const vPontos = caixa('Pontos');
    const vMoedas = caixa('Moedas');
    const vRecorde = caixa('Recorde');
    const dica = document.createElement('div');
    dica.textContent = 'Arraste o dedo na água para mover o anzol. Pegue peixes e fuja do lixo!';
    dica.style.cssText = 'margin-top:10px;font-size:14px;opacity:0.8;text-align:center';

    let itens = [], avisos = [], pontos = 0, vidas = 3, fim = false, t = 0, tempo;
    let hx = 160, hy = 140, alvoX = 160, alvoY = 140;
    const bolhas = Array.from({ length: 8 }, () => ({ x: Math.random() * L, y: AGUA + Math.random() * (A - AGUA), r: 2 + Math.random() * 3 }));

    function terminar() {
      fim = true;
      const bateu = pontos > recorde;
      if (bateu) { recorde = pontos; localStorage.setItem('pescaRecorde', recorde); }
      telaFim(el, bateu, bateu ? 'Novo recorde: ' + pontos + ' pontos!' : 'Você fez ' + pontos + ' pontos', () => c.onclick());
    }
    function pegar(it) {
      if (it.lixo) {
        vidas--;
        moedas = Math.max(0, moedas - 1);
        avisos.push({ x: hx, y: hy, txt: '-1 vida  -1 moeda', cor: '#ff6b6b', v: 45 });
        if (vidas <= 0) terminar();
      } else {
        const p = it.ouro ? 3 : 1;
        pontos += p;
        moedas++;
        avisos.push({ x: hx, y: hy, txt: '+' + p + (p > 1 ? ' pontos' : ' ponto') + '  +1 moeda', cor: '#7dff9a', v: 45 });
      }
      localStorage.setItem('pescaMoedas', moedas);
    }

    function peixe(it, y) {
      const d = it.vx > 0 ? 1 : -1, r = it.tam;
      const cor = it.ouro ? '#ffd700' : ['#ff8c42', '#ff5e7e', '#7bd88f'][it.tipo];
      x.save();
      x.translate(it.x, y);
      x.scale(d, 1);
      x.fillStyle = cor;
      x.beginPath(); x.ellipse(0, 0, r * 1.5, r, 0, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.moveTo(-r * 1.3, 0); x.lineTo(-r * 2.3, -r * 0.8); x.lineTo(-r * 2.3, r * 0.8); x.closePath(); x.fill();
      x.fillStyle = '#fff';
      x.beginPath(); x.arc(r * 0.7, -r * 0.25, r * 0.28, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#111';
      x.beginPath(); x.arc(r * 0.78, -r * 0.25, r * 0.13, 0, Math.PI * 2); x.fill();
      x.restore();
    }
    function lixo(it, y) {
      const r = it.tam;
      x.save();
      x.translate(it.x, y);
      x.rotate(Math.sin(it.t) * 0.4);
      if (it.tipo === 0) {
        x.fillStyle = '#6b4a2b';
        x.fillRect(-r * 0.5, -r, r, r * 1.6);
        x.fillRect(-r * 0.5, r * 0.3, r * 1.6, r * 0.7);
      } else if (it.tipo === 1) {
        x.fillStyle = '#b0b7bf';
        x.fillRect(-r * 0.7, -r * 0.8, r * 1.4, r * 1.6);
        x.fillStyle = '#e74c3c';
        x.fillRect(-r * 0.7, -r * 0.2, r * 1.4, r * 0.5);
      } else {
        x.fillStyle = '#4caf50';
        x.fillRect(-r * 0.5, -r * 0.4, r, r * 1.4);
        x.fillRect(-r * 0.2, -r * 1.1, r * 0.4, r * 0.8);
      }
      x.restore();
    }

    function quadro() {
      // cenário: céu, neve, água e bolhas
      x.fillStyle = '#cfe8ff';
      x.fillRect(0, 0, L, AGUA);
      x.fillStyle = '#ffffff';
      x.fillRect(0, 40, L, 24);
      const gr = x.createLinearGradient(0, AGUA, 0, A);
      gr.addColorStop(0, '#4aa3df');
      gr.addColorStop(1, '#0b3d6b');
      x.fillStyle = gr;
      x.fillRect(0, AGUA, L, A - AGUA);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      bolhas.forEach((b) => {
        b.y -= 0.4;
        if (b.y < AGUA) { b.y = A; b.x = Math.random() * L; }
        x.beginPath(); x.arc(b.x, b.y, b.r, 0, Math.PI * 2); x.fill();
      });

      if (!fim) {
        t++;
        const intervalo = Math.round(Math.max(28, 70 - pontos * 1.2));
        if (t % intervalo === 0) {
          const lx = Math.random() < 0.35;
          const dir = Math.random() < 0.5 ? 1 : -1;
          const ouro = !lx && Math.random() < 0.1;
          itens.push({
            x: dir > 0 ? -30 : L + 30,
            y: AGUA + 30 + Math.random() * (A - AGUA - 60),
            vx: (1 + Math.random() * 1.2 + pontos * 0.03) * dir,
            lixo: lx, ouro, tipo: Math.floor(Math.random() * 3),
            t: Math.random() * 6, tam: ouro ? 13 : 9 + Math.random() * 4
          });
        }
        hx += (alvoX - hx) * 0.25;
        hy += (alvoY - hy) * 0.25;
        itens.forEach((it) => { it.x += it.vx; it.t += 0.08; });
        itens = itens.filter((it) => {
          if (it.x < -60 || it.x > L + 60) return false;
          const y = it.y + Math.sin(it.t) * 6;
          if (Math.hypot(it.x - hx, y - hy) < it.tam + 7) { pegar(it); return false; }
          return true;
        });
      }

      itens.forEach((it) => {
        const y = it.y + Math.sin(it.t) * 6;
        if (it.lixo) lixo(it, y); else peixe(it, y);
      });

      // vara, linha e anzol
      x.strokeStyle = '#6b3f1d'; x.lineWidth = 4;
      x.beginPath(); x.moveTo(L - 18, 62); x.lineTo(L / 2, 28); x.stroke();
      x.strokeStyle = '#ffffff'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(L / 2, 28); x.lineTo(hx, hy - 6); x.stroke();
      x.strokeStyle = '#e0e0e0'; x.lineWidth = 3;
      x.beginPath(); x.arc(hx, hy + 1, 6, -0.3, Math.PI * 1.1); x.stroke();

      // avisos que sobem
      x.textAlign = 'center';
      x.font = 'bold 13px Arial';
      avisos.forEach((a) => {
        a.y -= 0.7; a.v--;
        x.fillStyle = a.cor;
        x.fillText(a.txt, Math.max(70, Math.min(L - 70, a.x)), a.y);
      });
      avisos = avisos.filter((a) => a.v > 0);

      if (fim) {
        x.fillStyle = 'rgba(0,0,0,0.6)';
        x.fillRect(0, 150, L, 140);
        x.fillStyle = '#fff';
        x.font = 'bold 26px Arial';
        x.fillText('Fim de jogo!', L / 2, 190);
        x.font = '16px Arial';
        x.fillText(pontos >= recorde && pontos > 0 ? 'Novo recorde: ' + pontos + ' pontos!' : 'Você fez ' + pontos + ' pontos', L / 2, 220);
        x.fillText('Toque aqui para jogar de novo', L / 2, 260);
      }

      vVidas.textContent = '♥'.repeat(Math.max(0, vidas)) + '♡'.repeat(3 - Math.max(0, vidas));
      vVidas.style.color = '#ff6b6b';
      vPontos.textContent = pontos;
      vMoedas.textContent = moedas;
      vRecorde.textContent = Math.max(recorde, pontos);
      tempo = requestAnimationFrame(quadro);
    }

    function apontar(e) {
      const r = c.getBoundingClientRect();
      alvoX = Math.max(10, Math.min(L - 10, (e.clientX - r.left) * (L / r.width)));
      alvoY = Math.max(AGUA + 8, Math.min(A - 12, (e.clientY - r.top) * (A / r.height)));
    }
    c.addEventListener('pointerdown', apontar);
    c.addEventListener('pointermove', apontar);
    c.onclick = () => {
      if (fim) { itens = []; avisos = []; pontos = 0; vidas = 3; fim = false; t = 0; }
    };

    el.append(placar, c, dica);
    quadro();
    return () => { cancelAnimationFrame(tempo); };
  },

  ludo(el) {
    document.getElementById('jtitulo').textContent = 'Ludo';
    const S = 22, T = 15 * S, COR = ['#e74c3c', '#2e86de'];
    const meuNome = (document.getElementById('nome').value || 'Você').slice(0, 14);
    const seg = (x, y, dx, dy, n) => Array.from({ length: n }, (_, i) => [x + dx * i, y + dy * i]);
    const TRILHA = [
      ...seg(1, 6, 1, 0, 5), ...seg(6, 5, 0, -1, 6), ...seg(7, 0, 1, 0, 2), ...seg(8, 1, 0, 1, 5),
      ...seg(9, 6, 1, 0, 6), ...seg(14, 7, 0, 1, 2), ...seg(13, 8, -1, 0, 5), ...seg(8, 9, 0, 1, 6),
      ...seg(7, 14, -1, 0, 2), ...seg(6, 13, 0, -1, 5), ...seg(5, 8, -1, 0, 6), ...seg(0, 7, 0, -1, 2)
    ];
    const COLUNA = [seg(1, 7, 1, 0, 5), seg(13, 7, -1, 0, 5)];
    const INI = [0, 26];
    const SEGURAS = [0, 8, 13, 21, 26, 34, 39, 47];
    let modo = null, eu = 0, nomes = [meuNome, 'Computador'];
    let fichas = [], vez = 0, dado = 0, fase = 'rolar', fim = null;
    let vivo = true, timer = 0, emSala = false;
    let info, canvas, g, dadoEl, botao, avisoEl;
    const estilo = 'padding:12px 18px;margin:6px;font-size:16px;font-weight:bold;border:0;border-radius:8px;cursor:pointer;background:#f1c40f';

    // ---------- Menus (iguais aos da sinuca) ----------
    function btn(texto, f) {
      const b = document.createElement('button');
      b.textContent = texto;
      b.style.cssText = estilo;
      b.onclick = f;
      return b;
    }
    function linha(t) {
      const d = document.createElement('div');
      d.textContent = t;
      d.style.cssText = 'margin:10px;font-size:15px';
      return d;
    }
    const quebra = () => document.createElement('br');
    function sairSala() { if (emSala) { socket.emit('ludo:sair'); emSala = false; } }
    function telaMenu(av) {
      sairSala();
      el.textContent = '';
      el.style.cssText = 'text-align:center;padding:10px';
      el.append(linha(typeof av === 'string' ? av : 'Como você quer jogar?'),
        btn('Contra o computador', () => iniciar('cpu')), quebra(),
        btn('Com um amigo', () => telaAmigo()), quebra(),
        btn('Jogar com aleatório', () => { emSala = true; socket.emit('ludo:aleatorio'); }));
    }
    function telaAmigo(av) {
      el.textContent = '';
      const campo = document.createElement('input');
      campo.maxLength = 4;
      campo.placeholder = 'CÓDIGO';
      campo.style.cssText = 'padding:10px;font-size:18px;width:110px;text-align:center;text-transform:uppercase;border-radius:8px;border:0';
      el.append(linha(typeof av === 'string' ? av : 'Crie uma sala e passe o código, ou digite o código do seu amigo.'),
        btn('Criar sala', () => { emSala = true; socket.emit('ludo:criar'); }), quebra(),
        campo, btn('Entrar', () => { emSala = true; socket.emit('ludo:entrar', campo.value); }), quebra(),
        btn('Voltar', () => telaMenu()));
    }

    // ---------- Regras ----------
    function movivel(j, k) {
      const p = fichas[j][k];
      if (p === 56) return false;
      if (p < 0) return dado === 6;
      return p + dado <= 56;
    }
    function movimentos() { return [0, 1, 2, 3].filter((k) => movivel(vez, k)); }
    function passar() { vez = 1 - vez; fase = 'rolar'; agendarCPU(); }
    function jogarDado(valor) {
      dado = valor;
      if (movimentos().length) { fase = 'mover'; avisoEl.textContent = ''; }
      else { avisoEl.textContent = nomes[vez] + ' tirou ' + dado + ' e não pôde mover.'; passar(); }
      atualizar();
    }
    function mover(k) {
      const j = vez, p = fichas[j][k], np = p < 0 ? 0 : p + dado;
      fichas[j][k] = np;
      let capturou = false;
      if (np <= 50) {
        const idx = (INI[j] + np) % 52;
        if (!SEGURAS.includes(idx)) {
          const o = 1 - j;
          fichas[o].forEach((po, ko) => {
            if (po >= 0 && po <= 50 && (INI[o] + po) % 52 === idx) { fichas[o][ko] = -1; capturou = true; }
          });
        }
      }
      if (fichas[j].every((q) => q === 56)) { fim = nomes[j] + ' venceu!'; fase = 'fim'; telaFim(el, j === eu, fim); }
      else if (dado === 6 || capturou || np === 56) { fase = 'rolar'; avisoEl.textContent = nomes[j] + ' joga de novo!'; agendarCPU(); }
      else passar();
      atualizar();
    }

    // ---------- Computador ----------
    function escolherCPU() {
      const m = movimentos();
      let melhor = m[0], nota = -1;
      m.forEach((k) => {
        const p = fichas[1][k], np = p < 0 ? 0 : p + dado;
        let n = np;
        if (np === 56) n += 100;
        if (p < 0) n += 40;
        if (np <= 50) {
          const idx = (INI[1] + np) % 52;
          if (!SEGURAS.includes(idx) && fichas[0].some((po) => po >= 0 && po <= 50 && (INI[0] + po) % 52 === idx)) n += 80;
          if (SEGURAS.includes(idx)) n += 15;
        }
        if (n > nota) { nota = n; melhor = k; }
      });
      return melhor;
    }
    function agendarCPU() {
      if (modo !== 'cpu' || vez !== 1 || fim) return;
      timer = setTimeout(() => {
        if (!vivo) return;
        jogarDado(1 + Math.floor(Math.random() * 6));
        if (fase === 'mover') timer = setTimeout(() => { if (vivo) mover(escolherCPU()); }, 800);
      }, 800);
    }

    // ---------- Desenho ----------
    function pos(j, k) {
      const p = fichas[j][k];
      if (p < 0) { const o = j ? 9 : 0; return [o + 2 + (k % 2) * 2, o + 2 + Math.floor(k / 2) * 2]; }
      if (p <= 50) { const t = TRILHA[(INI[j] + p) % 52]; return [t[0] + 0.5, t[1] + 0.5]; }
      if (p < 56) { const t = COLUNA[j][p - 51]; return [t[0] + 0.5, t[1] + 0.5]; }
      return [j ? 8.2 : 6.5, 7 + k * 0.35];
    }
    function desenhar() {
      g.fillStyle = '#fdf6e3';
      g.fillRect(0, 0, T, T);
      const base = (c, r, cor) => {
        g.fillStyle = cor; g.fillRect(c * S, r * S, 6 * S, 6 * S);
        g.fillStyle = '#fff'; g.fillRect((c + 1) * S, (r + 1) * S, 4 * S, 4 * S);
      };
      base(0, 0, COR[0]); base(9, 0, '#27ae60'); base(0, 9, '#f1c40f'); base(9, 9, COR[1]);
      const cel = (c, r, cor) => {
        g.fillStyle = cor; g.fillRect(c * S, r * S, S, S);
        g.strokeStyle = '#888'; g.lineWidth = 1; g.strokeRect(c * S + 0.5, r * S + 0.5, S - 1, S - 1);
      };
      TRILHA.forEach((t) => cel(t[0], t[1], '#fff'));
      COLUNA[0].forEach((t) => cel(t[0], t[1], COR[0]));
      COLUNA[1].forEach((t) => cel(t[0], t[1], COR[1]));
      seg(7, 1, 0, 1, 5).forEach((t) => cel(t[0], t[1], '#27ae60'));
      seg(7, 13, 0, -1, 5).forEach((t) => cel(t[0], t[1], '#f1c40f'));
      cel(TRILHA[0][0], TRILHA[0][1], COR[0]);
      cel(TRILHA[26][0], TRILHA[26][1], COR[1]);
      g.fillStyle = '#777'; g.font = '13px Arial'; g.textAlign = 'center';
      SEGURAS.forEach((i) => g.fillText('★', (TRILHA[i][0] + 0.5) * S, (TRILHA[i][1] + 0.5) * S + 4.5));
      const tri = (pts, cor) => {
        g.fillStyle = cor; g.beginPath(); g.moveTo(pts[0][0] * S, pts[0][1] * S);
        pts.slice(1).forEach((p) => g.lineTo(p[0] * S, p[1] * S));
        g.closePath(); g.fill();
      };
      tri([[6, 6], [6, 9], [7.5, 7.5]], COR[0]); tri([[6, 6], [9, 6], [7.5, 7.5]], '#27ae60');
      tri([[9, 6], [9, 9], [7.5, 7.5]], COR[1]); tri([[6, 9], [9, 9], [7.5, 7.5]], '#f1c40f');
      const usados = {};
      [0, 1].forEach((j) => [0, 1, 2, 3].forEach((k) => {
        const [cx, cy] = pos(j, k);
        const chave = cx + ',' + cy, n = usados[chave] || 0;
        usados[chave] = n + 1;
        const x = cx * S + n * 4, y = cy * S - n * 4;
        if (fase === 'mover' && vez === eu && j === vez && movivel(j, k)) {
          g.strokeStyle = '#ffe600'; g.lineWidth = 3;
          g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.stroke();
        }
        g.fillStyle = COR[j]; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x - 2.5, y - 2.5, 2.5, 0, Math.PI * 2); g.fill();
      }));
    }
    function atualizar() {
      if (!info) return;
      const f = (j) => fichas[j].filter((p) => p === 56).length;
      let s;
      if (fim) s = fim;
      else if (vez === eu) s = fase === 'rolar' ? 'Sua vez: toque em Rolar dado' : 'Toque numa peça que está brilhando';
      else s = (modo === 'cpu' ? 'Vez do computador' : 'Vez de ' + nomes[vez]) + '...';
      info.textContent = nomes[0] + ' ' + f(0) + '/4 x ' + f(1) + '/4 ' + nomes[1] + ' — ' + s;
      dadoEl.textContent = dado ? '🎲 ' + dado : '🎲';
      botao.disabled = !(vez === eu && fase === 'rolar' && !fim);
      desenhar();
    }

    // ---------- Controles ----------
    function rolar() {
      if (vez !== eu || fase !== 'rolar' || fim) return;
      const v = 1 + Math.floor(Math.random() * 6);
      if (modo === 'online') socket.emit('ludo:acao', { t: 'dado', v });
      jogarDado(v);
    }
    function clique(e) {
      if (vez !== eu || fase !== 'mover' || fim) return;
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * (T / r.width), y = (e.clientY - r.top) * (T / r.height);
      let melhor = -1, dmin = 22;
      movimentos().forEach((k) => {
        const [cx, cy] = pos(vez, k);
        const d = Math.hypot(cx * S - x, cy * S - y);
        if (d < dmin) { dmin = d; melhor = k; }
      });
      if (melhor < 0) return;
      if (modo === 'online') socket.emit('ludo:acao', { t: 'mover', k: melhor });
      mover(melhor);
    }
    function iniciar(m) {
      modo = m;
      if (m === 'cpu') { eu = 0; nomes = [meuNome, 'Computador']; }
      fichas = [[-1, -1, -1, -1], [-1, -1, -1, -1]];
      vez = 0; dado = 0; fase = 'rolar'; fim = null;
      el.textContent = '';
      el.style.cssText = 'text-align:center';
      info = document.createElement('div');
      info.style.cssText = 'margin-bottom:8px;font-size:15px;font-weight:bold;min-height:40px';
      canvas = document.createElement('canvas');
      canvas.width = T;
      canvas.height = T;
      canvas.style.cssText = 'display:block;margin:0 auto;border-radius:10px;max-width:92vw;touch-action:manipulation';
      g = canvas.getContext('2d');
      canvas.addEventListener('click', clique);
      dadoEl = document.createElement('span');
      dadoEl.style.cssText = 'font-size:30px;margin-right:12px';
      botao = btn('Rolar dado', rolar);
      const barra = document.createElement('div');
      barra.style.cssText = 'margin-top:10px;display:flex;align-items:center;justify-content:center';
      barra.append(dadoEl, botao);
      avisoEl = document.createElement('div');
      avisoEl.style.cssText = 'margin-top:6px;font-size:14px;opacity:0.85;min-height:20px';
      el.append(info, canvas, barra, avisoEl);
      atualizar();
      agendarCPU();
    }

    // ---------- Multiplayer ----------
    const eventos = {
      'ludo:criada': (d) => {
        el.textContent = '';
        const cod = linha(d.codigo);
        cod.style.cssText = 'font-size:40px;font-weight:bold;letter-spacing:8px;color:#f1c40f;margin:10px';
        el.append(linha('Sala criada! Passe este código ao seu amigo:'), cod, linha('Esperando ele entrar...'), btn('Cancelar', () => telaMenu()));
      },
      'ludo:esperando': () => {
        el.textContent = '';
        el.append(linha('Procurando outro jogador... fique nesta tela.'), btn('Cancelar', () => telaMenu()));
      },
      'ludo:comecou': (d) => {
        eu = d.voce;
        nomes = ['', ''];
        nomes[eu] = meuNome;
        nomes[1 - eu] = d.adversario;
        iniciar('online');
      },
      'ludo:erro': (m) => { telaAmigo(m); },
      'ludo:adversarioSaiu': () => { if (fim) return; fim = 'Seu adversário saiu da partida.'; emSala = false; atualizar(); telaFim(el, true, 'Seu adversário saiu: você venceu!'); },
      'ludo:acao': (d) => {
        if (modo !== 'online' || vez === eu || fim) return;
        if (d.t === 'dado' && fase === 'rolar') jogarDado(d.v);
        else if (d.t === 'mover' && fase === 'mover' && movivel(vez, d.k)) mover(d.k);
      }
    };
    for (const k in eventos) socket.on(k, eventos[k]);

    telaMenu();
    return () => {
      vivo = false;
      clearTimeout(timer);
      for (const k in eventos) socket.off(k, eventos[k]);
      sairSala();
    };
  },

  sinuca(el) {
    document.getElementById('jtitulo').textContent = 'Sinuca';
    const W = 340, H = 600, R = 10, B = 24;
    const BURACOS = [[B, B], [W - B, B], [B, H / 2], [W - B, H / 2], [B, H - B], [W - B, H - B]];
    const CORES = ['#f1c40f', '#2e86de', '#e74c3c', '#8e44ad', '#e67e22', '#27ae60', '#7b241c', '#222f3e', '#ff9ff3', '#48dbfb'];
    const meuNome = (document.getElementById('nome').value || 'Você').slice(0, 14);
    let modo = null, eu = 0, nomes = [meuNome, 'Computador'];
    let bolas = [], placar = [0, 0], vez = 0, fim = null;
    let correndo = false, caiuBranca = false, encacapadas = 0, atirador = 0;
    let mira = null, raf = 0, timer = 0, vivo = true, emSala = false;
    let canvas, g, info;
    const limpezas = [];
    const estilo = 'padding:12px 18px;margin:6px;font-size:16px;font-weight:bold;border:0;border-radius:8px;cursor:pointer;background:#f1c40f';

    // ---------- Menus ----------
    function btn(texto, f) {
      const b = document.createElement('button');
      b.textContent = texto;
      b.style.cssText = estilo;
      b.onclick = f;
      return b;
    }
    function linha(t) {
      const d = document.createElement('div');
      d.textContent = t;
      d.style.cssText = 'margin:10px;font-size:15px';
      return d;
    }
    function sairSala() {
      if (emSala) { socket.emit('sinuca:sair'); emSala = false; }
    }
    function telaMenu(aviso) {
      sairSala();
      el.textContent = '';
      el.style.cssText = 'text-align:center;padding:10px';
      el.append(linha(typeof aviso === 'string' ? aviso : 'Como você quer jogar?'),
        btn('Contra o computador', () => iniciar('cpu')), document.createElement('br'),
        btn('Com um amigo', () => telaAmigo()), document.createElement('br'),
        btn('Jogar com aleatório', () => { emSala = true; socket.emit('sinuca:aleatorio'); }));
    }
    function telaAmigo(aviso) {
      el.textContent = '';
      const campo = document.createElement('input');
      campo.maxLength = 4;
      campo.placeholder = 'CÓDIGO';
      campo.style.cssText = 'padding:10px;font-size:18px;width:110px;text-align:center;text-transform:uppercase;border-radius:8px;border:0';
      el.append(linha(typeof aviso === 'string' ? aviso : 'Crie uma sala e passe o código, ou digite o código do seu amigo.'),
        btn('Criar sala', () => { emSala = true; socket.emit('sinuca:criar'); }), document.createElement('br'),
        campo, btn('Entrar', () => { emSala = true; socket.emit('sinuca:entrar', campo.value); }), document.createElement('br'),
        btn('Voltar', () => telaMenu()));
    }

    // ---------- Mesa e física ----------
    function novaMesa() {
      bolas = [{ n: 0, x: W / 2, y: 450, vx: 0, vy: 0, ativa: true, cor: '#ffffff' }];
      const d = 2 * R + 0.6;
      let n = 1;
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i <= k; i++) {
          bolas.push({ n, x: W / 2 + (i - k / 2) * d, y: 190 - k * d * 0.866, vx: 0, vy: 0, ativa: true, cor: CORES[n - 1] });
          n++;
        }
      }
      placar = [0, 0]; vez = 0; fim = null; correndo = false;
    }
    function cair(b) {
      b.ativa = false; b.vx = 0; b.vy = 0;
      if (b.n === 0) caiuBranca = true;
      else { encacapadas++; placar[atirador]++; }
    }
    function passo() {
      for (let s = 0; s < 4; s++) {
        bolas.forEach((b) => {
          if (!b.ativa) return;
          b.x += b.vx / 4;
          b.y += b.vy / 4;
          for (const bu of BURACOS) {
            if ((b.x - bu[0]) ** 2 + (b.y - bu[1]) ** 2 < 17 * 17) { cair(b); return; }
          }
          if (b.x < B + R) { b.x = B + R; b.vx = Math.abs(b.vx) * 0.9; }
          if (b.x > W - B - R) { b.x = W - B - R; b.vx = -Math.abs(b.vx) * 0.9; }
          if (b.y < B + R) { b.y = B + R; b.vy = Math.abs(b.vy) * 0.9; }
          if (b.y > H - B - R) { b.y = H - B - R; b.vy = -Math.abs(b.vy) * 0.9; }
        });
        for (let i = 0; i < bolas.length; i++) {
          for (let j = i + 1; j < bolas.length; j++) {
            const a = bolas[i], c = bolas[j];
            if (!a.ativa || !c.ativa) continue;
            const dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy;
            if (d2 < 4 * R * R && d2 > 0.0001) {
              const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
              const sobra = (2 * R - d) / 2;
              a.x -= nx * sobra; a.y -= ny * sobra;
              c.x += nx * sobra; c.y += ny * sobra;
              const vr = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
              if (vr > 0) { a.vx -= vr * nx; a.vy -= vr * ny; c.vx += vr * nx; c.vy += vr * ny; }
            }
          }
        }
      }
      let mexendo = false;
      bolas.forEach((b) => {
        if (!b.ativa) return;
        b.vx *= 0.985;
        b.vy *= 0.985;
        if (b.vx * b.vx + b.vy * b.vy < 0.02) { b.vx = 0; b.vy = 0; } else mexendo = true;
      });
      return mexendo;
    }

    // ---------- Tacadas e turnos ----------
    function podeMirar() { return !!bolas.length && !correndo && !fim && vez === eu; }
    function tacar(vx, vy, quem, enviar) {
      const br = bolas[0];
      br.vx = vx; br.vy = vy;
      atirador = quem; correndo = true; caiuBranca = false; encacapadas = 0;
      if (enviar) socket.emit('sinuca:tacada', { vx, vy });
    }
    function terminarTacada() {
      correndo = false;
      if (caiuBranca) {
        const br = bolas[0];
        br.ativa = true; br.x = W / 2; br.y = 450; br.vx = 0; br.vy = 0;
        while (bolas.some((o) => o.n && o.ativa && Math.hypot(o.x - br.x, o.y - br.y) < 2 * R + 1)) br.y += 24;
        if (br.y > H - B - R) br.y = 300;
      }
      const restam = bolas.filter((b) => b.n > 0 && b.ativa).length;
      if (restam === 0) {
        fim = placar[0] === placar[1] ? 'Empate!' : (placar[0] > placar[1] ? nomes[0] : nomes[1]) + ' venceu!';
        telaFim(el, placar[0] === placar[1] ? null : placar[eu] > placar[1 - eu], fim);
      } else if (caiuBranca || encacapadas === 0) vez = 1 - atirador;
      else vez = atirador;
      if (modo === 'online' && atirador === eu) {
        socket.emit('sinuca:estado', { bolas: bolas.map((b) => [b.n, b.x, b.y, b.ativa]), placar, vez, fim });
      }
      atualizar();
      agendarCPU();
    }
    function aplicar(d) {
      d.bolas.forEach((s) => {
        const b = bolas.find((o) => o.n === s[0]);
        if (b) { b.x = s[1]; b.y = s[2]; b.ativa = s[3]; b.vx = 0; b.vy = 0; }
      });
      placar = d.placar; vez = d.vez; fim = d.fim; correndo = false;
      if (fim) telaFim(el, placar[0] === placar[1] ? null : placar[eu] > placar[1 - eu], fim);
      atualizar();
    }

    // ---------- Computador ----------
    function livre(ax, ay, bx, by, ignora) {
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      return !bolas.some((o) => {
        if (!o.ativa || ignora.includes(o)) return false;
        let t = ((o.x - ax) * dx + (o.y - ay) * dy) / L2;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(o.x - (ax + t * dx), o.y - (ay + t * dy)) < 2 * R - 1;
      });
    }
    function escolherTacada() {
      const br = bolas[0];
      const alvos = bolas.filter((b) => b.n > 0 && b.ativa);
      let melhor = null, melhorNota = 1e9;
      alvos.forEach((a) => BURACOS.forEach((bu) => {
        const dx = bu[0] - a.x, dy = bu[1] - a.y, d = Math.hypot(dx, dy) || 1;
        const gx = a.x - (dx / d) * 2 * R, gy = a.y - (dy / d) * 2 * R;
        const cx = gx - br.x, cy = gy - br.y, c = Math.hypot(cx, cy) || 1;
        const corte = (cx / c) * (dx / d) + (cy / c) * (dy / d);
        if (corte < 0.35) return;
        if (!livre(br.x, br.y, gx, gy, [br, a]) || !livre(a.x, a.y, bu[0], bu[1], [a, br])) return;
        const nota = c + d + (1 - corte) * 200;
        if (nota < melhorNota) { melhorNota = nota; melhor = [cx, cy, c + d]; }
      }));
      let ang, pot;
      if (melhor) {
        ang = Math.atan2(melhor[1], melhor[0]);
        pot = Math.min(16, 5 + melhor[2] / 45);
      } else {
        const a = alvos[Math.floor(Math.random() * alvos.length)];
        ang = Math.atan2(a.y - br.y, a.x - br.x);
        pot = 8;
      }
      ang += (Math.random() - 0.5) * 0.06;
      return [Math.cos(ang) * pot, Math.sin(ang) * pot];
    }
    function agendarCPU() {
      if (modo !== 'cpu' || vez !== 1 || fim || correndo) return;
      timer = setTimeout(() => {
        if (!vivo || correndo || fim) return;
        const t = escolherTacada();
        tacar(t[0], t[1], 1, false);
      }, 900);
    }

    // ---------- Desenho ----------
    function atualizar() {
      if (!info) return;
      let s;
      if (fim) s = fim;
      else if (vez === eu) s = 'Sua vez: arraste para trás da bola branca e solte';
      else s = modo === 'cpu' ? 'Vez do computador...' : 'Vez de ' + nomes[vez] + '...';
      info.textContent = nomes[0] + ' ' + placar[0] + ' x ' + placar[1] + ' ' + nomes[1] + ' — ' + s;
    }
    function desenhar() {
      desenharMesa();
      // mesa desenhada em desenharMesa
      // feltro
      // bordas
      // caçapas
      const br = bolas[0];
      if (mira && br.ativa) {
        const dx = br.x - mira.x, dy = br.y - mira.y, d = Math.hypot(dx, dy) || 1;
        const ux = dx / d, uy = dy / d, pot = Math.min(d, 140);
        g.strokeStyle = 'rgba(255,255,255,0.7)';
        g.lineWidth = 2;
        g.setLineDash([6, 6]);
        let alc = 160;
        bolas.forEach((o) => {
          if (o.n === 0 || !o.ativa) return;
          const rx = o.x - br.x, ry = o.y - br.y, proj = rx * ux + ry * uy;
          if (proj <= 0) return;
          const perp2 = rx * rx + ry * ry - proj * proj;
          if (perp2 < 4 * R * R) { const hit = proj - Math.sqrt(4 * R * R - perp2); if (hit > 0 && hit < alc) alc = hit; }
        });
        g.beginPath(); g.moveTo(br.x, br.y); g.lineTo(br.x + ux * alc, br.y + uy * alc); g.stroke();
        g.beginPath(); g.arc(br.x + ux * alc, br.y + uy * alc, R, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
        const ini = R + 4 + pot * 0.5;
        g.strokeStyle = '#d9b27c';
        g.lineWidth = 5;
        g.beginPath(); g.moveTo(br.x - ux * ini, br.y - uy * ini); g.lineTo(br.x - ux * (ini + 100), br.y - uy * (ini + 100)); g.stroke();
        g.strokeStyle = '#5a3418'; g.lineWidth = 7;
        g.beginPath(); g.moveTo(br.x - ux * (ini + 100), br.y - uy * (ini + 100)); g.lineTo(br.x - ux * (ini + 150), br.y - uy * (ini + 150)); g.stroke();
        g.strokeStyle = '#4aa3df'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(br.x - ux * ini, br.y - uy * ini); g.lineTo(br.x - ux * (ini + 5), br.y - uy * (ini + 5)); g.stroke();
        g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(W / 2 - 62, H - 20, 124, 10);
        g.fillStyle = pot > 100 ? '#e74c3c' : '#f1c40f'; g.fillRect(W / 2 - 60, H - 18, (pot / 140) * 120, 6);
        g.lineWidth = 1;
      }
      bolas.forEach((b) => {
        if (!b.ativa) return;
        g.fillStyle = 'rgba(0,0,0,0.25)';
        g.beginPath(); g.arc(b.x + 2, b.y + 3, R, 0, Math.PI * 2); g.fill();
        g.fillStyle = b.cor;
        g.beginPath(); g.arc(b.x, b.y, R, 0, Math.PI * 2); g.fill();
        const sh = g.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, R);
        sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.35)');
        g.fillStyle = sh; g.beginPath(); g.arc(b.x, b.y, R, 0, Math.PI * 2); g.fill();
        if (b.n > 0) {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, 4.6, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#111'; g.font = 'bold 7px Arial'; g.textAlign = 'center'; g.fillText(b.n, b.x, b.y + 2.5);
        }
        g.fillStyle = 'rgba(255,255,255,0.55)';
        g.beginPath(); g.arc(b.x - 3, b.y - 3, 3, 0, Math.PI * 2); g.fill();
      });
    }
    function desenharMesa() {
      const mad = g.createLinearGradient(0, 0, W, H);
      mad.addColorStop(0, '#8a5226'); mad.addColorStop(0.5, '#6b3f1d'); mad.addColorStop(1, '#8a5226');
      g.fillStyle = mad; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1;
      for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, i * 44 + 6); g.lineTo(W, i * 44 + 14); g.stroke(); }
      g.strokeStyle = '#3d2410'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3);
      const fe = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 380);
      fe.addColorStop(0, '#13a057'); fe.addColorStop(1, '#0a5a30');
      g.fillStyle = fe; g.fillRect(B, B, W - 2 * B, H - 2 * B);
      g.strokeStyle = '#07401f'; g.lineWidth = 6; g.strokeRect(B + 3, B + 3, W - 2 * B - 6, H - 2 * B - 6);
      g.fillStyle = '#e8cf8a';
      const losango = (px, py) => { g.save(); g.translate(px, py); g.rotate(Math.PI / 4); g.fillRect(-3, -3, 6, 6); g.restore(); };
      for (let i = 1; i < 8; i++) {
        if (i === 4) continue;
        const yy = B + ((H - 2 * B) / 8) * i;
        losango(10, yy); losango(W - 10, yy);
      }
      for (let i = 1; i < 4; i++) {
        const xx = B + ((W - 2 * B) / 4) * i;
        losango(xx, 10); losango(xx, H - 10);
      }
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(B + 4, 380); g.lineTo(W - B - 4, 380); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)';
      [[W / 2, 450], [W / 2, 190]].forEach((p) => { g.beginPath(); g.arc(p[0], p[1], 2.5, 0, Math.PI * 2); g.fill(); });
      BURACOS.forEach((bu) => {
        g.fillStyle = '#3a2410'; g.beginPath(); g.arc(bu[0], bu[1], 20, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#000'; g.beginPath(); g.arc(bu[0], bu[1], 16, 0, Math.PI * 2); g.fill();
      });
    }
    function laco() {
      if (!vivo) return;
      if (correndo && !passo()) terminarTacada();
      desenhar();
      raf = requestAnimationFrame(laco);
    }

    // ---------- Controle: puxar para trás e soltar ----------
    function ponto(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
    }
    function ligarMira() {
      canvas.addEventListener('pointerdown', (e) => { if (podeMirar()) mira = ponto(e); });
      canvas.addEventListener('pointermove', (e) => { if (mira) mira = ponto(e); });
      const soltar = () => {
        if (!mira) return;
        const br = bolas[0], dx = br.x - mira.x, dy = br.y - mira.y, d = Math.hypot(dx, dy);
        mira = null;
        if (d < 14 || !podeMirar()) return;
        const pot = (Math.min(d, 140) / 140) * 16;
        tacar((dx / d) * pot, (dy / d) * pot, eu, true);
      };
      window.addEventListener('pointerup', soltar);
      limpezas.push(() => window.removeEventListener('pointerup', soltar));
    }

    function iniciar(m) {
      modo = m;
      if (m === 'cpu') { eu = 0; nomes = [meuNome, 'Computador']; }
      el.textContent = '';
      el.style.cssText = 'text-align:center';
      info = document.createElement('div');
      info.style.cssText = 'margin-bottom:8px;font-size:15px;font-weight:bold;min-height:40px';
      canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      canvas.style.cssText = 'display:block;margin:0 auto;border-radius:10px;max-width:92vw;max-height:70vh;touch-action:none';
      g = canvas.getContext('2d');
      el.append(info, canvas);
      novaMesa();
      ligarMira();
      atualizar();
      agendarCPU();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(laco);
    }

    // ---------- Multiplayer: mensagens do servidor ----------
    const eventos = {
      'sinuca:criada': (d) => {
        el.textContent = '';
        const cod = linha(d.codigo);
        cod.style.cssText = 'font-size:40px;font-weight:bold;letter-spacing:8px;color:#f1c40f;margin:10px';
        el.append(linha('Sala criada! Passe este código ao seu amigo:'), cod, linha('Esperando ele entrar...'), btn('Cancelar', () => telaMenu()));
      },
      'sinuca:comecou': (d) => {
        eu = d.voce;
        nomes = ['', ''];
        nomes[eu] = meuNome;
        nomes[1 - eu] = d.adversario;
        iniciar('online');
      },
      'sinuca:erro': (m) => { telaAmigo(m); },
      'sinuca:esperando': () => { el.textContent = ''; el.append(linha('Procurando outro jogador... fique nesta tela.'), btn('Cancelar', () => telaMenu())); },
      'sinuca:adversarioSaiu': () => { if (fim) return; fim = 'Seu amigo saiu da partida.'; correndo = false; emSala = false; atualizar(); telaFim(el, true, 'Seu amigo saiu: você venceu!'); },
      'sinuca:tacada': (d) => { if (modo === 'online' && !correndo) tacar(d.vx, d.vy, 1 - eu, false); },
      'sinuca:estado': (d) => { if (modo === 'online') aplicar(d); }
    };
    for (const k in eventos) socket.on(k, eventos[k]);

    telaMenu();
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      for (const k in eventos) socket.off(k, eventos[k]);
      limpezas.forEach((f) => f());
      sairSala();
    };
  }
};

// A mesa verde da Onça Pintada chama o jogo pelo nome antigo (paciencia): aponta para a sinuca
window.JOGOS.paciencia = window.JOGOS.sinuca;
// A máquina amarela chama o jogo pelo nome antigo (sudoku): aponta para o Ludo
window.JOGOS.sudoku = window.JOGOS.ludo;

// Liga a vara de pesca da cabana (cena 'pesca') ao jogo de pesca
window.addEventListener('load', () => {
  NOMES.pesca = 'Pesca';
  ALVOS.pesca.unshift({ jogo: 'pesca', ponto: [430, 505], x: 400, y: 300, l: 75, a: 130 });
});
