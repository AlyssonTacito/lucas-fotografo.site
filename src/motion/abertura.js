// A abertura (por tempo, ~5 s): a marca enche com o carregamento de verdade; as fotos entram em tela cheia por uma
// borda inclinada, em cortes secos, tingidas no acento; o quadro ganha franja RGB e corta para dentro da lente; a
// câmera sai de dentro dela até o hero, e aí entram a cópia, a nav, a assinatura e o texto.
// Qualquer gesto (roda, toque, tecla) pula para o fim. Sem abertura com ?pronto e com movimento reduzido.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REDUZIDO, u } from './ease.js';

const MINIMO = 1.15; // segundos que a marca fica na tela, mesmo com tudo em cache
const TETO = 7; // se o carregamento passar disto, a página abre assim mesmo

export function abertura({ lenis, hero, rolo, palco }) {
  const html = document.documentElement;
  const abre = document.querySelector('.abre');
  const nav = [...document.querySelectorAll('.nav > *')];
  const copia = document.querySelector('.copia--voa');
  const busto = document.querySelector('.hero__busto');

  // sem abertura: a página já nasce montada
  if (!html.classList.contains('abertura')) {
    abre?.remove();
    gsap.set(hero.tela.closest('.lente'), { autoAlpha: 0 });
    hero.apagaLente();
    rolo.carrega().then(() => { if (REDUZIDO) hero.lente.fixa(0); else palco?.atualiza(); });
    hero.vivo(true);
    return;
  }

  // estado de antes: o hero existe por baixo do fundo escuro, mas sem as peças que entram depois
  hero.esconde();
  gsap.set(copia, { opacity: 0 });
  gsap.set(nav, { opacity: 0 });
  html.classList.add('abertura-viva');
  lenis?.stop();

  const cheia = abre.querySelector('.abre__marca');
  const num = abre.querySelector('.abre__num');
  const ponto = abre.querySelector('.abre__ponto');
  const tela = abre.querySelector('.abre__tela');
  const ctx = tela.getContext('2d', { alpha: false });

  // 1. a carga: fotos da lente, fontes e o retrato
  let alvo = 0.06, mostra = 0, carregou = false, comecou = false, pulou = false, tl = null;
  const t0 = performance.now();
  // o retrato e a foto da cópia do hero precisam estar prontos antes de a marca terminar de encher
  const pronta = (img) => (img.complete ? Promise.resolve() : new Promise((ok) => { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', ok, { once: true }); }))
    .then(() => img.decode?.().catch(() => {}));
  const imagem = Promise.all([pronta(busto), pronta(copia.querySelector('img'))]);
  Promise.race([
    Promise.all([rolo.carrega((p) => { alvo = Math.max(alvo, 0.06 + p * 0.8); }), imagem, document.fonts.ready]),
    new Promise((ok) => setTimeout(ok, TETO * 1000)),
  ]).then(() => { carregou = true; alvo = 1; });

  function carga() {
    mostra += (alvo - mostra) * 0.11;
    if (alvo - mostra < 0.004) mostra = alvo;
    cheia.style.setProperty('--carga', mostra.toFixed(3));
    num.textContent = String(Math.round(mostra * 100)).padStart(2, '0');
    if (carregou && mostra >= 1 && (pulou || performance.now() - t0 > MINIMO * 1000) && !comecou) {
      comecou = true;
      gsap.ticker.remove(carga);
      filme();
    }
  }
  gsap.ticker.add(carga);

  // 2 a 4. o filme, a saída pela lente e a entrada do hero
  function filme() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = (tela.width = Math.round(innerWidth * dpr));
    const h = (tela.height = Math.round(innerHeight * dpr));
    const cena = { i: 0, k: 1, franja: 0 };
    let noFilme = true;
    const desenha = () => {
      if (!noFilme) return;
      if (cena.franja > 0.5) rolo.franja(ctx, w, h, cena.i, cena.k, Math.round(cena.franja * dpr));
      else rolo.pinta(ctx, w, h, cena.i, cena.k);
    };

    // quanto o retrato precisa crescer para o vidro da lente cobrir a tela inteira (a origem do zoom é o centro dela)
    const r = hero.tela.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const longe = Math.max(Math.hypot(cx, cy), Math.hypot(innerWidth - cx, cy), Math.hypot(cx, innerHeight - cy), Math.hypot(innerWidth - cx, innerHeight - cy));
    // janela redonda: o raio alcança o canto mais longe da tela; janela reta (data-forma="reta"): cada lado alcança a borda
    const reta = hero.tela.closest('.lente').dataset.forma === 'reta';
    const ZOOM = (reta
      ? Math.max(Math.max(cx, innerWidth - cx) / (r.width / 2), Math.max(cy, innerHeight - cy) / (r.height / 2))
      : longe / (r.width / 2)) * 1.04;
    const U = u();

    const CORTE = 0.42, SAIDA = 0.62 + CORTE * 3; // a saída pela lente começa aqui
    tl = gsap.timeline({ onUpdate: desenha, onComplete: fim });
    tl.to(ponto, { opacity: 1, duration: 0.2 }, 0)
      .add(() => abre.classList.add('is-filme'), 0.3)
      .set(abre, { '--tinta-op': 0.9, '--tinta-cor': 'var(--acento)' }, 0.3)
      .fromTo(abre, { '--varre': 0 }, { '--varre': 1, duration: 0.62, ease: 'kr-io' }, 0.3);
    // as quatro fotos em corte seco, cada uma crescendo um pouco
    const T = 0.3;
    [0, 1, 2, 3].forEach((n) => {
      const em = T + (n === 0 ? 0 : 0.62 + CORTE * (n - 1));
      const dur = n === 0 ? 0.62 : CORTE;
      tl.set(cena, { i: n }, em).fromTo(cena, { k: 1 }, { k: 1.07, duration: dur + 0.02, ease: 'none', immediateRender: false }, em);
    });
    // a tinta troca do acento para o segundo acento e some; a franja RGB cresce no último corte
    tl.set(abre, { '--tinta-cor': 'var(--brilho)', '--tinta-op': 0.78 }, T + 0.62 + CORTE)
      .to(abre, { '--tinta-op': 0.25, duration: CORTE, ease: 'power1.in' }, T + 0.62 + CORTE * 2)
      .fromTo(cena, { franja: 0 }, { franja: 30, duration: 0.3, ease: 'power2.in', immediateRender: false }, T + SAIDA - 0.3);

    // o corte para dentro da lente: o fundo escuro some e o retrato aparece enorme, com a mesma foto no vidro
    const S = T + SAIDA;
    tl.add(() => {
      noFilme = false;
      abre.style.display = 'none';
      hero.lente.de(3, true);
      hero.vivo(true);
    }, S)
      .fromTo(hero.camera, { '--zoom': ZOOM }, { '--zoom': 1, duration: 1.05, ease: 'expo.out', immediateRender: false }, S)
      .fromTo(hero.letras, { opacity: 0, '--ls': 1.16 }, { opacity: 1, '--ls': 1, duration: 1.1, ease: 'kr-out', immediateRender: false }, S + 0.12)
      // as peças do hero
      .fromTo(copia, { opacity: 0, '--sobe': `${40 * U}px` }, { opacity: 1, '--sobe': '0px', duration: 0.8, ease: 'kr-out', immediateRender: false }, S + 0.62)
      .fromTo(hero.legenda, { opacity: 0, y: 14 * U }, { opacity: 1, y: 0, duration: 0.7, ease: 'kr-out', immediateRender: false }, S + 0.76)
      .fromTo(nav, { opacity: 0, y: -10 * U }, { opacity: 1, y: 0, duration: 0.6, ease: 'kr-out', stagger: 0.07, immediateRender: false, clearProps: 'opacity,transform' }, S + 0.66);
    // a câmera assentou: as fotos somem do vidro e fica a lente de verdade
    tl.to(hero.tela.closest('.lente'), { autoAlpha: 0, duration: 0.8, ease: 'power1.inOut', onComplete: hero.apagaLente }, S + 1.0);
    hero.assina(tl, S + 0.8);
    if (pulou) tl.progress(1);
  }

  function fim() {
    gsap.set(nav, { clearProps: 'opacity,transform' });
    html.classList.remove('abertura', 'abertura-viva');
    abre.remove();
    desliga();
    lenis?.start();
    palco?.atualiza();
    ScrollTrigger.refresh();
  }

  // qualquer gesto leva direto ao hero montado e solta a rolagem
  function pula(e) {
    if (e?.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return;
    pulou = true;
    if (tl) tl.progress(1);
    else { alvo = 1; mostra = 1; carregou = true; } // ainda carregando: o filme nasce já no fim
  }
  const eventos = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  function desliga() { eventos.forEach((n) => removeEventListener(n, pula)); }
  eventos.forEach((n) => addEventListener(n, pula, { passive: true }));
}
