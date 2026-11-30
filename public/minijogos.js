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
      const vel = Math.min(5 + pontos * 0.45, 17);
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
          if (o.y > A) { pontos++; return false; }
          return true;
        });
        moedas = moedas.filter((m) => {
          if (Math.abs(m.px - px) < 26 && m.y > 330 && m.y < 410) { moedasRodada++; return false; }
          return m.y < A + 20;
        });
        if (obst.some((o) => Math.abs(o.px - px) < 30 && o.y + 70 > 346 && o.y < 404)) {
          fim = true;
          if (pontos > recorde) { recorde = pontos; localStorage.setItem('corridaRecorde', recorde); }
          moedasTotal += moedasRodada;
          moedasRodada = 0;
          localStorage.setItem('corridaMoedas', moedasTotal);
        }
      }
      moedas.forEach((m) => moeda(m.px, m.y, t * 0.15));
      obst.forEach((o) => carro(o.px, o.y, o.cor, o.esc, false));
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
        btn('Com um amigo', () => telaAmigo()));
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
      g.fillStyle = '#6b3f1d';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#0b6b3a';
      g.fillRect(B, B, W - 2 * B, H - 2 * B);
      BURACOS.forEach((bu) => { g.fillStyle = '#000'; g.beginPath(); g.arc(bu[0], bu[1], 16, 0, Math.PI * 2); g.fill(); });
      const br = bolas[0];
      if (mira && br.ativa) {
        const dx = br.x - mira.x, dy = br.y - mira.y, d = Math.hypot(dx, dy) || 1;
        const ux = dx / d, uy = dy / d, pot = Math.min(d, 140);
        g.strokeStyle = 'rgba(255,255,255,0.7)';
        g.lineWidth = 2;
        g.setLineDash([6, 6]);
        g.beginPath(); g.moveTo(br.x, br.y); g.lineTo(br.x + ux * 160, br.y + uy * 160); g.stroke();
        g.setLineDash([]);
        const ini = R + 4 + pot * 0.5;
        g.strokeStyle = '#d9b27c';
        g.lineWidth = 5;
        g.beginPath(); g.moveTo(br.x - ux * ini, br.y - uy * ini); g.lineTo(br.x - ux * (ini + 140), br.y - uy * (ini + 140)); g.stroke();
        g.lineWidth = 1;
      }
      bolas.forEach((b) => {
        if (!b.ativa) return;
        g.fillStyle = 'rgba(0,0,0,0.25)';
        g.beginPath(); g.arc(b.x + 2, b.y + 3, R, 0, Math.PI * 2); g.fill();
        g.fillStyle = b.cor;
        g.beginPath(); g.arc(b.x, b.y, R, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.55)';
        g.beginPath(); g.arc(b.x - 3, b.y - 3, 3, 0, Math.PI * 2); g.fill();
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
      'sinuca:adversarioSaiu': () => { fim = 'Seu amigo saiu da partida.'; correndo = false; emSala = false; atualizar(); },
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
