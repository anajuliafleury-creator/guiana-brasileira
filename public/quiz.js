// Questionário do mapa da cabana: 30 pegadinhas; errou, espera 5 minutos e volta para a primeira
(function () {
  // Em cada linha: pergunta, resposta certa, três erradas
  const P = [
    ['Quantos meses do ano têm 28 dias?', 'Todos os 12', 'Só 1', '2', '6'],
    ['Um galo bota um ovo no alto do telhado. Para que lado o ovo cai?', 'Galo não bota ovo', 'Para a direita', 'Para a esquerda', 'Fica no telhado'],
    ['Quantos animais de cada espécie Moisés levou na arca?', 'Nenhum', '2', '1', '7'],
    ['O que pesa mais: 1 kg de ferro ou 1 kg de penas?', 'Pesam igual', 'O ferro', 'As penas', 'Depende do vento'],
    ['Numa corrida, você passa o segundo colocado. Em que lugar fica?', 'Segundo', 'Primeiro', 'Terceiro', 'Último'],
    ['A mãe de Maria tem 5 filhas: Lalá, Lelé, Lili, Loló e...?', 'Maria', 'Lulu', 'Luana', 'Lola'],
    ['Qual é a cor do cavalo branco de Napoleão?', 'Branco', 'Preto', 'Marrom', 'Dourado'],
    ['Há 3 maçãs e você pega 2. Com quantas você fica?', '2', '1', '3', '5'],
    ['Um avião cai na fronteira. Onde enterram os sobreviventes?', 'Não se enterram', 'No Brasil', 'Na Guiana', 'Na fronteira'],
    ['O que fica maior quanto mais se tira dele?', 'O buraco', 'O bolo', 'A sombra', 'O balde'],
    ['Quantas vezes dá para tirar 5 de 25?', 'Uma vez', '5 vezes', '4 vezes', 'Nenhuma'],
    ['Quanto é a metade de dois, mais dois?', '3', '2', '4', '1'],
    ['Com um só fósforo num quarto escuro, o que você acende primeiro?', 'O fósforo', 'A vela', 'O lampião', 'A lareira'],
    ['O que está sempre para chegar, mas nunca chega?', 'O amanhã', 'O ônibus', 'O verão', 'A noite'],
    ['Qual destas palavras tem três letras?', 'Sim', 'Três', 'Quatro', 'Cinco'],
    ['Um trem elétrico vai para o norte. Para onde vai a fumaça?', 'Não há fumaça', 'Para o sul', 'Para o norte', 'Para cima'],
    ['O que tem dentes, mas não morde?', 'O pente', 'O tubarão', 'O cachorro', 'O jacaré'],
    ['Quantos lados tem um círculo?', '2: dentro e fora', 'Nenhum dos dois', '1: a frente', '360 lados'],
    ['Há 10 velas acesas e você apaga 3. Quantas velas sobram no fim?', '3', '7', '10', '0'],
    ['O pai de João tem 3 filhos: Huguinho, Zezinho e...?', 'João', 'Luisinho', 'Joãozão', 'Pedrinho'],
    ['Divida 30 por meio e some 10. Quanto dá?', '70', '25', '40', '15'],
    ['Quantas vezes o algarismo 9 aparece de 1 a 100?', '20', '10', '11', '19'],
    ['O que anda com os pés na cabeça?', 'O piolho', 'O acrobata', 'O morcego', 'O sapato'],
    ['Em que mês as pessoas dormem menos?', 'Fevereiro', 'Janeiro', 'Junho', 'Dezembro'],
    ['Dois pais e dois filhos pescam um peixe cada, mas são só 3 peixes. Por quê?', 'São avô, pai e filho', 'Um peixe fugiu', 'Um comeu o peixe', 'Um não sabe contar'],
    ['O que é seu, mas os outros usam mais do que você?', 'O seu nome', 'O seu dinheiro', 'A sua escova', 'A sua cama'],
    ['Quanto é 8 + 8 ÷ 8?', '9', '2', '16', '1'],
    ['São 3 comprimidos, um a cada meia hora. Em quanto tempo acabam?', '1 hora', '1 hora e meia', '3 horas', 'Meia hora'],
    ['O que se quebra só de falar o nome?', 'O silêncio', 'O vidro', 'O gelo', 'O ovo'],
    ['Quantas letras tem a resposta certa desta pergunta?', 'Cinco', 'Quatro', 'Seis', 'Sete']
  ];
  const ESPERA = 5 * 60 * 1000;
  const memoria = {};
  const ler = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch (e) { return memoria[k] || 0; } };
  const gravar = (k, v) => { memoria[k] = v; try { localStorage.setItem(k, v); } catch (e) {} };

  window.JOGOS.quiz = function (el) {
    document.getElementById('jtitulo').textContent = 'O mapa do gênio';
    const caixa = document.createElement('div');
    caixa.style.cssText = 'text-align:center;padding:16px;background:#f3e2bd;color:#3b2410;border-radius:12px';
    el.appendChild(caixa);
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
      b.style.cssText = 'display:block;width:100%;margin:8px 0;padding:12px;font-size:16px;border:0;border-radius:8px;background:#6b4424;color:#fff;cursor:pointer';
      b.onclick = acao;
      caixa.appendChild(b);
    }
    function mostrar() {
      clearInterval(relogio);
      caixa.innerHTML = '';
      const falta = ler('quizLiberaEm') - Date.now();
      if (falta > 0) {
        texto('Resposta errada!', 22);
        const p = texto('', 18);
        const contar = () => {
          const s = Math.ceil((ler('quizLiberaEm') - Date.now()) / 1000);
          if (s <= 0) return mostrar();
          p.textContent = 'Tente de novo em ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
        };
        relogio = setInterval(contar, 500);
        contar();
        return;
      }
      const n = ler('quizPergunta');
      if (n >= P.length) {
        texto('Parabéns, você é um gênio!', 22);
        texto('Você acertou as 30 perguntas.', 16);
        botao('Jogar de novo', () => { gravar('quizPergunta', 0); mostrar(); });
        return;
      }
      texto('Pergunta ' + (n + 1) + ' de ' + P.length, 14);
      texto(P[n][0], 19);
      P[n].slice(1).map((r, i) => ({ r, certa: i === 0, ordem: Math.random() }))
        .sort((a, b) => a.ordem - b.ordem)
        .forEach((o) => botao(o.r, () => {
          if (o.certa) gravar('quizPergunta', n + 1);
          else { gravar('quizLiberaEm', Date.now() + ESPERA); gravar('quizPergunta', 0); }
          mostrar();
        }));
    }
    mostrar();
    return () => clearInterval(relogio);
  };

  // Liga o mapa da mesa (primeiro andar da cabana) ao questionário
  window.addEventListener('load', () => {
    NOMES.quiz = 'O mapa do gênio';
    ALVOS.cabana.unshift({ jogo: 'quiz', ponto: [590, 560], x: 690, y: 500, l: 140, a: 75 });
    CONTORNOS.cabana.push(['p', [[694, 533], [774, 505], [825, 535], [750, 571]]]);
  });
})();
