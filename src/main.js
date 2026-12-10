// O CSS não entra por aqui: vem em <link> no index.html (importado pelo JS, a página aparecia crua no recarregamento).
window.__kromo = true; // avisa a trava do index.html que o JS subiu (senão a abertura cai em 4 s)
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REDUZIDO } from './motion/ease.js';
import { criarScroll } from './motion/smooth.js';
import { criarGuia } from './motion/guia.js';
import { scrollbar } from './motion/scrollbar.js';
import './motion/rolando.js';
import { justa } from './motion/justa.js';
import { criarRolo } from './motion/rolo.js';
import { criarHero } from './motion/hero.js';
import { criarFrase } from './motion/frase.js';
import { criarPalco } from './motion/palco.js';
import { copias } from './motion/copias.js';
import { campanhas } from './motion/campanhas.js';
import { projeto } from './motion/projeto.js';
import { fim } from './motion/fim.js';
import { nav } from './motion/nav.js';
import { menu } from './motion/menu.js';
import { ancoras } from './motion/ancoras.js';
import { abertura } from './motion/abertura.js';

// nada transiciona do estilo de antes do CSS: as transições voltam depois do primeiro quadro pintado
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('assentou')));
if (location.hash === '') scrollTo(0, 0);

// a composição do celular e a do desktop nascem em pontos diferentes do script: se a janela cruza a fronteira,
// a página recomeça
matchMedia('(max-width: 760px)').addEventListener('change', () => location.reload());

const lenis = criarScroll();
if (import.meta.env.DEV) {
  window.__lenis = lenis; // auditoria headless
  window.__gsap = gsap;
  if (window.__lento) gsap.globalTimeline.timeScale(window.__lento); // quadros da abertura em câmera lenta
}
criarGuia({ lenis });
scrollbar({ lenis });
const rolo = criarRolo();

// os títulos justificados e a frase em pontos precisam da fonte de verdade para medir (com teto de 1,5 s)
const fonte = Promise.race([
  Promise.all([
    document.fonts.load('900 100px "Big Shoulders Display Variable"'),
    document.fonts.load('800 100px "Big Shoulders Display Variable"'),
    document.fonts.load('400 16px "Hanken Grotesk Variable"'),
  ]),
  new Promise((r) => setTimeout(r, 1500)),
]);
fonte.then(() => {
  justa();
  const hero = criarHero({ rolo });
  const frase = criarFrase();
  const palco = criarPalco({ hero, frase });
  copias();
  campanhas();
  const proj = projeto();
  fim();
  const barra = nav({ palco, projeto: proj });
  const links = ancoras({ lenis, palco });
  menu({ lenis, ondeEstou: links.ondeEstou });
  abertura({ lenis, hero, rolo, palco });
  ScrollTrigger.refresh();
  lenis?.resize();
  barra?.atualiza();
  // movimento reduzido: sem abertura (index.html), e as entradas por marco viram troca seca; o que segue a rolagem
  // continua seguindo o gesto da pessoa
  if (REDUZIDO) gsap.globalTimeline.timeScale(1000);
});
