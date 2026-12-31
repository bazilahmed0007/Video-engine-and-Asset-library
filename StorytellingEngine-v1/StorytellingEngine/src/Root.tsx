import { Composition, getInputProps } from 'remotion';
import { Stage } from './core/Stage';
import type { Plan } from './timeline';
export function RemotionRoot() {
  const { plan } = getInputProps() as { plan: Plan };
  if (!plan) throw Error('Run npm run studio -- night to supply a validated timeline.');
  return (
    <Composition
      id="Story"
      component={Stage}
      defaultProps={{ plan }}
      width={plan.film.width}
      height={plan.film.height}
      durationInFrames={plan.frames}
      fps={plan.film.fps}
    />
  );
}
