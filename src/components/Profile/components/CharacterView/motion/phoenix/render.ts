const NS = 'http://www.w3.org/2000/svg';

function el(tag: string, attrs: Record<string, string | number>) {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key, value]) =>
    node.setAttribute(key, String(value)),
  );
  return node;
}

function part(href: string) {
  return el('image', { href, x: 0, y: 0, width: 1024, height: 1024 });
}

export const CX = 512;
export const GRIP_Y = 620;
export const FLOOR_Y = 840;
export const PIVOT_L = { x: 290, y: 560 };
export const PIVOT_R = { x: 734, y: 560 };

const BARBELL_W = 900;
const BARBELL_H = 225;
const BARBELL_CENTER_Y = 112;

function barbell(id: 'barbellBack' | 'barbellFront', src: string) {
  const outer = el('g', { id, opacity: 0 });
  const inner = el('g', { transform: `translate(${CX}, ${GRIP_Y})` });
  inner.appendChild(
    el('image', {
      href: src,
      x: -BARBELL_W / 2,
      y: -BARBELL_CENTER_Y,
      width: BARBELL_W,
      height: BARBELL_H,
    }),
  );
  outer.appendChild(inner);
  return outer;
}

function renderFlame(svg: SVGSVGElement, root: SVGGElement) {
  let defs = svg.querySelector('defs');
  if (!defs) {
    defs = el('defs', {}) as SVGDefsElement;
    if (svg.firstChild) svg.insertBefore(defs, svg.firstChild);
    else svg.appendChild(defs);
  }

  if (!svg.getElementById('flameBlur')) {
    const filter = el('filter', {
      id: 'flameBlur',
      x: '-50%',
      y: '-50%',
      width: '200%',
      height: '200%',
    });
    filter.appendChild(
      el('feGaussianBlur', {
        in: 'SourceGraphic',
        stdDeviation: '5',
        result: 'blur',
      }),
    );
    defs.appendChild(filter);
  }

  const placement = el('g', {
    id: 'flamePlacement',
    transform: 'translate(512, 450) scale(6.4)',
  });
  const flame = el('g', {
    id: 'flame',
    filter: 'url(#flameBlur)',
    opacity: 0.7,
  });
  const flamePath = (scaleX: number) => `
    M${-28 * scaleX},38
    C${-45 * scaleX},43 ${-72 * scaleX},10 -55,-30
    C-42,-60 -20,-85 50,-85
    C20,-85 42,-60 55,-30
    C${72 * scaleX},10 ${45 * scaleX},43 0,28 Z
  `;
  flame.appendChild(el('path', { d: flamePath(1.4), fill: '#FF4400' }));
  flame.appendChild(el('path', { d: flamePath(1.26), fill: '#FFD700' }));
  flame.appendChild(el('path', { d: flamePath(1.01), fill: '#FFFFE0' }));
  flame.setAttribute('transform', 'translate(0, 40)');

  placement.appendChild(flame);
  root.insertBefore(placement, root.firstChild);
}

export function renderPhoenix(svg: SVGSVGElement) {
  const dir = '/chars/phoenix';
  const sharedDir = '/chars/gym-equipment';
  svg.setAttribute('viewBox', '-120 -260 1264 1384');

  const legs = el('g', { id: 'legs' });
  legs.appendChild(part(`${dir}/feet.png`));
  svg.appendChild(legs);

  const root = el('g', { id: 'root' }) as SVGGElement;
  const tail = el('g', { id: 'tail' });
  tail.appendChild(part(`${dir}/tail.png`));
  root.appendChild(tail);

  const wingL = el('g', { id: 'wingL' });
  wingL.appendChild(part(`${dir}/wingL.png`));
  root.appendChild(wingL);

  const wingR = el('g', { id: 'wingR' });
  wingR.appendChild(part(`${dir}/wingR.png`));
  root.appendChild(wingR);

  root.appendChild(barbell('barbellBack', `${sharedDir}/barbell-long.png`));
  const body = part(`${dir}/body.png`);
  body.setAttribute('id', 'body');
  root.appendChild(body);
  root.appendChild(barbell('barbellFront', `${sharedDir}/barbell-long.png`));

  renderFlame(svg, root);
  svg.appendChild(root);
}
