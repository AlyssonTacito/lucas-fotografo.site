// PROJETO: a seção clara sobe por cima da cena das campanhas com a borda de cima inclinada (nasce reta, inclina no
// meio da subida e chega reta), e a sanfona de fotos: abre no hover, no foco, no clique e no toque, nunca pela
// rolagem. Quando a seção chega, a primeira foto se abre uma vez.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { alturaTela } from './ease.js';
import { rolando } from './rolando.js';

const ATRASO = 0.34; // quanto o canto esquerdo da borda fica para trás, em telas, no meio da subida

export function projeto() {
  const secao = document.querySelector('.projeto');
  if (!secao) return null;
  const fotos = [...secao.querySelectorAll('.sanfona__foto')];
  const estado = { pe: 0, topo: 1e5 };

  ScrollTrigger.create({
    trigger: secao, start: 'top bottom', end: 'top top',
    onUpdate(st) {
      estado.pe = Math.sin(Math.PI * st.progress) * ATRASO * alturaTela();
      secao.style.setProperty('--pe', `${estado.pe.toFixed(1)}px`);
    },
    onLeave() { estado.pe = 0; secao.style.setProperty('--pe', '0px'); },
  });

  // as fotos da sanfona começam a carregar quando as campanhas chegam (a cena delas dura várias telas): a seção
  // sobe por cima já com as fotos, em vez de mostrar as caixas vazias
  const antes = document.querySelector('.campanhas');
  if (antes) ScrollTrigger.create({ trigger: antes, start: 'top bottom', once: true,
    onEnter: () => fotos.forEach((f) => f.querySelector('img')?.setAttribute('loading', 'eager')) });

  function abre(i) {
    fotos.forEach((f, k) => { f.classList.toggle('is-aberta', k === i); f.setAttribute('aria-pressed', String(k === i)); });
  }
  fotos.forEach((f, i) => {
    f.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !rolando.on) abre(i); });
    f.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !rolando.on && !f.classList.contains('is-aberta')) abre(i); });
    f.addEventListener('click', () => abre(i));
    f.addEventListener('focus', () => { if (f.matches(':focus-visible')) abre(i); });
    f.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      fotos[(i + d + fotos.length) % fotos.length].focus();
    });
  });
  // a chegada: todas iguais até a seção ocupar boa parte da tela; aí a primeira se abre
  fotos.forEach((f) => f.classList.remove('is-aberta'));
  ScrollTrigger.create({ trigger: secao, start: 'top 42%', once: true, onEnter: () => abre(0) });

  return { estado, secao };
}
