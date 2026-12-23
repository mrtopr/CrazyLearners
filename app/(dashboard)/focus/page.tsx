'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  X,
  Music2,
  CloudRain,
  Waves,
  VolumeX,
  AudioLines,
} from 'lucide-react';
import {
  FOCUS_PRESETS,
  formatFocusTime,
  useFocusTimer,
} from '@/app/components/FocusTimer';

type Ambience = 'off' | 'rain' | 'brown' | 'ocean';
const AMBIENCE_KEY = 'cl-focus-ambience-v1';
const MUSIC_KEY = 'cl-focus-music-v1';

const AMBIENCE_OPTIONS: Array<{ id: Ambience; label: string; icon: typeof VolumeX }> = [
  { id: 'off', label: 'Silent', icon: VolumeX },
  { id: 'rain', label: 'Rain', icon: CloudRain },
  { id: 'brown', label: 'Deep noise', icon: AudioLines },
  { id: 'ocean', label: 'Ocean', icon: Waves },
];

interface AmbienceNodes {
  ctx: AudioContext;
  nodes: AudioNode[];
}

function makeNoiseBuffer(ctx: AudioContext, brown: boolean): AudioBuffer {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  if (brown) {
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
  } else {
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function startAmbience(kind: Exclude<Ambience, 'off'>): AmbienceNodes {
  const ctx = new AudioContext();
  const src = ctx.createBufferSource();
  src.buffer = makeNoiseBuffer(ctx, kind === 'brown');
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  gain.gain.value = 0.0;
  gain.gain.linearRampToValueAtTime(kind === 'brown' ? 0.16 : 0.11, ctx.currentTime + 1.2);

  const nodes: AudioNode[] = [src, filter, gain];
  if (kind === 'rain') {
    filter.type = 'bandpass';
    filter.frequency.value = 850;
    filter.Q.value = 0.35;
  } else if (kind === 'brown') {
    filter.type = 'lowpass';
    filter.frequency.value = 420;
  } else {
    filter.type = 'lowpass';
    filter.frequency.value = 650;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.045;
    const base = ctx.createConstantSource();
    base.offset.value = 0.09;
    base.connect(gain.gain);
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();
    base.start();
    nodes.push(lfo, lfoGain, base);
  }

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  return { ctx, nodes };
}

export default function FocusPage() {
  const {
    presetIdx,
    phase,
    running,
    remainingSec,
    progress,
    sessions,
    justFinished,
    selectPreset,
    toggleRun,
    resetTimer,
    skipPhase,
  } = useFocusTimer();

  const [ambience, setAmbience] = useState<Ambience>('off');
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicTab, setMusicTab] = useState<'mehfil' | 'spotify'>('mehfil');
  const ambienceRef = useRef<AmbienceNodes | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(AMBIENCE_KEY);
        if (saved === 'rain' || saved === 'brown' || saved === 'ocean') setAmbience(saved);
        const savedMusic = window.localStorage.getItem(MUSIC_KEY);
        if (savedMusic === 'spotify') setMusicTab('spotify');
      } catch {
        // storage unavailable — defaults are fine
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    return () => {
      ambienceRef.current?.nodes.forEach((n) => {
        try {
          n.disconnect();
        } catch {
          // already stopped
        }
      });
      ambienceRef.current?.ctx.close().catch(() => {});
      ambienceRef.current = null;
    };
  }, []);

  const chooseAmbience = (kind: Ambience) => {
    setAmbience(kind);
    try {
      window.localStorage.setItem(AMBIENCE_KEY, kind);
    } catch {
      // ignore
    }
    ambienceRef.current?.nodes.forEach((n) => {
      try {
        n.disconnect();
      } catch {
        // already stopped
      }
    });
    ambienceRef.current?.ctx.close().catch(() => {});
    ambienceRef.current = null;
    if (kind !== 'off') {
      try {
        ambienceRef.current = startAmbience(kind);
      } catch {
        setAmbience('off');
      }
    }
  };

  const chooseMusicTab = (tab: 'mehfil' | 'spotify') => {
    setMusicTab(tab);
    try {
      window.localStorage.setItem(MUSIC_KEY, tab);
    } catch {
      // ignore
    }
  };

  const R = 118;
  const CIRC = 2 * Math.PI * R;
  const ringColor = phase === 'focus' ? '#7dd3fc' : '#6ee7b7';

  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto" style={{ backgroundColor: '#0a0f1e', color: '#e8eefc' }}>
      {/* Living aurora backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="cl-focus-blob-a absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full opacity-35" style={{ background: 'radial-gradient(circle, #2563eb 0%, transparent 65%)' }} />
        <div className="cl-focus-blob-b absolute top-1/3 -right-40 h-[520px] w-[520px] rounded-full opacity-30" style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 65%)' }} />
        <div className="cl-focus-blob-a absolute -bottom-48 left-1/4 h-[460px] w-[460px] rounded-full opacity-25" style={{ background: 'radial-gradient(circle, #0d9488 0%, transparent 65%)' }} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(4,7,18,0.55) 100%)' }} />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-3xl flex-col items-center px-5 py-6 sm:py-10">
        <div className="flex w-full items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/10"
            style={{ borderColor: 'rgba(232,238,252,0.25)', color: '#e8eefc' }}
            aria-label="Exit focus room"
          >
            <X className="h-4 w-4" /> Exit
          </Link>
          <span className="font-mono-tabular text-xs" style={{ color: 'rgba(232,238,252,0.65)' }}>
            {sessions} session{sessions === 1 ? '' : 's'} today
          </span>
        </div>

        <p className="mt-8 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: ringColor }}>
          {phase === 'focus' ? 'Focus' : 'Break'}
        </p>

        <div className="relative mt-4 h-[264px] w-[264px] sm:h-[300px] sm:w-[300px]">
          <svg viewBox="0 0 264 264" className="h-full w-full -rotate-90">
            <circle cx="132" cy="132" r={R} fill="none" strokeWidth="6" style={{ stroke: 'rgba(232,238,252,0.14)' }} />
            <circle
              cx="132"
              cy="132"
              r={R}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - progress)}
              style={{ stroke: ringColor, transition: 'stroke-dashoffset 0.3s linear', filter: `drop-shadow(0 0 12px ${ringColor})` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono-tabular text-6xl font-bold leading-none tracking-tight sm:text-7xl">
              {formatFocusTime(remainingSec)}
            </span>
            {justFinished && (
              <span className="mt-3 text-xs font-semibold" style={{ color: ringColor }}>
                {phase === 'break' ? 'Session complete' : 'Break over'}
              </span>
            )}
          </div>
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-1.5" role="group" aria-label="Timer presets">
          {FOCUS_PRESETS.map((p, i) => (
            <button
              key={p.label}
              type="button"
              onClick={() => selectPreset(i)}
              aria-pressed={presetIdx === i}
              className="cursor-pointer rounded-full border px-3.5 py-2 font-mono-tabular text-xs font-semibold transition-colors"
              style={{
                borderColor: presetIdx === i ? ringColor : 'rgba(232,238,252,0.25)',
                backgroundColor: presetIdx === i ? ringColor : 'transparent',
                color: presetIdx === i ? '#0a0f1e' : '#e8eefc',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={resetTimer}
            aria-label="Reset timer"
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-white/10"
            style={{ borderColor: 'rgba(232,238,252,0.3)' }}
          >
            <RotateCcw className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={toggleRun}
            aria-label={running ? 'Pause' : 'Start'}
            className="flex h-[72px] w-[72px] cursor-pointer items-center justify-center rounded-full shadow-lg transition-transform active:scale-95"
            style={{ backgroundColor: ringColor, color: '#0a0f1e', boxShadow: `0 0 36px ${ringColor}66` }}
          >
            {running ? <Pause className="h-8 w-8" /> : <Play className="ml-1 h-8 w-8" />}
          </button>
          <button
            type="button"
            onClick={skipPhase}
            aria-label="Skip to next phase"
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-white/10"
            style={{ borderColor: 'rgba(232,238,252,0.3)' }}
          >
            <SkipForward className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-8 w-full max-w-md space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Ambient sound">
            {AMBIENCE_OPTIONS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => chooseAmbience(id)}
                aria-pressed={ambience === id}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors"
                style={{
                  borderColor: ambience === id ? ringColor : 'rgba(232,238,252,0.25)',
                  backgroundColor: ambience === id ? 'rgba(125,211,252,0.18)' : 'transparent',
                  color: ambience === id ? ringColor : '#cbd5f5',
                }}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setMusicOpen((v) => !v)}
              aria-expanded={musicOpen}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors"
              style={{
                borderColor: musicOpen ? ringColor : 'rgba(232,238,252,0.25)',
                backgroundColor: musicOpen ? 'rgba(125,211,252,0.18)' : 'transparent',
                color: musicOpen ? ringColor : '#cbd5f5',
              }}
            >
              <Music2 className="h-3.5 w-3.5" /> Music
            </button>
          </div>

          {musicOpen && (
            <div className="overflow-hidden rounded-3xl border" style={{ borderColor: 'rgba(232,238,252,0.2)', backgroundColor: 'rgba(10,15,30,0.6)' }}>
              <div className="flex gap-1 p-2">
                {(
                  [
                    ['mehfil', 'PlayMehfil'],
                    ['spotify', 'Spotify · Lo-fi'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => chooseMusicTab(value)}
                    aria-pressed={musicTab === value}
                    className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: musicTab === value ? ringColor : 'transparent',
                      color: musicTab === value ? '#0a0f1e' : '#cbd5f5',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {musicTab === 'mehfil' ? (
                <iframe
                  title="PlayMehfil music player"
                  src="https://playmehfil.vercel.app"
                  className="h-72 w-full border-0"
                  loading="lazy"
                  allow="autoplay; encrypted-media"
                />
              ) : (
                <iframe
                  title="Spotify lo-fi playlist"
                  src="https://open.spotify.com/embed/playlist/37i9dQZF1DX8OUZYCbeQv?utm_source=generator&theme=0"
                  className="h-40 w-full border-0"
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
