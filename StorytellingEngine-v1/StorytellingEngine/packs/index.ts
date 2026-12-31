// Static allowlist. Scene JSON cannot load source modules.
import { audio } from './audio';
import { type Asset } from '../contracts/api';
import { animations } from './animations';
import { characters } from './characters';
import { cinematography } from './cinematography';
import { effects } from './effects';
import { environments } from './environments';
import { props } from './props';
export const approved: Asset[] = [
  ...animations,
  ...characters,
  ...cinematography,
  ...effects,
  ...environments,
  ...props,
  ...audio,
];
