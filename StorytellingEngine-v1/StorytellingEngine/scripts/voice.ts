import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { hash, probe } from '../src/audio';
async function voice() {
  const [kind, script, model, voice = 'default'] = process.argv.slice(2);
  if (!['piper', 'http'].includes(kind) || !model || !script)
    throw Error('voice -- piper text.txt model.onnx OR voice -- http text.txt MODEL VOICE');
  const text = fs.readFileSync(script, 'utf8').trim();
  if (!text) throw Error('Empty script');
  const url = process.env.TTS_URL;
  const id = hash(
    JSON.stringify({
      kind,
      text,
      model,
      voice,
      url: kind === 'http' ? url : null,
      revision: process.env.TTS_REVISION ?? '1',
    }),
    kind === 'piper' ? fs.readFileSync(model) : '',
  );
  const dst = 'public/audio/voice-' + id.slice(0, 24) + '.wav';
  if (!fs.existsSync(dst)) {
    const temp = dst + '.' + process.pid + '.wav';
    if (kind === 'piper') {
      execFileSync('piper', ['--model', model, '--output_file', temp], { input: text, timeout: 300000 });
    } else {
      if (!url || new URL(url).protocol !== 'https:')
        throw Error('Set TTS_URL to a trusted HTTPS speech endpoint');
      const res = await fetch(url, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(180000),
        headers: {
          'content-type': 'application/json',
          ...(process.env.TTS_KEY ? { authorization: 'Bearer ' + process.env.TTS_KEY } : {}),
        },
        body: JSON.stringify({ model, voice, input: text, response_format: 'wav' }),
      });
      if (!res.ok) throw Error('Voice HTTP ' + res.status);
      fs.writeFileSync(temp, new Uint8Array(await res.arrayBuffer()));
    }
    probe(temp);
    fs.renameSync(temp, dst);
  }
  console.log(dst, probe(dst), 'seconds. Register as an audio asset, then supply word times.');
}
voice().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
