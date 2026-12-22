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
    aparelho.style.cssText = 'box-sizing:border-box;width:min(90vw,320px);height:min(88vh,600px);display:flex;flex-direction:column;background:#111;border:12px solid #000;outline:2px solid #555;border-radius:36px;padding:16px;color:#fff;text-align:center;overflow:auto';
    fundo.appendChild(aparelho);

    function botao(t, acao) {
      const b = document.createElement('button');
      b.textContent = t;
      b.style.cssText = 'display:block;width:100%;flex:none;margin:8px 0;padding:18px;font-size:21px;border:0;border-radius:16px;background:#2d2d2d;color:#fff;cursor:pointer';
      b.onclick = acao;
      aparelho.appendChild(b);
    }
    function tela(titulo, aviso) {
      aparelho.innerHTML = '';
      const h = document.createElement('h2');
      h.textContent = titulo;
      aparelho.appendChild(h);
      if (aviso) {
        const p = document.createElement('p');
        p.textContent = aviso;
        aparelho.appendChild(p);
        botao('← Voltar', inicio);
      }
    }
    function inicio() {
      tela('Meu celular');
      botao('🗺️ Mapa', () => { fundo.style.display = 'none'; btnMapa.click(); });
      botao('💬 Mensagens', () => tela('Mensagens', 'Em breve!'));
      botao('📰 Notícias', () => tela('Notícias', 'Nenhuma notícia por enquanto.'));
      botao('Fechar', () => { fundo.style.display = 'none'; });
    }
    icone.onclick = () => { inicio(); fundo.style.display = 'flex'; };
    document.body.append(icone, fundo);
  }

  window.JOGOS.quiz = function (el) {
    document.getElementById('jtitulo').textContent = 'O mapa do gênio';
    const caixa = document.createElement('div');
    caixa.style.cssText = 'text-align:center;box-sizing:border-box;width:100%;max-width:900px;min-height:80vh;margin:0 auto;display:flex;flex-direction:column;justify-content:center;padding:24px;background:#f3e2bd;color:#3b2410;border-radius:12px';
    el.appendChild(caixa);
    el.parentElement.style.maxWidth = '900px';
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
        if (certa) { gravar('quizPergunta2', n + 1); if (n + 1 === P.length) ganharCelular(); }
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
    return () => { clearInterval(relogio); el.parentElement.style.maxWidth = '420px'; };
  };

  // Liga o mapa da mesa (primeiro andar da cabana) ao questionário
  window.addEventListener('load', () => {
    NOMES.quiz = 'O mapa do gênio';
    if (ler('temCelular') || ler('quizPergunta2') >= P.length) ganharCelular();
    ALVOS.cabana.unshift({ jogo: 'quiz', ponto: [590, 560], x: 690, y: 500, l: 140, a: 75 });
    CONTORNOS.cabana.push(['p', [[694, 533], [774, 505], [825, 535], [750, 571]]]);
  });
})();
