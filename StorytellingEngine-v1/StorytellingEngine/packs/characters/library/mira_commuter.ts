import { define } from '../../../contracts/api';

export const lookCastMiraCommuter = define(
  'variant',
  'look.cast_mira_commuter',
  'Commuter coat and satchel',
  'blue coat city day',
  'packs/characters/library/mira_commuter.ts',
  {
    outfit: 'commuter',
    top: '#2f6f73',
    bottom: '#28304a',
    shoes: '#6b3a32',
    accent: '#e8b45a',
    accessory: true,
  },
  { requires: ['actor.cast_mira'], dependencies: ['actor.cast_mira'] },
);
