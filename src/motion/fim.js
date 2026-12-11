// O fim da página: o varal de "Fora do estúdio" anda de lado com a rolagem e balança com a velocidade dela; o fundo
// vai do papel ao escuro num marco, quando o contato chega; no contato, a assinatura se desenha, a chamada enche e o
// fotógrafo sobe do pé da tela.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { alturaTela, u, lerp, clamp, REDUZIDO, CELULAR } from './ease.js';

export function fim() {
  const html = document.documentElement;
  const fora = document.querySelector('.fora');
  const contato = document.querySelector('.contato');
  if (!fora || !contato) return;

  // FORA: o título sobe linha a linha quando a seção chega
  const linhas = [...fora.querySelectorAll('.fora__titulo span')];
  gsap.set(linhas, { yPercent: 60, opacity: 0 });
  ScrollTrigger.create({ trigger: fora, start: 'top 72%', once: true,
    onEnter: () => gsap.to(linhas, { yPercent: 0, opacity: 1, duration: 1, ease: 'kr-out', stagger: 0.12 }) });

  // o varal
  const fio = fora.querySelector('.varal__fio');
  const copias = [...fora.querySelectorAll('.varal__copia')];
  // desktop: a rolagem da página leva o varal de lado. Celular: o varal é uma rolagem lateral nativa, do dedo.
  if (!CELULAR()) {
    let x0 = 0, x1 = 0;
    const mede = () => { const U = u(); x0 = 80 * U; x1 = -(fio.scrollWidth - innerWidth + 40 * U); };
    ScrollTrigger.create({ trigger: fora, start: 'top bottom', end: 'bottom top', onRefresh: mede,
      onUpdate: (st) => fio.style.setProperty('--varal-x', `${lerp(x0, x1, st.progress).toFixed(1)}px`) });
    mede();
    fio.style.setProperty('--varal-x', `${x0}px`);
  }
  // o balanço: cada cópia tem a própria mola, puxada pela velocidade da rolagem
  if (!REDUZIDO) {
    const molas = copias.map((el, i) => ({ el, a: 0, v: 0, peso: 0.8 + ((i * 37) % 5) * 0.09 }));
    let vista = false, yAntes = scrollY, xAntes = 0;
    new IntersectionObserver(([e]) => { vista = e.isIntersecting; }).observe(fora);
    gsap.ticker.add(() => {
      if (!vista) { yAntes = scrollY; return; }
      // a velocidade vem do que andou desde o último quadro: a página (desktop) ou o próprio varal (celular)
      const anda = scrollY - yAntes + (fio.scrollLeft - xAntes);
      yAntes = scrollY; xAntes = fio.scrollLeft;
      const vel = clamp(anda * 0.16, -7, 7);
      for (const m of molas) {
        m.v += ((vel * m.peso - m.a) * 0.06 - m.v * 0.13);
        m.a += m.v;
        m.el.style.setProperty('--balanco', `${m.a.toFixed(2)}deg`);
      }
    });
  }
  // toque: a cópia tocada sobe e mostra a legenda
  copias.forEach((el) => el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    copias.forEach((o) => o.classList.toggle('is-tocada', o === el && !el.classList.contains('is-tocada')));
  }));

  // o fundo: do papel ao escuro num marco, quando o contato já ocupa mais da metade da tela. É por tempo, como uma
  // luz que apaga: quem para a rolagem no meio da passagem vê sempre uma das duas cores, nunca o meio-tom. A classe
  // no <html> diz o destino na hora, para a nav e para o fundo da página (motion/nav.js e fora.css).
  // (a variável vai só na camada do fundo e no varal: no <html>, cada quadro refaria o estilo da página inteira)
  const fundo = { v: 0 }, tingidos = [document.querySelector('.fundo-fim'), fora].filter(Boolean);
  const pinta = () => tingidos.forEach((el) => el.style.setProperty('--fim', fundo.v.toFixed(3)));
  function escurece(sim) {
    html.classList.toggle('fim-escuro', sim);
    document.dispatchEvent(new Event('kromo:fundo'));
    gsap.to(fundo, { v: sim ? 1 : 0, duration: 0.75, ease: 'power2.inOut', overwrite: true, onUpdate: pinta });
  }
  ScrollTrigger.create({ trigger: contato, start: 'top 46%', onEnter: () => escurece(true), onLeaveBack: () => escurece(false) });

  // CONTATO: a assinatura, a chamada que enche e o botão, num marco; o fotógrafo sobe preso à rolagem
  const rubrica = contato.querySelector('.contato__rubrica');
  const enche = [...contato.querySelectorAll('.enche')];
  const botao = contato.querySelector('.contato__botao');
  const perfil = contato.querySelector('.contato__perfil');
  const painel = contato.querySelector('.rodape');
  enche.forEach((el) => el.setAttribute('data-t', el.textContent.trim()));
  gsap.set(rubrica, { '--t1': 1.02, '--t2': 1.02 });
  gsap.set(enche, { '--x': 0 });
  gsap.set(botao, { autoAlpha: 0, scale: 0.86 });
  gsap.set(painel, { autoAlpha: 0, x: () => -30 * u() });
  const tl = gsap.timeline({ paused: true })
    .to(painel, { autoAlpha: 1, x: 0, duration: 0.8, ease: 'kr-out' }, 0)
    .to(rubrica, { '--t1': 0, duration: 1.1, ease: 'power1.inOut' }, 0.1)
    .to(rubrica, { '--t2': 0, duration: 0.35, ease: 'power2.out' }, 1.1)
    .to(enche, { '--x': 1, duration: 0.85, ease: 'kr-io', stagger: 0.16 }, 0.45)
    .to(botao, { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'back.out(1.7)' }, 1.05);
  ScrollTrigger.create({ trigger: contato, start: 'top 46%', onEnter: () => tl.play(), onLeaveBack: () => tl.pause(0) });
  if (perfil) ScrollTrigger.create({ trigger: contato, start: 'top bottom', end: 'top top',
    onUpdate: (st) => perfil.style.setProperty('--perfil-y', `${((1 - st.progress) * 0.16 * alturaTela()).toFixed(1)}px`) });
}
