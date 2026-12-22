// Estante de livros da cabana (segundo andar): abre a estante (estante.html) numa janela do jogo
window.JOGOS.estante = function (el) {
  document.getElementById('jtitulo').textContent = 'Estante de livros';
  el.parentElement.style.maxWidth = '1000px';
  const f = document.createElement('iframe');
  f.src = 'estante.html';
  f.style.cssText = 'width:100%;height:calc(100vh - 130px);min-height:420px;border:0;border-radius:12px;background:#2b180c';
  el.appendChild(f);
  return () => { el.parentElement.style.maxWidth = '420px'; };
};

// Liga a estante do segundo andar da cabana ao livro
window.addEventListener('load', () => {
  NOMES.estante = 'Estante de livros';
  ALVOS.sotao.unshift({ jogo: 'estante', ponto: [240, 615], x: 29, y: 162, l: 254, a: 455 });
});
