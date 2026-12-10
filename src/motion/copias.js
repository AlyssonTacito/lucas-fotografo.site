// As cópias assinadas: sob o cursor o papel inclina para ele, uma mancha de luz passa por cima (papel brilhante) e
// o selo holográfico gira. Só com movimento de mouse de verdade (com a página rolando o hover descansa); no toque,
// a cópia acende por um instante.
import { rolando } from './rolando.js';
import { REDUZIDO } from './ease.js';

export function copias() {
  const todas = [...document.querySelectorAll('.copia')];
  const solta = (c) => {
    c.classList.remove('is-viva');
    c.style.removeProperty('--rx');
    c.style.removeProperty('--ry');
  };

  for (const c of todas) {
    const papel = c.querySelector('.copia__papel');
    if (!papel) continue;
    papel.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || rolando.on) return;
      const r = papel.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.classList.add('is-viva');
      if (!REDUZIDO) {
        c.style.setProperty('--ry', `${((x - 0.5) * 16).toFixed(2)}deg`);
        c.style.setProperty('--rx', `${((0.5 - y) * 11).toFixed(2)}deg`);
      }
      c.style.setProperty('--lx', `${(x * 100).toFixed(1)}%`);
      c.style.setProperty('--ly', `${(y * 100).toFixed(1)}%`);
      c.style.setProperty('--holo', (x * 220 + y * 80).toFixed(0));
    });
    papel.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') solta(c); });
    // toque: a luz acende no ponto tocado e apaga sozinha
    papel.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      const r = papel.getBoundingClientRect();
      c.style.setProperty('--lx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      c.style.setProperty('--ly', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      c.classList.add('is-viva');
      clearTimeout(c._apaga);
      c._apaga = setTimeout(() => solta(c), 1100);
    });
  }
  rolando.sub((v) => { if (v) todas.forEach(solta); });
}
