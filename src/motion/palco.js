// A cena presa: a rolagem conduz o painel escuro que sobe por cima do hero com a borda inclinada, o voo da primeira
// cópia até o trilho, o trilho lateral, a frase que chega gigante e a pilha de bastidores. Tudo o que é contínuo
// segue a posição da página; só o enchimento da frase toca por tempo, num marco.
// Os tempos estão em telas de rolagem, em T (desktop) e TC (celular). Para alongar ou encurtar um trecho, mude ali.
// No celular o trilho é uma rolagem lateral nativa (o dedo arrasta as cópias): a rolagem vertical não as move.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { alturaTela, u, lerp, clamp, faixa, suave, saida, CELULAR } from './ease.js';

// antes de tudo, o cartaz de divulgação sobe por cima do hero e fica um tempo parado; o resto anda C telas depois
const C = 1.3, CC = 1.15;
const depois = (o, d) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => x + d) : v + d]));
export const T = {
  cartaz: [0, C], // o cartaz sobe e fica
  ...depois({
    sobe: [0, 0.95], // o painel cobre o hero (e o cartaz) e a cópia voa
    trilho: [0.95, 3.85], // as cópias andam de lado
    frase: [2.85, 3.85], // a frase chega da direita, encolhendo
    enche: 3.5, // marco: a frase enche de cor (ainda assentando)
    pilha: 4.3, // as fotos de bastidor começam a subir
    fim: 5.9, // a cena solta
  }, C),
};
export const TC = {
  cartaz: [0, CC],
  ...depois({
    sobe: [0, 0.9],
    trilho: [0.9, 1.5], // o trilho fica parado na tela (quem anda de lado é o dedo)
    frase: [1.5, 2.25], // o trilho sai por cima e a frase chega, encolhendo
    enche: 2.0,
    pilha: 2.6,
    fim: 3.95,
  }, CC),
};
const VOLTA = 360; // graus que a cópia gira no voo
const REPOUSO = [-8, 12, 2]; // onde cada foto da pilha pousa (em u, a partir do meio da tela)

export function criarPalco({ hero, frase }) {
  const secao = document.querySelector('.palco');
  const painel = secao.querySelector('.painel');
  const trilho = secao.querySelector('.trilho');
  const regua = secao.querySelector('.regua');
  const voa = secao.querySelector('.copia--voa');
  const fraseEl = secao.querySelector('.frase');
  const cartaz = secao.querySelector('.cartaz');
  const bloco = secao.querySelector('.frase__bloco');
  const pilha = [...secao.querySelectorAll('.insta')].map((el) => ({ el, giro: parseFloat(el.style.getPropertyValue('--giro')) || 0 }));
  const celular = CELULAR();
  const t = celular ? TC : T;
  secao.style.setProperty('--palco-telas', (t.fim + 1).toFixed(2));

  let W = 0, H = 0, U = 1, vx0 = 0, vy0 = 0, vk0 = 0.6, xFim = 0, cheia = false, lado = 0;
  const estado = { ye: 1e5, yd: 1e5, s: 0 };

  function mede() {
    W = innerWidth; H = alturaTela(); U = u();
    if (celular) {
      // do pé esquerdo do hero (metade do tamanho) até a primeira vaga do trilho
      vk0 = 0.5;
      vx0 = -4 * U;
      vy0 = H - 20 * U - voa.querySelector('.copia__papel').offsetHeight * vk0 - voa.offsetTop;
    } else {
      vk0 = 0.6;
      vx0 = 40 * U - (W / 2 - 170 * U); // do canto esquerdo do hero até a primeira vaga do trilho
      vy0 = 254 * U;
      xFim = -(W / 2 + 2130 * U + 250 * U + 70 * U); // a última cópia sai inteira pela esquerda
    }
  }

  function quadro() {
    const s = clamp(-secao.getBoundingClientRect().top / H, 0, t.fim + 1);
    estado.s = s;

    // o painel: o canto direito da borda sobe na frente e o esquerdo vai atrás (nasce e chega reta)
    const w = faixa(s, t.sobe[0], t.sobe[1]);
    const yd = H * (1 - clamp(w / 0.75)), ye = H * (1 - clamp((w - 0.25) / 0.75));
    estado.ye = ye; estado.yd = yd;
    painel.style.setProperty('--ye', `${ye.toFixed(1)}px`);
    painel.style.setProperty('--yd', `${yd.toFixed(1)}px`);
    painel.style.visibility = w > 0 ? 'visible' : 'hidden';
    hero.hero.style.visibility = w < 1 ? 'visible' : 'hidden';

    // o cartaz: sobe de baixo, um pouco torto, e assenta no meio; o hero escurece atrás. Some quando o painel cobre
    if (cartaz) {
      const c = saida(faixa(s, t.cartaz[0] + 0.05, t.cartaz[0] + 0.75), 2.2);
      cartaz.style.setProperty('--cy', `${lerp(H * 1.05, 0, c).toFixed(1)}px`);
      cartaz.style.setProperty('--cr', `${lerp(7, -1.5, c).toFixed(2)}deg`);
      cartaz.style.setProperty('--cv', c.toFixed(3));
      cartaz.style.visibility = c > 0 && w < 1 ? 'visible' : 'hidden';
    }
    hero.vivo(w < 1);

    const q = faixa(s, t.frase[0], t.frase[1]);
    const e = suave(faixa(w, 0.04, 0.94));
    let x = 0;
    if (celular) {
      // o trilho entra da direita com o painel; depois, quando a frase vem, sobe e some junto com o título
      const some = faixa(s, t.frase[0] - 0.12, t.frase[0] + 0.32);
      const sobe = -some * 0.3 * H;
      trilho.style.setProperty('--trilho-x', `${(w < 1 ? lerp(0.5 * W, 0, saida(w, 2)) : 0).toFixed(1)}px`);
      trilho.style.setProperty('--trilho-y', `${sobe.toFixed(1)}px`);
      trilho.style.opacity = (1 - some).toFixed(3);
      trilho.style.visibility = some < 1 ? 'visible' : 'hidden';
      painel.style.setProperty('--titulo-op', (1 - some).toFixed(3));
      voa.style.setProperty('--vx', `${(w < 1 ? lerp(vx0, 0, e) : -lado).toFixed(1)}px`);
      voa.style.setProperty('--vy', `${(lerp(vy0, 0, e) - Math.sin(Math.PI * e) * 30 * U + sobe).toFixed(1)}px`);
      voa.style.setProperty('--some', some.toFixed(3)); // a opacidade da cópia é da abertura; aqui some só o miolo dela
      voa.style.visibility = some < 1 ? 'visible' : 'hidden';
      bloco.style.setProperty('--fs', lerp(2.4, 1, saida(q, 2.2)).toFixed(4));
      bloco.style.setProperty('--fx', '0px');
      fraseEl.style.opacity = saida(q, 1.4).toFixed(3);
    } else {
      // o trilho: entra da direita enquanto o painel sobe e depois anda preso à rolagem
      const r = faixa(s, t.trilho[0], t.trilho[1]);
      x = w < 1 ? lerp(0.42 * W, 0, saida(w, 2)) : r * xFim;
      trilho.style.setProperty('--trilho-x', `${x.toFixed(1)}px`);
      regua.style.setProperty('--regua-x', `${(0.45 * (w < 1 ? x * 0.5 : x)).toFixed(1)}px`);
      painel.style.setProperty('--titulo-op', (1 - faixa(s, t.frase[0] + 0.1, t.frase[0] + 0.7)).toFixed(3));
      voa.style.setProperty('--vx', `${(w < 1 ? lerp(vx0, 0, e) : x).toFixed(1)}px`);
      voa.style.setProperty('--vy', `${(lerp(vy0, 0, e) - Math.sin(Math.PI * e) * 46 * U).toFixed(1)}px`);
      voa.style.visibility = r < 1 ? 'visible' : 'hidden';
      // a frase: chega da direita 4,6 vezes maior e encolhe até o lugar
      bloco.style.setProperty('--fs', lerp(4.6, 1, saida(q, 2.4)).toFixed(4));
      bloco.style.setProperty('--fx', `${lerp(1.9 * W, 0, saida(q, 1.7)).toFixed(1)}px`);
    }
    // a primeira cópia: do hero (reduzida) até a vaga, com uma volta inteira no caminho
    voa.style.setProperty('--vk', lerp(vk0, 1, e).toFixed(4));
    voa.style.setProperty('--volta', `${(VOLTA * e).toFixed(2)}deg`);
    // qual face do papel está virada para a tela (o Safari não esconde a de trás sozinho)
    voa.classList.toggle('is-costas', Math.cos((VOLTA * e * Math.PI) / 180) < 0);
    voa.style.setProperty('--leg', faixa(w, 0.78, 1).toFixed(3));
    fraseEl.style.visibility = q > 0 ? 'visible' : 'hidden';

    // o fundo vai do preto para o preto tingido enquanto a frase chega, e volta com a pilha. As duas passagens levam
    // cerca de uma tela de rolagem cada: mais curtas, a cor troca de repente
    const tinge = suave(faixa(s, t.frase[0] + 0.05, t.frase[1] + 0.1));
    const volta = suave(faixa(s, t.pilha + 0.1, Math.min(t.pilha + 1.5, t.fim - 0.08)));
    painel.style.setProperty('--tinta-op', (tinge * (1 - volta)).toFixed(3));
    if (s >= t.enche && !cheia) { cheia = true; frase.enche(); }
    else if (s < t.enche - 0.5 && cheia) { cheia = false; frase.esvazia(); }

    // a pilha: cada foto sobe presa à rolagem e pousa torta
    const passo = celular ? 0.36 : 0.42, dura = celular ? 0.5 : 0.56;
    pilha.forEach(({ el, giro }, k) => {
      const p = faixa(s, t.pilha + k * passo, t.pilha + k * passo + dura);
      const a = saida(p, 1.7);
      el.style.setProperty('--iy', `${lerp(H / 2 + (celular ? 220 : 300) * U, REPOUSO[k] * U, a).toFixed(1)}px`);
      el.style.setProperty('--ir', `${lerp(giro * 2.6, giro, a).toFixed(2)}deg`);
      el.style.visibility = p > 0 ? 'visible' : 'hidden';
    });
  }

  // celular: a primeira cópia mora fora do trilho (ela vem voando), então anda de lado junto com ele
  if (celular) trilho.addEventListener('scroll', () => { lado = trilho.scrollLeft; voa.style.setProperty('--vx', `${-lado}px`); }, { passive: true });

  mede();
  ScrollTrigger.create({ trigger: secao, start: 'top bottom', end: 'bottom top', onUpdate: quadro, onRefresh: () => { mede(); quadro(); } });
  quadro();

  return {
    estado,
    atualiza: quadro,
    /** a posição da página (px) em que a cena está num tempo t, para os links do menu */
    posicao: (tempo) => secao.offsetTop + tempo * H,
    /** o tempo da cena em que cada âncora está à vista */
    ancora: { assinadas: t.sobe[1] + 0.05, manifesto: t.frase[1] + 0.05 },
  };
}
