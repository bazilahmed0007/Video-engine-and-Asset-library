import { define } from '../contracts/api';
export const audio = ['night', 'dawn', 'night-fx', 'dawn-fx'].map((key) =>
  define(
    'audio',
    'audio.' + key,
    key.endsWith('fx') ? 'Four-second ' + key + ' sound design' : key + ' dry story voice',
    key.replace('-', ' ') + (key.endsWith('fx') ? ' sfx' : ' narration'),
    'public/audio/' + key + '.wav',
    { file: 'audio/' + key + '.wav' },
    { source: 'Original synthetic audio generated for this project with Sound', validated: true },
  ),
);
