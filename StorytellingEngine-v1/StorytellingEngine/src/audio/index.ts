import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import type { Plan } from '../timeline';
import { get } from '../registry';
export const hash = (...pieces: (string | Buffer)[]) => {
  const h = createHash('sha256');
  for (const v of pieces) h.update(v);
  return h.digest('hex');
};
export function local(file: string) {
  const root = fs.realpathSync('public') + path.sep;
  const p = path.join(root, file);
  if (!fs.existsSync(p) || !fs.realpathSync(p).startsWith(root) || !fs.statSync(p).isFile())
    throw Error('Missing or unsafe file public/' + file);
  return p;
}
export const source = (asset: string) => local(get('audio', asset).file);
export function probe(p: string) {
  const t = Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', p],
      { encoding: 'utf8' },
    ).trim(),
  );
  if (!(t > 0 && t <= 3600)) throw Error('Invalid audio duration ' + p);
  return t;
}
export const ff = (args: string[]) =>
  execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-y', ...args], {
    stdio: ['ignore', 'ignore', 'pipe'],
  });
export function mix(plan: Plan) {
  const { film, frames } = plan,
    duration = frames / film.fps;
  const events = [
    ...(film.narration
      ? [{ asset: film.narration, kind: 'dialogue', at: 0, volume: 1, fade: 0.015 }]
      : []),
    ...film.audio,
  ];
  if (!events.length) return;
  const inputs = events.map((e) => source(e.asset));
  const key = hash(
    'mix.v3',
    JSON.stringify({ events, duration, words: plan.words }),
    ...inputs.map((f) => fs.readFileSync(f)),
  );
  fs.mkdirSync('public/generated', { recursive: true });
  const file = 'generated/' + key + '.wav',
    out = 'public/' + file;
  if (fs.existsSync(out)) return file;
  const graph: string[] = [],
    args: string[] = [];
  const voice: string[] = [],
    music: string[] = [],
    fx: string[] = [];
  events.forEach((e, i) => {
    const bed = e.kind === 'background',
      speech = e.kind === 'dialogue';
    args.push(...(bed ? ['-stream_loop', '-1'] : []), '-i', inputs[i]);
    const len = Math.min(duration - e.at, bed ? duration : probe(inputs[i])),
      f = Math.min(len / 2, e.fade);
    const norm = speech ? 'loudnorm=I=-16:TP=-2:LRA=9,' : '';
    graph.push(
      '[' +
        i +
        ':a]atrim=duration=' +
        len +
        ',asetpts=PTS-STARTPTS,' +
        norm +
        'aresample=48000,aformat=channel_layouts=stereo,volume=' +
        e.volume +
        ',afade=t=in:d=' +
        f +
        ',afade=t=out:st=' +
        (len - f) +
        ':d=' +
        f +
        ',adelay=' +
        Math.round(1000 * e.at) +
        ':all=1,apad,atrim=duration=' +
        duration +
        '[a' +
        i +
        ']',
    );
    (speech ? voice : bed ? music : fx).push('[a' + i + ']');
  });
  const sum = (arr: string[], name: string) => {
    graph.push(arr.join('') + 'amix=inputs=' + arr.length + ':normalize=0[' + name + ']');
    return '[' + name + ']';
  };
  if (voice.length && music.length) {
    graph.push(sum(voice, 'voices') + 'asplit=2[sc][dry]');
    graph.push(
      sum(music, 'bed') + '[sc]sidechaincompress=threshold=0.035:ratio=6:attack=18:release=280[duck]',
    );
    fx.push('[dry]', '[duck]');
  } else fx.push(...music, ...voice);
  graph.push(sum(fx, 'mixed') + 'alimiter=limit=0.94:latency=1,atrim=duration=' + duration + '[master]');
  const temp = out + '.' + process.pid + '.wav';
  ff([...args, '-filter_complex', graph.join(';'), '-map', '[master]', '-ar', '48000', temp]);
  fs.renameSync(temp, out);
  return file;
}

// Use the uncompressed master once so AAC encoder padding cannot extend the movie.
// Only remux the original video bitstream. The time window includes the last frame.
export function finish(file: string, sound: string | undefined, fps: number, from: number, to: number) {
  const temp = file + '.mux.mp4';
  const audio = sound
    ? ['-ss', String(from / fps), '-i', local(sound)]
    : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'];
  ff([
    '-i',
    file,
    ...audio,
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-c:v',
    'copy',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-t',
    String((to - from + 1) / fps),
    '-movflags',
    '+faststart',
    temp,
  ]);
  fs.renameSync(temp, file);
}
