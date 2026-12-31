import type { Scene, Film, Word } from '../../contracts/schema';
export type Segment = { scene: Scene; start: number; frames: number };
export type Plan = {
  film: Film;
  words: Word[];
  timeline: Segment[];
  frames: number;
  quality: 'preview' | 'final';
  sound?: string;
};
export function compile(film: Film, words: Word[], narrationSeconds?: number): Plan {
  const { scenes, fps } = film;
  if (!narrationSeconds && scenes.some((s) => !s.seconds))
    throw Error('Set seconds on every scene without narration');
  const frames = Math.round((narrationSeconds ?? scenes.reduce((a, s) => a + s.seconds!, 0)) * fps);
  if (!frames || frames > 3600 * fps) throw Error('timeline must be 1 frame to 1 hour');
  let last = 0;
  for (const w of words) {
    if (
      w.startMs < last ||
      w.startMs >= w.endMs ||
      w.endMs > Math.ceil((frames * 1000) / fps) + 500 / fps
    )
      throw Error('Caption timing at ' + w.text);
    last = w.endMs;
  }
  const timeline: Segment[] = [];
  let first = 0,
    start = 0;
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    if (s.endWord === undefined && i < scenes.length - 1) continue;
    const stop = s.endWord === undefined ? frames : Math.round((words[s.endWord]?.endMs * fps) / 1000);
    if (!Number.isFinite(stop) || stop <= start || stop > frames)
      throw Error(s.id + ': invalid endWord boundary');
    const batch = scenes.slice(first, i + 1),
      fixed = batch.reduce((a, b) => a + (b.seconds || 0) * fps, 0),
      units = batch.reduce((a, b) => a + (b.seconds ? 0 : b.weight), 0);
    if ((!units && Math.round(fixed) !== stop - start) || (units && fixed >= stop - start))
      throw Error(s.id + ': scene durations conflict with audio or word boundary');
    const rate = units ? (stop - start - fixed) / units : 0;
    let cursor = start;
    for (const sc of batch) {
      cursor += sc.seconds ? sc.seconds * fps : sc.weight * rate;
      const length = Math.round(cursor) - start;
      if (length < 1) throw Error(sc.id + ': duration below 1 frame');
      if (
        sc.transition &&
        (!timeline.length || sc.transition.seconds * fps > Math.min(length, timeline.at(-1)!.frames))
      )
        throw Error(sc.id + ': transition needs adjacent scenes long enough');
      timeline.push({ scene: sc, start, frames: length });
      start += length;
    }
    first = i + 1;
  }
  if (start !== frames) throw Error('Last scene must reach end of narration');
  return { film, words, timeline, frames, quality: 'final' };
}
export const clock = (seg: Segment, frame: number, p: Plan) => ({
  t: frame / p.film.fps,
  u: frame / Math.max(1, seg.frames - 1),
  duration: seg.frames / p.film.fps,
  seed: p.film.seed,
  params: seg.scene.params,
  quality: p.quality,
});
