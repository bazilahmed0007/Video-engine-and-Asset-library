import { define } from '../../../contracts/api';

export const lookCastLeonTrackJacket = define(
  'variant',
  'look.cast_leon_track_jacket',
  'Teal track jacket and headband',
  'sport run jacket',
  'packs/characters/library/leon_track_jacket.ts',
  {
    outfit: 'track',
    top: '#17656b',
    bottom: '#20242f',
    shoes: '#e4e0d6',
    accent: '#f08a3c',
    accessory: true,
  },
  { requires: ['actor.cast_leon'], dependencies: ['actor.cast_leon'] },
);
