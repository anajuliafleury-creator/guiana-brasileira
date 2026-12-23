// Sala secreta: só existe para quem desbloqueou o celular
window.addEventListener('load', () => {
  SALAS.secreta = { img: 'SALASECRETA.jpg', l: 900, a: 506, corte: null };
  fundos.secreta = new Image();
  fundos.secreta.src = SALAS.secreta.img;
  // A porta de cofre leva de volta para a loja
  ALVOS.secreta = [{ porta: 'sair', x: 410, y: 127, l: 78, a: 104 }];

  const temCelular = () => !!document.getElementById('btnCelular');
  let ligado = false;
  function liberar() {
    if (ligado || !temCelular()) return;
    ligado = true;
    socket.emit('temCelular');
    // A pintura da Vish Sô vira uma passagem
    ALVOS.vishso.unshift({ porta: 'quadro', x: 383, y: 65, l: 92, a: 72, semContorno: true });
  }
  liberar();
  setInterval(liberar, 1000);
  socket.on('connect', () => { if (temCelular()) socket.emit('temCelular'); });
});
