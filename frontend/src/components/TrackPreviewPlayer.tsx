import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Headphones, Pause, Play, Radio, Volume2 } from 'lucide-react';
import type { TrackRow } from '../types/analytics';

/** Plays real Spotify track embeds (via verified track_id) plus a real-time Web Audio acoustic preview driven by track telemetry. */
export function TrackPreviewPlayer({ track }: { track: TrackRow }) {
  const [mode, setMode] = useState<'spotify' | 'synth'>('spotify');
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);

  const stopSynth = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setPlaying(false);
    setProgress(0);
  };

  useEffect(() => {
    stopSynth();
  }, [track.track_id, mode]);

  useEffect(() => {
    return () => stopSynth();
  }, []);

  const toggleSynth = () => {
    if (playing) {
      stopSynth();
      return;
    }

    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;

    const ctx = new AudioCtor();
    audioCtxRef.current = ctx;

    // Derive musical scale and timbre directly from real Spotify track attributes
    const bpm = Math.min(Math.max(track.tempo || 110, 65), 175);
    const stepMs = Math.round((60 / bpm / 2) * 1000);
    const isMajor = track.valence >= 0.48;
    const baseHz = 220 + (track.energy * 65);
    const ratios = isMajor ? [1, 1.122, 1.26, 1.498, 1.682, 2] : [1, 1.189, 1.335, 1.498, 1.782, 2];

    let step = 0;
    const triggerNote = () => {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = track.acousticness > 0.5 ? 'sine' : track.energy > 0.68 ? 'triangle' : 'sine';
      const noteFreq = baseHz * ratios[step % ratios.length] * (step % 8 === 0 ? 0.5 : 1);
      osc.frequency.setValueAtTime(noteFreq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(550 + (1 - track.acousticness) * 1900, now);

      const peakGain = Math.min(0.18, 0.08 + track.energy * 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.22, stepMs / 1000));

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + Math.max(0.26, stepMs / 1000 + 0.05));
      step += 1;
    };

    setPlaying(true);
    setProgress(4);
    triggerNote();
    timerRef.current = window.setInterval(triggerNote, stepMs);

    const startedAt = Date.now();
    const durationMs = 12000;
    progressTimerRef.current = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - startedAt) / durationMs) * 100);
      setProgress(pct);
      if (pct >= 100) stopSynth();
    }, 100);
  };

  return (
    <div className="mt-5 rounded-2xl border border-[#D6BD91]/25 bg-[#080D1B]/75 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#D6BD91]">
          <Headphones className="h-4 w-4" />
          <span>Audio Preview</span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#80658E]/35 bg-[#101A30] p-0.5 text-[12px]">
          <button
            type="button"
            onClick={() => setMode('spotify')}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              mode === 'spotify' ? 'bg-[#672D48] text-[#F0EDF5]' : 'text-[#F0EDF5]/65 hover:text-[#F0EDF5]'
            }`}
          >
            Spotify
          </button>
          <button
            type="button"
            onClick={() => setMode('synth')}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              mode === 'synth' ? 'bg-[#672D48] text-[#F0EDF5]' : 'text-[#F0EDF5]/65 hover:text-[#F0EDF5]'
            }`}
          >
            Telemetry Synth
          </button>
        </div>
      </div>

      {mode === 'spotify' ? (
        <div className="space-y-2.5">
          <iframe
            title={`Spotify preview player for ${track.track_name}`}
            src={`https://open.spotify.com/embed/track/${track.track_id}?utm_source=generator&theme=0`}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="rounded-xl border border-[#80658E]/30 bg-[#101A30]"
          />
          <div className="flex items-center justify-between text-[12px] text-[#F0EDF5]/60">
            <span>Uses real Spotify track ID</span>
            <a
              href={`https://open.spotify.com/track/${track.track_id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#D6BD91] hover:underline"
            >
              Open in Spotify <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleSynth}
              aria-label={playing ? 'Pause acoustic synth preview' : 'Play acoustic synth preview'}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#672D48] to-[#381C32] text-[#F0EDF5] ring-1 ring-[#D6BD91]/45 transition-transform hover:scale-105"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#F0EDF5]">
                  <Volume2 className="h-3.5 w-3.5 text-[#D6BD91]" />
                  {playing ? 'Synthesizing Telemetry...' : 'Acoustic Telemetry Preview'}
                </span>
                <span className="font-metrics text-[#D6BD91]">{track.tempo.toFixed(0)} BPM</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F0EDF5]/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#672D48] to-[#D6BD91] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          <p className="flex items-center gap-1.5 text-[12px] leading-snug text-[#F0EDF5]/60">
            <Radio className="h-3.5 w-3.5 shrink-0 text-[#80658E]" />
            Generated live via Web Audio using real BPM, valence scale, and acousticness.
          </p>
        </div>
      )}
    </div>
  );
}
