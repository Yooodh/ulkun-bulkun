import { applyEggAnimation } from './egg/animations';
import { renderEgg } from './egg/render';

import { applyChickPartsAnimation } from './chick/animations';
import { renderChick } from './chick/render';

import { applyChickenAnimation } from './chicken/animations';
import { renderChicken } from './chicken/render';

import { applyCombchickAnimation } from './combchick/animations';
import { renderCombchick } from './combchick/render';

import { applySilkieAnimation } from './silkie/animations';
import { renderSilkie } from './silkie/render';

import { applyPhoenixAnimation } from './phoenix/animations';
import { renderPhoenix } from './phoenix/render';

import type { AnimName } from './types';

export type Character = {
  name: string;
  anims: AnimName[];
  render: (svg: SVGSVGElement) => void;
  customViewBox?: boolean;
  applyAnimation: (svg: SVGSVGElement, anim: AnimName, t: number) => void;
};

export const CHARACTERS: Character[] = [
  {
    name: '달걀',
    anims: ['idle'],
    customViewBox: true,
    applyAnimation: applyEggAnimation,
    render: renderEgg,
  },
  {
    name: '병아리',
    anims: ['ohp', 'deadlift', 'squat'],
    customViewBox: true,
    applyAnimation: applyChickPartsAnimation,
    render: renderChick,
  },
  {
    name: '병아리+벼슬',
    anims: ['ohp', 'deadlift', 'squat'],
    customViewBox: true,
    applyAnimation: applyCombchickAnimation,
    render: renderCombchick,
  },
  {
    name: '닭',
    anims: ['ohp', 'deadlift', 'squat'],
    customViewBox: true,
    applyAnimation: applyChickenAnimation,
    render: renderChicken,
  },
  {
    name: '오골계',
    anims: ['ohp', 'deadlift', 'squat'],
    customViewBox: true,
    applyAnimation: applySilkieAnimation,
    render: renderSilkie,
  },
  {
    name: '불사조',
    anims: ['ohp', 'deadlift', 'squat'],
    customViewBox: true,
    applyAnimation: applyPhoenixAnimation,
    render: renderPhoenix,
  },
];
