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
  // (o Sudoku antigo foi removido: a máquina amarela agora é o Ludo)
  //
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

  loja(el) {
    document.getElementById('jtitulo').textContent = 'Nossa Rosa';
    const FORMAS = {
      vestido: `<path d='M24 8 L36 8 L38 22 L48 52 L12 52 L22 22 Z' fill='{c}'/><rect x='24' y='8' width='12' height='4' fill='rgba(0,0,0,.15)'/>`,
      vestidoBol: `<path d='M24 8 L36 8 L38 22 L48 52 L12 52 L22 22 Z' fill='{c}'/><circle cx='24' cy='34' r='3' fill='#fff'/><circle cx='36' cy='30' r='3' fill='#fff'/><circle cx='30' cy='44' r='3' fill='#fff'/><circle cx='20' cy='46' r='2.5' fill='#fff'/><circle cx='41' cy='46' r='2.5' fill='#fff'/>`,
      camiseta: `<path d='M18 10 L26 8 Q30 14 34 8 L42 10 L52 22 L44 28 L40 24 L40 50 L20 50 L20 24 L16 28 L8 22 Z' fill='{c}'/>`,
      calca: `<path d='M18 8 L42 8 L44 52 L33 52 L30 24 L27 52 L16 52 Z' fill='{c}'/><rect x='18' y='8' width='24' height='4' fill='rgba(0,0,0,.2)'/>`,
      saia: `<path d='M20 12 L40 12 L50 48 L10 48 Z' fill='{c}'/><path d='M20 12 L40 12 L41 18 L19 18 Z' fill='rgba(0,0,0,.2)'/>`,
      gorro: `<path d='M12 40 Q12 12 30 12 Q48 12 48 40 Z' fill='{c}'/><rect x='10' y='38' width='40' height='8' rx='3' fill='rgba(255,255,255,.55)'/><circle cx='30' cy='9' r='5' fill='#fff'/>`,
      bone: `<path d='M12 36 Q14 16 32 16 Q46 16 48 36 Z' fill='{c}'/><path d='M40 36 L56 40 Q56 46 40 42 Z' fill='rgba(0,0,0,.3)'/>`,
      chapeu: `<ellipse cx='30' cy='38' rx='26' ry='8' fill='{c}'/><path d='M16 38 Q16 14 30 14 Q44 14 44 38 Z' fill='{c}'/><rect x='16' y='31' width='28' height='5' fill='rgba(255,255,255,.65)'/>`,
      coroa: `<path d='M10 42 L10 18 L20 30 L30 12 L40 30 L50 18 L50 42 Z' fill='{c}'/><circle cx='30' cy='14' r='3' fill='#e74c3c'/><circle cx='12' cy='20' r='2' fill='#e74c3c'/><circle cx='48' cy='20' r='2' fill='#e74c3c'/>`,
      oculos: `<circle cx='19' cy='30' r='11' fill='{c}'/><circle cx='41' cy='30' r='11' fill='{c}'/><rect x='28' y='28' width='4' height='3' fill='{c}'/><circle cx='15' cy='26' r='3' fill='rgba(255,255,255,.35)'/><circle cx='37' cy='26' r='3' fill='rgba(255,255,255,.35)'/>`,
      bolsa: `<path d='M20 26 Q20 8 30 8 Q40 8 40 26' fill='none' stroke='{c}' stroke-width='4'/><rect x='12' y='24' width='36' height='28' rx='5' fill='{c}'/><rect x='12' y='24' width='36' height='8' rx='4' fill='rgba(0,0,0,.18)'/>`,
      lenco: `<path d='M10 18 Q30 36 50 18 L50 30 Q30 48 10 30 Z' fill='{c}'/><path d='M26 36 L21 54 L33 48 Z' fill='{c}'/>`,
      colar: `<path d='M12 10 Q30 54 48 10' fill='none' stroke='#c9a23a' stroke-width='3'/><circle cx='30' cy='40' r='7' fill='{c}'/><circle cx='28' cy='38' r='2' fill='rgba(255,255,255,.6)'/>`,
      tenis: `<path d='M8 40 L8 26 L22 24 L30 34 L50 36 Q55 40 52 45 L8 45 Z' fill='{c}'/><rect x='8' y='45' width='46' height='6' rx='3' fill='#fff' stroke='#ccc'/>`,
      bota: `<path d='M16 8 L34 8 L34 34 L52 40 L52 50 L16 50 Z' fill='{c}'/><rect x='16' y='8' width='18' height='9' fill='rgba(255,255,255,.75)'/>`,
      sandalia: `<path d='M8 44 L52 44 L50 50 L10 50 Z' fill='{c}'/><path d='M20 44 L30 28 L40 44' fill='none' stroke='{c}' stroke-width='4'/>`,
      salto: `<path d='M8 22 L22 28 L48 44 L48 50 L38 50 L36 46 L16 34 L12 50 L8 50 Z' fill='{c}'/>`
    };
    const PAGINAS = [
      { t: 'Vestidos', itens: [
        { id: 'v1', n: 'Vestido rosa', p: 5, f: 'vestido', c: '#ff7eb6' },
        { id: 'v2', n: 'Vestido azul', p: 5, f: 'vestido', c: '#5aa9f0' },
        { id: 'v3', n: 'Vestido de bolinhas', p: 8, f: 'vestidoBol', c: '#e74c3c' },
        { id: 'v4', n: 'Vestido de festa', p: 12, f: 'vestido', c: '#8e44ad' }
      ] },
      { t: 'Blusas e calças', itens: [
        { id: 'b1', n: 'Camiseta', p: 3, f: 'camiseta', c: '#f1c40f' },
        { id: 'b2', n: 'Moletom', p: 6, f: 'camiseta', c: '#27ae60' },
        { id: 'b3', n: 'Calça jeans', p: 6, f: 'calca', c: '#2e6fb5' },
        { id: 'b4', n: 'Saia xadrez', p: 4, f: 'saia', c: '#c0392b' }
      ] },
      { t: 'Chapéus e gorros', itens: [
        { id: 'c1', n: 'Gorro de lã', p: 3, f: 'gorro', c: '#e74c3c' },
        { id: 'c2', n: 'Boné', p: 3, f: 'bone', c: '#2e86de' },
        { id: 'c3', n: 'Chapéu de sol', p: 5, f: 'chapeu', c: '#f5d76e' },
        { id: 'c4', n: 'Coroa', p: 15, f: 'coroa', c: '#ffd700' }
      ] },
      { t: 'Acessórios', itens: [
        { id: 'a1', n: 'Óculos de sol', p: 4, f: 'oculos', c: '#222' },
        { id: 'a2', n: 'Bolsa', p: 6, f: 'bolsa', c: '#ff7eb6' },
        { id: 'a3', n: 'Lenço', p: 3, f: 'lenco', c: '#e67e22' },
        { id: 'a4', n: 'Colar', p: 8, f: 'colar', c: '#9b59b6' }
      ] },
      { t: 'Sapatos', itens: [
        { id: 's1', n: 'Tênis', p: 5, f: 'tenis', c: '#ff5e7e' },
        { id: 's2', n: 'Bota de neve', p: 6, f: 'bota', c: '#8d5b3a' },
        { id: 's3', n: 'Sandália', p: 4, f: 'sandalia', c: '#f1c40f' },
        { id: 's4', n: 'Sapato de salto', p: 7, f: 'salto', c: '#c2185b' }
      ] }
    ];

    window.LOJA_DADOS = { FORMAS, PAGINAS };
    // Moedas ganhas na Corrida e na Pesca, menos o que já foi gasto aqui
    const lerNum = (k) => Number(localStorage.getItem(k) || 0);
    const saldo = () => lerNum('corridaMoedas') + lerNum('pescaMoedas') + lerNum('lanchoneteMoedas') - lerNum('lojaGasto');
    let comprados = [];
    try { comprados = JSON.parse(localStorage.getItem('lojaItens') || '[]'); } catch (e) { comprados = []; }
    let pag = 0, aviso = '';

    const livro = document.createElement('div');
    livro.style.cssText = 'max-width:380px;margin:0 auto;background:#c2185b;border-radius:14px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,.5)';
    const moedasEl = document.createElement('div');
    moedasEl.style.cssText = 'color:#fff;font-weight:bold;text-align:right;margin-bottom:8px;font-size:15px';
    const folha = document.createElement('div');
    folha.style.cssText = 'background:#fff8f0;color:#3b2a2a;border-radius:8px;padding:12px;min-height:400px;transition:opacity .15s, transform .15s';
    const rodape = document.createElement('div');
    rodape.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-top:10px;color:#fff;font-weight:bold;font-size:14px';
    function botao(texto, f) {
      const b = document.createElement('button');
      b.textContent = texto;
      b.style.cssText = 'padding:9px 14px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:#f1c40f';
      b.onclick = f;
      return b;
    }

    function comprar(it) {
      if (comprados.includes(it.id) || saldo() < it.p) return;
      localStorage.setItem('lojaGasto', lerNum('lojaGasto') + it.p);
      comprados.push(it.id);
      localStorage.setItem('lojaItens', JSON.stringify(comprados));
      aviso = 'Você comprou: ' + it.n + '!';
      desenhar();
    }

    function desenhar() {
      const P = PAGINAS[pag];
      moedasEl.textContent = 'Suas moedas: 🪙 ' + saldo();
      folha.textContent = '';
      const tit = document.createElement('div');
      tit.textContent = P.t;
      tit.style.cssText = 'font-size:22px;font-weight:bold;color:#c2185b;text-align:center;margin-bottom:10px;font-family:Georgia,serif';
      const grade = document.createElement('div');
      grade.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
      P.itens.forEach((it) => {
        const card = document.createElement('div');
        card.style.cssText = 'background:#fff;border:2px solid #f3c6d9;border-radius:10px;padding:8px;text-align:center';
        const ic = document.createElement('div');
        ic.innerHTML = `<svg width='70' height='70' viewBox='0 0 60 60'>${FORMAS[it.f].split('{c}').join(it.c)}</svg>`;
        const nome = document.createElement('div');
        nome.textContent = it.n;
        nome.style.cssText = 'font-size:14px;font-weight:bold;margin:4px 0 2px;min-height:34px';
        const preco = document.createElement('div');
        preco.textContent = '🪙 ' + it.p;
        preco.style.cssText = 'font-size:14px;margin-bottom:6px';
        const tem = comprados.includes(it.id);
        const falta = it.p - saldo();
        const b = document.createElement('button');
        b.textContent = tem ? 'Comprado ✓' : falta > 0 ? 'Faltam ' + falta : 'Comprar';
        b.disabled = tem || falta > 0;
        b.style.cssText = 'padding:7px 12px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:' + (tem ? '#7dff9a' : falta > 0 ? '#ddd' : '#f1c40f');
        b.onclick = () => comprar(it);
        card.append(ic, nome, preco, b);
        grade.appendChild(card);
      });
      const msg = document.createElement('div');
      msg.textContent = aviso || 'Ganhe moedas na Corrida e na Pesca!';
      msg.style.cssText = 'margin-top:10px;text-align:center;font-size:13px;color:' + (aviso ? '#1e8a3c' : '#8a6d6d') + ';font-weight:bold';
      folha.append(tit, grade, msg);
      anterior.disabled = pag === 0;
      proxima.disabled = pag === PAGINAS.length - 1;
      anterior.style.opacity = pag === 0 ? '0.4' : '1';
      proxima.style.opacity = pag === PAGINAS.length - 1 ? '0.4' : '1';
      indicador.textContent = 'Página ' + (pag + 1) + ' de ' + PAGINAS.length;
    }

    // Virar a página com uma pequena animação
    function virar(d) {
      const nova = pag + d;
      if (nova < 0 || nova >= PAGINAS.length) return;
      folha.style.opacity = '0';
      folha.style.transform = 'translateX(' + (d * -30) + 'px)';
      setTimeout(() => {
        pag = nova;
        aviso = '';
        desenhar();
        folha.style.transition = 'none';
        folha.style.transform = 'translateX(' + (d * 30) + 'px)';
        requestAnimationFrame(() => {
          folha.style.transition = 'opacity .15s, transform .15s';
          folha.style.opacity = '1';
          folha.style.transform = 'none';
        });
      }, 150);
    }
    const anterior = botao('◀ Anterior', () => virar(-1));
    const proxima = botao('Próxima ▶', () => virar(1));
    const indicador = document.createElement('div');
    rodape.append(anterior, indicador, proxima);
    livro.append(moedasEl, folha, rodape);
    el.append(livro);
    desenhar();
    return () => {};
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
      telaFim(el, false, 'Acabaram seus 3 corações. ' + (bateu ? 'Novo recorde: ' + pontos + ' pontos!' : 'Você fez ' + pontos + ' pontos.'), () => c.onclick());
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
    let raf = 0;
    const vis = [[], []];
    const fila = [[], []];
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
    function jogarDado(valor, depois) {
      fase = 'dado';
      atualizar();
      animarDado(valor, () => resolverDado(valor, depois));
    }
    function resolverDado(valor, depois) {
      dado = valor;
      if (movimentos().length) { fase = 'mover'; avisoEl.textContent = ''; }
      else { avisoEl.textContent = nomes[vez] + ' tirou ' + dado + ' e não pôde mover.'; passar(); }
      if (depois) depois();
      atualizar();
    }
    function mover(k) {
      const j = vez, p = fichas[j][k], np = p < 0 ? 0 : p + dado;
      const caminho = [];
      if (p < 0) caminho.push(posP(j, k, 0));
      else for (let q = p + 1; q <= np; q++) caminho.push(posP(j, k, q));
      fila[j][k] = caminho;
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
        jogarDado(1 + Math.floor(Math.random() * 6), () => {
        if (fase === 'mover') timer = setTimeout(() => { if (vivo) mover(escolherCPU()); }, 800);
        });
      }, 800);
    }

    // ---------- Desenho ----------
    function posP(j, k, p) {
      if (p < 0) { const o = j ? 9 : 0; return [o + 2 + (k % 2) * 2, o + 2 + Math.floor(k / 2) * 2]; }
      if (p <= 50) { const t = TRILHA[(INI[j] + p) % 52]; return [t[0] + 0.5, t[1] + 0.5]; }
      if (p < 56) { const t = COLUNA[j][p - 51]; return [t[0] + 0.5, t[1] + 0.5]; }
      return [j ? 8.2 : 6.5, 7 + k * 0.35];
    }
    function pos(j, k) {
      const p = fichas[j][k];
      if (p < 0) { const o = j ? 9 : 0; return [o + 2 + (k % 2) * 2, o + 2 + Math.floor(k / 2) * 2]; }
      if (p <= 50) { const t = TRILHA[(INI[j] + p) % 52]; return [t[0] + 0.5, t[1] + 0.5]; }
      if (p < 56) { const t = COLUNA[j][p - 51]; return [t[0] + 0.5, t[1] + 0.5]; }
      return [j ? 8.2 : 6.5, 7 + k * 0.35];
    }
    function desenhar() {
      const fundoTab = g.createLinearGradient(0, 0, T, T);
      fundoTab.addColorStop(0, '#fff8e7'); fundoTab.addColorStop(1, '#f1e3c4');
      g.fillStyle = fundoTab;
      g.fillRect(0, 0, T, T);
      g.strokeStyle = '#8a5a2b'; g.lineWidth = 6; g.strokeRect(3, 3, T - 6, T - 6);
      const base = (c, r, cor) => {
        g.fillStyle = cor; g.fillRect(c * S, r * S, 6 * S, 6 * S);
        const gb = g.createLinearGradient(c * S, r * S, (c + 6) * S, (r + 6) * S);
        gb.addColorStop(0, 'rgba(255,255,255,0.25)'); gb.addColorStop(1, 'rgba(0,0,0,0.3)');
        g.fillStyle = gb; g.fillRect(c * S, r * S, 6 * S, 6 * S);
        g.fillStyle = '#fff'; g.fillRect((c + 1) * S, (r + 1) * S, 4 * S, 4 * S);
        g.fillStyle = 'rgba(0,0,0,0.08)';
        [[2, 2], [4, 2], [2, 4], [4, 4]].forEach((q) => { g.beginPath(); g.arc((c + q[0]) * S, (r + q[1]) * S, 10, 0, Math.PI * 2); g.fill(); });
      };
      base(0, 0, COR[0]); base(9, 0, '#27ae60'); base(0, 9, '#f1c40f'); base(9, 9, COR[1]);
      if (!fim) {
        const bv = vez === 0 ? [0, 0] : [9, 9];
        g.strokeStyle = '#ffe600';
        g.lineWidth = 3 + Math.sin(Date.now() / 200) * 1.5;
        g.strokeRect(bv[0] * S + 1.5, bv[1] * S + 1.5, 6 * S - 3, 6 * S - 3);
      }
      const cel = (c, r, cor) => {
        g.fillStyle = cor; g.fillRect(c * S, r * S, S, S);
        g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(c * S + 1, r * S + 1, S - 2, 5);
        g.fillStyle = 'rgba(0,0,0,0.1)'; g.fillRect(c * S + 1, r * S + S - 5, S - 2, 4);
        g.strokeStyle = '#888'; g.lineWidth = 1; g.strokeRect(c * S + 0.5, r * S + 0.5, S - 1, S - 1);
      };
      TRILHA.forEach((t) => cel(t[0], t[1], '#fff'));
      COLUNA[0].forEach((t) => cel(t[0], t[1], COR[0]));
      COLUNA[1].forEach((t) => cel(t[0], t[1], COR[1]));
      seg(7, 1, 0, 1, 5).forEach((t) => cel(t[0], t[1], '#27ae60'));
      seg(7, 13, 0, -1, 5).forEach((t) => cel(t[0], t[1], '#f1c40f'));
      cel(TRILHA[0][0], TRILHA[0][1], COR[0]);
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '11px Arial'; g.textAlign = 'center';
      COLUNA[0].forEach((t) => g.fillText('▶', (t[0] + 0.5) * S, (t[1] + 0.5) * S + 4));
      COLUNA[1].forEach((t) => g.fillText('◀', (t[0] + 0.5) * S, (t[1] + 0.5) * S + 4));
      seg(7, 1, 0, 1, 5).forEach((t) => g.fillText('▼', (t[0] + 0.5) * S, (t[1] + 0.5) * S + 4));
      seg(7, 13, 0, -1, 5).forEach((t) => g.fillText('▲', (t[0] + 0.5) * S, (t[1] + 0.5) * S + 4));
      cel(TRILHA[26][0], TRILHA[26][1], COR[1]);
      g.fillStyle = '#e0a800'; g.font = '14px Arial'; g.textAlign = 'center';
      SEGURAS.forEach((i) => g.fillText('★', (TRILHA[i][0] + 0.5) * S, (TRILHA[i][1] + 0.5) * S + 4.5));
      const tri = (pts, cor) => {
        g.fillStyle = cor; g.beginPath(); g.moveTo(pts[0][0] * S, pts[0][1] * S);
        pts.slice(1).forEach((p) => g.lineTo(p[0] * S, p[1] * S));
        g.closePath(); g.fill();
      };
      tri([[6, 6], [6, 9], [7.5, 7.5]], COR[0]); tri([[6, 6], [9, 6], [7.5, 7.5]], '#27ae60');
      tri([[9, 6], [9, 9], [7.5, 7.5]], COR[1]); tri([[6, 9], [9, 9], [7.5, 7.5]], '#f1c40f');
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(7.5 * S, 7.5 * S, 13, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e0a800'; g.font = '20px Arial'; g.textAlign = 'center'; g.fillText('★', 7.5 * S, 7.5 * S + 7);
      const usados = {};
      [0, 1].forEach((j) => [0, 1, 2, 3].forEach((k) => {
        const alvoP = pos(j, k);
        const vp = vis[j][k] || (vis[j][k] = alvoP.slice());
        const q = fila[j][k];
        if (q && q.length) {
          const ddx = q[0][0] - vp[0], ddy = q[0][1] - vp[1], dd = Math.hypot(ddx, ddy);
          if (dd < 0.06) { vp[0] = q[0][0]; vp[1] = q[0][1]; q.shift(); }
          else { vp[0] += (ddx / dd) * Math.min(dd, 0.12); vp[1] += (ddy / dd) * Math.min(dd, 0.12); }
        } else {
          vp[0] += (alvoP[0] - vp[0]) * 0.22;
          vp[1] += (alvoP[1] - vp[1]) * 0.22;
        }
        const pulo = (q && q.length) ? Math.abs(Math.sin(Date.now() / 55)) * 5 : 0;
        // (movimento feito acima)
        const cx = vp[0], cy = vp[1];
        const chave = alvoP[0] + ',' + alvoP[1], n = usados[chave] || 0;
        usados[chave] = n + 1;
        const x = cx * S + n * 4, y = cy * S - n * 4 - pulo;
        if (fase === 'mover' && vez === eu && j === vez && movivel(j, k)) {
          g.strokeStyle = '#ffe600'; g.lineWidth = 3;
          g.beginPath(); g.arc(x, y, 11 + Math.sin(Date.now() / 120) * 2.5, 0, Math.PI * 2); g.stroke();
        }
        const salto = (fase === 'mover' && vez === eu && j === vez && movivel(j, k)) ? Math.abs(Math.sin(Date.now() / 160)) * 5 : 0;
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(x, y + 8, 8, 3, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = COR[j];
        g.beginPath(); g.moveTo(x - 8, y + 7 - salto); g.quadraticCurveTo(x, y - 4 - salto, x + 8, y + 7 - salto); g.closePath(); g.fill();
        g.beginPath(); g.arc(x, y - 4 - salto, 6, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x - 2, y - 6 - salto, 2, 0, Math.PI * 2); g.fill();
      }));
    }
    function atualizar() {
      if (!info) return;
      const f = (j) => fichas[j].filter((p) => p === 56).length;
      let s;
      if (fim) s = fim;
      else if (fase === 'dado') s = 'Rolando o dado...';
      else if (vez === eu) s = fase === 'rolar' ? 'Sua vez: toque em Rolar dado' : 'Toque numa peça que está brilhando';
      else s = (modo === 'cpu' ? 'Vez do computador' : 'Vez de ' + nomes[vez]) + '...';
      info.textContent = nomes[0] + ' ' + f(0) + '/4 x ' + f(1) + '/4 ' + nomes[1] + ' — ' + s;
      if (fase !== 'dado') desenharDado(dado, 0);
      botao.disabled = !(vez === eu && fase === 'rolar' && !fim);
      desenhar();
    }

    // ---------- Controles ----------
    function desenharDado(n, giro) {
      const P = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
      const bolinhas = (P[n] || []).map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#222"/>').join('');
      dadoEl.innerHTML = '<svg width="58" height="58" viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fff" stroke="#bbb" stroke-width="4"/>' + bolinhas + '</svg>';
      dadoEl.style.transform = giro ? 'rotate(' + giro + 'deg) scale(1.15)' : 'none';
    }
    function animarDado(valor, depois) {
      let n = 0;
      const iv = setInterval(() => {
        if (!vivo) { clearInterval(iv); return; }
        n++;
        desenharDado(1 + Math.floor(Math.random() * 6), (n % 2 ? 1 : -1) * (20 + Math.random() * 40));
        if (n >= 9) { clearInterval(iv); dado = valor; desenharDado(valor, 0); depois(); }
      }, 75);
    }
    function laco() {
      if (!vivo) return;
      desenhar();
      raf = requestAnimationFrame(laco);
    }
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
      vis[0].length = 0; vis[1].length = 0; fila[0].length = 0; fila[1].length = 0;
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
      dadoEl.style.cssText = 'width:58px;height:58px;margin-right:14px;display:inline-block;transition:transform 0.07s';
      botao = btn('Rolar dado', rolar);
      const barra = document.createElement('div');
      barra.style.cssText = 'margin-top:10px;display:flex;align-items:center;justify-content:center';
      barra.append(dadoEl, botao);
      avisoEl = document.createElement('div');
      avisoEl.style.cssText = 'margin-top:6px;font-size:14px;opacity:0.85;min-height:20px';
      el.append(info, canvas, barra, avisoEl);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(laco);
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
    let correndo = false, caiuBranca = false, encacapadas = 0, atirador = 0, pretaCaiu = false;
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
      for (let k = 0; k < 5; k++) {
        for (let i = 0; i <= k; i++) {
          const posi = n - 1, idx = posi > 4 ? posi - 1 : posi;
          const nb = posi === 4 ? 15 : idx % 2 === 0 ? 1 + idx / 2 : 8 + (idx - 1) / 2;
          const corb = posi === 4 ? '#111111' : idx % 2 === 0 ? '#f4d03f' : '#2ecc71';
          bolas.push({ n: nb, x: W / 2 + (i - k / 2) * d, y: 190 - k * d * 0.866, vx: 0, vy: 0, ativa: true, cor: corb });
          n++;
        }
      }
      placar = [0, 0]; vez = 0; fim = null; correndo = false;
    }
    function cair(b) {
      b.ativa = false; b.vx = 0; b.vy = 0;
      if (b.n === 0) caiuBranca = true;
      else if (b.n === 15) pretaCaiu = true;
      else { const dono = b.n <= 7 ? 0 : 1; placar[dono]++; if (dono === atirador) encacapadas++; }
    }
    function passo() {
      for (let s = 0; s < 6; s++) {
        bolas.forEach((b) => {
          if (!b.ativa) return;
          b.x += b.vx / 6;
          b.y += b.vy / 6;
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
      atirador = quem; correndo = true; caiuBranca = false; encacapadas = 0; pretaCaiu = false;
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
      // Bola preta: quem derruba depois de limpar as suas bolas ganha; antes disso, perde
      let vencedor = -1;
      if (pretaCaiu) vencedor = (placar[atirador] === 7 && !caiuBranca) ? atirador : 1 - atirador;
      const restam = vencedor >= 0 ? 0 : 1;
      if (restam === 0) {
        fim = nomes[vencedor] + ' venceu!';
        telaFim(el, vencedor === eu, fim);
        telaFim(el, placar[0] === placar[1] ? null : placar[eu] > placar[1 - eu], fim);
      } else if (caiuBranca || encacapadas === 0) vez = 1 - atirador;
      else vez = atirador;
      if (modo === 'online' && atirador === eu) {
        socket.emit('sinuca:estado', { bolas: bolas.map((b) => [b.n, b.x, b.y, b.ativa]), placar, vez, fim, vencedor });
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
      if (fim) telaFim(el, d.vencedor === undefined || d.vencedor < 0 ? null : d.vencedor === eu, fim);
      if (fim) telaFim(el, placar[0] === placar[1] ? null : placar[eu] > placar[1 - eu], fim);
      atualizar();
    }

    // ---------- Computador ----------
    function dono(b) { return b.n === 15 ? -1 : (b.n <= 7 ? 0 : 1); }
    function meusAlvos(j) {
      const m = bolas.filter((b) => b.ativa && b.n > 0 && dono(b) === j);
      return m.length ? m : bolas.filter((b) => b.ativa && b.n === 15);
    }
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
      const alvos = meusAlvos(1);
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
        pot = Math.min(24, 9 + melhor[2] / 30);
      } else {
        const a = alvos[Math.floor(Math.random() * alvos.length)];
        ang = Math.atan2(a.y - br.y, a.x - br.x);
        pot = 14;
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
      else if (vez === eu) s = 'Sua vez (' + (eu === 0 ? 'amarelas' : 'verdes') + '): arraste para trás da bola branca e solte';
      else s = modo === 'cpu' ? 'Vez do computador...' : 'Vez de ' + nomes[vez] + '...';
      info.textContent = '';
      const linhaPlacar = document.createElement('div');
      linhaPlacar.textContent = nomes[0] + ' 🟡 ' + placar[0] + '/7 x ' + placar[1] + '/7 🟢 ' + nomes[1];
      linhaPlacar.style.cssText = 'font-size:20px';
      const linhaVez = document.createElement('div');
      linhaVez.textContent = s;
      linhaVez.style.cssText = 'font-size:14px;opacity:0.9;margin-top:3px';
      info.append(linhaPlacar, linhaVez);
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
          g.fillStyle = '#111'; g.font = 'bold 7px Arial'; g.textAlign = 'center'; g.fillText(b.n === 15 ? 8 : b.n > 7 ? b.n - 7 : b.n, b.x, b.y + 2.5);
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
        const pot = (Math.min(d, 140) / 140) * 26;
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
  NOMES.loja = 'Nossa Rosa';
  ALVOS.rosa.unshift({ jogo: 'loja', ponto: [455, 690], x: 260, y: 460, l: 405, a: 195 });
  ALVOS.pesca.unshift({ jogo: 'pesca', ponto: [430, 505], x: 400, y: 300, l: 75, a: 130 });
});
