// Questionário do mapa da cabana: 30 pegadinhas; errou, espera 5 minutos e volta para a primeira
(function () {
  // n = número, p = pergunta, o = respostas, c = posição da certa (0 a 3)
  // segredo = a resposta está escondida na própria pergunta
  const P = [
    { n: '1', p: 'Qual o número? 16 06 68 88 ? 98', o: ['86', '87', '37', '89'], c: 1 },
    { n: '2', p: 'Um galo bota um ovo no alto do telhado. Para que lado o ovo cai?', o: ['Esquerda', 'Direita', 'Nenhum', 'Fica no telhado'], c: 2 },
    { n: '3', p: 'Quantos animais de cada espécie Moisés levou na arca?', o: ['2', '4', '0', '1'], c: 2 },
    { n: '4', p: 'Quantos lados tem uma bola?', o: ['0', '1', '2', '4'], c: 2 },
    { n: '5', p: 'Numa corrida, você passa o segundo colocado. Em que lugar fica?', o: ['Quarto', 'Terceiro', 'Segundo', 'Primeiro'], c: 2 },
    { n: '6', p: '2 e 3', o: ['5', '23', '9', '1,5'], c: -1, segredo: 'numero' },
    { n: '7', p: 'Capital do Brasil', o: ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'], c: 2 },
    { n: '8', p: 'Quem ficou conhecido pela frase “50 anos em 5”?', o: ['Luiz Inácio Lula da Silva', 'Dilma Rousseff', 'Jair Bolsonaro', 'Juscelino Kubitschek'], c: 3 },
    { n: '9', p: 'Qual destas não faz parte das 7 maravilhas do mundo?', o: ['Cristo Redentor', 'Torre Eiffel', 'Taj Mahal', 'Chichén Itzá'], c: 1 },
    { n: '10', p: 'Nome do Brasil', o: ['Brasil', 'Estados Unidos do Brasil', 'Brazil', 'República Federativa do Brasil'], c: 3 },
    { n: '?', p: 'Qual o número dessa questão?', o: ['9', '10', '11', '12'], c: 2 },
    { n: '12', p: 'Qual o próximo? 2, 10, 12, 16, 17, 18, 19, ?', o: ['20', '200', '22', '26'], c: 1 },
    { n: '13', p: 'O que é um parlamento?', o: ['Corujas', 'Pessoas', 'Ratos', 'Vacas'], c: 0 },
    { n: '14', p: 'Qual o mais velho?', o: ['Água-viva', 'Dinossauro', 'Tubarão', 'Felipe Neto'], c: 0 },
    { n: '15', p: 'AMOR', o: ['1-13-15-18', '2-13-15-18', '1-2-3-4', '1-13-18-19'], c: 0 },
    { n: '16', p: 'Qual a cor do cavalo branco de Napoleão?', o: ['Branco', 'Marrom', 'Rosa', 'Preto'], c: 0 },
    { n: '17', p: 'A Terra é', o: ['Redonda', 'Plana', 'Quadrada', 'Retangular'], c: 0 },
    { n: '18', p: 'A África é um', o: ['Continente', 'País', 'Cidade', 'Estado'], c: 0 },
    { n: '18', p: 'Qual o reflexo do amarelo?', o: ['Branco', 'Preto', 'Roxo', 'Laranja'], c: 2 },
    { n: '20', p: 'Quais as cores primárias?', o: ['Azul, verde, rosa', 'Vermelho, azul, amarelo', 'Vermelho, preto, branco', 'Preto, branco, azul'], c: 1 },
    { n: '21', p: 'Dos números das questões, qual deles repetiu?', o: ['12', '17', '18', '11'], c: 2 },
    { n: '22', p: 'Maior país da América Latina', o: ['Chile', 'México', 'África', 'Brasil'], c: 3 },
    { n: '23', p: 'Qual é o time brasileiro com o maior número de torcedores?', o: ['Palmeiras', 'Botafogo', 'Flamengo', 'Goiás'], c: 2 },
    { n: '24', p: 'Qual a capital de São Paulo?', o: ['São Paulo', 'Rio de Janeiro', 'Paulista', 'Angra dos Reis'], c: 0 },
    { n: '25', p: 'Que dia é o Natal?', o: ['24', '25', '26', '31'], c: 1 },
    { n: '26', p: 'Qual a moeda do Brasil?', o: ['Ouro', 'Euro', 'Dólar', 'Real'], c: 3 },
    { n: '27', p: 'Que língua os países lusófonos falam?', o: ['Inglês', 'Francês', 'Espanhol', 'Português'], c: 3 },
    { n: '28', p: 'Levando em consideração todos os meses do ano, qual tem 28 dias?', o: ['Fevereiro', 'Março', 'Dezembro', 'Janeiro'], c: -1, segredo: 'todos' },
    { n: '29', p: 'Mario dirige uma van e busca seus 3 filhos. Qual o nome do motorista?', o: ['Lucas', 'Mateus', 'Silvio', 'Mario'], c: 3 },
    { n: '30', p: 'Quantos países falam português?', o: ['6', '7', '8', '9'], c: 3 }
  ];
  const ESPERA = 5 * 60 * 1000;
  const memoria = {};
  const ler = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch (e) { return memoria[k] || 0; } };
  const gravar = (k, v) => { memoria[k] = v; try { localStorage.setItem(k, v); } catch (e) {} };

  // Brasão dourado com a letra F
  const BRASAO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="200" height="240"><defs><linearGradient id="o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="0.45" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6510"/></linearGradient></defs><path d="M55 42 L48 8 L76 26 L100 4 L124 26 L152 8 L145 42 Z" fill="url(#o)"/><path d="M20 50 H180 V128 Q180 196 100 236 Q20 196 20 128 Z" fill="url(#o)"/><path d="M34 63 H166 V128 Q166 184 100 220 Q34 184 34 128 Z" fill="#14100a" stroke="#fff3b0" stroke-width="3"/><path d="M70 86 H138 V106 H94 V126 H126 V145 H94 V184 H70 Z" fill="url(#o)"/></svg>');

  // Celular preto: prêmio que fica no lugar do botão do mapa
  function ganharCelular() {
    gravar('temCelular', 1);
    if (document.getElementById('btnCelular')) return;
    const btnMapa = document.getElementById('btnMapa');
    const icone = document.createElement('button');
    icone.id = 'btnCelular';
    icone.title = 'Celular';
    icone.style.cssText = 'position:fixed;bottom:10px;left:10px;z-index:5;width:44px;height:72px;border-radius:10px;border:3px solid #fff;background:#000;cursor:pointer;padding:0;color:#fff;font-size:20px';
    icone.textContent = '●';
    btnMapa.style.display = 'none';

    const fundo = document.createElement('div');
    fundo.style.cssText = 'position:fixed;inset:0;z-index:11;display:none;align-items:center;justify-content:center;background:rgba(8,16,28,0.75)';
    const aparelho = document.createElement('div');
    aparelho.style.cssText = 'box-sizing:border-box;width:min(90vw,340px);height:min(90vh,640px);display:flex;flex-direction:column;border:12px solid #000;outline:2px solid #555;border-radius:40px;padding:14px;color:#fff;text-align:center;background:#111 url("' + BRASAO + '") center / 75% no-repeat';
    fundo.appendChild(aparelho);

    function criar(tag, css, t, pai) {
      const x = document.createElement(tag);
      x.style.cssText = css;
      x.textContent = t;
      pai.appendChild(x);
      return x;
    }
    function barra() {
      const agora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      criar('div', 'font-size:14px;font-weight:bold;text-shadow:0 1px 3px #000', agora, aparelho);
    }
    // Mapa secreto do celular: outra imagem e o templo na montanha
    function abrirMapaSecreto() {
      const quadro = document.getElementById('mapaImg');
      quadro.querySelector('img').src = 'MAPA2.jpg';
      if (!document.getElementById('zonaTemplo')) {
        const z = document.createElement('div');
        z.id = 'zonaTemplo';
        z.className = 'zona';
        z.style.cssText = 'left:41%;top:1%;width:7.5%;height:9.5%';
        criar('span', '', 'Templo', z);
        z.onclick = () => avisar('O templo abre em breve!');
        quadro.appendChild(z);
      }
      btnMapa.click();
    }
    // Botão redondo de baixo: volta para o início ou guarda o celular
    function botaoInicio(acao) {
      const b = criar('button', 'flex:none;width:52px;height:52px;margin:auto auto 0;border-radius:50%;border:3px solid #fff;background:rgba(0,0,0,0.6);cursor:pointer', '', aparelho);
      b.title = 'Início';
      b.onclick = acao;
    }
    function inicio() {
      aparelho.innerHTML = '';
      barra();
      const grade = criar('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:24px', '', aparelho);
      const app = (icone, nome, cor, acao) => {
        const b = criar('button', 'background:none;border:0;padding:0;color:#fff;cursor:pointer', '', grade);
        criar('div', 'width:68px;height:68px;margin:0 auto 6px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:36px;box-shadow:0 4px 8px rgba(0,0,0,0.5);background:' + cor, icone, b);
        criar('div', 'font-size:13px;font-weight:bold;text-shadow:0 1px 3px #000', nome, b);
        b.onclick = acao;
      };
      app('🗺️', 'Mapa', '#2e86de', () => { fundo.style.display = 'none'; abrirMapaSecreto(); });
      app('💬', 'Mensagens', '#27ae60', () => tela('Mensagens', 'AGÊNCIA:\nBem-vindo\nVá para a sala central do agente'));
      app('📰', 'Notícias', '#c0392b', () => tela('Notícias', 'Nenhuma notícia por enquanto.'));
      botaoInicio(() => { fundo.style.display = 'none'; });
    }
    function tela(titulo, aviso) {
      aparelho.innerHTML = '';
      barra();
      const c = criar('div', 'margin-top:20px;padding:14px;border-radius:16px;background:rgba(0,0,0,0.82)', '', aparelho);
      criar('h2', 'margin:4px 0', titulo, c);
      criar('p', 'white-space:pre-line', aviso, c);
      botaoInicio(inicio);
    }
    icone.onclick = () => { inicio(); fundo.style.display = 'flex'; };
    document.body.append(icone, fundo);
  }

  // Página preta do final, com a mensagem digitada como máquina de escrever
  function telaFinal() {
    const nome = document.getElementById('nome').value.trim() || 'Visitante';
    const msg = 'Você passou no teste e evoluiu seu nível.\n\nAgente ' + nome + ', seu aparelho está com você.\n\nBoa sorte.';
    const pagina = document.createElement('div');
    pagina.style.cssText = 'position:fixed;inset:0;z-index:200;overflow:auto;box-sizing:border-box;padding:28px 20px;background:#000;color:#fff;text-align:center';
    const brasao = document.createElement('img');
    brasao.src = BRASAO;
    brasao.alt = 'Brasão F';
    brasao.style.cssText = 'width:min(34vw,170px)';
    const p = document.createElement('p');
    p.style.cssText = 'max-width:640px;min-height:9em;margin:28px auto;font:24px/1.6 "Courier New",Courier,monospace;white-space:pre-wrap;text-align:left';
    const b = document.createElement('button');
    b.textContent = 'Continuar';
    b.style.cssText = 'visibility:hidden;padding:14px 30px;font:bold 20px "Courier New",monospace;border:2px solid #d4af37;border-radius:8px;background:#000;color:#d4af37;cursor:pointer';
    b.onclick = () => pagina.remove();
    pagina.append(brasao, p, b);
    document.body.appendChild(pagina);
    let i = 0;
    const relogio = setInterval(() => {
      p.textContent = msg.slice(0, ++i);
      if (i >= msg.length) { clearInterval(relogio); b.style.visibility = 'visible'; }
    }, 70);
  }

  window.JOGOS.quiz = function (el) {
    document.getElementById('jtitulo').textContent = 'O mapa do gênio';
    const caixa = document.createElement('div');
    caixa.style.cssText = 'text-align:center;box-sizing:border-box;width:100%;max-width:900px;min-height:80vh;margin:0 auto;display:flex;flex-direction:column;justify-content:center;padding:24px;background:#f3e2bd;color:#3b2410;border-radius:12px';
    el.appendChild(caixa);
    el.parentElement.style.maxWidth = '900px';
    // Quem não terminou sempre começa da primeira
    const reiniciar = () => { if (ler('quizPergunta2') < P.length) gravar('quizPergunta2', 0); };
    reiniciar();
    let relogio = null;
    function texto(t, tam) {
      const p = document.createElement('p');
      p.textContent = t;
      p.style.cssText = 'margin:10px 0;font-weight:bold;font-size:' + tam + 'px';
      caixa.appendChild(p);
      return p;
    }
    function botao(t, acao) {
      const b = document.createElement('button');
      b.textContent = t;
      b.style.cssText = 'display:block;width:100%;margin:9px 0;padding:18px;font-size:24px;border:0;border-radius:8px;background:#6b4424;color:#fff;cursor:pointer';
      b.onclick = acao;
      caixa.appendChild(b);
    }
    function mostrar() {
      clearInterval(relogio);
      caixa.innerHTML = '';
      const falta = ler('quizLiberaEm') - Date.now();
      if (falta > 0) {
        texto('Resposta errada!', 34);
        const p = texto('', 28);
        const contar = () => {
          const s = Math.ceil((ler('quizLiberaEm') - Date.now()) / 1000);
          if (s <= 0) return mostrar();
          p.textContent = 'Tente de novo em ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
        };
        relogio = setInterval(contar, 500);
        contar();
        return;
      }
      const n = ler('quizPergunta2');
      if (n >= P.length) {
        texto('Parabéns, você é um gênio!', 22);
        texto('Você acertou as 30 perguntas.', 22);
        texto('Você ganhou um celular! Ele está no canto da tela.', 22);
        botao('Jogar de novo', () => { gravar('quizPergunta2', 0); mostrar(); });
        return;
      }
      const q = P[n];
      const responder = (certa) => {
        if (certa) { gravar('quizPergunta2', n + 1); if (n + 1 === P.length) { ganharCelular(); fecharJogo(); telaFinal(); return; } }
        else { gravar('quizLiberaEm', Date.now() + ESPERA); gravar('quizPergunta2', 0); }
        mostrar();
      };
      // Número na frente da pergunta
      const titulo = texto('', 30);
      const num = document.createElement('span');
      num.textContent = q.n;
      num.style.cssText = 'font-size:48px;font-weight:900;color:#000';
      titulo.append(num, ' - ');
      if (q.segredo === 'numero') num.onclick = () => responder(true);
      if (q.segredo === 'todos') {
        const partes = q.p.split('todos');
        const palavra = document.createElement('span');
        palavra.textContent = 'todos';
        palavra.onclick = () => responder(true);
        titulo.append(partes[0], palavra, partes[1]);
      } else titulo.append(q.p);
      titulo.style.marginBottom = '28px';
      q.o.forEach((r, i) => botao(r, () => responder(i === q.c)));
    }
    mostrar();
    return () => { reiniciar(); clearInterval(relogio); el.parentElement.style.maxWidth = '420px'; };
  };

  // Liga o mapa da mesa (primeiro andar da cabana) ao questionário
  window.addEventListener('load', () => {
    NOMES.quiz = 'O mapa do gênio';
    if (ler('temCelular') || ler('quizPergunta2') >= P.length) ganharCelular();
    ALVOS.cabana.unshift({ jogo: 'quiz', ponto: [590, 560], x: 690, y: 500, l: 140, a: 75 });
    CONTORNOS.cabana.push(['p', [[694, 533], [774, 505], [825, 535], [750, 571]]]);
  });
})();
