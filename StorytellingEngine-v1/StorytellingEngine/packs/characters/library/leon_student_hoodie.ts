import { define } from '../../../contracts/api';

export const lookCastLeonStudentHoodie = define(
  'variant',
  'look.cast_leon_student_hoodie',
  'Brick student hoodie',
  'student red campus',
  'packs/characters/library/leon_student_hoodie.ts',
  {
    outfit: 'hoodie',
    top: '#a63c35',
    bottom: '#33405c',
    shoes: '#d8d0c2',
    accent: '#f0c35b',
    accessory: true,
  },
  { requires: ['actor.cast_leon'], dependencies: ['actor.cast_leon'] },
);
