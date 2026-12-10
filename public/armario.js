// Armário da Nossa Rosa: mostra o boneco vestido e as peças compradas (cada cor é uma peça)
window.JOGOS.armario = function (el) {
  document.getElementById('jtitulo').textContent = 'Meu armário';
  const TIPOS = window.LOJA_TIPOS || {};
  let comprados = [], roupa = {};
  try { comprados = JSON.parse(localStorage.getItem('lojaItens') || '[]'); } catch (e) { comprados = []; }
  try { roupa = JSON.parse(localStorage.getItem('lojaVestido') || '{}') || {}; } catch (e) { roupa = {}; }
  const meus = comprados
    .filter((id) => id.indexOf(':') > 0 && TIPOS[id.split(':')[0]])
    .map((id) => {
      const p = id.split(':');
      return { id, f: p[0], c: p[1], nome: TIPOS[p[0]].nome, slot: TIPOS[p[0]].slot };
    });

  const caixa = document.createElement('div');
  caixa.style.cssText = 'max-width:400px;margin:0 auto;background:#c2185b;border-radius:14px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,.5)';
  const folha = document.createElement('div');
  folha.style.cssText = 'background:#fff8f0;color:#3b2a2a;border-radius:8px;padding:12px;min-height:300px';
  caixa.appendChild(folha);
  el.appendChild(caixa);

  function salvar() {
    localStorage.setItem('lojaVestido', JSON.stringify(roupa));
    socket.emit('vestir', roupa);
  }
  function alternar(it) {
    if (roupa[it.slot] && roupa[it.slot].id === it.id) delete roupa[it.slot];
    else roupa[it.slot] = { id: it.id, f: it.f, c: it.c };
    salvar();
    desenhar();
  }
  function desenhar() {
    folha.textContent = '';
    const tit = document.createElement('div');
    tit.textContent = 'Meu armário';
    tit.style.cssText = 'font-size:22px;font-weight:bold;color:#c2185b;text-align:center;margin-bottom:8px;font-family:Georgia,serif';
    const cv = document.createElement('canvas');
    cv.width = 200;
    cv.height = 250;
    cv.style.cssText = 'display:block;margin:0 auto 10px;border-radius:10px;max-width:70%';
    if (window.bonecoPreview) window.bonecoPreview(cv, roupa);
    folha.append(tit, cv);
    if (!meus.length) {
      const vazio = document.createElement('div');
      vazio.textContent = 'Seu armário está vazio. Compre roupas e acessórios no livro dos varais de roupa!';
      vazio.style.cssText = 'text-align:center;margin-top:20px;font-size:15px;line-height:1.4';
      folha.appendChild(vazio);
      return;
    }
    const dica = document.createElement('div');
    dica.textContent = 'Toque em Vestir para usar a peça no seu personagem.';
    dica.style.cssText = 'text-align:center;font-size:13px;color:#8a6d6d;margin-bottom:10px';
    const grade = document.createElement('div');
    grade.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
    meus.forEach((it) => {
      const usando = !!(roupa[it.slot] && roupa[it.slot].id === it.id);
      const card = document.createElement('div');
      card.style.cssText = 'background:#fff;border:2px solid ' + (usando ? '#7dff9a' : '#f3c6d9') + ';border-radius:10px;padding:8px;text-align:center';
      const bolinha = document.createElement('div');
      bolinha.style.cssText = 'width:28px;height:28px;border-radius:50%;margin:0 auto 4px;border:3px solid #ddd;background:' + it.c;
      const nome = document.createElement('div');
      nome.textContent = it.nome;
      nome.style.cssText = 'font-size:14px;font-weight:bold;margin:2px 0 6px;min-height:34px';
      const b = document.createElement('button');
      b.textContent = usando ? 'Tirar' : 'Vestir';
      b.style.cssText = 'padding:7px 14px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:' + (usando ? '#7dff9a' : '#f1c40f');
      b.onclick = () => alternar(it);
      card.append(bolinha, nome, b);
      grade.appendChild(card);
    });
    const tudo = document.createElement('button');
    tudo.textContent = 'Tirar tudo';
    tudo.style.cssText = 'display:block;margin:14px auto 0;padding:9px 18px;border:0;border-radius:8px;font-weight:bold;cursor:pointer;background:#ddd';
    tudo.onclick = () => { roupa = {}; salvar(); desenhar(); };
    folha.append(dica, grade, tudo);
  }
  desenhar();
  return () => {};
};

// Liga o Provador da Nossa Rosa ao armário
window.addEventListener('load', () => {
  NOMES.armario = 'Meu armário';
  ALVOS.rosa.unshift({ jogo: 'armario', ponto: [275, 330], x: 130, y: 20, l: 165, a: 265 });
});
