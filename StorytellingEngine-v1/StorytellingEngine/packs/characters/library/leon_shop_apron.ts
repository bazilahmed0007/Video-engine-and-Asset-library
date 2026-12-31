import { define } from '../../../contracts/api';

export const lookCastLeonShopApron = define(
  'variant',
  'look.cast_leon_shop_apron',
  'Grey shirt with olive shop apron',
  'work shop retail',
  'packs/characters/library/leon_shop_apron.ts',
  {
    outfit: 'apron',
    top: '#8d96a3',
    bottom: '#2d3038',
    shoes: '#4b3b34',
    accent: '#66703c',
    accessory: true,
  },
  { requires: ['actor.cast_leon'], dependencies: ['actor.cast_leon'] },
);
