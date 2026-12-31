import { define } from '../../../contracts/api';

export const lookCastMiraRainShell = define(
  'variant',
  'look.cast_mira_rain_shell',
  'Ochre rain shell and boots',
  'yellow rain weather boots',
  'packs/characters/library/mira_rain_shell.ts',
  {
    outfit: 'rain',
    top: '#d9a32b',
    bottom: '#2b3440',
    shoes: '#3d5149',
    accent: '#263a48',
    accessory: true,
  },
  { requires: ['actor.cast_mira'], dependencies: ['actor.cast_mira'] },
);
