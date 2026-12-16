// Livro de roupas da Nossa Rosa: uma peça por página, o boneco cinza vestindo, cores embaixo e etiqueta de preço
(function () {
  // Cada tipo de peça: nome, lugar onde veste (slot) e preço (todos acima de 5 moedas)
  const TIPOS = {
    camiseta: { nome: 'Camiseta', slot: 'torso', preco: 7 },
    regata: { nome: 'Regata', slot: 'torso', preco: 6 },
    moletom: { nome: 'Moletom', slot: 'torso', preco: 10 },
    calca: { nome: 'Calça', slot: 'pernas', preco: 9 },
    shorts: { nome: 'Shorts', slot: 'pernas', preco: 7 },
    saia: { nome: 'Saia', slot: 'pernas', preco: 8 },
    tenis: { nome: 'Tênis', slot: 'pes', preco: 9 },
    bota: { nome: 'Bota', slot: 'pes', preco: 12 },
    sandalia: { nome: 'Sandália', slot: 'pes', preco: 7 },
    gorro: { nome: 'Gorro de lã', slot: 'cabeca', preco: 8 },
    bone: { nome: 'Boné', slot: 'cabeca', preco: 8 },
    chapeu: { nome: 'Chapéu de sol', slot: 'cabeca', preco: 10 },
    coroa: { nome: 'Coroa', slot: 'cabeca', preco: 30, cores: ['#ffd700'] },
    oculos: { nome: 'Óculos de sol', slot: 'rosto', preco: 9, cores: ['#222222'] },
    lenco: { nome: 'Lenço', slot: 'pescoco', preco: 8 },
    colar: { nome: 'Colar', slot: 'pescoco', preco: 12 },
    bolsa: { nome: 'Bolsa', slot: 'mao', preco: 14 }
  };
  const ORDEM = Object.keys(TIPOS);
  const PALETA = ['#e74c3c', '#e67e22', '#f1c40f', '#27ae60', '#1abc9c', '#2e86de', '#1c3f6e', '#8e44ad', '#ff7eb6', '#ffffff', '#7f8c8d', '#2c3e50', '#8d5b3a'];
  window.LOJA_TIPOS = TIPOS;
  window.LOJA_PALETA = PALETA;

  // Compras antigas (do livro anterior) são devolvidas em moedas
  (function migrar() {
    try {
      if (localStorage.getItem('lojaMigrado') === '1') return;
      const PRECOS = { v1: 5, v2: 5, v3: 8, v4: 12, b1: 3, b2: 6, b3: 6, b4: 4, c1: 3, c2: 3, c3: 5, c4: 15, a1: 4, a2: 6, a3: 3, a4: 8, s1: 5, s2: 6, s3: 4, s4: 7 };
      const itens = JSON.parse(localStorage.getItem('lojaItens') || '[]');
      let volta = 0;
      const novos = itens.filter((id) => {
        if (id.indexOf(':') >= 0) return true;
        volta += PRECOS[id] || 0;
        return false;
      });
      if (volta) localStorage.setItem('lojaGasto', Math.max(0, Number(localStorage.getItem('lojaGasto') || 0) - volta));
      localStorage.setItem('lojaItens', JSON.stringify(novos));
      localStorage.removeItem('lojaVestido');
      localStorage.setItem('lojaMigrado', '1');
    } catch (e) { /* sem armazenamento */ }
  })();

  // Desenha o boneco cinza vestindo as peças, num canvas à parte (mesmo desenho do personagem do jogo)
  window.bonecoPreview = function (canvas, roupa) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const fd = ctx.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.55, H * 0.85);
    fd.addColorStop(0, '#ffffff'); fd.addColorStop(1, '#f3d9e6');
    ctx.fillStyle = fd;
    ctx.fillRect(0, 0, W, H);
    const cor = '#d6d6dc';
    const claro = sombrear(cor, 0.22);
    const escuro = sombrear(cor, -0.2);
    const r = roupa || {};
    const grad = (x0, x1) => {
      const g2 = ctx.createLinearGradient(x0, 0, x1, 0);
      g2.addColorStop(0, claro); g2.addColorStop(0.55, cor); g2.addColorStop(1, escuro);
      return g2;
    };
    const tronco = () => {
      ctx.beginPath();
      ctx.moveTo(-11, -33); ctx.quadraticCurveTo(0, -38, 11, -33);
      ctx.quadraticCurveTo(10, -24, 8.5, -15); ctx.lineTo(-8.5, -15);
      ctx.quadraticCurveTo(-10, -24, -11, -33); ctx.closePath();
    };
    ctx.save();
    ctx.translate(W / 2, H - 26);
    ctx.scale(3.3, 3.3);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
    // pernas, calça, shorts e sapatos
    [-1, 1].forEach((lado) => {
      const cx = lado * 4;
      ctx.fillStyle = (r.pernas && r.pernas.f === 'calca') ? r.pernas.c : grad(cx - 4, cx + 4);
      ctx.beginPath(); ctx.moveTo(cx - 4, -17); ctx.lineTo(cx + 4, -17); ctx.lineTo(cx + 3.5, -3); ctx.lineTo(cx - 3.5, -3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = r.pes ? r.pes.c : grad(cx - 5, cx + 5);
      ctx.beginPath(); ctx.ellipse(cx, -2, 5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      if (r.pes && r.pes.f === 'bota') ctx.fillRect(cx - 3.9, -11, 7.8, 9);
      if (r.pernas && r.pernas.f === 'shorts') { ctx.fillStyle = r.pernas.c; ctx.fillRect(cx - 4.3, -17.5, 8.6, 8); }
    });
    // tronco e blusas
    ctx.fillStyle = grad(-12, 12);
    tronco(); ctx.fill();
    if (r.torso) {
      ctx.fillStyle = r.torso.c; tronco(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-8, -32, 3.5, 15);
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-8.5, -17, 17, 2);
    }
    if (r.pernas && r.pernas.f === 'calca') { ctx.fillStyle = sombrear(r.pernas.c, -0.2); ctx.fillRect(-8.7, -17.5, 17.4, 3); }
    if (r.pernas && r.pernas.f === 'saia') {
      ctx.fillStyle = r.pernas.c;
      ctx.beginPath(); ctx.moveTo(-9, -19); ctx.lineTo(9, -19); ctx.lineTo(15, -8); ctx.quadraticCurveTo(0, -5, -15, -8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(-9, -19, 18, 2.5);
    }
    // lenço e colar
    if (r.pescoco && r.pescoco.f === 'lenco') {
      ctx.fillStyle = r.pescoco.c;
      ctx.beginPath(); ctx.ellipse(0, -33, 10, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(2, -33, 4.5, 9);
    }
    if (r.pescoco && r.pescoco.f === 'colar') {
      ctx.strokeStyle = '#c9a23a'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, -35, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      ctx.fillStyle = r.pescoco.c; ctx.beginPath(); ctx.arc(0, -29, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    // braços por cima da roupa (manga curta, sem manga ou comprida)
    [-1, 1].forEach((lado) => {
      ctx.save();
      ctx.translate(lado * 11, -32);
      ctx.rotate(lado * 0.12);
      ctx.lineCap = 'round'; ctx.lineWidth = 5.5;
      ctx.strokeStyle = lado < 0 ? claro : escuro;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 14); ctx.stroke();
      if (r.torso && r.torso.f !== 'regata') {
        ctx.strokeStyle = r.torso.c; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, r.torso.f === 'moletom' ? 14 : 8); ctx.stroke();
      }
      ctx.restore();
    });
    // bolsa no ombro
    if (r.mao) {
      ctx.strokeStyle = r.mao.c; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-10, -33); ctx.lineTo(-17, -20); ctx.stroke();
      ctx.fillStyle = r.mao.c; ctx.fillRect(-23, -20, 11, 9);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-23, -20, 11, 3);
    }
    // cabeça, chapéu e óculos
    const gh = ctx.createRadialGradient(-4, -48, 2, 0, -44, 13);
    gh.addColorStop(0, claro); gh.addColorStop(0.6, cor); gh.addColorStop(1, escuro);
    ctx.fillStyle = gh;
    ctx.beginPath(); ctx.arc(0, -44, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(-4.5, -49, 3.2, 2, -0.5, 0, Math.PI * 2); ctx.fill();
    if (r.cabeca) desenharChapeu(r.cabeca, ctx);
    if (r.rosto) {
      ctx.fillStyle = 'rgba(20,20,30,0.9)';
      ctx.beginPath(); ctx.arc(-4.2, -43, 3.8, 0, Math.PI * 2); ctx.arc(4.2, -43, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-1, -44, 2, 1.2);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(-5.4, -44.2, 1, 0, Math.PI * 2); ctx.arc(3, -44.2, 1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };

  // O livro: uma peça por página
  window.JOGOS.loja = function (el) {
    document.getElementById('jtitulo').textContent = 'Nossa Rosa';
    const lerNum = (k) => Number(localStorage.getItem(k) || 0);
    const saldo = () => lerNum('corridaMoedas') + lerNum('pescaMoedas') + lerNum('lanchoneteMoedas') + lerNum('bolaMoedas') - lerNum('lojaGasto');
    let comprados = [];
    try { comprados = JSON.parse(localStorage.getItem('lojaItens') || '[]'); } catch (e) { comprados = []; }
    let pag = 0, aviso = '';
    const corEscolhida = {};

    const livro = document.createElement('div');
    livro.style.cssText = 'max-width:400px;margin:0 auto;background:#c2185b;border-radius:14px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,.5)';
    const moedasEl = document.createElement('div');
    moedasEl.style.cssText = 'color:#fff;font-weight:bold;text-align:right;margin-bottom:8px;font-size:15px';
    const folha = document.createElement('div');
    folha.style.cssText = 'background:#fff8f0;color:#3b2a2a;border-radius:8px;padding:12px;transition:opacity .15s, transform .15s';
    const rodape = document.createElement('div');
    rodape.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-top:10px;color:#fff;font-weight:bold;font-size:14px';
    function botao(texto, f) {
      const b = document.createElement('button');
      b.textContent = texto;
      b.style.cssText = 'padding:9px 14px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:#f1c40f';
      b.onclick = f;
      return b;
    }

    function comprar(forma, cor) {
      const T = TIPOS[forma];
      const id = forma + ':' + cor;
      if (comprados.includes(id) || saldo() < T.preco) return;
      localStorage.setItem('lojaGasto', lerNum('lojaGasto') + T.preco);
      comprados.push(id);
      localStorage.setItem('lojaItens', JSON.stringify(comprados));
      aviso = 'Você comprou: ' + T.nome + '! Veja no armário.';
      desenhar();
    }

    function desenhar() {
      const forma = ORDEM[pag];
      const T = TIPOS[forma];
      const cores = T.cores || PALETA;
      if (!corEscolhida[forma]) corEscolhida[forma] = cores[0];
      const cor = corEscolhida[forma];
      const tem = comprados.includes(forma + ':' + cor);
      const falta = T.preco - saldo();
      moedasEl.textContent = 'Suas moedas: 🪙 ' + saldo();
      folha.textContent = '';

      const tit = document.createElement('div');
      tit.textContent = T.nome;
      tit.style.cssText = 'font-size:22px;font-weight:bold;color:#c2185b;text-align:center;margin-bottom:8px;font-family:Georgia,serif';

      const linha = document.createElement('div');
      linha.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px';
      const cv = document.createElement('canvas');
      cv.width = 220;
      cv.height = 270;
      cv.style.cssText = 'flex:0 1 220px;min-width:0;max-width:62%;border-radius:10px';
      window.bonecoPreview(cv, { [T.slot]: { f: forma, c: cor } });

      // etiqueta de preço: toque para comprar
      const tag = document.createElement('button');
      tag.disabled = tem || falta > 0;
      tag.style.cssText = 'position:relative;flex:0 0 auto;width:100px;padding:14px 6px 14px 24px;border:0;color:#3b2a2a;font-weight:bold;font-size:15px;line-height:1.35;text-align:center;cursor:' + (tag.disabled ? 'default' : 'pointer') + ';background:' + (tem ? '#7dff9a' : falta > 0 ? '#dddddd' : '#ffd34d') + ';clip-path:polygon(20% 0, 100% 0, 100% 100%, 20% 100%, 0 50%)';
      const furo = document.createElement('span');
      furo.style.cssText = 'position:absolute;left:9px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:#fff8f0';
      const l1 = document.createElement('div');
      l1.textContent = tem ? 'Comprado ✓' : falta > 0 ? 'Faltam ' + falta : 'Comprar';
      const l2 = document.createElement('div');
      l2.textContent = '🪙 ' + T.preco;
      l2.style.fontSize = '18px';
      tag.append(furo, l1, l2);
      tag.onclick = () => comprar(forma, cor);
      linha.append(cv, tag);

      // cores: toque numa cor para ver no boneco
      const cs = document.createElement('div');
      cs.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px';
      cores.forEach((c) => {
        const b = document.createElement('button');
        b.style.cssText = 'width:32px;height:32px;border-radius:50%;cursor:pointer;padding:0;background:' + c + ';border:' + (c === cor ? '4px solid #c2185b' : '3px solid #cccccc');
        b.onclick = () => { corEscolhida[forma] = c; aviso = ''; desenhar(); };
        cs.appendChild(b);
      });

      const msg = document.createElement('div');
      msg.textContent = aviso || 'Toque numa cor para ver no boneco e na etiqueta para comprar.';
      msg.style.cssText = 'margin-top:10px;text-align:center;font-size:13px;font-weight:bold;color:' + (aviso ? '#1e8a3c' : '#8a6d6d');
      folha.append(tit, linha, cs, msg);

      anterior.disabled = pag === 0;
      proxima.disabled = pag === ORDEM.length - 1;
      anterior.style.opacity = pag === 0 ? '0.4' : '1';
      proxima.style.opacity = pag === ORDEM.length - 1 ? '0.4' : '1';
      indicador.textContent = 'Peça ' + (pag + 1) + ' de ' + ORDEM.length;
    }

    function virar(d) {
      const nova = pag + d;
      if (nova < 0 || nova >= ORDEM.length) return;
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
  };
})();
