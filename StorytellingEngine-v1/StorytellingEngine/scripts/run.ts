import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { mix, hash, finish } from '../src/audio';
import { validate, read } from '../src/core/validate';
const [mode, name = 'night', ...flags] = process.argv.slice(2);
function option(k: string, fallback: number, min: number, max: number) {
  const arg = flags.find((f) => f.startsWith('--' + k + '=')),
    v = arg ? Number(arg.split('=')[1]) : fallback;
  if (!Number.isInteger(v) || v < min || v > max)
    throw Error(k + ' must be an integer ' + min + '..' + max);
  return v;
}
function fingerprint() {
  const paths = [
    'package-lock.json',
    'tsconfig.json',
    ...['src', 'contracts', 'packs', 'presets'].flatMap((dir) =>
      fs
        .readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .map((f) => path.join(dir, f))
        .filter((f) => fs.statSync(f).isFile()),
    ),
  ].sort();
  return hash(...paths.flatMap((f) => [f, fs.readFileSync(f)])).slice(0, 18);
}
async function main() {
  if (
    !['validate', 'studio', 'still', 'preview', 'bench', 'render'].includes(mode) ||
    !/^[a-z][a-z0-9_-]{0,60}$/.test(name)
  )
    throw Error('Use a safe basename in videos/, e.g. night');
  const plan = validate(read('videos/' + name + '.json')),
    film = plan.film;
  console.log(
    name,
    plan.frames,
    'frames',
    film.fps,
    'fps',
    plan.timeline.map((s) => s.scene.id + '@' + s.start).join(' '),
  );
  if (mode === 'validate') return;
  fs.mkdirSync('out', { recursive: true });
  fs.mkdirSync('.cache', { recursive: true });
  plan.sound = mix(plan);
  const full = mode === 'render' || flags.includes('--full');
  plan.quality = full ? 'final' : 'preview';
  if (!full) {
    const w = option('width', 360, 180, film.width);
    film.height = 2 * Math.round((w * film.height) / film.width / 2);
    film.width = w - (w % 2);
  }
  const inputProps = { plan };
  if (mode === 'studio') {
    fs.writeFileSync('.cache/props.json', JSON.stringify(inputProps));
    execFileSync(
      process.execPath,
      [
        'node_modules/@remotion/cli/remotion-cli.js',
        'studio',
        'src/index.ts',
        '--props=.cache/props.json',
      ],
      { stdio: 'inherit' },
    );
    return;
  }
  const serveUrl = path.resolve('.cache/bundle-' + fingerprint());
  if (!fs.existsSync(serveUrl + '/.ready')) {
    await bundle({
      entryPoint: path.resolve('src/index.ts'),
      outDir: serveUrl,
      publicDir: null,
      enableCaching: true,
    });
    fs.writeFileSync(serveUrl + '/.ready', '1');
  }
  // Copy public inputs incrementally. Keep other generated mixes out of this job.
  fs.cpSync('public', serveUrl + '/public', {
    recursive: true,
    preserveTimestamps: true,
    filter: (src, dst) => {
      const rel = path.relative('public', src).split(path.sep).join('/');
      if (rel.startsWith('generated/') && rel !== plan.sound) return false;
      const stat = fs.lstatSync(src);
      if (stat.isSymbolicLink()) throw Error('Do not symlink public assets: ' + src);
      if (!stat.isFile() || !fs.existsSync(dst)) return true;
      const before = fs.statSync(dst);
      return before.size !== stat.size || Math.abs(stat.mtimeMs - before.mtimeMs) > 1;
    },
  });
  const args = {
    serveUrl,
    inputProps,
    chromiumOptions: { gl: 'swangle' as const },
    timeoutInMilliseconds: 90000,
  };
  const composition = await selectComposition({ ...args, id: 'Story' });
  const base = { ...args, composition, overwrite: true };
  if (mode === 'still') {
    const frames =
      flags
        .find((x) => x.startsWith('--frames='))
        ?.slice(9)
        .split(',')
        .map(Number) ??
      plan.timeline.flatMap((s) =>
        [0.06, 0.55, 0.94].map((u) => s.start + Math.round((s.frames - 1) * u)),
      );
    for (const frame of new Set(frames)) {
      if (!Number.isInteger(frame) || frame < 0 || frame >= plan.frames)
        throw Error('Bad frame ' + frame);
      const output = 'out/' + name + '-' + frame + '.png';
      await renderStill({ ...base, frame, output, imageFormat: 'png' });
      console.log(output);
    }
    return;
  }
  const first = option('from', 0, 0, plan.frames - 1),
    last = option(
      'to',
      mode === 'bench' ? Math.min(plan.frames - 1, first + 11) : plan.frames - 1,
      first,
      plan.frames - 1,
    );
  for (const concurrency of mode === 'bench' ? [1, 2, 4] : [option('jobs', 2, 1, 32)]) {
    const start = Date.now(),
      outputLocation =
        mode === 'bench'
          ? '.cache/bench-' + concurrency + '.mp4'
          : 'out/' + name + (full ? '' : '-preview') + '.mp4';
    let log = 0;
    await renderMedia({
      ...base,
      outputLocation,
      codec: 'h264',
      audioCodec: 'aac',
      audioBitrate: '192k',
      pixelFormat: 'yuv420p',
      muted: true,
      concurrency,
      frameRange: [first, last],
      crf: option('crf', full ? 16 : 23, 0, 51),
      jpegQuality: full ? 96 : 85,
      isProduction: mode === 'render' && !flags.includes('--test'),
      ...(process.env.REMOTION_LICENSE_KEY ? { licenseKey: process.env.REMOTION_LICENSE_KEY } : {}),
      onProgress: ({ renderedFrames }) => {
        if (renderedFrames >= log + 30) {
          console.log(renderedFrames, 'rendered');
          log = renderedFrames;
        }
      },
    });
    finish(outputLocation, plan.sound, film.fps, first, last);
    console.log(
      outputLocation,
      concurrency,
      'jobs',
      ((Date.now() - start) / 1000).toFixed(2),
      'seconds',
    );
  }
}
main().catch((e) => {
  console.error(process.env.DEBUG ? e.stack : (e.message?.slice(0, 2200) ?? e));
  process.exitCode = 1;
});
