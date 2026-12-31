import { useMemo } from 'react';
import type { Caption } from '@remotion/captions';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { Plan } from '../timeline';
import type { Word } from '../../contracts/schema';
import { clamp } from '../../contracts/math';
import '@fontsource/barlow-condensed/latin-800.css';
export function pages(words: Word[], n: number) {
  const out: (Caption & { emphasis?: boolean })[][] = [];
  for (const w of words) {
    const row = out.at(-1),
      prev = row?.at(-1);
    if (
      !row ||
      !prev ||
      prev.pageBreakAfter ||
      row.length === n ||
      w.startMs - prev.endMs > 330 ||
      row.map((a) => a.text).join(' ').length + w.text.length > 18
    )
      out.push([w]);
    else row.push(w);
  }
  return out;
}
export function Captions({ plan }: { plan: Plan }) {
  const { width, fps } = useVideoConfig(),
    ms = (useCurrentFrame() * 1000) / fps;
  const cap = plan.film.captions,
    groups = useMemo(() => pages(plan.words, cap.group), [plan.words, cap.group]);
  const row = groups.find(
    (r, i) =>
      ms >= r[0].startMs && ms < Math.min(r.at(-1)!.endMs + 105, groups[i + 1]?.[0].startMs ?? Infinity),
  );
  if (!row || !cap.enabled) return null;
  const chars = row.map((x) => x.text).join(' ').length;
  const size =
    width * Math.min(cap.size, 0.8 / (chars * (cap.font === 'Barlow Condensed' ? 0.54 : 0.84)));
  return (
    <div
      style={{
        position: 'absolute',
        top: cap.y * 100 + '%',
        left: '4%',
        width: '88%',
        display: 'flex',
        justifyContent: 'center',
        gap: size * 0.2,
        whiteSpace: 'nowrap',
        fontFamily: cap.font,
        fontSize: size,
        fontWeight: 800,
        textTransform: 'uppercase',
        letterSpacing: '.011em',
        WebkitTextStroke: size * 0.074 + 'px #110e21',
        paintOrder: 'stroke fill',
        textShadow: '0 .065em .02em #140f23,0 .08em .2em #110e21b0',
      }}
    >
      {row.map((w) => {
        const on = ms >= w.startMs && ms < w.endMs;
        const beat = Math.sin(Math.PI * clamp((ms - w.startMs) / 152));
        return (
          <span
            key={w.startMs}
            style={{
              color: w.emphasis || on ? cap.accent : cap.color,
              transform: 'translateY(' + -0.055 * beat + 'em) scale(' + (1 + 0.082 * beat) + ')',
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
}
