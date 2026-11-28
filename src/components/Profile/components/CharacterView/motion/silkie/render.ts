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
export const GRIP_Y = 650;
export const FLOOR_Y = 840;
export const PIVOT_L = { x: 317, y: 650 };
export const PIVOT_R = { x: 708, y: 650 };

const BARBELL_W = 1052;
const BARBELL_H = 263;
const BARBELL_CENTER_Y = 132;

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

function randRange(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function featherVanePath(length: number, widthL: number, widthR: number) {
  return `M0,0
    C${widthR * 0.55},${length * 0.1} ${widthR},${length * 0.55} ${widthR * 0.35},${length * 0.9}
    L0,${length}
    L${-widthL * 0.35},${length * 0.9}
    C${-widthL},${length * 0.55} ${-widthL * 0.55},${length * 0.1} 0,0 Z`;
}

function renderFeather(
  x: number,
  y: number,
  length: number,
  baseRot: number,
  mainColor: string,
  shaftColor: string,
) {
  const widthL = length * 0.22;
  const widthR = length * 0.3;

  const group = el('g', {
    class: 'feather',
    'data-x': x,
    'data-y': y,
    'data-rot': baseRot,
    'data-amp': randRange(0.7, 1.3).toFixed(2),
    'data-speed': randRange(0.7, 1.4).toFixed(2),
    'data-seed': randRange(0, Math.PI * 2).toFixed(2),
    transform: `translate(${x},${y}) rotate(${baseRot})`,
  });

  group.appendChild(
    el('path', {
      d: featherVanePath(length, widthL, widthR),
      fill: mainColor,
      opacity: 0.85,
    }),
  );

  group.appendChild(
    el('line', {
      x1: 0,
      y1: length * 0.06,
      x2: 0,
      y2: length * 0.96,
      stroke: shaftColor,
      'stroke-width': Math.max(0.6, length * 0.04),
      'stroke-linecap': 'round',
      opacity: 0.6,
    }),
  );

  const barbGroup = el('g', {
    stroke: shaftColor,
    'stroke-width': Math.max(0.5, length * 0.025),
    'stroke-linecap': 'round',
    opacity: 0.35,
  });
  const barbCount = 4;
  for (let i = 1; i <= barbCount; i++) {
    const by = length * (0.15 + (i / (barbCount + 1)) * 0.7);
    barbGroup.appendChild(
      el('path', { d: `M0,${by} L${widthR * 0.8},${by - length * 0.06}` }),
    );
    barbGroup.appendChild(
      el('path', { d: `M0,${by} L${-widthL * 0.8},${by - length * 0.06}` }),
    );
  }
  group.appendChild(barbGroup);

  return group;
}

function renderFeathers(root: SVGGElement) {
  const feathers = el('g', {
    id: 'feathers',
    transform: 'translate(512, 450) scale(6.4)',
  });

  const featherColors: [string, string][] = [
    ['#3d3d3d', '#5a5a5a'],
    ['#4a4a4a', '#666666'],
    ['#565656', '#767676'],
    ['#2f2f2f', '#4a4a4a'],
  ];

  const positions = [
    { x: -50, y: -10 },
    { x: 50, y: 2 },
    { x: -42, y: 30 },
    { x: 44, y: 38 },
    { x: -30, y: -35 },
    { x: 32, y: -30 },
    { x: -55, y: 15 },
    { x: 58, y: 20 },
    { x: 0, y: -55 },
    { x: -18, y: 48 },
  ];

  const outwardScale = 1.35;

  positions.forEach((pos, i) => {
    const [mainColor, shaftColor] = featherColors[i % featherColors.length];
    const length = randRange(14, 22);
    const baseRot = randRange(-35, 35);

    const x = pos.x * outwardScale;
    const y = pos.y * outwardScale;

    feathers.appendChild(
      renderFeather(x, y, length, baseRot, mainColor, shaftColor),
    );
  });

  root.appendChild(feathers);
}

export function renderSilkie(svg: SVGSVGElement) {
  const dir = '/chars/silkie';
  const sharedDir = '/chars/gym-equipment';
  svg.setAttribute('viewBox', '-120 -260 1264 1384');

  const legs = el('g', { id: 'legs' });
  legs.appendChild(part(`${dir}/feet.png`));
  svg.appendChild(legs);

  const root = el('g', { id: 'root' }) as SVGGElement;
  root.appendChild(barbell('barbellBack', `${sharedDir}/barbell-long.png`));

  const body = part(`${dir}/body.png`);
  body.setAttribute('id', 'body');
  root.appendChild(body);
  root.appendChild(barbell('barbellFront', `${sharedDir}/barbell-long.png`));

  const wingL = el('g', { id: 'wingL' });
  wingL.appendChild(part(`${dir}/wingL.png`));
  root.appendChild(wingL);

  const wingR = el('g', { id: 'wingR' });
  wingR.appendChild(part(`${dir}/wingR.png`));
  root.appendChild(wingR);

  renderFeathers(root);
  svg.appendChild(root);
}
