// O rolo: as fotos que passam dentro da lente (e em tela cheia na abertura). Não é vídeo: são fotos em cortes
// secos, cada uma com uma aproximação lenta e uma piscada de obturador na troca, desenhadas num canvas.
// Para trocar as fotos, mude a lista FOTOS. fx e fy dizem onde está o assunto (0 a 1), porque a lente é redonda e
// mostra só o miolo da foto. Fotos em 16:9, com ~1600 px de largura.
import gsap from 'gsap';

export const FOTOS = [
  { src: './img/lente-ringue.webp', fx: 0.5, fy: 0.5 },
  { src: './img/lente-onda.webp', fx: 0.5, fy: 0.5 },
  { src: './img/lente-palco.webp', fx: 0.5, fy: 0.5 },
  { src: './img/lente-parede.webp', fx: 0.5, fy: 0.5 },
  { src: './img/lente-oficina.webp', fx: 0.5, fy: 0.5 },
  { src: './img/lente-estudio.webp', fx: 0.5, fy: 0.5 },
];

const TOMADA = 1.9; // segundos de cada foto na lente
const PISCADA = 0.07; // o preto do obturador entre uma e outra
const APROXIMA = 0.08; // quanto a foto cresce durante a tomada

export function criarRolo() {
  const fotos = FOTOS.map((f) => ({ ...f, img: null }));

  /** baixa as fotos e avisa o progresso (0 a 1). Decodifica fora do quadro, para a troca não engasgar. */
  function carrega(aviso = () => {}) {
    let feitas = 0;
    const uma = async (f) => {
      try {
        const r = await fetch(f.src);
        const blob = await r.blob();
        f.img = await createImageBitmap(blob);
      } catch {
        // sem createImageBitmap ou sem rede: cai na <img> comum
        await new Promise((ok) => { const im = new Image(); im.onload = () => { f.img = im; ok(); }; im.onerror = ok; im.src = f.src; });
      }
      aviso(++feitas / fotos.length);
    };
    return Promise.all(fotos.map(uma));
  }

  /** desenha a foto i cobrindo o canvas, com o assunto no meio e uma aproximação k (1 = justa) */
  function pinta(ctx, w, h, i, k = 1) {
    const f = fotos[((i % fotos.length) + fotos.length) % fotos.length];
    if (!f?.img) { ctx.fillStyle = '#050404'; ctx.fillRect(0, 0, w, h); return; }
    const iw = f.img.width, ih = f.img.height;
    const s = Math.max(w / iw, h / ih) * k;
    const dw = iw * s, dh = ih * s;
    const x = Math.min(0, Math.max(w - dw, w / 2 - f.fx * dw));
    const y = Math.min(0, Math.max(h - dh, h / 2 - f.fy * dh));
    ctx.drawImage(f.img, x, y, dw, dh);
  }

  // a franja RGB: a mesma foto três vezes, um canal de cor em cada, desencontradas de lado
  let aux = null;
  function franja(ctx, w, h, i, k, desvio) {
    if (!aux) aux = document.createElement('canvas');
    if (aux.width !== w || aux.height !== h) { aux.width = w; aux.height = h; }
    const a = aux.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    const canais = [['#ff0000', -desvio], ['#00ff00', 0], ['#0000ff', desvio]];
    const folga = 1 + (2.4 * Math.abs(desvio)) / w; // cada canal um pouco maior, para o desvio não abrir faixa na borda
    for (const [cor, dx] of canais) {
      a.globalCompositeOperation = 'source-over';
      pinta(a, w, h, i, k * folga);
      a.globalCompositeOperation = 'multiply';
      a.fillStyle = cor;
      a.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(aux, dx, 0);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  /** a lente: toca o rolo num canvas pequeno, sozinho, enquanto estiver ligada */
  function lente(canvas) {
    const ctx = canvas.getContext('2d', { alpha: false });
    let i = 0, t0 = 0, viva = false, ultimo = -1, franjaAte = 0;
    function quadro(tempo) {
      if (!t0) t0 = tempo;
      let t = tempo - t0;
      if (t >= TOMADA) { i = (i + 1) % fotos.length; t0 = tempo; t = 0; }
      const w = canvas.width, h = canvas.height;
      if (t < PISCADA && tempo > franjaAte) {
        if (ultimo !== -2) { ctx.fillStyle = '#050404'; ctx.fillRect(0, 0, w, h); ultimo = -2; }
        return;
      }
      const k = 1 + APROXIMA * (t / TOMADA);
      if (tempo < franjaAte) franja(ctx, w, h, i, k, Math.round(w * 0.02 * ((franjaAte - tempo) / 0.3)));
      else pinta(ctx, w, h, i, k);
      ultimo = i;
    }
    return {
      liga() { if (!viva) { viva = true; gsap.ticker.add(quadro); } },
      desliga() { if (viva) { viva = false; gsap.ticker.remove(quadro); } },
      /** começa na foto n, do começo da tomada, com a franja RGB por alguns quadros (a saída da abertura) */
      de(n, comFranja = false) { i = n % fotos.length; t0 = 0; if (comFranja) franjaAte = gsap.ticker.time + 0.3; },
      /** um quadro parado (movimento reduzido) */
      fixa(n = 0) { pinta(ctx, canvas.width, canvas.height, n, 1.02); },
      get indice() { return i; },
    };
  }

  return { carrega, pinta, franja, lente, total: fotos.length };
}
