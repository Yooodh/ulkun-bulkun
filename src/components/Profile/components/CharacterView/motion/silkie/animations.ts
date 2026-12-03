import { CX, FLOOR_Y, GRIP_Y, PIVOT_L, PIVOT_R } from './render';

import type { AnimContext, AnimName } from '../types';

type AnimFn = (ctx: AnimContext) => void;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const squash = (sy: number, sx = 1) =>
  `translate(${CX}, ${FLOOR_Y}) scale(${sx}, ${sy}) translate(${-CX}, ${-FLOOR_Y})`;

const applyFeatherFlutter = (feathers: SVGGElement | null, t: number) => {
  if (!feathers) return;

  Array.from(feathers.children).forEach((child) => {
    const feather = child as SVGGElement;
    const x = Number(feather.getAttribute('data-x')) || 0;
    const y = Number(feather.getAttribute('data-y')) || 0;
    const baseRot = Number(feather.getAttribute('data-rot')) || 0;
    const amp = Number(feather.getAttribute('data-amp')) || 1;
    const speed = Number(feather.getAttribute('data-speed')) || 1;
    const seed = Number(feather.getAttribute('data-seed')) || 0;

    const time = t * speed + seed;
    const cycle = 8;
    const progress = (((time % cycle) + cycle) % cycle) / cycle;

    const outwardAngle = ((baseRot - 90) * Math.PI) / 180;
    const outwardX = Math.cos(outwardAngle);
    const spreadRange = 30;
    const driftX =
      outwardX * progress * spreadRange * amp + Math.sin(time * 1.1) * 5 * amp;

    const riseRange = 42;
    const driftY = -(progress * riseRange + Math.sin(time * 0.9) * 2) * amp;
    const fadeProgress = Math.max(0, (progress - 0.72) / 0.28);
    const opacity = 0.85 * (1 - fadeProgress);
    const rotate = baseRot + Math.sin(time * 0.65) * 14 * amp;
    const scale = 0.92 + Math.sin(time * 0.8 + seed) * 0.08;

    feather.setAttribute(
      'transform',
      `translate(${x + driftX}, ${y + driftY}) rotate(${rotate}) scale(${scale})`,
    );
    feather.setAttribute('opacity', String(opacity));
  });

  feathers.parentElement?.appendChild(feathers);
};

const idle: AnimFn = (ctx) => {
  ctx.barbellBack.setAttribute('opacity', '0');
  ctx.barbellFront.setAttribute('opacity', '0');
  const p = Math.abs(Math.sin(ctx.t * 2.5));
  ctx.root.setAttribute('transform', squash(0.95 + p * 0.08, 1.04 - p * 0.08));
};

const squat: AnimFn = (ctx) => {
  const { root, barbellBack, barbellFront, wingL, wingR, legs, feathers, t } =
    ctx;
  barbellBack.setAttribute('opacity', '1');
  barbellFront.setAttribute('opacity', '0');

  const p = (Math.sin(t * 2) + 1) / 2;
  root.setAttribute('transform', squash(1 - 0.1 * p, 1 + 0.02 * p));
  legs?.setAttribute('transform', `translate(0, ${-35 * p})`);

  const body = root.querySelector('#body');
  if (wingL) root.appendChild(wingL);
  if (wingR) root.appendChild(wingR);
  root.appendChild(barbellBack);
  if (body) root.appendChild(body);
  barbellBack.setAttribute('transform', 'translate(0, -110)');
  wingL?.setAttribute(
    'transform',
    `translate(-55, -80) translate(${PIVOT_L.x}, ${PIVOT_L.y}) rotate(-55) scale(1, -1) translate(${-PIVOT_L.x}, ${-PIVOT_L.y})`,
  );
  wingR?.setAttribute(
    'transform',
    `translate(55, -80) translate(${PIVOT_R.x}, ${PIVOT_R.y}) rotate(55) scale(1, -1) translate(${-PIVOT_R.x}, ${-PIVOT_R.y})`,
  );
  applyFeatherFlutter(feathers, t);
};

const deadlift: AnimFn = (ctx) => {
  const { root, barbellBack, barbellFront, wingL, wingR, legs, feathers, t } =
    ctx;
  barbellBack.setAttribute('opacity', '0');
  barbellFront.setAttribute('opacity', '1');

  const p = (Math.sin(t * 1.5 - Math.PI / 2) + 1) / 2;
  const barY = lerp(805, 700, p);
  const dy = barY - GRIP_Y;
  barbellFront.setAttribute('transform', `translate(0, ${dy + 40})`);
  wingL?.setAttribute(
    'transform',
    `translate(120, ${dy}) rotate(8, ${PIVOT_L.x}, ${PIVOT_L.y})`,
  );
  wingR?.setAttribute(
    'transform',
    `translate(-120, ${dy}) rotate(-8, ${PIVOT_R.x}, ${PIVOT_R.y})`,
  );
  root.setAttribute('transform', squash(lerp(0.93, 1, p), lerp(1.04, 1, p)));
  legs?.setAttribute('transform', `translate(0, ${-15 * (1 - p)})`);
  applyFeatherFlutter(feathers, t);
};

const ohp: AnimFn = (ctx) => {
  const { root, barbellBack, barbellFront, wingL, wingR, feathers, t } = ctx;
  barbellBack.setAttribute('opacity', '0');
  barbellFront.setAttribute('opacity', '1');

  const p = (Math.sin(t * 2) + 1) / 2;
  const barY = lerp(570, 380, p);
  const dy = barY - GRIP_Y;
  root.appendChild(barbellFront);
  barbellFront.setAttribute('transform', `translate(0, ${dy - 40})`);
  const wingDy = dy;
  wingL?.setAttribute(
    'transform',
    `translate(0, ${wingDy}) translate(${PIVOT_L.x}, ${PIVOT_L.y}) rotate(-35) scale(1, -1) translate(${-PIVOT_L.x}, ${-PIVOT_L.y})`,
  );
  wingR?.setAttribute(
    'transform',
    `translate(0, ${wingDy}) translate(${PIVOT_R.x}, ${PIVOT_R.y}) rotate(35) scale(1, -1) translate(${-PIVOT_R.x}, ${-PIVOT_R.y})`,
  );
  root.setAttribute(
    'transform',
    squash(lerp(0.97, 1.03, p), lerp(1.02, 0.97, p)),
  );
  applyFeatherFlutter(feathers, t);
};

const animations: Record<AnimName, AnimFn> = { idle, squat, deadlift, ohp };

export function applySilkieAnimation(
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
  [barbellBack, body, barbellFront, wingL, wingR].forEach((part) => {
    if (part) root.appendChild(part);
  });
  const feathers = get('feathers');
  if (feathers) root.appendChild(feathers);
  [root, barbellBack, barbellFront, wingL, wingR, get('legs')].forEach((part) =>
    part?.setAttribute('transform', ''),
  );

  animations[anim]({
    root,
    barbellBack,
    barbellFront,
    wingL,
    wingR,
    legs: get('legs'),
    toes: null,
    flame: null,
    feathers,
    sweat: null,
    t,
  });
}
