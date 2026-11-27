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
    const c = document.createElement('canvas');
    c.width = 300;
    c.height = 420;
    c.style.cssText = 'display:block;margin:0 auto;border-radius:8px;max-width:88vw;max-height:62vh';
    const x = c.getContext('2d');
    let pista = 1, carros = [], pontos = 0, fim = false, t = 0, tempo;
    function btn(texto, f) {
      const b = document.createElement('button');
      b.textContent = texto;
      b.style.cssText = 'font-size:26px;padding:10px 34px;border:0;border-radius:8px;cursor:pointer';
      b.onclick = f;
      return b;
    }
    const esq = btn('◀', () => { pista = Math.max(0, pista - 1); });
    const dir = btn('▶', () => { pista = Math.min(2, pista + 1); });
    const bar = document.createElement('div');
    bar.style.cssText = 'margin-top:10px;display:flex;gap:12px;justify-content:center';
    function car(cx, y, cor) {
      x.fillStyle = cor;
      x.fillRect(cx - 20, y, 40, 70);
      x.fillStyle = '#9ad7f5';
      x.fillRect(cx - 14, y + 14, 28, 16);
    }
    function quadro() {
      x.fillStyle = '#444';
      x.fillRect(0, 0, 300, 420);
      x.strokeStyle = '#fff';
      x.lineWidth = 3;
      x.setLineDash([20, 20]);
      x.lineDashOffset = -t * 6;
      [100, 200].forEach((px) => { x.beginPath(); x.moveTo(px, 0); x.lineTo(px, 420); x.stroke(); });
      x.setLineDash([]);
      if (!fim) {
        t++;
        if (t % 45 === 0) carros.push({ p: Math.floor(Math.random() * 3), y: -70, cor: ['#e67e22', '#27ae60', '#8e44ad'][Math.floor(Math.random() * 3)] });
        const vel = 5 + pontos / 10;
        carros.forEach((k) => { k.y += vel; });
        carros = carros.filter((k) => { if (k.y > 420) { pontos++; return false; } return true; });
        if (carros.some((k) => k.p === pista && k.y + 70 > 340 && k.y < 410)) fim = true;
      }
      carros.forEach((k) => car(50 + k.p * 100, k.y, k.cor));
      car(50 + pista * 100, 340, '#e74c3c');
      x.fillStyle = '#fff';
      x.font = 'bold 18px Arial';
      x.textAlign = 'left';
      x.fillText('Pontos: ' + pontos, 10, 24);
      if (fim) {
        x.textAlign = 'center';
        x.font = 'bold 24px Arial';
        x.fillText('Bateu! Toque aqui', 150, 200);
        x.fillText('para jogar de novo', 150, 232);
      }
      tempo = requestAnimationFrame(quadro);
    }
    c.onclick = () => { if (fim) { carros = []; pontos = 0; fim = false; t = 0; pista = 1; } };
    const tecla = (e) => {
      if (e.key === 'ArrowLeft') esq.onclick();
      if (e.key === 'ArrowRight') dir.onclick();
    };
    document.addEventListener('keydown', tecla);
    bar.append(esq, dir);
    el.append(c, bar);
    quadro();
    return () => {
      cancelAnimationFrame(tempo);
      document.removeEventListener('keydown', tecla);
    };
  },

  paciencia(el) {
    el.textContent = 'A Paciência chega na próxima etapa!';
    el.style.cssText = 'text-align:center;padding:30px';
    return () => {};
  }
};
