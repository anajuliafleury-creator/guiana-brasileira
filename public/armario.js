// Armário da Nossa Rosa: mostra as roupas compradas e deixa vestir o personagem
window.JOGOS.armario = function (el) {
  if (!window.LOJA_DADOS) window.JOGOS.loja(document.createElement('div'));
  document.getElementById('jtitulo').textContent = 'Meu armário';
  const { FORMAS, PAGINAS } = window.LOJA_DADOS;
  const SLOT = { vestido: 'vestido', vestidoBol: 'vestido', camiseta: 'torso', calca: 'pernas', saia: 'pernas', gorro: 'cabeca', bone: 'cabeca', chapeu: 'cabeca', coroa: 'cabeca', oculos: 'rosto', lenco: 'pescoco', colar: 'pescoco', tenis: 'pes', bota: 'pes', sandalia: 'pes', salto: 'pes', bolsa: 'mao' };
  let comprados = [], roupa = {};
  try { comprados = JSON.parse(localStorage.getItem('lojaItens') || '[]'); } catch (e) { comprados = []; }
  try { roupa = JSON.parse(localStorage.getItem('lojaVestido') || '{}') || {}; } catch (e) { roupa = {}; }
  const meus = [];
  PAGINAS.forEach((p) => p.itens.forEach((it) => { if (comprados.includes(it.id)) meus.push(it); }));

  const caixa = document.createElement('div');
  caixa.style.cssText = 'max-width:380px;margin:0 auto;background:#c2185b;border-radius:14px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,.5)';
  const folha = document.createElement('div');
  folha.style.cssText = 'background:#fff8f0;color:#3b2a2a;border-radius:8px;padding:12px;min-height:300px';
  caixa.appendChild(folha);
  el.appendChild(caixa);

  function salvar() {
    localStorage.setItem('lojaVestido', JSON.stringify(roupa));
    socket.emit('vestir', roupa);
  }
  function alternar(it) {
    const slot = SLOT[it.f];
    if (roupa[slot] && roupa[slot].id === it.id) delete roupa[slot];
    else {
      roupa[slot] = { id: it.id, f: it.f, c: it.c };
      if (slot === 'vestido') { delete roupa.torso; delete roupa.pernas; }
      if (slot === 'torso' || slot === 'pernas') delete roupa.vestido;
    }
    salvar();
    desenhar();
  }
  function desenhar() {
    folha.textContent = '';
    const tit = document.createElement('div');
    tit.textContent = 'Meu armário';
    tit.style.cssText = 'font-size:22px;font-weight:bold;color:#c2185b;text-align:center;margin-bottom:6px;font-family:Georgia,serif';
    folha.appendChild(tit);
    if (!meus.length) {
      const vazio = document.createElement('div');
      vazio.textContent = 'Seu armário está vazio. Compre roupas e acessórios no livro dos varais de roupa!';
      vazio.style.cssText = 'text-align:center;margin-top:40px;font-size:15px;line-height:1.4';
      folha.appendChild(vazio);
      return;
    }
    const dica = document.createElement('div');
    dica.textContent = 'Toque em Vestir para usar a peça no seu personagem.';
    dica.style.cssText = 'text-align:center;font-size:13px;color:#8a6d6d;margin-bottom:10px';
    const grade = document.createElement('div');
    grade.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
    meus.forEach((it) => {
      const usando = !!(roupa[SLOT[it.f]] && roupa[SLOT[it.f]].id === it.id);
      const card = document.createElement('div');
      card.style.cssText = 'background:#fff;border:2px solid ' + (usando ? '#7dff9a' : '#f3c6d9') + ';border-radius:10px;padding:8px;text-align:center';
      const ic = document.createElement('div');
      ic.innerHTML = `<svg width='64' height='64' viewBox='0 0 60 60'>${FORMAS[it.f].split('{c}').join(it.c)}</svg>`;
      const nome = document.createElement('div');
      nome.textContent = it.n;
      nome.style.cssText = 'font-size:14px;font-weight:bold;margin:4px 0 6px;min-height:34px';
      const b = document.createElement('button');
      b.textContent = usando ? 'Tirar' : 'Vestir';
      b.style.cssText = 'padding:7px 14px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:' + (usando ? '#7dff9a' : '#f1c40f');
      b.onclick = () => alternar(it);
      card.append(ic, nome, b);
      grade.appendChild(card);
    });
    const tudo = document.createElement('button');
    tudo.textContent = 'Tirar tudo';
    tudo.style.cssText = 'display:block;margin:14px auto 0;padding:9px 18px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:#ddd';
    tudo.onclick = () => { roupa = {}; salvar(); desenhar(); };
    const fim = document.createElement('div');
    fim.textContent = 'Feche esta janela para ver o seu visual no jogo.';
    fim.style.cssText = 'text-align:center;margin-top:10px;font-size:13px;color:#8a6d6d';
    folha.append(dica, grade, tudo, fim);
  }
  desenhar();
  return () => {};
};

// Liga o Provador da Nossa Rosa ao armário
window.addEventListener('load', () => {
  NOMES.armario = 'Meu armário';
  ALVOS.rosa.unshift({ jogo: 'armario', ponto: [275, 330], x: 130, y: 20, l: 165, a: 265 });
});
