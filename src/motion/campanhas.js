// CAMPANHAS: cena presa. A rolagem só escolhe o passo; a troca do objeto e do texto toca por tempo, num marco
// (quem para no meio vê sempre uma campanha inteira). O primeiro objeto sobe junto com a chegada da seção.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { alturaTela, u, faixa, clamp, saida, CELULAR } from './ease.js';

const PASSO = CELULAR() ? 0.5 : 0.62; // telas de rolagem por campanha
const SOBE = 1; // a última tela da cena é da seção seguinte, que sobe por cima

export function campanhas() {
  const secao = document.querySelector('.campanhas');
  if (!secao) return;
  const pecas = [...secao.querySelectorAll('.peca')];
  const clientes = [...secao.querySelectorAll('.cliente')];
  const passos = [...secao.querySelectorAll('.passos li')];
  const faixaEl = secao.querySelector('.faixa');
  const n = pecas.length;
  secao.style.setProperty('--camp-telas', (1 + n * PASSO + SOBE).toFixed(2));

  // a pessoa recortada fica presa no pé da tela: o translate dela não leva o -50% vertical dos objetos
  const yBase = (el) => (el.classList.contains('peca--gente') ? 0 : -50);
  pecas.forEach((el) => gsap.set(el, { xPercent: -50, yPercent: yBase(el), x: 0, y: 0, transform: undefined }));

  let atual = 0;
  function troca(i) {
    if (i === atual) return;
    const dir = i > atual ? 1 : -1, sai = atual, U = u();
    atual = i;
    // quem não participa desta troca assenta já (rolagem rápida passa por vários passos de uma vez)
    pecas.forEach((el, k) => {
      gsap.killTweensOf(el);
      if (k !== i && k !== sai) gsap.set(el, { autoAlpha: 0 });
    });
    clientes.forEach((el, k) => { gsap.killTweensOf(el); if (k !== i && k !== sai) gsap.set(el, { autoAlpha: 0 }); });
    gsap.to(pecas[sai], { autoAlpha: 0, scale: 0.93, y: -34 * U * dir, duration: 0.42, ease: 'power2.in' });
    gsap.fromTo(pecas[i], { autoAlpha: 0, scale: 1.07, y: 60 * U * dir }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.85, ease: 'kr-out', delay: 0.16 });
    gsap.to(clientes[sai], { autoAlpha: 0, y: -10 * U * dir, duration: 0.3, ease: 'power2.in' });
    gsap.fromTo(clientes[i], { autoAlpha: 0, y: 16 * U * dir }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'kr-out', delay: 0.22 });
    passos.forEach((el, k) => el.classList.toggle('is-ativo', k === i));
    pecas.forEach((el, k) => el.classList.toggle('is-ativa', k === i));
    clientes.forEach((el, k) => el.classList.toggle('is-ativo', k === i));
  }
  // estado inicial: só a primeira à vista
  pecas.forEach((el, k) => gsap.set(el, { autoAlpha: k === 0 ? 1 : 0 }));
  clientes.forEach((el, k) => gsap.set(el, { autoAlpha: k === 0 ? 1 : 0 }));

  const primeiro = pecas[0].querySelector('img');
  function quadro() {
    const H = alturaTela();
    const topo = secao.getBoundingClientRect().top;
    // chegada: o objeto sobe de baixo enquanto a seção entra na tela
    const chega = faixa(1 - topo / H, 0.3, 1);
    primeiro.style.transform = atual === 0 && chega < 1 ? `translate3d(0, ${((1 - saida(chega, 2)) * 0.62 * H).toFixed(1)}px, 0) rotate(${((1 - chega) * -10).toFixed(2)}deg)` : '';
    const s = -topo / H;
    troca(clamp(Math.floor(s / PASSO), 0, n - 1));
  }
  ScrollTrigger.create({ trigger: secao, start: 'top bottom', end: 'bottom top', onUpdate: quadro, onRefresh: quadro,
    onToggle: (st) => faixaEl?.classList.toggle('is-parada', !st.isActive) });
  quadro();

  return { posicao: (i) => secao.offsetTop + (i * PASSO + 0.02) * alturaTela() };
}
