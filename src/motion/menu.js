// O menu de tela cheia: abre e fecha pelo botão, fecha com Esc e ao escolher um link (que rola até a seção). A
// página não rola com ele aberto. O link da seção em que a pessoa está fica aceso.
export function menu({ lenis, ondeEstou }) {
  const html = document.documentElement;
  const botao = document.querySelector('.nav__menu');
  const painel = document.getElementById('menu');
  const main = document.querySelector('main');
  if (!botao || !painel) return;
  const links = [...painel.querySelectorAll('.menu__link')];
  // cada rótulo ganha um span, que sobe de dentro da máscara do link
  links.forEach((a, i) => { a.style.setProperty('--i', i); a.innerHTML = `<span>${a.textContent}</span>`; });

  const aberto = () => html.classList.contains('menu-aberto');
  function abre(v) {
    if (v === aberto()) return;
    html.classList.toggle('menu-aberto', v);
    botao.setAttribute('aria-expanded', String(v));
    botao.setAttribute('aria-label', v ? 'Fechar o menu' : 'Abrir o menu');
    painel.setAttribute('aria-hidden', String(!v));
    painel.inert = !v;
    if (main) main.inert = v;
    if (v) {
      lenis?.stop();
      const id = ondeEstou?.();
      links.forEach((a) => a.classList.toggle('is-atual', a.getAttribute('href') === `#${id}`));
    } else {
      lenis?.start();
    }
  }
  botao.addEventListener('click', () => abre(!aberto()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && aberto()) { abre(false); botao.focus(); } });
  painel.addEventListener('click', (e) => { if (e.target.closest('a')) abre(false); });
  return { abre };
}
