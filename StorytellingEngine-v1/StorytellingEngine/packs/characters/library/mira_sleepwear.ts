import { define } from '../../../contracts/api';

export const lookCastMiraSleepwear = define(
  'variant',
  'look.cast_mira_sleepwear',
  'Lilac pyjamas, slippers and sleep mask',
  'night home pyjamas',
  'packs/characters/library/mira_sleepwear.ts',
  {
    outfit: 'sleepwear',
    top: '#8b78b8',
    bottom: '#6d5e96',
    shoes: '#d99aa8',
    accent: '#f2c7cf',
    accessory: true,
  },
  { requires: ['actor.cast_mira'], dependencies: ['actor.cast_mira'] },
);
