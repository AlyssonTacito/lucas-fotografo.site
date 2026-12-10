// Títulos gigantes de margem a margem ([data-justa]): o tamanho da letra é o que faz a linha ocupar a largura inteira
// da caixa. Mede com a fonte de verdade já carregada e refaz quando a janela muda.
export function justa() {
  const els = [...document.querySelectorAll('[data-justa]')];
  // data-justa="palavras": no celular cada palavra vira uma linha, e a mais larga é a que ocupa a largura
  const celular = innerWidth <= 760;
  for (const el of els) {
    if (el.firstElementChild) continue;
    const texto = el.textContent.trim();
    const partes = celular && el.dataset.justa === 'palavras' ? texto.split(/\s+/) : [texto];
    el.innerHTML = partes.map((p) => `<span style="display:${partes.length > 1 ? 'table' : 'inline-block'};margin:0 auto">${p}</span>`).join('');
  }
  function mede() {
    for (const el of els) {
      el.style.fontSize = '';
      const base = parseFloat(getComputedStyle(el).fontSize);
      const largura = Math.max(...[...el.children].map((c) => c.getBoundingClientRect().width));
      if (largura > 0) el.style.fontSize = `${((base * el.clientWidth) / largura) * 0.995}px`;
    }
  }
  mede();
  let espera = 0;
  addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(mede, 120); });
}
