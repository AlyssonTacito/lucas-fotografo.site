// Barra de rolagem própria: a nativa fica escondida (base.css) porque ocupa largura e some enquanto a página está
// travada (abertura, menu); quando voltava, a página inteira pulava de lado. Esta flutua por cima, sem trilho: um fio
// que aparece ao rolar e some parado; no mouse, engrossa ao passar e dá para arrastar. Clara com mistura por
// diferença: aparece igual sobre o papel e sobre as cenas escuras.
export function scrollbar({ lenis }) {
  const html = document.documentElement;
  const barra = document.createElement('div');
  barra.className = 'sbar';
  barra.setAttribute('aria-hidden', 'true');
  barra.innerHTML = '<div class="sbar__alca"></div>';
  document.body.append(barra);
  const alca = barra.firstChild;

  let espera, h = 0;
  const limite = () => Math.max(0, html.scrollHeight - innerHeight);
  const pos = () => (lenis ? lenis.scroll : scrollY);

  function desenha() {
    const max = limite();
    barra.classList.toggle('is-nada', max < 2);
    if (max < 2) return;
    const trilho = barra.clientHeight;
    h = Math.max(36, trilho * (innerHeight / (max + innerHeight)));
    alca.style.height = `${h}px`;
    alca.style.transform = `translateY(${(trilho - h) * Math.min(1, Math.max(0, pos() / max))}px)`;
  }
  function acorda() {
    desenha();
    barra.classList.add('is-on');
    clearTimeout(espera);
    espera = setTimeout(() => { if (!barra.classList.contains('is-arrasto')) barra.classList.remove('is-on'); }, 900);
  }

  if (lenis) lenis.on('scroll', acorda); else addEventListener('scroll', acorda, { passive: true });
  addEventListener('resize', desenha);
  new ResizeObserver(desenha).observe(document.body);
  desenha();

  // arrastar: o deslocamento do ponteiro vira rolagem na proporção do trilho
  let y0 = 0, s0 = 0;
  alca.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    alca.setPointerCapture(e.pointerId);
    y0 = e.clientY; s0 = pos();
    barra.classList.add('is-arrasto', 'is-on');
  });
  alca.addEventListener('pointermove', (e) => {
    if (!barra.classList.contains('is-arrasto')) return;
    const y = s0 + ((e.clientY - y0) / (barra.clientHeight - h)) * limite();
    lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
  });
  const solta = () => { barra.classList.remove('is-arrasto'); acorda(); };
  alca.addEventListener('pointerup', solta);
  alca.addEventListener('pointercancel', solta);
}
