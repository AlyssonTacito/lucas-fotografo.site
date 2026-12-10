// A nav: a marca e o botão do menu clareiam quando o que está embaixo deles é escuro, cada ponta por conta própria
// (a borda inclinada passa primeiro por um lado). O nome do centro só aparece com o hero à vista.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { u, alturaTela } from './ease.js';

export function nav({ palco, projeto }) {
  const el = document.querySelector('.nav');
  const camp = document.querySelector('.campanhas');
  const fora = document.querySelector('.fora');
  const html = document.documentElement;
  if (!el || !camp || !fora || !palco || !projeto) return null; // sem alguma das seções, a nav fica na cor de partida

  function quadro() {
    const U = u(), W = innerWidth, y = 40 * U, lado = 60 * U;
    let esq = false, dir = false, nome = true;
    const tCamp = camp.getBoundingClientRect().top;
    if (tCamp > y) {
      // dentro da cena de abertura: a borda do painel escuro decide
      const { ye, yd } = palco.estado;
      const borda = (x) => ye + (yd - ye) * (x / W);
      esq = borda(lado) < y;
      dir = borda(W - lado) < y;
      nome = borda(W / 2) > y + 26 * U;
    } else {
      nome = false;
      const tProj = projeto.secao.getBoundingClientRect().top;
      const tFora = fora.getBoundingClientRect().top;
      const escuroNoFim = html.classList.contains('fim-escuro'); // o fundo do fim já apagou (motion/fim.js)
      // a seção clara sobe com o canto esquerdo atrasado
      esq = tProj + projeto.estado.pe * (1 - lado / W) > y ? true : tFora < alturaTela() * 2 ? escuroNoFim : false;
      dir = tProj > y ? true : tFora < alturaTela() * 2 ? escuroNoFim : false;
    }
    el.classList.toggle('nav--esq-clara', esq);
    el.classList.toggle('nav--dir-clara', dir);
    el.classList.toggle('nav--sem-nome', !nome);
  }
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: quadro, onRefresh: quadro });
  document.addEventListener('kromo:fundo', quadro); // o fundo do fim troca por tempo, sem a rolagem avisar
  quadro();
  return { atualiza: quadro };
}
