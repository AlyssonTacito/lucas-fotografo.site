// O hero: a paralaxe do cursor (o nome gigante anda para um lado, o retrato para o outro), a assinatura que se
// desenha e o parágrafo da direita, que entra palavra por palavra no ritmo dela.
import gsap from 'gsap';
import { REDUZIDO, TOQUE, u, clamp } from './ease.js';

export function criarHero({ rolo }) {
  const hero = document.querySelector('.hero');
  const letras = hero.querySelector('.hero__letras');
  const camera = hero.querySelector('.hero__camera');
  const rubrica = hero.querySelector('.hero__rubrica');
  const texto = hero.querySelector('.hero__texto');
  const legenda = hero.querySelector('.hero__legenda');
  const tela = hero.querySelector('.lente__tela');

  // a lente: o canvas tem mais pontos que o tamanho na tela, porque a abertura o mostra muito ampliado
  const lado = innerWidth <= 760 ? 512 : 1024;
  tela.width = lado;
  tela.height = Math.round((lado * tela.offsetHeight) / (tela.offsetWidth || 1)) || lado; // quadrado na lente redonda
  const lente = rolo.lente(tela);

  // o parágrafo vira palavras (cada uma com a própria opacidade) sem mudar o que o leitor de tela lê
  const frase = texto.textContent.trim();
  texto.setAttribute('aria-label', frase);
  texto.innerHTML = frase.split(/\s+/).map((p) => `<span class="p" aria-hidden="true">${p}</span>`).join(' ');
  const palavras = [...texto.querySelectorAll('.p')];

  // paralaxe: o alvo segue o cursor; a posição persegue o alvo no relógio do GSAP
  let ax = 0, ay = 0, x = 0, y = 0, ativa = false;
  function segue() {
    x += (ax - x) * 0.07;
    y += (ay - y) * 0.07;
    if (Math.abs(ax - x) < 0.0005 && Math.abs(ay - y) < 0.0005) return;
    const U = u();
    letras.style.setProperty('--lx', `${(-x * 16 * U).toFixed(2)}px`);
    letras.style.setProperty('--ly', `${(-y * 9 * U).toFixed(2)}px`);
    camera.style.setProperty('--bx', `${(x * 8 * U).toFixed(2)}px`);
    camera.style.setProperty('--by', `${(y * 4 * U).toFixed(2)}px`);
  }
  if (!REDUZIDO && !TOQUE) {
    addEventListener('pointermove', (e) => {
      if (!ativa || e.pointerType !== 'mouse') return;
      ax = clamp((e.clientX / innerWidth) * 2 - 1, -1, 1);
      ay = clamp((e.clientY / innerHeight) * 2 - 1, -1, 1);
    }, { passive: true });
    gsap.ticker.add(segue);
  }

  /** a assinatura se desenha e o parágrafo entra junto, palavra por palavra */
  function assina(tl, em = 0) {
    tl.fromTo(rubrica, { '--t1': 1.02 }, { '--t1': 0, duration: 1.45, ease: 'power1.inOut' }, em)
      .fromTo(rubrica, { '--t2': 1.02 }, { '--t2': 0, duration: 0.4, ease: 'power2.out' }, em + 1.4)
      .fromTo(palavras, { '--o': 0 }, { '--o': 1, duration: 0.3, ease: 'none', stagger: 1.7 / palavras.length }, em + 0.1);
    return tl;
  }

  /** estado de antes da entrada: sem assinatura, sem textos (a abertura parte daqui) */
  function esconde() {
    gsap.set(rubrica, { '--t1': 1.02, '--t2': 1.02 });
    gsap.set(palavras, { '--o': 0 });
    gsap.set(legenda, { opacity: 0 });
    gsap.set(letras, { opacity: 0 });
  }

  // as fotos na lente só existem na abertura: depois o vidro da própria câmera fica à vista e o rolo para
  let semFotos = false;
  function apagaLente() { semFotos = true; lente.desliga(); }

  return {
    hero, camera, letras, legenda, tela, lente, assina, esconde, apagaLente,
    /** liga e desliga o que só importa com o hero à vista (a lente tocando e a paralaxe) */
    vivo(v) { ativa = v; if (REDUZIDO || semFotos) return; v ? lente.liga() : lente.desliga(); },
  };
}
