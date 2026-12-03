import { CX, FLOOR_Y, GRIP_Y, PIVOT_L, PIVOT_R } from './render';

import type { AnimContext, AnimName } from '../types';

type AnimFn = (ctx: AnimContext) => void;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const squash = (sy: number, sx = 1) =>
  `translate(${CX}, ${FLOOR_Y}) scale(${sx}, ${sy}) translate(${-CX}, ${-FLOOR_Y})`;

const applyFlameFlicker = (flame: SVGGElement | null, t: number) => {
  if (!flame) return;

  const children = flame.children;
  if (children.length < 3) return;

  const outer = children[0] as SVGPathElement;
  const mid = children[1] as SVGPathElement;
  const inner = children[2] as SVGPathElement;

  const time = t * 7;

  const outerX = Math.sin(time * 0.8) * 5;
  const outerScaleY = 1 + Math.sin(time * 0.4) * 0.08;
  outer.setAttribute(
    'transform',
    `translate(${outerX}, 0) scale(1, ${outerScaleY})`,
  );

  const midPhase = (Math.sin(time) + 1) / 2;
  const midY = -5 + midPhase * -20;
  const midScaleY = 0.9 + midPhase * 0.2;
  mid.setAttribute('transform', `translate(0, ${midY}) scale(1, ${midScaleY})`);

  const innerPhase = (Math.sin(time) + 1) / 2;
  const innerY = -10 + innerPhase * -35;
  const innerScaleY = 0.8 + innerPhase * 0.25;
  inner.setAttribute(
    'transform',
    `translate(0, ${innerY}) scale(1, ${innerScaleY})`,
  );

  const innerOpacity = 0.7 + Math.sin(time * 2) * 0.2;
  inner.setAttribute('opacity', String(innerOpacity));

  flame.setAttribute('transform', 'translate(0, 40)');
};

const animateTail = (root: SVGGElement, angle: number) => {
  root
    .querySelector('#tail')
    ?.setAttribute('transform', `rotate(${angle}, 750, 730)`);
};

const idle: AnimFn = (ctx) => {
  ctx.barbellBack.setAttribute('opacity', '0');
  ctx.barbellFront.setAttribute('opacity', '0');
  const p = Math.sin(ctx.t * 3);
  ctx.root.setAttribute('transform', squash(1 + p * 0.015, 1 - p * 0.01));
  ctx.wingL?.setAttribute(
    'transform',
    `rotate(${p * 2}, ${PIVOT_L.x}, ${PIVOT_L.y})`,
  );
  ctx.wingR?.setAttribute(
    'transform',
    `rotate(${-p * 2}, ${PIVOT_R.x}, ${PIVOT_R.y})`,
  );
  animateTail(ctx.root, p * 2.5);
  applyFlameFlicker(ctx.flame, ctx.t);
};

const squat: AnimFn = (ctx) => {
  const { root, barbellBack, barbellFront, wingL, wingR, legs, t } = ctx;
  barbellBack.setAttribute('opacity', '1');
  barbellFront.setAttribute('opacity', '0');
  const p = (Math.sin(t * 2) + 1) / 2;
  root.setAttribute('transform', squash(1 - 0.08 * p, 1 + 0.015 * p));
  legs?.setAttribute('transform', `translate(0, ${-24 * p})`);

  const body = root.querySelector('#body');
  if (wingL) root.appendChild(wingL);
  if (wingR) root.appendChild(wingR);
  root.appendChild(barbellBack);
  if (body) root.appendChild(body);
  barbellBack.setAttribute('transform', 'translate(0, -35)');
  wingL?.setAttribute(
    'transform',
    `translate(20, 90) translate(${PIVOT_L.x}, ${PIVOT_L.y}) rotate(${-35 + p * 4}) scale(1, -1) translate(${-PIVOT_L.x}, ${-PIVOT_L.y})`,
  );
  wingR?.setAttribute(
    'transform',
    `translate(-20, 90) translate(${PIVOT_R.x}, ${PIVOT_R.y}) rotate(${35 - p * 4}) scale(1, -1) translate(${-PIVOT_R.x}, ${-PIVOT_R.y})`,
  );
  animateTail(root, p * 3);
  applyFlameFlicker(ctx.flame, t);
};

const deadlift: AnimFn = (ctx) => {
  const { root, barbellBack, barbellFront, wingL, wingR, legs, t } = ctx;
  barbellBack.setAttribute('opacity', '0');
  barbellFront.setAttribute('opacity', '1');
  const p = (Math.sin(t * 1.5 - Math.PI / 2) + 1) / 2;
  const barY = lerp(900, GRIP_Y + 160, p);
  const dy = barY - GRIP_Y;
  barbellFront.setAttribute('transform', `translate(-8, ${dy})`);
  const wingDy = dy - 12;
  const wingDx = PIVOT_R.x - PIVOT_L.x - 124;
  if (wingL) root.appendChild(wingL);
  if (wingR) root.appendChild(wingR);
  wingL?.setAttribute(
    'transform',
    `translate(${wingDx - 8}, ${wingDy}) rotate(${p * 12}, ${PIVOT_L.x}, ${PIVOT_L.y})`,
  );
  wingR?.setAttribute(
    'transform',
    `translate(${-wingDx - 8}, ${wingDy}) rotate(${-p * 12}, ${PIVOT_R.x}, ${PIVOT_R.y})`,
  );
  animateTail(root, p * 2);
  applyFlameFlicker(ctx.flame, t);
  root.setAttribute('transform', squash(lerp(0.94, 1, p), lerp(1.03, 1, p)));
  legs?.setAttribute('transform', `translate(0, ${-12 * (1 - p)})`);
};

const ohp: AnimFn = (ctx) => {
  const { root, barbellBack, barbellFront, wingL, wingR, t } = ctx;
  barbellBack.setAttribute('opacity', '0');
  barbellFront.setAttribute('opacity', '1');
  const p = (Math.sin(t * 2) + 1) / 2;
  const barY = lerp(GRIP_Y - 30, 390, p);
  const dy = barY - GRIP_Y;
  root.appendChild(barbellFront);
  barbellFront.setAttribute('transform', `translate(-8, ${dy})`);
  const wingDy = dy + 2 * (GRIP_Y - PIVOT_L.y);
  if (wingL) root.appendChild(wingL);
  if (wingR) root.appendChild(wingR);
  root.appendChild(barbellFront);
  wingL?.setAttribute(
    'transform',
    `translate(8, ${wingDy}) translate(${PIVOT_L.x}, ${PIVOT_L.y}) rotate(-25) scale(1, -1) translate(${-PIVOT_L.x}, ${-PIVOT_L.y})`,
  );
  wingR?.setAttribute(
    'transform',
    `translate(-24, ${wingDy}) translate(${PIVOT_R.x}, ${PIVOT_R.y}) rotate(25) scale(1, -1) translate(${-PIVOT_R.x}, ${-PIVOT_R.y})`,
  );
  animateTail(root, p * 3);
  applyFlameFlicker(ctx.flame, t);
  root.setAttribute(
    'transform',
    squash(lerp(0.98, 1.03, p), lerp(1.02, 0.97, p)),
  );
};

const animations: Record<AnimName, AnimFn> = { idle, squat, deadlift, ohp };

export function applyPhoenixAnimation(
  svg: SVGSVGElement,
  anim: AnimName,
  t: number,
) {
  const get = (id: string) => svg.getElementById(id) as SVGGElement | null;
  const root = get('root');
  const barbellBack = get('barbellBack');
  const barbellFront = get('barbellFront');
  if (!root || !barbellBack || !barbellFront) return;

  const body = svg.getElementById('body');
  const wingL = get('wingL');
  const wingR = get('wingR');
  const tail = get('tail');
  [tail, wingL, wingR, barbellBack, body, barbellFront].forEach((part) => {
    if (part) root.appendChild(part);
  });
  [root, tail, wingL, wingR, barbellBack, barbellFront, get('legs')].forEach(
    (part) => part?.setAttribute('transform', ''),
  );

  animations[anim]({
    root,
    barbellBack,
    barbellFront,
    wingL,
    wingR,
    legs: get('legs'),
    toes: null,
    flame: get('flame'),
    feathers: null,
    sweat: null,
    t,
  });
}
