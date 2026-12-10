// Links internos (#secao). As seções de dentro das cenas presas não têm posição própria na página: o destino sai
// do tempo da cena. Perto, a rolagem anda inteira; longe, salta para uma tela antes e anda o resto (atravessar
// todas as cenas presas em 1 s seria um borrão).
import { alturaTela } from './ease.js';

export function ancoras({ lenis, palco }) {
  function destino(id) {
    if (!id || id === 'inicio') return 0;
    const alvo = document.getElementById(id);
    if (!alvo) return null;
    if (palco?.ancora[id] != null) return palco.posicao(palco.ancora[id]);
    if (id === 'contato') return document.documentElement.scrollHeight - innerHeight;
    return alvo.getBoundingClientRect().top + scrollY + (id === 'campanhas' ? alturaTela() * 0.02 : 0);
  }
  /** o id da seção que está na tela agora (para acender o link no menu) */
  function ondeEstou() {
    const y = scrollY + 2;
    let atual = 'inicio';
    for (const id of ['assinadas', 'manifesto', 'campanhas', 'projeto', 'fora', 'contato']) {
      const d = destino(id);
      if (d !== null && y >= d - alturaTela() * 0.5) atual = id;
    }
    return atual;
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const d = destino(id);
    if (d === null) return;
    e.preventDefault();
    if (!lenis) { scrollTo({ top: d, behavior: 'smooth' }); return; }
    const distancia = Math.abs(d - lenis.scroll);
    if (distancia > innerHeight * 2.5) lenis.scrollTo(d - Math.sign(d - lenis.scroll) * innerHeight, { immediate: true, force: true });
    lenis.scrollTo(d, { duration: 1.3, easing: (t) => 1 - Math.pow(1 - t, 3), force: true });
  });
  return { ondeEstou };
}
