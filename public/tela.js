// Ajuste de tela: imagem preenchendo a tela e boneco proporcional ao ambiente

const estiloTela = document.createElement('style');
estiloTela.textContent = `
  html, body { overflow: hidden; }
  canvas#tela { position: fixed; margin: 0; max-width: none; max-height: none; }
  #topo { position: fixed; top: 0; left: 0; z-index: 4; pointer-events: none; text-shadow: 0 1px 3px #000; }
`;
document.head.appendChild(estiloTela);

// TAMANHO DO BONECO em cada ambiente (maior número = boneco maior)
const TAMANHO = {
  vila: 1.1, vila2: 1.1, rosa: 1.1, onca: 1.2, pesca: 1.1, cabana: 1.1,
  sotao: 1.4, petshop: 1.4, vishso: 1.1, lojax: 1.3, casa: 1.2
};
const escalaOriginal = escalaProf;
escalaProf = function (y) {
  const sala_ = SALAS[sala];
  const secreta = sala_ && /salasecreta/i.test(sala_.img);
  return escalaOriginal(y) * (secreta ? 0.7 : (TAMANHO[sala] || 1));
};

// A imagem preenche a tela e a "câmera" segue o seu boneco
function ajustarTela() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const z = Math.max(vw / tela.width, vh / tela.height);
  const w = tela.width * z, h = tela.height * z;
  const eu = jogadores[meuId];
  const px = eu ? eu.x : tela.width / 2;
  const py = eu ? eu.y : tela.height / 2;
  tela.style.width = w + 'px';
  tela.style.height = h + 'px';
  tela.style.left = Math.min(0, Math.max(vw - w, vw / 2 - px * z)) + 'px';
  tela.style.top = Math.min(0, Math.max(vh - h, vh / 2 - py * z)) + 'px';
  requestAnimationFrame(ajustarTela);
}
ajustarTela();
