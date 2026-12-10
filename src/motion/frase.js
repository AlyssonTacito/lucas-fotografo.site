// A frase: a versão em pontos (um canvas atrás das linhas, desenhado uma vez) e o enchimento por tempo, linha a
// linha, por uma borda inclinada. Quem chama enche() e esvazia() é o palco, num marco da rolagem.
import gsap from 'gsap';

export function criarFrase() {
  const el = document.querySelector('.frase');
  const bloco = el.querySelector('.frase__bloco');
  // a unidade que enche: a linha inteira no desktop, cada parte dela no celular (onde as partes são as linhas)
  const linhas = [...el.querySelectorAll(innerWidth <= 760 ? '.frase__parte' : '.frase__linha')];
  const canvas = el.querySelector('.frase__pontos');
  let tl = null;

  /** desenha as linhas no canvas com a mesma fonte e a mesma posição do texto, e deixa só os pontos */
  function pontilha() {
    const w = bloco.offsetWidth, h = bloco.offsetHeight;
    if (!w || !h) return;
    const esc = Math.min(3, 3600 / w); // o canvas tem mais pontos que a tela: a frase chega 4,6 vezes maior
    canvas.width = Math.round(w * esc);
    canvas.height = Math.round(h * esc);
    const ctx = canvas.getContext('2d');
    const cs = getComputedStyle(linhas[0]);
    const corpo = parseFloat(cs.fontSize);
    ctx.setTransform(esc, 0, 0, esc, 0, 0);
    ctx.font = `${cs.fontWeight} ${corpo}px ${cs.fontFamily}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(211, 202, 189, 0.34)';
    for (const l of linhas) {
      const texto = l.textContent.trim().replace(/\s+/g, ' ').toUpperCase();
      const m = ctx.measureText(texto);
      const sobe = m.fontBoundingBoxAscent, desce = m.fontBoundingBoxDescent;
      // a caixa da linha centra a altura da fonte dentro do line-height
      const base = l.offsetTop + (l.offsetHeight - (sobe + desce)) / 2 + sobe;
      ctx.fillText(texto, l.offsetLeft + parseFloat(cs.paddingLeft), base);
    }
    // a retícula: um ladrilho com um ponto; "destination-in" deixa do texto só o que cai em cima dos pontos
    const passo = Math.max(4, Math.round(corpo * 0.036 * esc));
    const ladrilho = document.createElement('canvas');
    ladrilho.width = ladrilho.height = passo;
    const t = ladrilho.getContext('2d');
    t.beginPath();
    t.arc(passo / 2, passo / 2, passo * 0.31, 0, Math.PI * 2);
    t.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = ctx.createPattern(ladrilho, 'repeat');
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
  }

  function enche() {
    tl?.kill();
    tl = gsap.timeline()
      .to(linhas, { '--x': 1, duration: 0.75, ease: 'kr-io', stagger: 0.14 })
      .to(el, { '--fim-op': 1, duration: 0.8, ease: 'power2.out' }, 0.45)
      // cheia, a frase não precisa mais dos pontos por baixo (sobrariam na borda das letras)
      .to(canvas, { opacity: 0, duration: 0.3, ease: 'none' }, '>-0.25');
  }
  function esvazia() {
    tl?.kill();
    tl = gsap.timeline()
      .set(canvas, { opacity: 1 })
      .to(linhas, { '--x': 0, duration: 0.4, ease: 'power2.in', stagger: { each: 0.05, from: 'end' } })
      .to(el, { '--fim-op': 0, duration: 0.3, ease: 'power1.in' }, 0);
  }

  pontilha();
  let espera = 0;
  addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(pontilha, 200); });
  return { enche, esvazia, pontilha };
}
